import {
  detectHeadphoneBrand,
  getBrandById,
  HEADPHONE_BRANDS,
  HeadphoneBrand,
  HeadphoneBrandId,
} from '../data/headphoneBrands';
import { SonySoundConnectConfig, SoundscapeId } from '../types';

export const DEFAULT_SONY_CONFIG: SonySoundConnectConfig = {
  activeBrand: 'generic',
  batterySaver: false,
  connectedDevice: {
    model: 'Geen hoofdtelefoon gekoppeld',
    batteryLevel: undefined,
    isConnected: false,
    codec: 'Standard Bluetooth Audio (AAC / SBC)',
    brandId: 'generic',
  },
  quickAccess: {
    enabled: true,
    doubleTapAction: 'focus',
    tripleTapAction: 'relax',
    longPressAction: 'toggle_anc',
    autoResumeLast: true,
  },
  autoPlay: {
    enabled: true,
    onWearingHeadphones: 'focus',
    onWalkingDetected: 'move',
    onCommuteTransit: 'commute',
    onArriveDesk: 'focus',
  },
  ambientSoundControl: {
    syncWithCaelix: true,
    mode: 'cancelling',
    ambientLevel: 12,
    voiceFocus: true,
  },
  audioEnhancements: {
    dseeExtreme: true,
    spatialAudio360: true,
    headTracking: false,
    tuningScale: '432hz',
  },
};

class SonySoundConnectService {
  private config: SonySoundConnectConfig = { ...DEFAULT_SONY_CONFIG };
  private listeners: Array<(config: SonySoundConnectConfig) => void> = [];

  constructor() {
    // Load persisted settings if available
    try {
      const saved = localStorage.getItem('sony_sound_connect_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.config = { ...this.config, ...parsed };
      }
    } catch (_) {}
  }

  public getConfig(): SonySoundConnectConfig {
    return { ...this.config };
  }

  public getActiveBrand(): HeadphoneBrand {
    return getBrandById(this.config.activeBrand || 'generic');
  }

  public updateConfig(newConfig: Partial<SonySoundConnectConfig>) {
    this.config = { ...this.config, ...newConfig };
    this.persist();
    this.notify();
  }

  public selectBrand(brandId: HeadphoneBrandId, customModel?: string) {
    const brand = getBrandById(brandId);
    const prevDevice = this.config.connectedDevice;

    this.config = {
      ...this.config,
      activeBrand: brandId,
      connectedDevice: {
        model: customModel || brand.defaultModel,
        batteryLevel: prevDevice?.isConnected ? prevDevice.batteryLevel : undefined,
        isConnected: prevDevice?.isConnected ?? false,
        codec: brand.defaultCodec,
        brandId,
      },
    };
    this.persist();
    this.notify();
  }

