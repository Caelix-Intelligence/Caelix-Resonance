import {
  BluetoothDeviceInfo,
  DetectedActivityState,
  SoundscapeId,
  UserActivityType,
} from '../types';
import { profileService } from './profileService';

type ActivitySubscriber = (state: DetectedActivityState) => void;

function getProfileWifiSsid(): string {
  try {
    const prof = profileService.getActiveProfile();
    const activeOrg = prof.isIndependent
      ? null
      : (prof.organizations?.find((o) => o.id === prof.activeOrganizationId) || prof.organizations?.[0]);

    if (activeOrg?.sector === 'emergency_police') {
      return 'Politie_Dienstnet_5G';
    }
    if (activeOrg?.id === 'org_tussenvoorziening' || prof.isTussenvoorzieningUser) {
      return 'Tussenvoorziening_Personeel_5G';
    }
    if (activeOrg) {
      const cleanName = (activeOrg.shortName || activeOrg.name).replace(/[^a-zA-Z0-9]/g, '_');
      return `${cleanName}_Bedrijfsnetwerk_5G`;
    }
    return prof.isIndependent ? 'Kantoor_Studio_5G' : 'Bedrijfsnetwerk_5G';
  } catch {
    return 'Bedrijfsnetwerk_5G';
  }
}

function getProfileHeadsetName(): string {
  try {
    const prof = profileService.getActiveProfile();
    const activeOrg = prof.isIndependent
      ? null
      : (prof.organizations?.find((o) => o.id === prof.activeOrganizationId) || prof.organizations?.[0]);

    if (activeOrg?.sector === 'emergency_police') {
      return 'Dienstheadset / Bluetooth Audio';
    }
    return 'Draadloze ANC Headset';
  } catch {
    return 'Draadloze ANC Headset';
  }
}

class ActivityRecognitionService {
  private static instance: ActivityRecognitionService;

  private subscribers: Set<ActivitySubscriber> = new Set();
  private watchPositionId: number | null = null;
  private pollingTimer: number | null = null;

  // Sensor stabilization & damping hysteresis state
  private stepPulseHistory: number[] = [];
  private pendingActivity: UserActivityType | null = null;
  private pendingActivityTimer: number | null = null;
  private lastMotionCheckTime: number = 0;

  // Internal simulated/real sensor state
  private currentState: DetectedActivityState = {
    activity: 'sitting',
    confidence: 94,
    speedKmh: 0,
    stepCadence: 0,
    wifiConnected: true,
    wifiSsid: getProfileWifiSsid(),
    isWifiHomeOrWork: true,
    bluetoothDevices: [
      {
        id: 'anc-headset',
        name: getProfileHeadsetName(),
        type: 'headset',
        isConnected: true,
      },
    ],
    activeBluetoothCar: false,
    activeBluetoothHeadset: true,
    uwbInRange: true,
    uwbAnchorType: 'desk_dock',
    uwbDistanceMeters: 0.45,
    recommendedSoundscape: 'deep_work',
    recommendedAncMode: 'cancelling',
    recommendedBinauralHz: 12,
    adviceTitle: 'Zittend aan werkplek gedetecteerd',
    adviceReason: 'UWB Dock & Wi-Fi kantoor actief. 12 Hz SMR focus en spraakmaskering aanbevolen.',
    timestamp: Date.now(),
  };

  // Flag for manual simulation override vs live GPS
  private isManualSimulationMode: boolean = false;
  private isEcoBackgroundMode: boolean = true;

  private constructor() {
    this.initNetworkListeners();
    this.initMotionListeners();
    this.startAdaptiveSensors();
  }

  public static getInstance(): ActivityRecognitionService {
    if (!ActivityRecognitionService.instance) {
      ActivityRecognitionService.instance = new ActivityRecognitionService();
    }
    return ActivityRecognitionService.instance;
  }

