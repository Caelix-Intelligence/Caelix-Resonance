import crypto from 'crypto';
import type { Express, Request, Response } from 'express';

export type MasterConfigSource = 'env_secret' | 'runtime_setup' | 'unconfigured';

interface MasterCredentialsRecord {
  emailNormalized: string;
  emailDisplay: string;
  saltHex: string;
  hashHex: string;
  source: Exclude<MasterConfigSource, 'unconfigured'>;
}

interface ActiveSession {
  email: string;
  role: 'master_reviewer';
  source: Exclude<MasterConfigSource, 'unconfigured'>;
  createdAt: number;
  expiresAt: number;
}

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const SCRYPT_KEYLEN = 64;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const activeSessions = new Map<string, ActiveSession>();
const loginAttemptsByIp = new Map<string, RateLimitEntry>();
let runtimeRecord: MasterCredentialsRecord | null = null;
let envRecordCache: { rawEmail: string; rawPassword: string; record: MasterCredentialsRecord } | null = null;

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, saltHex, SCRYPT_KEYLEN).toString('hex');
}

function createRecord(
  email: string,
  password: string,
  source: Exclude<MasterConfigSource, 'unconfigured'>
): MasterCredentialsRecord {
  const trimmedEmail = email.trim();
  const saltHex = crypto.randomBytes(16).toString('hex');
  const hashHex = hashPassword(password, saltHex);
  return {
    emailNormalized: trimmedEmail.toLowerCase(),
    emailDisplay: trimmedEmail,
    saltHex,
    hashHex,
    source,
  };
}

function getActiveCredentialsRecord(): MasterCredentialsRecord | null {
  const envEmail = (process.env.CAELIX_MASTER_EMAIL || '').trim();
  const envPassword = (process.env.CAELIX_MASTER_PASSWORD || '').trim();

  if (envEmail && envPassword && EMAIL_REGEX.test(envEmail)) {
    if (
      !envRecordCache ||
      envRecordCache.rawEmail !== envEmail ||
      envRecordCache.rawPassword !== envPassword
    ) {
      envRecordCache = {
        rawEmail: envEmail,
        rawPassword: envPassword,
        record: createRecord(envEmail, envPassword, 'env_secret'),
      };
    }
    return envRecordCache.record;
  }

  return runtimeRecord;
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a, 'utf8');
  const bBuf = Buffer.from(b, 'utf8');
  if (aBuf.length !== bBuf.length) {
    // Perform a dummy equal-length compare to reduce timing variance
    const padded = Buffer.alloc(aBuf.length);
    crypto.timingSafeEqual(aBuf, padded);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttemptsByIp.get(ip);
  if (!entry) return false;
  if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    loginAttemptsByIp.delete(ip);
    return false;
  }
  return entry.count >= RATE_LIMIT_MAX_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = loginAttemptsByIp.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    loginAttemptsByIp.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  loginAttemptsByIp.delete(ip);
}

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of activeSessions.entries()) {
    if (session.expiresAt <= now) {
      activeSessions.delete(token);
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

function issueSession(record: MasterCredentialsRecord): { token: string; session: ActiveSession } {
  pruneExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const session: ActiveSession = {
    email: record.emailDisplay,
    role: 'master_reviewer',
    source: record.source,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  activeSessions.set(token, session);
  return { token, session };
}

export function verifyMasterRequest(req: Request): ActiveSession | null {
  pruneExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) return null;
  const session = activeSessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    return null;
  }
  return session;
}

export function setupMasterAuthRoutes(app: Express): void {
  // Check whether master account is configured and whether current Bearer token is valid
  app.get('/api/auth/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    pruneExpiredSessions();

    const record = getActiveCredentialsRecord();
    const token = extractBearerToken(req);
    const session = token ? activeSessions.get(token) : undefined;
    const isAuthenticated = Boolean(session && session.expiresAt > Date.now());

    return res.json({
      configured: Boolean(record),
      source: record ? record.source : ('unconfigured' as MasterConfigSource),
      isAuthenticated,
      email: isAuthenticated && session ? session.email : null,
      role: isAuthenticated && session ? session.role : null,
    });
  });

  // One-time runtime setup when CAELIX_MASTER_EMAIL / CAELIX_MASTER_PASSWORD secrets are not yet configured
  app.post('/api/auth/setup', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');

    const existing = getActiveCredentialsRecord();
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Hoofdaccount is al geconfigureerd. Log in met je bestaande gegevens.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return res.status(400).json({
        success: false,
        error: 'Voer een geldig e-mailadres in / Please enter a valid email address.',
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        error: 'Wachtwoord moet tussen 8 en 128 tekens zijn / Password must be 8–128 characters.',
      });
    }

    runtimeRecord = createRecord(email, password, 'runtime_setup');
    const { token, session } = issueSession(runtimeRecord);

    return res.status(201).json({
      success: true,
      token,
      email: session.email,
      role: session.role,
      source: session.source,
    });
  });

  // Verify credentials on server and issue short-lived Bearer token
  app.post('/api/auth/login', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);

    if (isRateLimited(ip)) {
      return res.status(429).json({
        success: false,
        error: 'Te veel mislukte pogingen. Probeer het over 15 minuten opnieuw. / Too many failed attempts.',
      });
    }

    const record = getActiveCredentialsRecord();
    if (!record) {
      return res.status(503).json({
        success: false,
        error: 'Hoofdaccount nog niet ingesteld. Stel eerst het hoofdaccount in.',
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password || email.length > 254 || password.length > 128) {
      recordFailedAttempt(ip);
      return res.status(401).json({
        success: false,
        error: 'Ongeldige inloggegevens. / Invalid email or password.',
      });
    }

    const candidateHashHex = hashPassword(password, record.saltHex);
    const emailMatches = timingSafeStringEqual(email, record.emailNormalized);
    const passwordMatches = timingSafeHexEqual(candidateHashHex, record.hashHex);

    if (!emailMatches || !passwordMatches) {
      recordFailedAttempt(ip);
      return res.status(401).json({
        success: false,
        error: 'Ongeldige inloggegevens. / Invalid email or password.',
      });
    }

    clearFailedAttempts(ip);
    const { token, session } = issueSession(record);

    return res.json({
      success: true,
      token,
      email: session.email,
      role: session.role,
      source: session.source,
    });
  });

  // Revoke current Bearer token
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    return res.json({ success: true });
  });
}
