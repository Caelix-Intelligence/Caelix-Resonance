import { ActiveAppAccessMode, LocalTrialStatus, SubscriptionTier, SubscriptionTierDefinition } from '../types/subscription';

const STORAGE_KEY = 'caelix_subscription_mode_v1';
const TRIAL_STORAGE_KEY = 'caelix_local_trial_state_v1';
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
    price: '€ 3,99',
    priceAmount: 3.99,
    billingPeriod: 'per maand',
    trialInfo: '14 dagen gratis proefperiode',
    trialDays: 14,
    description:
      'Bevat de 4 vaste kern-soundscapes (Rust, Focus, Slaap, Beweging) en het gebruikersprofiel. Inclusief 14 dagen gratis proefperiode (100% lokaal op dit toestel). Alle geavanceerde Pro-opties zijn vergrendeld.',
    soundscapesSummary: '4 kern-soundscapes (Rust, Focus, Slaap, Beweging)',
    features: [
      '14 dagen gratis proefperiode (100% lokaal)',
      '4 Kern Soundscapes: Rust, Focus, Slaap, Beweging',
      'Gebruikersprofiel & persoonlijke gegevens',
      'Taalkeuze & lokale privacy-instellingen',
      'App Info & medische disclaimer',
      'Lokale app-vergrendeling (Pincode/Biometrie)',
    ],
    excludedFeatures: [
      'Overige soundscapes & Solfeggio frequenties',
      '24/7 Autonoom Radio & Live Streaming Deck',
      'Synchronized Listening (Samen Luisteren)',
      'Videomodule, AI Geluidsplan & Wearables',
    ],
  },
  standaard: {
    id: 'standaard',
    name: 'Standaard',
    tagline: 'Uitgebreide soundscape-collectie met 5 tracks per categorie',
    badgeLabel: 'Standaard',
    price: '€ 9,99',
    priceAmount: 9.99,
    billingPeriod: 'per maand',
    description:
      'Alle mogelijkheden van de Basis-versie, uitgebreid met 5 zorgvuldig geselecteerde soundscapes per hoofdcategorie (Rust, Focus, Slaap, Beweging) plus thema-, timer- en mixerinstellingen.',
    soundscapesSummary: '20 soundscapes (5 per categorie: Rust, Focus, Slaap, Beweging)',
    features: [
      'Alles uit de Basis-versie',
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
    price: '€ 29,99',
    priceAmount: 29.99,
    billingPeriod: 'per maand',
    isPopular: true,
    description:
      'De complete Caelix Resonance suite zonder enige beperking. Inclusief alle soundscapes, 24/7 Autonoom Radio, Synchronized Listening, Welzijnsdashboard, video’s en geavanceerde hardware.',
    soundscapesSummary: 'Onbeperkt: Alle soundscapes, scenario’s, albums & 24/7 live radio',
    features: [
      'Alle 35+ soundscapes, Solfeggio frequenties & natuur-biomen',
      '14 Caelix Scenarios & 16 Opus/FLAC Stems Albums',
      '24/7 Autonoom Radio & Live Streaming Deck',
      'Synchronized Listening (Samen Luisteren / Intervisie)',
      'Welzijnsdashboard & Persoonlijk AI Geluidsplan',
      'Geavanceerde Hardware (Smartwatch, XR Bril & Smart Home)',
    ],
  },
};

type SubscriptionSubscriber = (mode: ActiveAppAccessMode) => void;

interface StoredTrialState {
  startedAt: number | null;
  durationDays: number;
}

class SubscriptionTierService {
  private static instance: SubscriptionTierService;
  private activeMode: ActiveAppAccessMode = 'beta_all_access';
  private trialState: StoredTrialState = { startedAt: null, durationDays: TRIAL_DURATION_DAYS };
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
      const saved = localStorage.getItem(STORAGE_KEY);
      if (
        saved === 'beta_all_access' ||
        saved === 'basis' ||
        saved === 'standaard' ||
        saved === 'professional'
      ) {
        this.activeMode = saved;
      }
      const rawTrial = localStorage.getItem(TRIAL_STORAGE_KEY);
      if (rawTrial) {
        const parsed = JSON.parse(rawTrial);
        if (parsed && (typeof parsed.startedAt === 'number' || parsed.startedAt === null)) {
          this.trialState = {
            startedAt: parsed.startedAt,
            durationDays: typeof parsed.durationDays === 'number' ? parsed.durationDays : TRIAL_DURATION_DAYS,
          };
        }
      }
    } catch {}
  }

  private saveTrialState() {
    try {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(this.trialState));
    } catch {}
  }

  public getActiveMode(): ActiveAppAccessMode {
    return this.activeMode;
  }

  public setActiveMode(mode: ActiveAppAccessMode) {
    this.activeMode = mode;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
    this.notify();
  }

  public startFreeTrial() {
    this.trialState = {
      startedAt: Date.now(),
      durationDays: TRIAL_DURATION_DAYS,
    };
    this.saveTrialState();
    this.activeMode = 'basis';
    try {
      localStorage.setItem(STORAGE_KEY, 'basis');
    } catch {}
    this.notify();
  }

  public resetTrialForDemo() {
    this.trialState = {
      startedAt: null,
      durationDays: TRIAL_DURATION_DAYS,
    };
    this.saveTrialState();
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
      };
    }

    const totalMs = durationDays * MS_PER_DAY;
    const endsAt = this.trialState.startedAt + totalMs;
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
    };
  }

  public isBetaAllAccess(): boolean {
    return this.activeMode === 'beta_all_access';
  }

  /**
   * Returns true if the given soundscape is NOT part of the Basic free core (and therefore bears the Pro badge)
   */
  public isProFeatureSoundscape(soundscapeId: string): boolean {
    return !CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId);
  }

  /**
   * Returns true if the given menu item is NOT part of the Basic core (and therefore bears the Pro badge)
   */
  public isProFeatureMenu(menuId: string): boolean {
    return !BASIS_MENU_ITEM_IDS.includes(menuId);
  }

  /**
   * Evaluates whether a soundscape is currently unlocked under the active subscription mode.
   */
  public isSoundscapeAllowed(soundscapeId: string, categoryIndex: number = 0): boolean {
    if (this.activeMode === 'beta_all_access' || this.activeMode === 'professional') {
      return true;
    }
    if (this.activeMode === 'basis') {
      return CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId);
    }
    if (this.activeMode === 'standaard') {
      if (CORE_BASIS_SOUNDSCAPE_IDS.includes(soundscapeId)) return true;
      return categoryIndex >= 0 && categoryIndex < 4; // 4 extra + 1 core = 5 per category
    }
    return true;
  }

  /**
   * Evaluates whether a menu module is unlocked under the active subscription mode.
   */
  public isMenuAllowed(menuId: string): boolean {
    if (this.activeMode === 'beta_all_access' || this.activeMode === 'professional') {
      return true;
    }
    if (this.activeMode === 'standaard') {
      return STANDAARD_MENU_ITEM_IDS.includes(menuId);
    }
    return BASIS_MENU_ITEM_IDS.includes(menuId);
  }

  public isRadioDeckAllowed(): boolean {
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
    const trial = this.getTrialStatus();
    if (this.activeMode === 'beta_all_access') return 'Beta Alles Vrij';
    if (this.activeMode === 'basis') {
      if (trial.isActive) return `Proef: ${trial.daysRemaining}d ${trial.hoursRemaining}u`;
      if (trial.isExpired) return 'Basis (Proef verlopen)';
      return 'Basis';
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
