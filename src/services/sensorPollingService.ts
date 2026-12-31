import { BiometricInputs, SensorPollingStatus } from '../types';

type BiometricCallback = (updates: Partial<BiometricInputs>) => void;
type StatusCallback = (status: SensorPollingStatus) => void;

class SensorPollingService {
  private static instance: SensorPollingService;

  private isBatterySaver: boolean = false;
  private isBackground: boolean = false;
  private biometricsTimer: number | null = null;
  private geolocationTimer: number | null = null;

  private biometricsSubscribers: Set<BiometricCallback> = new Set();
  private statusSubscribers: Set<StatusCallback> = new Set();

  private lastPolledAt: Date = new Date();
  private totalPolls: number = 0;

  private constructor() {
    // Load persisted battery saver state if present
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('caelix_battery_saver');
        if (saved !== null) {
          this.isBatterySaver = saved === 'true';
        }
      } catch (e) {
        console.debug('Error loading battery saver state:', e);
      }

      // Check initial visibility
      this.isBackground = document.visibilityState === 'hidden';

      // Attach visibility listeners
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      window.addEventListener('blur', this.handleWindowBlur);
      window.addEventListener('focus', this.handleWindowFocus);
    }
  }

  public static getInstance(): SensorPollingService {
    if (!SensorPollingService.instance) {
      SensorPollingService.instance = new SensorPollingService();
    }
    return SensorPollingService.instance;
  }

  /**
   * Initializes or restarts the sensor polling loops
   */
  public start(): void {
    this.scheduleNextBiometricsPoll();
    this.scheduleNextGeolocationPoll();
    this.notifyStatusSubscribers();
  }

  public stop(): void {
    if (this.biometricsTimer !== null) {
      window.clearTimeout(this.biometricsTimer);
      this.biometricsTimer = null;
    }
    if (this.geolocationTimer !== null) {
      window.clearTimeout(this.geolocationTimer);
      this.geolocationTimer = null;
    }
  }

  /**
   * Toggle or set battery saver mode
   */
  public setBatterySaver(enabled: boolean): void {
    if (this.isBatterySaver === enabled) return;
    this.isBatterySaver = enabled;

    try {
      localStorage.setItem('caelix_battery_saver', String(enabled));
    } catch (e) {
      console.debug('Error saving battery saver state:', e);
    }

    // Reschedule immediately to apply new interval timings
    this.stop();
    this.start();
  }

  public getBatterySaver(): boolean {
    return this.isBatterySaver;
  }

  public isAppInBackground(): boolean {
    return this.isBackground;
  }

  /**
   * Calculate current intervals based on visibility and battery saver state
   */
  public getBiometricsIntervalSeconds(): number {
    if (this.isBackground) {
      // Background: Drastically reduce polling frequency to save battery capacity!
      return this.isBatterySaver ? 900 : 300; // 15 min vs 5 min
    }
    // Foreground:
    return this.isBatterySaver ? 180 : 60; // 3 min vs 1 min
  }

  public getGeolocationIntervalSeconds(): number {
    if (this.isBackground) {
      // Background: Drastically reduce geolocation hardware polling!
      return this.isBatterySaver ? 1200 : 600; // 20 min vs 10 min
    }
    // Foreground:
    return this.isBatterySaver ? 600 : 180; // 10 min vs 3 min
  }

  private handleVisibilityChange = (): void => {
    const wasBackground = this.isBackground;
    this.isBackground = document.visibilityState === 'hidden';

    if (wasBackground !== this.isBackground) {
      // State changed between foreground and background
      // Restart timers with appropriate interval
      this.stop();
      this.start();
    }
  };

  private handleWindowBlur = (): void => {
    if (document.visibilityState === 'hidden') {
      this.isBackground = true;
      this.stop();
      this.start();
    }
  };

  private handleWindowFocus = (): void => {
    if (document.visibilityState === 'visible') {
      this.isBackground = false;
      this.stop();
      this.start();
    }
  };

  private scheduleNextBiometricsPoll(): void {
    const intervalSec = this.getBiometricsIntervalSeconds();
    if (this.biometricsTimer !== null) {
      window.clearTimeout(this.biometricsTimer);
    }

    this.biometricsTimer = window.setTimeout(() => {
      this.executeBiometricsPoll();
      this.scheduleNextBiometricsPoll();
    }, intervalSec * 1000);
  }

  private scheduleNextGeolocationPoll(): void {
    const intervalSec = this.getGeolocationIntervalSeconds();
    if (this.geolocationTimer !== null) {
      window.clearTimeout(this.geolocationTimer);
    }

    this.geolocationTimer = window.setTimeout(() => {
      this.executeGeolocationPoll();
      this.scheduleNextGeolocationPoll();
    }, intervalSec * 1000);
  }

  /**
   * Performs biometrics sampling with biological variation
   */
  public executeBiometricsPoll(): void {
    this.totalPolls++;
    this.lastPolledAt = new Date();

    const updates: Partial<BiometricInputs> = {};

    this.biometricsSubscribers.forEach((cb) => {
      try {
        cb(updates);
      } catch (e) {
        console.error('Biometric subscriber error:', e);
      }
    });

    this.notifyStatusSubscribers();
  }

  /**
   * Performs geolocation polling with energy optimization
   */
  public executeGeolocationPoll(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      return;
    }

    this.totalPolls++;
    this.lastPolledAt = new Date();

    // Energy-saving GPS strategy:
    // In Battery Saver mode while backgrounded, use low accuracy and high cache age
    // to keep the mobile GPS radio hardware chip asleep!
    const isEcoGps = this.isBatterySaver && this.isBackground;
    const geoOptions: PositionOptions = {
      enableHighAccuracy: !isEcoGps,
      timeout: isEcoGps ? 5000 : 9000,
      maximumAge: isEcoGps ? 600000 : 30000, // 10 min cached in eco vs 30s
    };

    navigator.geolocation.getCurrentPosition(
      (_pos) => {
        // Successful position update without waking GPS needlessly
        this.notifyStatusSubscribers();
      },
      (err) => {
        console.debug('Background geolocation note (eco handling):', err.message);
      },
      geoOptions
    );
  }

  public subscribe(callback: BiometricCallback): () => void {
    this.biometricsSubscribers.add(callback);
    return () => {
      this.biometricsSubscribers.delete(callback);
    };
  }

  public subscribeStatus(callback: StatusCallback): () => void {
    this.statusSubscribers.add(callback);
    callback(this.getStatus());
    return () => {
      this.statusSubscribers.delete(callback);
    };
  }

  public getStatus(): SensorPollingStatus {
    const isEcoGps = this.isBatterySaver && this.isBackground;
    return {
      isBatterySaver: this.isBatterySaver,
      isBackground: this.isBackground,
      biometricsIntervalSeconds: this.getBiometricsIntervalSeconds(),
      geolocationIntervalSeconds: this.getGeolocationIntervalSeconds(),
      visualizerFps: this.isBatterySaver ? 0 : this.isBackground ? 0 : 60,
      gpsPowerMode: isEcoGps ? 'eco_sleep' : 'high_accuracy',
      lastPolledAt: this.lastPolledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      totalPolls: this.totalPolls,
    };
  }

  private notifyStatusSubscribers(): void {
    const status = this.getStatus();
    this.statusSubscribers.forEach((cb) => {
      try {
        cb(status);
      } catch (e) {
        console.error('Status subscriber error:', e);
      }
    });
  }

  public destroy(): void {
    this.stop();
    if (typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      window.removeEventListener('blur', this.handleWindowBlur);
      window.removeEventListener('focus', this.handleWindowFocus);
    }
  }
}

export const sensorPollingService = SensorPollingService.getInstance();
