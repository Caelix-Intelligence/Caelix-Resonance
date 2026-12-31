import { XRGlassesDevice, XRGlassesType } from '../types';

const XR_GLASSES_STORAGE_KEY = 'caelix_xr_glasses_config_v2';

export const PRESET_XR_GLASSES_MODELS: {
  type: XRGlassesType;
  brand: string;
  name: string;
  description: string;
  defaultConnectionType: 'usb_c' | 'bluetooth_ble' | 'audio_jack_pulsing' | 'wireless_display';
  defaultColorPalette: 'red_blue_mindroid' | 'amber_twilight' | 'emerald_focus' | 'solfeggio_violet' | 'zen_white';
  officialUrl?: string;
}[] = [
  {
    type: 'mindroid',
    brand: 'Happy Electronics',
    name: 'Mindroid Glasses (AVE Lichtbril)',
    description:
      'Gespecialiseerde Audio-Visual Entrainment (AVE) stroboscopische LED-bril van Happy Electronics. Pulserende rode & blauwe micro-LEDs synchroniseren direct met je hersengolven (Alpha/Theta/Gamma).',
    defaultConnectionType: 'usb_c',
    defaultColorPalette: 'red_blue_mindroid',
    officialUrl: 'https://www.happy-electronics.eu/products/mindroid-glasses/',
  },
  {
    type: 'apple_vision',
    brand: 'Apple',
    name: 'Apple Vision Pro (visionOS)',
    description:
      'Immersieve ruimtelijke audio & 3D circadiane geometrie in visionOS met oogvolging en bio-akoestische aanpassing.',
    defaultConnectionType: 'wireless_display',
    defaultColorPalette: 'zen_white',
  },
  {
    type: 'meta_rayban',
    brand: 'Meta / EssilorLuxottica',
    name: 'Ray-Ban Meta Smart Glasses',
    description:
      'Open-ear micro-speakers & realtime AI omgevingsherkenning met spraakgestuurde soundscape selectie.',
    defaultConnectionType: 'bluetooth_ble',
    defaultColorPalette: 'amber_twilight',
  },
  {
    type: 'xreal_air',
    brand: 'XREAL',
    name: 'XREAL Air 2 Ultra AR Glasses',
    description:
      'Micro-OLED AR-bril met 120Hz refresh rate en ruimtelijk drijvend Caelix Visualizer dashboard.',
    defaultConnectionType: 'usb_c',
    defaultColorPalette: 'emerald_focus',
  },
  {
    type: 'rokid',
    brand: 'Rokid',
    name: 'Rokid Max AR Glasses',
    description:
      'Draagbaar 215-inch virtueel display met stereoscopische frequentie-flikker synchronisatie.',
    defaultConnectionType: 'usb_c',
    defaultColorPalette: 'solfeggio_violet',
  },
  {
    type: 'meta_quest',
    brand: 'Meta Quest',
    name: 'Meta Quest 3 / Pro Spatial Suite',
    description:
      'Volledige 6DOF VR-omgeving met interactieve heilige geometrie en binaurale 360° klankschalen.',
    defaultConnectionType: 'wireless_display',
    defaultColorPalette: 'zen_white',
  },
];

export class XRGlassesService {
  private static instance: XRGlassesService;
  private device: XRGlassesDevice;
  private listeners: Set<(device: XRGlassesDevice) => void> = new Set();
  private strobeInterval: number | null = null;
  private isFlashStateOn: boolean = false;
  private strobeSubscribers: Set<(isOn: boolean) => void> = new Set();

  private constructor() {
    this.device = this.loadConfig();
    this.startStrobeLoop();
  }

  public static getInstance(): XRGlassesService {
    if (!XRGlassesService.instance) {
      XRGlassesService.instance = new XRGlassesService();
    }
    return XRGlassesService.instance;
  }