  private initNetworkListeners() {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', () => {
      this.updateState({
        wifiConnected: true,
        wifiSsid: getProfileWifiSsid(),
        isWifiHomeOrWork: true,
      });
    });

    window.addEventListener('offline', () => {
      this.updateState({
        wifiConnected: false,
        wifiSsid: undefined,
        isWifiHomeOrWork: false,
      });
    });
  }

  private initMotionListeners() {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;

    try {
      window.addEventListener('devicemotion', (event) => {
        if (this.isManualSimulationMode) return;

        // Throttle sensor checks to max 4 times per second to minimize battery usage
        const now = Date.now();
        if (now - this.lastMotionCheckTime < 250) return;
        this.lastMotionCheckTime = now;

        const acc = event.accelerationIncludingGravity;
        if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

        const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        // Robust step cadence heuristic: high threshold (15.5 m/s²) to filter out phone handling
        if (magnitude > 15.5) {
          if (this.currentState.activity !== 'in_vehicle') {
            this.handleStepDetected();
          }
        }
      });
    } catch (e) {
      console.debug('Motion listener notice:', e);
    }
  }

  private handleStepDetected() {
    const now = Date.now();
    // Prune step pulses older than 5.0 seconds
    this.stepPulseHistory = this.stepPulseHistory.filter((t) => now - t < 5000);
    this.stepPulseHistory.push(now);

    // Require at least 5 distinct step pulses in the last 5s before declaring active walking candidate
    if (this.stepPulseHistory.length >= 5 && this.currentState.speedKmh < 10) {
      const estimatedSpeed = 4.8;
      this.recalculateActivity({
        speedKmh: estimatedSpeed,
        stepCadence: 105,
      });
    }
  }

  public startAdaptiveSensors() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    // Use watchPosition with energy-efficient filtering
    try {
      this.watchPositionId = navigator.geolocation.watchPosition(
        (position) => {
          if (this.isManualSimulationMode) return;

          // GPS speed comes in m/s, convert to km/h
          const rawSpeed = position.coords.speed;
          const speedKmh = rawSpeed !== null && !isNaN(rawSpeed) ? Math.round(rawSpeed * 3.6) : 0;

          this.recalculateActivity({
            speedKmh,
          });
        },
        (err) => {
          console.debug('Adaptive GPS watch note:', err.message);
        },
        {
          enableHighAccuracy: false, // Force battery-efficient network/cell-tower location
          maximumAge: 120000, // Accept cached location up to 2 minutes to save battery
          timeout: 20000,
        }
      );
    } catch (e) {
      console.debug('watchPosition initiation note:', e);
    }

    // Background sensor heartbeat
    this.scheduleNextSensorHeartbeat();
  }

  private scheduleNextSensorHeartbeat() {
    if (this.pollingTimer) clearTimeout(this.pollingTimer);

    // If stationary, slow down heartbeat significantly to save battery capacity
    const intervalMs =
      this.currentState.activity === 'sitting'
        ? this.isEcoBackgroundMode
          ? 600000 // 10 min
          : 180000 // 3 min
        : 120000; // 2 min when in motion

    this.pollingTimer = window.setTimeout(() => {
      this.executeSensorHeartbeat();
      this.scheduleNextSensorHeartbeat();
    }, intervalMs);
  }

  private executeSensorHeartbeat() {
    // Pulse check connected devices
    this.notifySubscribers();
  }

  /**
   * Core Activity Fusion Algorithm (GPS + Wi-Fi + Bluetooth + UWB)
   */
  public recalculateActivity(partial?: Partial<DetectedActivityState>) {
    const merged = { ...this.currentState, ...partial };

    let activity: UserActivityType = 'sitting';
    let confidence = 85;
    let recSoundscape: SoundscapeId = 'deep_work';
    let recAnc: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off' = 'cancelling';
    let recBinauralHz = 12;
    let adviceTitle = 'Zittend / Werkplek';
    let adviceReason = 'Rustige omgeving & bureaustand. 12 Hz focus beat geactiveerd.';

    const isCarBluetooth = merged.activeBluetoothCar;
    const isCarUwb = merged.uwbAnchorType === 'car_cockpit';
    const speed = merged.speedKmh;

    // 1. IN DE AUTO: Speed > 25 km/h OR connected to car Bluetooth / UWB cockpit anchor
    if (speed >= 28 || isCarBluetooth || isCarUwb) {
      activity = 'in_vehicle';
      confidence = isCarBluetooth || isCarUwb ? 98 : 91;
      recSoundscape = 'commute';
      // Traffic safety: Ambient voice / normal ANC is critical while driving!
      recAnc = 'ambient_voice';
      recBinauralHz = 15; // Beta / SMR for alertness without stress
      adviceTitle = 'In de auto gedetecteerd (Rijden)';
      adviceReason = isCarBluetooth
        ? `Carkit Bluetooth & UWB auto-cockpit verbonden (${speed} km/h). Veiligheid: Ambient Sound geactiveerd met 'Commute' reis-soundscape.`
        : `Snelheid ${speed} km/h gedetecteerd. Verkeersveiligheid: Ambient voice & lichte alertheid aanbevolen.`;
    }
    // 2. OP DE FIETS: Speed between 11 km/h and 26 km/h without car connection
    else if (speed >= 11 && speed < 28 && !isCarBluetooth && !isCarUwb) {
      activity = 'bicycling';
      confidence = 90;
      recSoundscape = 'moving_focus';
      recAnc = 'ambient_normal'; // Safety on the road!
      recBinauralHz = 10; // Alpha 10 Hz for rhythm & alertness
      adviceTitle = 'Op de fiets gedetecteerd (Fietsen)';
      adviceReason = `Fietssnelheid ${speed} km/h met cadans. Windruiscompensatie en Ambient Sound actief voor verkeersveiligheid.`;
    }
    // 3. WANDELEN / LOPEN: Speed between 2.5 and 10 km/h or step cadence > 60
    else if ((speed >= 2.5 && speed < 11) || merged.stepCadence > 50) {
      activity = 'walking';
      confidence = 92;
      recSoundscape = 'rainy_walk';
      recAnc = 'ambient_normal';
      recBinauralHz = 10;
      adviceTitle = 'Wandelen / Lopen gedetecteerd';
      adviceReason = `Wandeltempo (${speed} km/h, ${merged.stepCadence} stappen/min). 'Rainy Walk' / natuurfocus met harmonische pasritmes.`;
    }
    // 4. ZITTEND / BUREAU / RUST
    else {
      activity = 'sitting';
      confidence = merged.uwbAnchorType === 'desk_dock' ? 97 : 89;
      recSoundscape = 'deep_work';
      recAnc = 'cancelling'; // Full noise cancelling at desk
      recBinauralHz = 12; // 12 Hz SMR focus
      adviceTitle = 'Zittend / Bureaustand';
      adviceReason = merged.uwbAnchorType === 'desk_dock'
        ? 'UWB Werkplek Dock & Wi-Fi kantoor actief. Diepe spraakmaskering & 12 Hz SMR focus.'
        : 'Stilstaande modus. Actieve Noise Cancelling ingeschakeld voor ongestoorde concentratie.';
    }

    // Hysteresis & Substantial Delay Filter for Live Sensors (18 Seconds)
    if (!this.isManualSimulationMode && activity !== this.currentState.activity) {
      if (this.pendingActivity !== activity) {
        this.pendingActivity = activity;
        if (this.pendingActivityTimer !== null) {
          clearTimeout(this.pendingActivityTimer);
        }
        // Require candidate activity state to remain continuous for at least 18 seconds before switching live state
        this.pendingActivityTimer = window.setTimeout(() => {
          if (this.pendingActivity === activity) {
            this.pendingActivity = null;
            this.pendingActivityTimer = null;
            this.updateState({
              ...merged,
              activity,
              confidence,
              recommendedSoundscape: recSoundscape,
              recommendedAncMode: recAnc,
              recommendedBinauralHz: recBinauralHz,
              adviceTitle,
              adviceReason,
              timestamp: Date.now(),
            });
          }
        }, 18000);
      }
      return;
    }

    // Candidate matches current activity or manual simulation override: cancel any pending transition
    if (this.pendingActivityTimer !== null) {
      clearTimeout(this.pendingActivityTimer);
      this.pendingActivityTimer = null;
      this.pendingActivity = null;
    }

    this.updateState({
      ...merged,
      activity,
      confidence,
      recommendedSoundscape: recSoundscape,
      recommendedAncMode: recAnc,
      recommendedBinauralHz: recBinauralHz,
      adviceTitle,
      adviceReason,
      timestamp: Date.now(),
    });
  }

  /**
   * Manual Activity Simulator (allows instant testing of Car, Bike, Walk, Sit, Bluetooth, UWB)
   */
  public simulateActivity(activityType: UserActivityType) {
    this.isManualSimulationMode = true;
    const headsetName = getProfileHeadsetName();
    const wifiSsid = getProfileWifiSsid();

    if (activityType === 'in_vehicle') {
      const devices: BluetoothDeviceInfo[] = [
        { id: 'car-bt', name: 'Auto Carkit Handsfree', type: 'car', isConnected: true },
        { id: 'anc-headset', name: headsetName, type: 'headset', isConnected: true },
      ];
      this.recalculateActivity({
        activity: 'in_vehicle',
        speedKmh: 54,
        stepCadence: 0,
        activeBluetoothCar: true,
        activeBluetoothHeadset: true,
        bluetoothDevices: devices,
        uwbInRange: true,
        uwbAnchorType: 'car_cockpit',
        uwbDistanceMeters: 0.35,
        wifiConnected: false,
        wifiSsid: undefined,
        isWifiHomeOrWork: false,
      });
    } else if (activityType === 'bicycling') {
      const devices: BluetoothDeviceInfo[] = [
        { id: 'anc-headset', name: headsetName, type: 'headset', isConnected: true },
      ];
      this.recalculateActivity({
        activity: 'bicycling',
        speedKmh: 19,
        stepCadence: 72,
        activeBluetoothCar: false,
        activeBluetoothHeadset: true,
        bluetoothDevices: devices,
        uwbInRange: false,
        uwbAnchorType: 'none',
        uwbDistanceMeters: undefined,
        wifiConnected: false,
        wifiSsid: undefined,
        isWifiHomeOrWork: false,
      });
    } else if (activityType === 'walking') {
      const devices: BluetoothDeviceInfo[] = [
        { id: 'anc-headset', name: headsetName, type: 'headset', isConnected: true },
      ];
      this.recalculateActivity({
        activity: 'walking',
        speedKmh: 4.6,
        stepCadence: 112,
        activeBluetoothCar: false,
        activeBluetoothHeadset: true,
        bluetoothDevices: devices,
        uwbInRange: false,
        uwbAnchorType: 'none',
        uwbDistanceMeters: undefined,
        wifiConnected: false,
        wifiSsid: undefined,
        isWifiHomeOrWork: false,
      });
    } else if (activityType === 'sitting') {
      const devices: BluetoothDeviceInfo[] = [
        { id: 'anc-headset', name: headsetName, type: 'headset', isConnected: true },
      ];
      this.recalculateActivity({
        activity: 'sitting',
        speedKmh: 0,
        stepCadence: 0,
        activeBluetoothCar: false,
        activeBluetoothHeadset: true,
        bluetoothDevices: devices,
        uwbInRange: true,
        uwbAnchorType: 'desk_dock',
        uwbDistanceMeters: 0.42,
        wifiConnected: true,
        wifiSsid: wifiSsid,
        isWifiHomeOrWork: true,
      });
    }
  }

  public setManualSimulationMode(enabled: boolean) {
    this.isManualSimulationMode = enabled;
    if (!enabled) {
      // Re-trigger live sensors
      this.startAdaptiveSensors();
    }
  }

  public getIsManualSimulation(): boolean {
    return this.isManualSimulationMode;
  }

  public toggleBluetoothCar(connected: boolean) {
    this.isManualSimulationMode = true;
    const existing = this.currentState.bluetoothDevices.filter((d) => d.type !== 'car');
    if (connected) {
      existing.unshift({
        id: 'car-carkit',
        name: 'Auto Carkit Handsfree',
        type: 'car',
        isConnected: true,
      });
    }

    this.recalculateActivity({
      activeBluetoothCar: connected,
      bluetoothDevices: existing,
      speedKmh: connected ? Math.max(this.currentState.speedKmh, 42) : 0,
      uwbAnchorType: connected ? 'car_cockpit' : 'none',
    });
  }

  public setUwbAnchor(anchor: 'car_cockpit' | 'desk_dock' | 'home_living' | 'none') {
    this.isManualSimulationMode = true;
    if (anchor === 'car_cockpit') {
      this.simulateActivity('in_vehicle');
      return;
    }
    if (anchor === 'desk_dock') {
      this.simulateActivity('sitting');
      return;
    }
    if (anchor === 'home_living') {
      const headsetName = getProfileHeadsetName();
      const wifiSsid = getProfileWifiSsid();
      this.recalculateActivity({
        activity: 'sitting',
        speedKmh: 0,
        stepCadence: 0,
        activeBluetoothCar: false,
        activeBluetoothHeadset: true,
        bluetoothDevices: [{ id: 'anc-headset', name: headsetName, type: 'headset', isConnected: true }],
        uwbAnchorType: 'home_living',
        uwbInRange: true,
        uwbDistanceMeters: 0.38,
        wifiConnected: true,
        wifiSsid: wifiSsid,
        isWifiHomeOrWork: true,
      });
      return;
    }
    this.recalculateActivity({
      uwbAnchorType: 'none',
      uwbInRange: false,
      uwbDistanceMeters: undefined,
    });
  }

  public setEcoBackgroundMode(enabled: boolean) {
    this.isEcoBackgroundMode = enabled;
    this.scheduleNextSensorHeartbeat();
  }

  public getEcoBackgroundMode(): boolean {
    return this.isEcoBackgroundMode;
  }

  private updateState(partial: Partial<DetectedActivityState>) {
    this.currentState = { ...this.currentState, ...partial };
    this.notifySubscribers();
  }

  public getState(): DetectedActivityState {
    return this.currentState;
  }

  public subscribe(callback: ActivitySubscriber): () => void {
    this.subscribers.add(callback);
    callback(this.currentState);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  private notifySubscribers() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.currentState);
      } catch (e) {
        console.error('Activity subscriber error:', e);
      }
    });
  }

  public destroy() {
    if (this.watchPositionId !== null && typeof navigator !== 'undefined') {
      navigator.geolocation.clearWatch(this.watchPositionId);
    }
    if (this.pollingTimer) {
      clearTimeout(this.pollingTimer);
    }
  }
}

export const activityRecognitionService = ActivityRecognitionService.getInstance();
