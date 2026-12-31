import { SmartwatchBrand, SmartwatchDevice } from '../types';

const SMARTWATCH_STORAGE_KEY = 'caelix_smartwatch_paired_v3';

export const PRESET_SMARTWATCH_MODELS: {
  brand: SmartwatchBrand;
  brandLabel: string;
  defaultModel: string;
  osName: string;
  iconType: string;
  connectionGuide: string;
}[] = [
  {
    brand: 'wearos',
    brandLabel: 'Wear OS Smartwatches (Universeel)',
    defaultModel: 'Wear OS 4 / 5',
    osName: 'Wear OS Media & Hartslag Controller',
    iconType: 'wearos',
    connectionGuide: 'Bediening via Now Playing widget. Hartslagkoppeling via Bluetooth LE broadcast.',
  },
  {
    brand: 'apple',
    brandLabel: 'Apple Watch',
    defaultModel: 'watchOS 10 / 11',
    osName: 'watchOS Media Controller',
    iconType: 'apple',
    connectionGuide: 'Bedien Caelix geluid rechtstreeks via het Audio-scherm van je Apple Watch.',
  },
  {
    brand: 'garmin',
    brandLabel: 'Garmin',
    defaultModel: 'Garmin Venu / Forerunner / Fenix',
    osName: 'Garmin HRM Broadcast',
    iconType: 'garmin',
    connectionGuide: 'Zet "Hartslag Uitzenden (Broadcast HR via BLE)" aan in Garmin instellingen.',
  },
  {
    brand: 'polar',
    brandLabel: 'Polar',
    defaultModel: 'Polar H10 / Verity Sense / Vantage',
    osName: 'Polar BLE Heart & Motion Sensor',
    iconType: 'polar',
    connectionGuide: 'Koppel direct via de Web Bluetooth BLE knop hierboven voor live hartslagmeting.',
  },
  {
    brand: 'fitbit',
    brandLabel: 'Fitbit',
    defaultModel: 'Sense 2 / Charge 6',
    osName: 'Fitbit BLE Sync',
    iconType: 'fitbit',
    connectionGuide: 'Koppel als BLE hartslagsensor via de Web Bluetooth optie.',
  },
  {
    brand: 'withings',
    brandLabel: 'Withings',
    defaultModel: 'ScanWatch 2',
    osName: 'Withings Health Mate Sync',
    iconType: 'withings',
    connectionGuide: 'Audiobediening via de mediaschermen van de ScanWatch.',
  },
  {
    brand: 'amazfit',
    brandLabel: 'Amazfit / Zepp',
    defaultModel: 'Zepp OS Wearable',
    osName: 'Zepp OS Music Control',
    iconType: 'amazfit',
    connectionGuide: 'Ondersteunt muziekbediening en BLE hartslagoverdracht.',
  },
];

export class SmartwatchCompanionService {
  private static instance: SmartwatchCompanionService;
  private devices: SmartwatchDevice[] = [];
  private listeners: Set<(devices: SmartwatchDevice[]) => void> = new Set();
  private gattServer: any = null;

  private constructor() {
    this.devices = this.loadDevices();
  }

  public static getInstance(): SmartwatchCompanionService {
    if (!SmartwatchCompanionService.instance) {
      SmartwatchCompanionService.instance = new SmartwatchCompanionService();
    }
    return SmartwatchCompanionService.instance;
  }