  private loadConfig(): XRGlassesDevice {
    try {
      const stored = localStorage.getItem(XR_GLASSES_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Could not load XR glasses config:', e);
    }
    // Default config: Mindroid Glasses preset ready
    const defaultPreset = PRESET_XR_GLASSES_MODELS[0];
    return {
      id: 'xr_mindroid_default',
      name: defaultPreset.name,
      type: defaultPreset.type,
      brand: defaultPreset.brand,
      description: defaultPreset.description,
      isConnected: false,
      isSimulatedPreview: true,
      aveLightStrobeEnabled: false,
      strobeFrequencyHz: 10, // 10 Hz Alpha for calm focus
      brightnessPct: 40,
      colorPalette: defaultPreset.defaultColorPalette,
      syncWithBinauralBeat: true,
      connectionType: defaultPreset.defaultConnectionType,
      photosensitivityWarningAccepted: false,
    };
  }

  public saveConfig(updates: Partial<XRGlassesDevice>): XRGlassesDevice {
    this.device = {
      ...this.device,
      ...updates,
    };
    try {
      localStorage.setItem(XR_GLASSES_STORAGE_KEY, JSON.stringify(this.device));
    } catch (e) {
      console.warn('Could not save XR glasses config:', e);
    }
    this.notifyListeners();
    this.restartStrobeLoop();
    return this.device;
  }

  public getDevice(): XRGlassesDevice {
    return { ...this.device };
  }

  public subscribe(callback: (device: XRGlassesDevice) => void): () => void {
    this.listeners.add(callback);
    callback(this.getDevice());
    return () => this.listeners.delete(callback);
  }

  public subscribeStrobeTick(callback: (isOn: boolean) => void): () => void {
    this.strobeSubscribers.add(callback);
    return () => this.strobeSubscribers.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((cb) => cb(this.getDevice()));
  }

  /**
   * Switch model preset (e.g. to Mindroid Glasses, Apple Vision Pro, etc.)
   */
  public selectPreset(type: XRGlassesType): XRGlassesDevice {
    const preset = PRESET_XR_GLASSES_MODELS.find((p) => p.type === type) || PRESET_XR_GLASSES_MODELS[0];
    return this.saveConfig({
      name: preset.name,
      type: preset.type,
      brand: preset.brand,
      description: preset.description,
      colorPalette: preset.defaultColorPalette,
      connectionType: preset.defaultConnectionType,
    });
  }

  /**
   * Sync light strobe frequency with active binaural brainwave frequency (e.g. 10Hz Alpha, 6Hz Theta, 2Hz Delta)
   */
  public syncWithSoundscapeFrequency(binauralHz: number): void {
    if (this.device.syncWithBinauralBeat && this.device.aveLightStrobeEnabled) {
      const targetHz = Math.max(1, Math.min(40, binauralHz));
      if (Math.abs(this.device.strobeFrequencyHz - targetHz) > 0.2) {
        this.saveConfig({ strobeFrequencyHz: targetHz });
      }
    }
  }

  public toggleConnection(): boolean {
    const newStatus = !this.device.isConnected;
    this.saveConfig({
      isConnected: newStatus,
      isSimulatedPreview: !newStatus,
    });
    return newStatus;
  }

  private restartStrobeLoop(): void {
    if (this.strobeInterval) {
      clearInterval(this.strobeInterval);
      this.strobeInterval = null;
    }
    this.startStrobeLoop();
  }

  private startStrobeLoop(): void {
    if (!this.device.aveLightStrobeEnabled) return;
    const freqHz = Math.max(1, Math.min(40, this.device.strobeFrequencyHz || 10));
    // Interval half-period for on/off in ms: (1000 / (freqHz * 2))
    const halfPeriodMs = Math.round(1000 / (freqHz * 2));

    this.strobeInterval = window.setInterval(() => {
      this.isFlashStateOn = !this.isFlashStateOn;
      this.strobeSubscribers.forEach((cb) => cb(this.isFlashStateOn));
    }, Math.max(12, halfPeriodMs));
  }
}

export const xrGlassesService = XRGlassesService.getInstance();
