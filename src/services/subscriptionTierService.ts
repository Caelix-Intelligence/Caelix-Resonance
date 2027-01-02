import {
  ActiveAppAccessMode,
  LocalTrialStatus,
  PartnerLicenseStatus,
  SubscriptionTier,
  SubscriptionTierDefinition,
} from '../types/subscription';

const STORAGE_KEY = 'caelix_subscription_mode_v1';
const TRIAL_STORAGE_KEY = 'caelix_local_trial_state_v2';
const DEVICE_ID_STORAGE_KEY = 'caelix_device_id_v1';
const PARTNER_LICENSE_STORAGE_KEY = 'caelix_partner_license_v1';

const TRIAL_DURATION_DAYS = 14;
const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export const CORE_BASIS_SOUNDSCAPE_IDS = ['relax', 'focus', 'sleep', 'move'];

export const BASIS_MENU_ITEM_IDS = [
  'profile',
  'securitySettings',
  'lockApp',
  'language',
  'appInfo',
  'privacy',
  'subscription',
  'subscriptions',
  'pro',
  'masterAccount',
];

export const STANDAARD_MENU_ITEM_IDS = [
  ...BASIS_MENU_ITEM_IDS,
  'theme',
  'timer',
  'settings',
  'batterySaver',
];

export const SUBSCRIPTION_TIERS: Record<SubscriptionTier, SubscriptionTierDefinition> = {
  basis: {
    id: 'basis',
    name: 'Basis',
    tagline: 'De 4 essentiële soundscapes & basis-profielbeheer',
    badgeLabel: 'Basis',
    price: '€ 1,99',
    priceAmount: 1.99,
    regularPrice: '€ 2,99',
    regularPriceAmount: 2.99,
    promoLabel: 'Tijdelijk introductietarief (daarna € 2,99/mnd)',
    vatNotice: 'incl. 21% Nederlandse btw',
    billingPeriod: 'per maand',
    trialInfo: '14 dagen gratis proef (Basis, Standaard & Professional)',
    trialDays: 14,
    description:
      'Tijdelijk € 1,99 per maand (daarna € 2,99 per maand incl. 21% btw). Inclusief een eenmalige gratis proefperiode van 14 dagen met toegang tot Basis, Standaard en Professional op je geregistreerde e-mailadres. Na 14 dagen valt het abonnement automatisch terug op Basis (€ 2,99/mnd), tenzij je uiterlijk binnen 24 uur vóór afloop verlengt of opzegt via Google Play Store.',
    soundscapesSummary: '4 kern-soundscapes (Rust, Focus, Slaap, Beweging)',
    features: [
      'Tijdelijk € 1,99/mnd (daarna € 2,99/mnd incl. 21% btw)',
      '14 dagen gratis proef incl. Basis, Standaard & Professional',
      'Eenmalig geldig onder je geregistreerde e-mailadres',
      '4 Kern Soundscapes: Rust, Focus, Slaap, Beweging',
      'Gebruikersprofiel, taalkeuze & lokale privacy-instellingen',
      'Lokale app-vergrendeling (Pincode/Biometrie) & App Info',
    ],
    excludedFeatures: [
      'Overige soundscapes & Solfeggio frequenties (na proefperiode)',
      '24/7 Autonoom Radio & Live Streaming Deck (na proefperiode)',
      'Synchronized Listening (Samen Luisteren)',
      'Videomodule, AI Geluidsplan & Wearables',
    ],
  },
  standaard: {
    id: 'standaard',
    name: 'Standaard',
    tagline: 'Uitgebreide soundscape-collectie met 5 tracks per categorie',
    badgeLabel: 'Standaard',
    price: '€ 7,99',
    priceAmount: 7.99,
    vatNotice: 'incl. 21% Nederlandse btw',
    billingPeriod: 'per maand',
    description:
      'Alle mogelijkheden van Basis, uitgebreid met 5 zorgvuldig geselecteerde soundscapes per hoofdcategorie (Rust, Focus, Slaap, Beweging) plus thema-, timer- en mixerinstellingen. € 7,99 per maand incl. 21% Nederlandse btw.',
    soundscapesSummary: '20 soundscapes (5 per categorie: Rust, Focus, Slaap, Beweging)',
    features: [
      '€ 7,99 per maand incl. 21% Nederlandse btw',
      'Alles uit het Basis-abonnement',
      '5 Soundscapes voor Rust & Ontspanning',
      '5 Soundscapes voor Focus & Concentratie',
      '5 Soundscapes voor Slaap & Nachtrust',
      '5 Soundscapes voor Beweging & Activiteit',
      'Sound Engine mixer, thema & slaaptimer',
    ],
    excludedFeatures: [
      'Volledige bibliotheek & Caelix Opus/FLAC albums',
      '24/7 Autonoom Radio & Live Sensor Detectie',
      'Synchronized Listening (Groepssessies & Intervisie)',
      'Welzijnsdashboard & Geavanceerde Hardware',
    ],
  },
  professional: {
    id: 'professional',
    name: 'Professional',
    tagline: 'Onbeperkte toegang tot alle modules, radio, sync & AI-engines',
    badgeLabel: 'PRO',
    price: '€ 17,99',
    priceAmount: 17.99,
    vatNotice: 'incl. 21% Nederlandse btw',
    billingPeriod: 'per maand',
    isPopular: true,
    description:
      'De complete Caelix Resonance suite zonder enige beperking voor € 17,99 per maand incl. 21% Nederlandse btw. Gratis onbeperkt beschikbaar voor partners, bekenden en leveranciers via een goedgekeurde licentiecode (max. 2 apparaten onder hetzelfde e-mailadres).',
    soundscapesSummary: 'Onbeperkt: Alle soundscapes, scenario’s, albums & 24/7 live radio',
    features: [
      '€ 17,99 per maand incl. 21% Nederlandse btw',
      'Gratis voor partners, bekenden & leveranciers via licentiecode',
      'Alle 35+ soundscapes, Solfeggio frequenties & natuur-biomen',
      '14 Caelix Scenarios & 15 Opus Stems Albums',
      '24/7 Autonoom Radio & Live Streaming Deck',
      'Synchronized Listening (Samen Luisteren / Intervisie)',
      'Welzijnsdashboard, AI Geluidsplan & Geavanceerde Hardware',
    ],
  },
};

