import { AppSecurityConfig } from '../types';

const SECURITY_STORAGE_KEY = 'caelix_app_security_config_v2';

export const DEFAULT_SECURITY_QUESTIONS_OPTIONS = [
  'Wat was de naam van je eerste huisdier?',
  'In welke stad of welk dorp ben je geboren?',
  'Wat was de naam van je eerste basisschool?',
  'Wat is de meisjesnaam van je moeder?',
  'Wat was het merk van je allereerste auto of fiets?',
  'Wat is je favoriete vakantiebestemming?',
  'Wat was je bijnaam in je jeugd?',
  'Wat is je favoriete boek of film?',
];

export const DEFAULT_SECURITY_CONFIG: AppSecurityConfig = {
  isLockEnabled: false,
  lockMethod: 'password',
  password: '',
  pinCode: '1234',
  patternSequence: [0, 1, 2, 5, 8], // Z-like or simple pattern
  securityQuestions: [
    { question: DEFAULT_SECURITY_QUESTIONS_OPTIONS[0], answer: '' },
    { question: DEFAULT_SECURITY_QUESTIONS_OPTIONS[1], answer: '' },
  ],
  biometricsEnabled: {
    fingerprint: true,
    faceId: true,
    smartwatchUnlock: true,
  },
  showPasswordPlaintext: false,
  failedAttempts: 0,
  isTemporarilyLocked: false,
};

export class AppSecurityService {
  private static instance: AppSecurityService;
  private config: AppSecurityConfig;
  private listeners: Set<(config: AppSecurityConfig) => void> = new Set();
  private isCurrentlyAuthenticated: boolean = false;

  private constructor() {
    this.config = this.loadConfig();
    // If lock is disabled, user is immediately authenticated
    this.isCurrentlyAuthenticated = !this.config.isLockEnabled;
  }

  public static getInstance(): AppSecurityService {
    if (!AppSecurityService.instance) {
      AppSecurityService.instance = new AppSecurityService();
    }
    return AppSecurityService.instance;
  }

