import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import { verifyMasterRequest } from './masterAuthServer.ts';

interface RegisteredDevice {
  deviceId: string;
  activatedAt: number;
}

interface PartnerLicenseRecord {
  id: string;
  codeHash: string;
  codePreview: string;
  boundEmailNormalized: string | null;
  boundEmailDisplay: string | null;
  holderName: string;
  organization: string;
  roleTitle: string;
  maxDevices: number;
  registeredDevices: RegisteredDevice[];
  revoked: boolean;
  createdAt: number;
  source: 'admin_issued' | 'env_secret';
}

interface ClaimedTrialRecord {
  emailNormalized: string;
  emailDisplay: string;
  startedAt: number;
  endsAt: number;
  durationDays: number;
  deviceId: string;
}

interface RateLimitEntry {
  count: number;
  windowStart: number;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEVICE_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
const MAX_DEVICES_PER_LICENSE = 2;
const TRIAL_DURATION_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 12;

const licensesById = new Map<string, PartnerLicenseRecord>();
const claimedTrialsByEmail = new Map<string, ClaimedTrialRecord>();
const attemptsByIp = new Map<string, RateLimitEntry>();
let syncedEnvCodesRaw = '';

function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

function hashCode(normalizedCode: string): string {
  return crypto.createHash('sha256').update(normalizedCode, 'utf8').digest('hex');
}

function timingSafeHexEqual(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

function maskCodePreview(normalizedCode: string): string {
  if (normalizedCode.length <= 8) return '••••';
  return `${normalizedCode.slice(0, 10)}-••••-${normalizedCode.slice(-4)}`;
}

function generatePartnerCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(12);
  let chars = '';
  for (let i = 0; i < 12; i++) {
    chars += alphabet[bytes[i] % alphabet.length];
  }
  return `CAELIX-PRO-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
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
  const entry = attemptsByIp.get(ip);
  if (!entry) return false;
  if (now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    attemptsByIp.delete(ip);
    return false;
  }
  return entry.count >= RATE_LIMIT_MAX_ATTEMPTS;
}

function recordAttempt(ip: string): void {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    attemptsByIp.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
}

function syncEnvPartnerCodes(): void {
  const raw = (process.env.CAELIX_PARTNER_CODES || '').trim();
  if (raw === syncedEnvCodesRaw) return;
  syncedEnvCodesRaw = raw;
  if (!raw) return;

  const entries = raw
    .split(',')
    .map((item) => normalizeCode(item))
    .filter((item) => item.length >= 8 && item.length <= 64);

  for (const code of entries) {
    const codeHash = hashCode(code);
    const alreadyExists = Array.from(licensesById.values()).some((rec) =>
      timingSafeHexEqual(rec.codeHash, codeHash)
    );
    if (!alreadyExists) {
      const id = `env_${crypto.createHash('sha256').update(codeHash).digest('hex').slice(0, 12)}`;
      licensesById.set(id, {
        id,
        codeHash,
        codePreview: maskCodePreview(code),
        boundEmailNormalized: null,
        boundEmailDisplay: null,
        holderName: 'Partner / Leverancier',
        organization: 'Caelix Partnernetwerk',
        roleTitle: 'Partner',
        maxDevices: MAX_DEVICES_PER_LICENSE,
        registeredDevices: [],
        revoked: false,
        createdAt: Date.now(),
        source: 'env_secret',
      });
    }
  }
}

function findLicenseByCode(normalizedCode: string): PartnerLicenseRecord | null {
  syncEnvPartnerCodes();
  const candidateHash = hashCode(normalizedCode);
  let matched: PartnerLicenseRecord | null = null;
  for (const record of licensesById.values()) {
    if (timingSafeHexEqual(record.codeHash, candidateHash)) {
      matched = record;
    }
  }
  return matched;
}

export function setupPartnerLicenseRoutes(app: Express): void {
  // Public: Activate a partner/supplier/contact Professional license code (1x code, max 2 devices under same email)
  app.post('/api/licenses/activate', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return res.status(429).json({
        success: false,
        error: 'Te veel pogingen. Probeer het over 15 minuten opnieuw.',
      });
    }

    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId.trim() : '';

    const normalizedCode = normalizeCode(rawCode);
    const emailNormalized = rawEmail.toLowerCase();

    if (normalizedCode.length < 8 || normalizedCode.length > 64) {
      recordAttempt(ip);
      return res.status(400).json({
        success: false,
        error: 'Voer een geldige licentiecode in.',
      });
    }
    if (!EMAIL_REGEX.test(rawEmail) || rawEmail.length > 254) {
      recordAttempt(ip);
      return res.status(400).json({
        success: false,
        error: 'Voer het geregistreerde e-mailadres in waarmee deze licentie is aangevraagd.',
      });
    }
    if (!DEVICE_ID_REGEX.test(deviceId)) {
      return res.status(400).json({
        success: false,
        error: 'Ongeldige apparaat-identificatie. Vernieuw de app en probeer opnieuw.',
      });
    }

    const license = findLicenseByCode(normalizedCode);
    if (!license || license.revoked) {
      recordAttempt(ip);
      return res.status(401).json({
        success: false,
        error: 'Licentiecode is ongeldig of ingetrokken. Vraag een code aan via caelixintel@gmail.com.',
      });
    }

    // Bind email on first activation if env code had no pre-bound email; otherwise enforce exact email match
    if (license.boundEmailNormalized && license.boundEmailNormalized !== emailNormalized) {
      recordAttempt(ip);
      return res.status(403).json({
        success: false,
        error: 'Deze licentiecode is gekoppeld aan een ander e-mailadres en is eenmalig geldig onder hetzelfde e-mailadres.',
      });
    }

    if (!license.boundEmailNormalized) {
      license.boundEmailNormalized = emailNormalized;
      license.boundEmailDisplay = rawEmail;
    }

    // Enforce max 2 distinct devices registered under the same email address
    const alreadyRegistered = license.registeredDevices.some((d) => d.deviceId === deviceId);
    if (!alreadyRegistered) {
      if (license.registeredDevices.length >= license.maxDevices) {
        return res.status(403).json({
          success: false,
          error: `Apparaatlimiet bereikt (${license.registeredDevices.length}/${license.maxDevices} apparaten). Deze licentiecode is eenmalig geldig voor maximaal 2 apparaten onder hetzelfde e-mailadres.`,
        });
      }
      license.registeredDevices.push({
        deviceId,
        activatedAt: Date.now(),
      });
    }

    return res.json({
      success: true,
      license: {
        id: license.id,
        codePreview: license.codePreview,
        email: license.boundEmailDisplay || rawEmail,
        holderName: license.holderName,
        organization: license.organization,
        roleTitle: license.roleTitle,
        devicesUsed: license.registeredDevices.length,
        maxDevices: license.maxDevices,
        tier: 'professional',
        activatedAt: Date.now(),
      },
    });
  });

  // Public: Claim one-time 14-day full free trial (Basis + Standaard + Professional) per registered email
  app.post('/api/licenses/trial/claim', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return res.status(429).json({
        success: false,
        error: 'Te veel pogingen. Probeer het over 15 minuten opnieuw.',
      });
    }

    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId.trim() : '';
    const emailNormalized = rawEmail.toLowerCase();

    if (!EMAIL_REGEX.test(rawEmail) || rawEmail.length > 254) {
      recordAttempt(ip);
      return res.status(400).json({
        success: false,
        error: 'Voer een geldig e-mailadres in om je eenmalige 14-dagen proefperiode te starten.',
      });
    }
    if (!DEVICE_ID_REGEX.test(deviceId)) {
      return res.status(400).json({
        success: false,
        error: 'Ongeldige apparaat-identificatie.',
      });
    }

    const existing = claimedTrialsByEmail.get(emailNormalized);
    const now = Date.now();
    if (existing) {
      if (existing.endsAt > now) {
        return res.json({
          success: true,
          alreadyActive: true,
          trial: {
            email: existing.emailDisplay,
            startedAt: existing.startedAt,
            endsAt: existing.endsAt,
            durationDays: existing.durationDays,
          },
        });
      }
      return res.status(409).json({
        success: false,
        error:
          'De eenmalige 14-dagen gratis proefperiode is al eerder gebruikt voor dit e-mailadres. Na de proefperiode geldt het Basis-abonnement (€ 2,99/mnd) of een gekozen pakket via Google Play Store.',
      });
    }

    const record: ClaimedTrialRecord = {
      emailNormalized,
      emailDisplay: rawEmail,
      startedAt: now,
      endsAt: now + TRIAL_DURATION_DAYS * MS_PER_DAY,
      durationDays: TRIAL_DURATION_DAYS,
      deviceId,
    };
    claimedTrialsByEmail.set(emailNormalized, record);

    return res.status(201).json({
      success: true,
      alreadyActive: false,
      trial: {
        email: record.emailDisplay,
        startedAt: record.startedAt,
        endsAt: record.endsAt,
        durationDays: record.durationDays,
      },
    });
  });

  // Master Admin Protected: List all issued partner licenses
  app.get('/api/licenses/admin/list', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = verifyMasterRequest(req);
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Beheerderstoegang vereist. Log eerst in met het hoofdaccount.',
      });
    }

    syncEnvPartnerCodes();
    const licenses = Array.from(licensesById.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((rec) => ({
        id: rec.id,
        codePreview: rec.codePreview,
        email: rec.boundEmailDisplay || 'Nog niet gekoppeld',
        holderName: rec.holderName,
        organization: rec.organization,
        roleTitle: rec.roleTitle,
        devicesUsed: rec.registeredDevices.length,
        maxDevices: rec.maxDevices,
        revoked: rec.revoked,
        createdAt: rec.createdAt,
        source: rec.source,
      }));

    return res.json({ success: true, licenses });
  });

  // Master Admin Protected: Issue a new partner/contact/supplier Professional license code (max 2 devices)
  app.post('/api/licenses/admin/issue', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = verifyMasterRequest(req);
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Beheerderstoegang vereist. Log eerst in met het hoofdaccount.',
      });
    }

    const holderName = typeof req.body?.holderName === 'string' ? req.body.holderName.trim() : '';
    const organization = typeof req.body?.organization === 'string' ? req.body.organization.trim() : '';
    const roleTitle = typeof req.body?.roleTitle === 'string' ? req.body.roleTitle.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';

    if (holderName.length < 2 || holderName.length > 120) {
      return res.status(400).json({ success: false, error: 'Vul een geldige voor- en achternaam in.' });
    }
    if (organization.length < 2 || organization.length > 120) {
      return res.status(400).json({ success: false, error: 'Vul de naam van de organisatie in.' });
    }
    if (roleTitle.length < 2 || roleTitle.length > 100) {
      return res.status(400).json({ success: false, error: 'Vul de functie van de aanvrager in.' });
    }
    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return res.status(400).json({ success: false, error: 'Vul een geldig e-mailadres van de partner in.' });
    }

    const plaintextCode = generatePartnerCode();
    const id = `lic_${crypto.randomBytes(8).toString('hex')}`;
    const record: PartnerLicenseRecord = {
      id,
      codeHash: hashCode(normalizeCode(plaintextCode)),
      codePreview: maskCodePreview(plaintextCode),
      boundEmailNormalized: email.toLowerCase(),
      boundEmailDisplay: email,
      holderName,
      organization,
      roleTitle,
      maxDevices: MAX_DEVICES_PER_LICENSE,
      registeredDevices: [],
      revoked: false,
      createdAt: Date.now(),
      source: 'admin_issued',
    };
    licensesById.set(id, record);

    return res.status(201).json({
      success: true,
      code: plaintextCode,
      license: {
        id: record.id,
        codePreview: record.codePreview,
        email: record.boundEmailDisplay,
        holderName: record.holderName,
        organization: record.organization,
        roleTitle: record.roleTitle,
        devicesUsed: 0,
        maxDevices: record.maxDevices,
        revoked: false,
        createdAt: record.createdAt,
        source: record.source,
      },
    });
  });

  // Master Admin Protected: Revoke an issued partner license code
  app.post('/api/licenses/admin/revoke', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const session = verifyMasterRequest(req);
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Beheerderstoegang vereist. Log eerst in met het hoofdaccount.',
      });
    }

    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    const record = licensesById.get(id);
    if (!record) {
      return res.status(404).json({ success: false, error: 'Licentie niet gevonden.' });
    }
    record.revoked = true;
    return res.json({ success: true, id: record.id });
  });
}