  public subscribe(listener: (config: SonySoundConnectConfig) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l(this.config));
  }

  private persist() {
    try {
      localStorage.setItem('sony_sound_connect_config', JSON.stringify(this.config));
    } catch (_) {}
  }

  // Scan for real Web Bluetooth audio devices (Sony, Bose, Sennheiser, Samsung, JBL, Beats, etc.)
  public async scanBluetoothAudio(): Promise<{ name: string; id: string; brand: HeadphoneBrand } | null> {
    if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
      throw new Error('Web Bluetooth API wordt niet ondersteund in deze browser. Gebruik Google Chrome of Microsoft Edge op Android.');
    }

    try {
      const device = await (navigator as unknown as {
        bluetooth: {
          requestDevice: (options: {
            acceptAllDevices?: boolean;
            optionalServices?: string[];
          }) => Promise<{ id: string; name?: string; gatt?: any }>;
        };
      }).bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          'battery_service',
          'heart_rate',
          '0000180f-0000-1000-8000-00805f9b34fb', // battery
          '0000180a-0000-1000-8000-00805f9b34fb', // device info
        ],
      });

      const modelName = device.name || 'Bluetooth Headset';
      const detectedBrand = detectHeadphoneBrand(modelName);

      let batteryLevel: number | undefined = undefined;
      try {
        if (device.gatt) {
          const server = await device.gatt.connect();
          const batteryService = await server.getPrimaryService('battery_service');
          const batteryChar = await batteryService.getCharacteristic('battery_level');
          const val = await batteryChar.readValue();
          batteryLevel = val.getUint8(0);
        }
      } catch {
        // Battery service not exposed
      }

      this.config.activeBrand = detectedBrand.id;
      this.config.connectedDevice = {
        model: modelName,
        batteryLevel,
        isConnected: true,
        codec: detectedBrand.defaultCodec,
        brandId: detectedBrand.id,
      };
      this.persist();
      this.notify();
      return { name: modelName, id: device.id, brand: detectedBrand };
    } catch (err: unknown) {
      if ((err as Error).name !== 'NotFoundError') {
        console.warn('Bluetooth scan error:', err);
      }
      return null;
    }
  }

  // Simulate Headset Hardware Quick Access trigger (double tap, triple tap, wear sensor, action button)
  public handleQuickAccessTrigger(
    actionType: 'double_tap' | 'triple_tap' | 'wear_sensor' | 'long_press',
    onTriggerSoundscape: (id: SoundscapeId) => void
  ) {
    if (!this.config.quickAccess.enabled) return;

    if (actionType === 'double_tap') {
      onTriggerSoundscape(this.config.quickAccess.doubleTapAction);
    } else if (actionType === 'triple_tap') {
      onTriggerSoundscape(this.config.quickAccess.tripleTapAction);
    } else if (actionType === 'wear_sensor' && this.config.autoPlay.enabled) {
      const target =
        this.config.autoPlay.onWearingHeadphones === 'last_played'
          ? 'focus'
          : this.config.autoPlay.onWearingHeadphones;
      onTriggerSoundscape(target);
    } else if (actionType === 'long_press') {
      // Toggle ANC mode
      const nextMode =
        this.config.ambientSoundControl.mode === 'cancelling'
          ? 'ambient'
          : this.config.ambientSoundControl.mode === 'ambient'
          ? 'off'
          : 'cancelling';
      this.updateConfig({
        ambientSoundControl: {
          ...this.config.ambientSoundControl,
          mode: nextMode,
        },
      });
    }
  }

  // Ambient Sound Control auto-adaptation based on active soundscape
  public syncAmbientSoundForSoundscape(soundscapeId: SoundscapeId | string) {
    if (!this.config.ambientSoundControl.syncWithCaelix) return;

    if (
      soundscapeId === 'focus' ||
      soundscapeId === 'sleep' ||
      soundscapeId === 'study' ||
      soundscapeId === 'deeper_sleep'
    ) {
      this.config.ambientSoundControl.mode = 'cancelling';
    } else if (
      soundscapeId === 'move' ||
      soundscapeId === 'commute' ||
      soundscapeId === 'rainy_walk'
    ) {
      this.config.ambientSoundControl.mode = 'ambient';
      this.config.ambientSoundControl.ambientLevel = 18;
      this.config.ambientSoundControl.voiceFocus = true;
    } else {
      this.config.ambientSoundControl.mode = 'cancelling';
    }
    this.persist();
    this.notify();
  }

  // Open the Android companion app of the active brand (or specific brand)
  public openCompanionApp(targetBrandId?: HeadphoneBrandId) {
    const brand = getBrandById(targetBrandId || this.config.activeBrand || 'generic');

    if (brand.deepLinkScheme && typeof window !== 'undefined') {
      try {
        window.location.href = brand.deepLinkScheme;
        setTimeout(() => {
          window.open(brand.playStoreUrl, '_blank');
        }, 1300);
        return;
      } catch (_) {
        window.open(brand.playStoreUrl, '_blank');
        return;
      }
    }

    if (typeof window !== 'undefined') {
      window.open(brand.playStoreUrl, '_blank');
    }
  }

  // Backward compatible method for Sony Sound Connect app
  public openSonySoundConnectApp() {
    this.openCompanionApp('sony');
  }
}

export const sonyConnectService = new SonySoundConnectService();
export const headphoneConnectService = sonyConnectService;


  