  private loadDevices(): SmartwatchDevice[] {
    try {
      const stored = localStorage.getItem(SMARTWATCH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Could not load paired smartwatches:', e);
    }
    // Clean start: No fake devices!
    return [];
  }

  public saveDevices(devices: SmartwatchDevice[]): void {
    this.devices = devices;
    try {
      localStorage.setItem(SMARTWATCH_STORAGE_KEY, JSON.stringify(devices));
    } catch (e) {
      console.warn('Could not save smartwatches:', e);
    }
    this.notifyListeners();
  }

  public getDevices(): SmartwatchDevice[] {
    return [...this.devices];
  }

  public subscribe(callback: (devices: SmartwatchDevice[]) => void): () => void {
    this.listeners.add(callback);
    callback(this.getDevices());
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((cb) => cb(this.getDevices()));
  }

  public updateDevice(id: string, updates: Partial<SmartwatchDevice>): void {
    const updated = this.devices.map((d) => (d.id === id ? { ...d, ...updates } : d));
    this.saveDevices(updated);
  }

  public disconnectDevice(id: string): void {
    if (this.gattServer && this.gattServer.connected) {
      this.gattServer.disconnect();
    }
    const updated = this.devices.map((d) => (d.id === id ? { ...d, isConnected: false } : d));
    this.saveDevices(updated);
  }

  public unpairDevice(id: string): void {
    if (this.gattServer && this.gattServer.connected) {
      this.gattServer.disconnect();
    }
    const updated = this.devices.filter((d) => d.id !== id);
    this.saveDevices(updated);
  }

  /**
   * Check if any worn and trusted smartwatch is in range for smart unlock.
   */
  public isSmartUnlockAvailable(): { available: boolean; watchName?: string } {
    const activeWatch = this.devices.find((d) => d.isConnected && d.isPaired && d.isWornOnWrist && d.smartUnlockAllowed);
    if (activeWatch) {
      return { available: true, watchName: activeWatch.name };
    }
    return { available: false };
  }

  /**
   * Connect real Web Bluetooth BLE Smartwatch or Heart Rate Sensor
   */
  public async requestWebBluetoothPairing(onHeartRate?: (bpm: number) => void): Promise<{ success: boolean; deviceName?: string; error?: string }> {
    if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
      return {
        success: false,
        error: 'Web Bluetooth API is niet beschikbaar in deze browser. Gebruik Google Chrome of Microsoft Edge op Android/desktop.',
      };
    }

    try {
      const ble = (navigator as any).bluetooth;
      const device = await ble.requestDevice({
        filters: [{ services: ['heart_rate'] }, { services: ['battery_service'] }],
        optionalServices: ['generic_access', 'battery_service', 'heart_rate'],
      });

      let batteryLevel: number | undefined = undefined;
      let initialBpm: number | undefined = undefined;

      try {
        if (device.gatt) {
          this.gattServer = await device.gatt.connect();

          // Try reading battery
          try {
            const batService = await this.gattServer.getPrimaryService('battery_service');
            const batChar = await batService.getCharacteristic('battery_level');
            const batVal = await batChar.readValue();
            batteryLevel = batVal.getUint8(0);
          } catch {}

          // Try reading heart rate
          try {
            const hrService = await this.gattServer.getPrimaryService('heart_rate');
            const hrChar = await hrService.getCharacteristic('heart_rate_measurement');
            await hrChar.startNotifications();
            hrChar.addEventListener('characteristicvaluechanged', (e: any) => {
              const val: DataView = e.target.value;
              if (val) {
                const flags = val.getUint8(0);
                const is16 = flags & 0x1;
                const bpm = is16 ? val.getUint16(1, true) : val.getUint8(1);
                if (bpm > 0) {
                  this.updateDevice(device.id || 'ble_watch', { heartRateBpm: bpm, lastSyncTime: 'Zojuist gesynchroniseerd' });
                  if (onHeartRate) onHeartRate(bpm);
                }
              }
            });
          } catch {}
        }
      } catch (gattErr) {
        console.warn('GATT connection note:', gattErr);
      }

      const realName = device.name || 'Bluetooth Wearable';
      const newDevice: SmartwatchDevice = {
        id: device.id || `ble_${Date.now()}`,
        name: realName,
        brand: 'wearos',
        brandLabel: 'Bluetooth Wearable',
        model: realName,
        batteryLevel,
        isConnected: true,
        isPaired: true,
        isWornOnWrist: true,
        heartRateBpm: initialBpm,
        streamActive: true,
        hapticFeedbackEnabled: true,
        wristGestureControls: true,
        smartUnlockAllowed: true,
        lastSyncTime: 'Zojuist verbonden',
      };

      // Replace or add
      const existing = this.devices.filter((d) => d.id !== newDevice.id);
      this.saveDevices([...existing, newDevice]);

      return { success: true, deviceName: realName };
    } catch (err: unknown) {
      if (err instanceof Error && (err.name === 'SecurityError' || err.message.toLowerCase().includes('permissions policy'))) {
        return {
          success: false,
          error: 'PERMISSION_POLICY_IFRAME: Web Bluetooth is geblokkeerd in het ingesloten iFrame preview-venster. Open de app direct in een eigen browsertabblad om te koppelen.',
        };
      }
      const errorMsg = err instanceof Error ? err.message : 'Bluetooth koppeling geannuleerd';
      return { success: false, error: errorMsg };
    }
  }

  /**
   * Trigger haptic feedback test on supported devices (phones and connected wear)
   */
  public triggerWatchHapticFeedback(pattern: 'calm' | 'focus_pulse' | 'binaural_beat' = 'calm'): boolean {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      if (pattern === 'calm') {
        navigator.vibrate([100, 200, 100]);
      } else if (pattern === 'focus_pulse') {
        navigator.vibrate([60, 100, 60, 100, 60]);
      } else {
        navigator.vibrate([40, 80, 40]);
      }
      return true;
    }
    return false;
  }
}

export const smartwatchCompanionService = SmartwatchCompanionService.getInstance();