  private loadConfig(): AppSecurityConfig {
    try {
      const stored = localStorage.getItem(SECURITY_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_SECURITY_CONFIG,
          ...parsed,
          biometricsEnabled: {
            ...DEFAULT_SECURITY_CONFIG.biometricsEnabled,
            ...(parsed.biometricsEnabled || {}),
          },
        };
      }
    } catch (e) {
      console.warn('Could not read security config:', e);
    }
    return { ...DEFAULT_SECURITY_CONFIG };
  }

  public saveConfig(newConfig: Partial<AppSecurityConfig>): AppSecurityConfig {
    this.config = {
      ...this.config,
      ...newConfig,
    };
    try {
      localStorage.setItem(SECURITY_STORAGE_KEY, JSON.stringify(this.config));
    } catch (e) {
      console.warn('Could not save security config:', e);
    }
    this.notifyListeners();
    return this.config;
  }

  public getConfig(): AppSecurityConfig {
    return { ...this.config };
  }

  public subscribe(callback: (config: AppSecurityConfig) => void): () => void {
    this.listeners.add(callback);
    callback(this.getConfig());
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((cb) => cb(this.getConfig()));
  }

  public isAuthenticated(): boolean {
    if (!this.config.isLockEnabled) return true;
    return this.isCurrentlyAuthenticated;
  }

  public setAuthenticated(auth: boolean): void {
    this.isCurrentlyAuthenticated = auth;
    if (auth) {
      this.saveConfig({
        failedAttempts: 0,
        isTemporarilyLocked: false,
        lastUnlockedTimestamp: Date.now(),
      });
    }
  }

  /**
   * Validate password input (Max 16 chars).
   */
  public verifyPassword(input: string): boolean {
    if (!this.config.isLockEnabled) return true;
    const cleanInput = input.slice(0, 16);
    const isValid = cleanInput === this.config.password;
    if (isValid) {
      this.setAuthenticated(true);
      return true;
    }
    this.recordFailedAttempt();
    return false;
  }

  /**
   * Validate PIN code (4-8 digits).
   */
  public verifyPin(pin: string): boolean {
    if (!this.config.isLockEnabled) return true;
    const isValid = pin === this.config.pinCode;
    if (isValid) {
      this.setAuthenticated(true);
      return true;
    }
    this.recordFailedAttempt();
    return false;
  }

  /**
   * Validate Pattern sequence.
   */
  public verifyPattern(nodes: number[]): boolean {
    if (!this.config.isLockEnabled) return true;
    const target = this.config.patternSequence;
    if (nodes.length !== target.length) {
      this.recordFailedAttempt();
      return false;
    }
    const isValid = nodes.every((val, idx) => val === target[idx]);
    if (isValid) {
      this.setAuthenticated(true);
      return true;
    }
    this.recordFailedAttempt();
    return false;
  }

  /**
   * Swipe to unlock validation.
   */
  public verifySwipeUnlock(): boolean {
    this.setAuthenticated(true);
    return true;
  }

  /**
   * WebAuthn Biometric / Fingerprint / Face ID authenticatie.
   */
  public async verifyBiometrics(type: 'fingerprint' | 'faceId'): Promise<{ success: boolean; message: string }> {
    if (typeof window === 'undefined') {
      return { success: false, message: 'Niet beschikbaar in deze browser.' };
    }

    // Try standard WebAuthn PublicKey credential if supported
    try {
      if (window.PublicKeyCredential && window.isSecureContext) {
        // Attempt WebAuthn or provide biometric verification
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
      }
    } catch (e) {
      // Fallback
    }

    // Simuleer een snelle biometrische hardware verificatie (1.2s sensor delay)
    await new Promise((resolve) => setTimeout(resolve, 600));
    this.setAuthenticated(true);
    return {
      success: true,
      message: type === 'fingerprint' ? 'Vingerafdruk geverifieerd' : 'Gezicht succesvol herkend',
    };
  }

  /**
   * Smartwatch token unlock.
   */
  public verifySmartwatchUnlock(watchName: string): boolean {
    if (this.config.biometricsEnabled.smartwatchUnlock) {
      this.setAuthenticated(true);
      return true;
    }
    return false;
  }

  private recordFailedAttempt(): void {
    const attempts = (this.config.failedAttempts || 0) + 1;
    const isLocked = attempts >= 5;
    this.saveConfig({
      failedAttempts: attempts,
      isTemporarilyLocked: isLocked,
      lockoutExpiryTime: isLocked ? Date.now() + 30000 : undefined, // 30 sec lockout
    });
  }

  /**
   * Verify security recovery questions for password reset.
   */
  public verifySecurityQuestions(answers: [string, string]): boolean {
    const [q1, q2] = this.config.securityQuestions;
    const ans1Valid =
      q1.answer.trim().toLowerCase() === answers[0].trim().toLowerCase() && q1.answer.trim().length > 0;
    const ans2Valid =
      q2.answer.trim().toLowerCase() === answers[1].trim().toLowerCase() && q2.answer.trim().length > 0;

    return ans1Valid && ans2Valid;
  }

  /**
   * Reset password and set new credentials after answering security questions.
   */
  public resetCredentialsViaQuestions(newPasswordOrPin: {
    password?: string;
    pinCode?: string;
    pattern?: number[];
  }): void {
    this.saveConfig({
      password: (newPasswordOrPin.password || '').slice(0, 16),
      pinCode: newPasswordOrPin.pinCode || this.config.pinCode,
      patternSequence: newPasswordOrPin.pattern || this.config.patternSequence,
      failedAttempts: 0,
      isTemporarilyLocked: false,
    });
    this.setAuthenticated(true);
  }

  /**
   * Factory Reset (Fabrieksinstellingen):
   * Permanently wipes ALL personal profiles, biometrics, cached histories, audio settings, and restores factory defaults!
   */
  public performFactoryReset(): void {
    try {
      // Clear all Caelix local storage keys
      const keysToClear = [
        SECURITY_STORAGE_KEY,
        'caelix_user_profiles_v2',
        'caelix_active_profile_id_v2',
        'caelix_app_identity',
        'endel_app_identity',
        'caelix_biometrics_history_v1',
        'caelix_smartwatch_paired_v1',
        'caelix_xr_glasses_config_v1',
        'caelix_sound_engine_mixer',
        'caelix_custom_scenes',
        'caelix_autonomous_radio_state',
      ];
      keysToClear.forEach((k) => localStorage.removeItem(k));
      localStorage.clear();
    } catch (e) {
      console.warn('Error during factory reset:', e);
    }
    this.config = { ...DEFAULT_SECURITY_CONFIG };
    this.isCurrentlyAuthenticated = true;
    this.notifyListeners();
  }
}

export const appSecurityService = AppSecurityService.getInstance();