type SubscriptionSubscriber = (mode: ActiveAppAccessMode) => void;

interface StoredTrialState {
  startedAt: number | null;
  endsAt: number | null;
  durationDays: number;
  registeredEmail: string | null;
}

function generateLocalDeviceId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `dev_${crypto.randomUUID().replace(/-/g, '')}`;
    }
  } catch {}
  return `dev_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

class SubscriptionTierService {
  private static instance: SubscriptionTierService;
  private activeMode: ActiveAppAccessMode = 'basis';
  private masterAccountActive: boolean = false;
  private partnerLicense: PartnerLicenseStatus | null = null;
  private deviceId: string = '';
  private trialState: StoredTrialState = {
    startedAt: null,
    endsAt: null,
    durationDays: TRIAL_DURATION_DAYS,
    registeredEmail: null,
  };
  private subscribers: Set<SubscriptionSubscriber> = new Set();

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): SubscriptionTierService {
    if (!SubscriptionTierService.instance) {
      SubscriptionTierService.instance = new SubscriptionTierService();
    }
    return SubscriptionTierService.instance;
  }

  private loadFromStorage() {
    try {
      let storedDeviceId = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
      if (!storedDeviceId || storedDeviceId.length < 8) {
        storedDeviceId = generateLocalDeviceId();
        localStorage.setItem(DEVICE_ID_STORAGE_KEY, storedDeviceId);
      }
      this.deviceId = storedDeviceId;

      const rawPartner = localStorage.getItem(PARTNER_LICENSE_STORAGE_KEY);
      if (rawPartner) {
        const parsed = JSON.parse(rawPartner) as PartnerLicenseStatus;
        if (parsed && parsed.id && parsed.email && parsed.tier === 'professional') {
          this.partnerLicense = parsed;
        }
      }

      const rawTrial = localStorage.getItem(TRIAL_STORAGE_KEY);
      if (rawTrial) {
        const parsed = JSON.parse(rawTrial);
        if (parsed && (typeof parsed.startedAt === 'number' || parsed.startedAt === null)) {
          this.trialState = {
            startedAt: parsed.startedAt,
            endsAt: typeof parsed.endsAt === 'number' ? parsed.endsAt : null,
            durationDays: typeof parsed.durationDays === 'number' ? parsed.durationDays : TRIAL_DURATION_DAYS,
            registeredEmail: typeof parsed.registeredEmail === 'string' ? parsed.registeredEmail : null,
          };
        }
      }

      this.recomputeEffectiveMode();
    } catch {
      this.activeMode = 'basis';
    }
  }

  private saveTrialState() {
    try {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(this.trialState));
    } catch {}
  }

  private savePartnerLicense() {
    try {
      if (this.partnerLicense) {
        localStorage.setItem(PARTNER_LICENSE_STORAGE_KEY, JSON.stringify(this.partnerLicense));
      } else {
        localStorage.removeItem(PARTNER_LICENSE_STORAGE_KEY);
      }
    } catch {}
  }

  private recomputeEffectiveMode() {
    if (this.masterAccountActive) {
      return; // Master account controls activeMode directly
    }
    if (this.partnerLicense) {
      this.activeMode = 'professional';
      return;
    }
    // After 14-day trial expires (or before claiming), base tier is Basis
    this.activeMode = 'basis';
    try {
      localStorage.setItem(STORAGE_KEY, 'basis');
    } catch {}
  }

  public getDeviceId(): string {
    return this.deviceId;
  }

  public getPartnerLicense(): PartnerLicenseStatus | null {
    return this.partnerLicense ? { ...this.partnerLicense } : null;
  }

  public hasPartnerLicense(): boolean {
    return Boolean(this.partnerLicense);
  }

  public isMasterAccountActive(): boolean {
    return this.masterAccountActive;
  }

  public setMasterAccountActive(enabled: boolean) {
    const changed = this.masterAccountActive !== enabled;
    this.masterAccountActive = enabled;
    if (enabled) {
      this.activeMode = 'professional';
    } else if (changed) {
      this.recomputeEffectiveMode();
    }
    this.notify();
  }

  public getActiveMode(): ActiveAppAccessMode {
    return this.activeMode;
  }

  public setActiveMode(mode: ActiveAppAccessMode) {
    // Only authenticated master account can switch freely to elevated/beta test modes
    if (!this.masterAccountActive && mode !== 'basis') {
      return;
    }
    this.activeMode = mode;
    if (!this.masterAccountActive) {
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {}
    }
    this.notify();
  }

  public async activatePartnerLicense(
    code: string,
    email: string
  ): Promise<{ success: boolean; error?: string; license?: PartnerLicenseStatus }> {
    try {
      const res = await fetch('/api/licenses/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          email: email.trim(),
          deviceId: this.deviceId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.license) {
        return {
          success: false,
          error: data.error || 'Activeren van licentiecode mislukt. Controleer code en e-mailadres.',
        };
      }

      this.partnerLicense = data.license as PartnerLicenseStatus;
      this.savePartnerLicense();
      this.recomputeEffectiveMode();
      this.notify();
      return { success: true, license: this.getPartnerLicense()! };
    } catch {
      return {
        success: false,
        error: 'Geen verbinding met de licentieserver. Probeer het later opnieuw.',
      };
    }
  }

  public deactivatePartnerLicense() {
    this.partnerLicense = null;
    this.savePartnerLicense();
    this.recomputeEffectiveMode();
    this.notify();
  }

  public async claimRegisteredFreeTrial(
    email: string
  ): Promise<{ success: boolean; error?: string; alreadyActive?: boolean }> {
    try {
      const res = await fetch('/api/licenses/trial/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          deviceId: this.deviceId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.trial) {
        return {
          success: false,
          error: data.error || 'Kan de eenmalige 14-dagen proefperiode niet starten.',
        };
      }

      this.trialState = {
        startedAt: data.trial.startedAt,
        endsAt: data.trial.endsAt,
        durationDays: data.trial.durationDays || TRIAL_DURATION_DAYS,
        registeredEmail: data.trial.email,
      };
      this.saveTrialState();
      this.recomputeEffectiveMode();
      this.notify();
      return { success: true, alreadyActive: Boolean(data.alreadyActive) };
    } catch {
      return {
        success: false,
        error: 'Geen verbinding met de server. Probeer het opnieuw.',
      };
    }
  }

  public resetTrialForDemo() {
    if (!this.masterAccountActive) return;
    this.trialState = {
      startedAt: null,
      endsAt: null,
      durationDays: TRIAL_DURATION_DAYS,
      registeredEmail: null,
    };
    this.saveTrialState();
    this.recomputeEffectiveMode();
    this.notify();
  }

  public getTrialStatus(): LocalTrialStatus {
    const durationDays = this.trialState.durationDays || TRIAL_DURATION_DAYS;
    if (!this.trialState.startedAt) {
      return {
        hasStarted: false,
        isActive: false,
        isExpired: false,
        startedAt: null,
        endsAt: null,
        daysRemaining: durationDays,
        hoursRemaining: 0,
        percentRemaining: 100,
        durationDays,
        registeredEmail: this.trialState.registeredEmail,
        includesAllTiers: true,
      };
    }

    const totalMs = durationDays * MS_PER_DAY;
    const endsAt = this.trialState.endsAt || this.trialState.startedAt + totalMs;
    const remainingMs = Math.max(0, endsAt - Date.now());
    const isExpired = remainingMs <= 0;
    const daysRemaining = Math.floor(remainingMs / MS_PER_DAY);
    const hoursRemaining = Math.floor((remainingMs % MS_PER_DAY) / MS_PER_HOUR);
    const percentRemaining = Math.max(0, Math.min(100, Math.round((remainingMs / totalMs) * 100)));

    return {
      hasStarted: true,
      isActive: !isExpired,
      isExpired,
      startedAt: this.trialState.startedAt,
      endsAt,
      daysRemaining,
      hoursRemaining,
      percentRemaining,
      durationDays,
      registeredEmail: this.trialState.registeredEmail,
      includesAllTiers: true,
    };
  }

  private hasFullTrialAccess(): boolean {
    // Active 14-day registered trial unlocks Basis, Standaard & Professional;
    // when Master admin explicitly tests Basis/Standaard lock states, respect activeMode.
    if (this.masterAccountActive) return false;
    const trial = this.getTrialStatus();
    return Boolean(trial.isActive && trial.registeredEmail);
  }

  public isBetaAllAccess(): boolean {
    return this.activeMode === 'beta_all_access';
  }

  public isProFeatureSoundscape(soundscapeId: string): boolean {
    return !CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId);
  }

  public isProFeatureMenu(menuId: string): boolean {
    return !BASIS_MENU_ITEM_IDS.includes(menuId);
  }

  public isSoundscapeAllowed(soundscapeId: string, categoryIndex: number = 0): boolean {
    if (this.activeMode === 'beta_all_access' || this.activeMode === 'professional') {
      return true;
    }
    if (this.hasFullTrialAccess()) {
      return true;
    }
    if (this.activeMode === 'basis') {
      return CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId);
    }
    if (this.activeMode === 'standaard') {
      if (CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId)) return true;
      return categoryIndex >= 0 && categoryIndex < 4;
    }
    return true;
  }

  public isMenuAllowed(menuId: string): boolean {
    if (this.activeMode === 'beta_all_access' || this.activeMode === 'professional') {
      return true;
    }
    if (this.hasFullTrialAccess()) {
      return true;
    }
    if (this.activeMode === 'standaard') {
      return STANDAARD_MENU_ITEM_IDS.includes(menuId);
    }
    return BASIS_MENU_ITEM_IDS.includes(menuId);
  }

  public isRadioDeckAllowed(): boolean {
    if (this.hasFullTrialAccess()) return true;
    return this.activeMode === 'beta_all_access' || this.activeMode === 'professional';
  }

  public getRequiredTierLabelForMenu(menuId: string): string {
    if (BASIS_MENU_ITEM_IDS.includes(menuId)) return 'Basis';
    if (STANDAARD_MENU_ITEM_IDS.includes(menuId)) return 'Standaard';
    return 'Professional';
  }

  public getRequiredTierLabelForSoundscape(soundscapeId: string, categoryIndex: number = 0): string {
    if (CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId)) return 'Basis';
    if (categoryIndex >= 0 && categoryIndex < 4) return 'Standaard';
    return 'Professional';
  }

  public getHeaderBadgeLabel(): string {
    if (this.masterAccountActive && this.activeMode === 'professional') {
      return 'PRO · Master';
    }
    if (this.partnerLicense && !this.masterAccountActive) {
      return 'PRO · Partner';
    }
    const trial = this.getTrialStatus();
    if (this.activeMode === 'beta_all_access') return 'Beta Alles Vrij';
    if (this.activeMode === 'basis') {
      if (trial.isActive && trial.registeredEmail) {
        return `14d Proef (PRO): ${trial.daysRemaining}d ${trial.hoursRemaining}u`;
      }
      if (trial.isExpired) return 'Basis (€ 2,99/mnd)';
      return 'Basis (€ 1,99 actie)';
    }
    if (this.activeMode === 'standaard') return 'Standaard';
    return 'Professional';
  }

  public subscribe(cb: SubscriptionSubscriber): () => void {
    this.subscribers.add(cb);
    cb(this.activeMode);
    return () => this.subscribers.delete(cb);
  }

  private notify() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.activeMode);
      } catch {}
    });
  }
}

export const subscriptionTierService = SubscriptionTierService.getInstance();
