import { subscriptionTierService } from './subscriptionTierService';

export type MasterConfigSource = 'env_secret' | 'runtime_setup' | 'unconfigured';

export interface MasterAuthState {
  isLoading: boolean;
  configured: boolean;
  source: MasterConfigSource;
  isAuthenticated: boolean;
  email: string | null;
  role: 'master_reviewer' | null;
}

type AuthSubscriber = (state: MasterAuthState) => void;

class MasterAuthService {
  private static instance: MasterAuthService;

  // Bearer token is intentionally kept strictly in JS memory (never localStorage)
  private bearerToken: string | null = null;

  private state: MasterAuthState = {
    isLoading: true,
    configured: false,
    source: 'unconfigured',
    isAuthenticated: false,
    email: null,
    role: null,
  };

  private subscribers: Set<AuthSubscriber> = new Set();

  private constructor() {}

  public static getInstance(): MasterAuthService {
    if (!MasterAuthService.instance) {
      MasterAuthService.instance = new MasterAuthService();
    }
    return MasterAuthService.instance;
  }

  public getState(): MasterAuthState {
    return { ...this.state };
  }

  public getAuthHeaders(): Record<string, string> {
    if (!this.bearerToken) return {};
    return { Authorization: `Bearer ${this.bearerToken}` };
  }

  public subscribe(cb: AuthSubscriber): () => void {
    this.subscribers.add(cb);
    cb(this.getState());
    return () => {
      this.subscribers.delete(cb);
    };
  }

  private updateState(next: Partial<MasterAuthState>) {
    this.state = { ...this.state, ...next };
    subscriptionTierService.setMasterAccountActive(this.state.isAuthenticated);
    const snapshot = this.getState();
    this.subscribers.forEach((cb) => {
      try {
        cb(snapshot);
      } catch {
        // ignore subscriber errors
      }
    });
  }

  public async refreshStatus(): Promise<MasterAuthState> {
    try {
      const headers: Record<string, string> = {};
      if (this.bearerToken) {
        headers.Authorization = `Bearer ${this.bearerToken}`;
      }
      const res = await fetch('/api/auth/status', {
        method: 'GET',
        headers,
        cache: 'no-store',
      });
      if (!res.ok) {
        this.updateState({ isLoading: false });
        return this.getState();
      }
      const data = await res.json();
      if (!data.isAuthenticated) {
        this.bearerToken = null;
      }
      this.updateState({
        isLoading: false,
        configured: Boolean(data.configured),
        source: data.source || 'unconfigured',
        isAuthenticated: Boolean(data.isAuthenticated),
        email: data.email || null,
        role: data.role || null,
      });
    } catch {
      this.updateState({ isLoading: false });
    }
    return this.getState();
  }

  public async setupMasterAccount(
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Instellen mislukt. Controleer de invoer.',
        };
      }
      this.bearerToken = typeof data.token === 'string' ? data.token : null;
      this.updateState({
        isLoading: false,
        configured: true,
        source: data.source || 'runtime_setup',
        isAuthenticated: true,
        email: data.email || email.trim(),
        role: data.role || 'master_reviewer',
      });
      return { success: true };
    } catch {
      return {
        success: false,
        error: 'Geen verbinding met de server. Probeer het opnieuw.',
      };
    }
  }

  public async login(
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return {
          success: false,
          error: data.error || 'Ongeldige inloggegevens. / Invalid email or password.',
        };
      }
      this.bearerToken = typeof data.token === 'string' ? data.token : null;
      this.updateState({
        isLoading: false,
        configured: true,
        source: data.source || 'env_secret',
        isAuthenticated: true,
        email: data.email || email.trim(),
        role: data.role || 'master_reviewer',
      });
      return { success: true };
    } catch {
      return {
        success: false,
        error: 'Geen verbinding met de server. Probeer het opnieuw.',
      };
    }
  }

  public async logout(): Promise<void> {
    const token = this.bearerToken;
    this.bearerToken = null;
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch {
      // always clear client state even if network fails
    }
    this.updateState({
      isAuthenticated: false,
      email: null,
      role: null,
    });
  }
}

export const masterAuthService = MasterAuthService.getInstance();
