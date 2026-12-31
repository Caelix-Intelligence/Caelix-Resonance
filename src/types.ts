export type SoundscapeId =
  | 'relax'
  | 'focus'
  | 'sleep'
  | 'move'
  | 'study'
  | 'reading'
  | 'power_nap'
  | 'deeper_sleep'
  | 'hibernation'
  | 'recovery'
  | 'commute'
  | 'rainy_walk'
  | 'tokyo_night'
  | 'clear_wave'
  | 'wiggly_forest'
  | 'breathing_pacer'
  | 'focus_timer'
  | 'anxiety_relief'
  | 'arousal'
  | 'attention_boost'
  | 'asmr'
  | 'baby_sleep'
  | 'binaural_beats'
  | 'brain_massage'
  | 'chores'
  | 'create'
  | 'deep_work'
  | 'self_care'
  | 'wake_up'
  | 'tinnitus_relief'
  | 'colored_noises'
  | 'dynamic_focus'
  | 'deeper_focus'
  | '8d_odyssey'
  | 'nature_elements'
  | 'spatial_orbit'
  | 'wiggly_wisdom'
  | 'rainy_outside'
  | 'wind_down'
  | 'meditate'
  | 'ai_lullaby'
  | 'autoplay'
  | 'focus_boost'
  | 'calming_taps'
  | 'moving_focus'
  | 'active_listening'
  | 'body_scan'
  | 'instant_calm'
  | 'energy_dip'
  | 'miguel_clarity'
  | 'violin_sanctuary';

export type SoundscapeCategory = 'relax' | 'sleep' | 'focus' | 'activity' | 'nature' | 'core' | 'solfeggio';

export interface Soundscape {
  id: SoundscapeId | string;
  name: string;
  subtitle: string;
  description: string;
  category: SoundscapeCategory;
  isPro: boolean;
  binauralType: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  targetFrequency: number; // Hz offset (e.g. 2Hz delta, 6Hz theta, 10Hz alpha, 18Hz beta, 40Hz gamma)
  baseCarrierFrequency: number; // Base Hz e.g. 136.1 Hz (Om), 216 Hz, 432 Hz
  tempo: number; // BPM for generative chimes & rhythmic pulses
  noiseType: 'pink' | 'brown' | 'rain' | 'wind' | 'stream' | 'white';
  sonyRecommendedANC: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  defaultDurationMin?: number;
  tags: string[];
  artist?: string;
  lottieFile?: string;
  lottieTapFile?: string;
  albumId?: string;
  hasStemAudio?: boolean;
  scenarioLottie?: string;
}

export interface GenerativePack {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: 'solfeggio' | 'nature' | 'binaural' | 'sleep' | 'focus' | 'ambient' | 'cosmic' | 'noise' | 'zen' | 'neural';
  sizeMB: number;
  author: string;
  license: string;
  tags: string[];
  binauralType: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  targetFrequency: number;
  baseCarrierFrequency: number;
  tempo: number;
  noiseType: 'pink' | 'brown' | 'rain' | 'wind' | 'stream' | 'white';
  inCache: boolean;
  installedInApp: boolean;
}

export interface CircadianState {
  currentPhase: string;
  phaseCode: 'recharge' | 'energy_rise' | 'peak_energy' | 'post_lunch_dip' | 'high_productivity' | 'wind_down' | 'sleep';
  energyLevel: number; // 0 - 100%
  solarPosition: number; // 0 - 360 degrees
  sunriseTime: string;
  sunsetTime: string;
  ultradianPhase: 'upward' | 'peak' | 'downward' | 'trough';
  cycleTimeRemainingMin: number;
}

export interface BiometricInputs {
  heartRate: number; // BPM
  isHeartRateLive: boolean; // connected via Web Bluetooth or sensor
  weather: 'sunny' | 'cloudy' | 'rain' | 'night' | 'windy';
  temperatureC: number;
  daylightLux: number; // 0 - 100000
  motionState: 'stationary' | 'sitting' | 'walking' | 'running';
  stepCadence: number; // steps/min
  locationName: string;
}

export type HeadphoneBrandId = 'sony' | 'apple' | 'bose' | 'sennheiser' | 'samsung' | 'beats' | 'jbl' | 'jabra' | 'soundcore' | 'technics' | 'audiotechnica' | 'bangolufsen' | 'shure' | 'generic';

export interface SonySoundConnectConfig {
  activeBrand?: HeadphoneBrandId;
  batterySaver?: boolean;
  connectedDevice: {
    model: string; // e.g. "Sony WH-1000XM5", "Bose QC Ultra", etc.
    batteryLevel: number; // %
    isConnected: boolean;
    codec: 'LDAC' | 'AAC' | 'SBC' | 'LC3' | string;
    brandId?: HeadphoneBrandId;
  } | null;
  quickAccess: {
    enabled: boolean;
    doubleTapAction: SoundscapeId;
    tripleTapAction: SoundscapeId;
    longPressAction: 'toggle_anc' | 'quick_nap' | 'mute';
    autoResumeLast: boolean;
  };
  autoPlay: {
    enabled: boolean;
    onWearingHeadphones: SoundscapeId | 'last_played';
    onWalkingDetected: SoundscapeId;
    onCommuteTransit: SoundscapeId;
    onArriveDesk: SoundscapeId;
  };
  ambientSoundControl: {
    syncWithCaelix: boolean; // automatically adjust ANC based on Caelix soundscape
    mode: 'cancelling' | 'ambient' | 'off';
    ambientLevel: number; // 0 - 20
    voiceFocus: boolean;
  };
  audioEnhancements: {
    dseeExtreme: boolean; // AI sound upscaling
    spatialAudio360: boolean; // Sony 360 Reality Audio simulation
    headTracking: boolean;
    tuningScale: '432hz' | '440hz' | '528hz';
  };
}

export interface TimerSettings {
  mode: 'infinite' | 'duration' | 'pomodoro' | 'alarm';
  durationMinutes: number;
  timeRemainingSeconds: number;
  isRunning: boolean;
  pomodoroState: 'focus' | 'break';
  pomodoroCycleCount: number;
  smartWakeupFadeInMinutes: number;
  targetAlarmTime: string | null; // "HH:MM"
}

export interface SoundEngineMixer {
  masterVolume: number; // 0 - 1
  binauralBeatVolume: number; // 0 - 1
  harmonicDroneVolume: number; // 0 - 1
  melodicChimeVolume: number; // 0 - 1
  proceduralNoiseVolume: number; // 0 - 1
  subBassVolume: number; // 0 - 1
  soundTuningHz: 432 | 440 | 528;
  spatialStereoWidth: number; // 0 - 1
  // Caelix Advanced Instrumental & Neural Stems
  fmSynthVolume: number; // 0 - 1 (Rhodes / bell tines / FM synth)
  acousticStringsVolume: number; // 0 - 1 (Acoustic Violin, Viola, Cello)
  drumsBeatsVolume: number; // 0 - 1 (Neuro-pulse, 808 kick, organic shaker)
  vocalsVolume: number; // 0 - 1 (8D Formant human voice / Grimes & James Blake textures)
  isFmEnabled: boolean;
  isStringsEnabled: boolean;
  isBeatsEnabled: boolean;
  isVocalsEnabled: boolean;
  beatsBpm: number; // 40 - 140 bpm
}

export type VisualGeometry = 'pentagon' | 'circadian_orbit' | 'soundwave' | 'sacred_mesh' | 'minimal_pulse';
export type AppTheme = 'auto' | 'light' | 'dark' | 'circadian_auto';

export interface LocationAcousticBiome {
  locationName: string;
  acousticBiome: string;
  ambientNoiseLevel: 'laag' | 'gemiddeld' | 'hoog' | 'zeer hoog';
  noiseDescription: string;
  recommendedSoundscape: SoundscapeId;
  recommendedTuning: {
    binauralHz: number;
    natureVolume: number;
    noiseMaskingVolume: number;
    harmonicDroneVolume: number;
    sonyAncMode: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
    headphoneAncMode?: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  };
  calmingPointsOfInterest: string[];
  soundscapeRecommendationNote: string;
  weather?: 'sunny' | 'cloudy' | 'rain' | 'night' | 'windy';
  temperatureC?: number;
  feelsLikeC?: number;
  daylightLux?: number;
  decibelEst?: number;
  biomeCategory?: 'urban' | 'nature' | 'coastal' | 'workplace' | 'transit' | 'night';
  circadianPhaseName?: string;
  sunElevation?: number;
  isTussenvoorzieningLocation?: boolean;
  tussenvoorzieningLocationId?: string;
  isHomeOfficeFallback?: boolean;
  distanceMeters?: number;
  geofenceRadiusMeters?: number;
  humidityPercent?: number;
  windSpeedKmh?: number;
  windDirectionText?: string;
  precipitationMm?: number;
  cloudCoverPercent?: number;
  weatherDescription?: string;
  observationTime?: string;
  localTimeFormatted?: string;
  isVerifiedLiveWeather?: boolean;
  weatherProvider?: string;
  decibelBreakdown?: string;
  naturePoisDetail?: Array<{
    name: string;
    type: 'park' | 'forest' | 'water' | 'estate' | 'urban_garden';
    typeLabel: string;
    description?: string;
  }>;
}

export interface AppIdentityConfig {
  appName: string;
  tagline: string;
  sonyPackageProfile: 'com.caelix.resonance' | 'com.caelix.ambient' | 'com.sony.audiocontrol' | 'custom';
  allowCustomName: boolean;
}

export type SupportedLanguage = 'nl' | 'en' | 'de' | 'fr' | 'es' | 'ja';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

export type TussenvoorzieningRole = 'leidinggevende' | 'ondersteunend_begeleider';
export type TussenvoorzieningShift = 'dagdienst' | 'avonddienst' | 'nachtdienst';

export type EmploymentType = 'independent' | 'employee' | 'zzp' | 'flex' | 'volunteer';

export type SectorCategory =
  | 'care_social'
  | 'care_mental'
  | 'care_elderly_home'
  | 'care_disability'
  | 'emergency_police'
  | 'emergency_ambulance'
  | 'emergency_fire'
  | 'emergency_rescue'
  | 'hospital_umc'
  | 'hospital_general'
  | 'independent_general'
  | 'other';

export interface OrganizationInfo {
  id: string;
  name: string;
  shortName: string;
  sector: SectorCategory;
  province: string;
  city: string;
  defaultGps: { lat: number; lng: number };
  website?: string;
  badgeColor: string;
  description: string;
}

export type WorkRegionScope = 'national' | 'province' | 'region' | 'city' | 'neighborhood';

export interface WorkRegionConfig {
  scope: WorkRegionScope;
  province?: string;
  regionName?: string;
  city?: string;
  neighborhood?: string;
  customGps?: { lat: number; lng: number };
  workZoneId?: string;
  workZoneName?: string;
  workZoneAddress?: string;
  isGpsAutoSyncEnabled?: boolean;
  lastGpsSyncTime?: string;
  detectedAddress?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  age: number | null;
  language: SupportedLanguage;
  country: string;
  isIndependent: boolean; // Geheel zelfstandig / particulier zonder werkgever
  employmentType: EmploymentType; // independent | employee | zzp | flex | volunteer
  isTussenvoorzieningUser: boolean;
  tussenvoorzieningRole?: TussenvoorzieningRole;
  tussenvoorzieningShifts: TussenvoorzieningShift[];
  organizations: OrganizationInfo[]; // 1 of meerdere geselecteerde werkgevers / organisaties
  activeOrganizationId?: string; // Voor ZZP/Flexers: momenteel actieve werkgever context
  workRegion: WorkRegionConfig; // Werkgebied: landelijk, provincie, regio, stad, wijk
  customEmployerName?: string;
  shiftScheduleType?: 'standard' | 'irregular_24_7' | 'night_shift_focus' | 'on_call';
  createdAt: string;
  isCompletedOnboarding: boolean;
  notes?: string;
  avatarIcon?: string;
}

export interface DevicePermissionsState {
  backgroundAudio: boolean;
  wakeLock: boolean;
  notifications: 'granted' | 'denied' | 'default' | 'unsupported';
  geolocation: 'granted' | 'prompt' | 'denied' | 'unsupported';
  bluetooth: 'connected' | 'available' | 'unsupported';
  storageFiles: boolean;
  networkWifi: 'online' | 'offline';
  camera: 'granted' | 'prompt' | 'denied' | 'unsupported';
}

export interface TussenvoorzieningScenarioAdvice {
  id: string;
  title: string;
  targetRole: TussenvoorzieningRole | 'beide';
  shifts: TussenvoorzieningShift[];
  situationContext: string;
  recommendedSoundscapeId: SoundscapeId;
  psychologicalMechanism: string;
  operationalTip: string;
  frequencyHz: number;
  noiseType: string;
  durationMin: number;
}

export interface SensorPollingStatus {
  isBatterySaver: boolean;
  isBackground: boolean;
  biometricsIntervalSeconds: number;
  geolocationIntervalSeconds: number;
  visualizerFps: number; // 0 when disabled/paused, 60 when active
  gpsPowerMode: 'high_accuracy' | 'eco_sleep';
  lastPolledAt: string;
  totalPolls: number;
}

export type UserActivityType = 'in_vehicle' | 'bicycling' | 'walking' | 'sitting' | 'unknown';

export interface BluetoothDeviceInfo {
  id: string;
  name: string;
  type: 'car' | 'headset' | 'smartwatch' | 'generic';
  isConnected: boolean;
}

export interface DetectedActivityState {
  activity: UserActivityType;
  confidence: number; // 0 - 100%
  speedKmh: number;
  stepCadence: number;
  wifiConnected: boolean;
  wifiSsid?: string;
  isWifiHomeOrWork: boolean;
  bluetoothDevices: BluetoothDeviceInfo[];
  activeBluetoothCar: boolean;
  activeBluetoothHeadset: boolean;
  uwbInRange: boolean;
  uwbAnchorType: 'car_cockpit' | 'desk_dock' | 'home_living' | 'none';
  uwbDistanceMeters?: number;
  recommendedSoundscape: SoundscapeId;
  recommendedAncMode: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  recommendedBinauralHz: number;
  adviceTitle: string;
  adviceReason: string;
  timestamp: number;
}

export interface AutonomousRadioScheduleItem {
  id: string;
  timeWindow: string;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  phaseName: string;
  soundscapeId: SoundscapeId;
  soundscapeName: string;
  description: string;
  binauralHz: number;
  ancMode: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  activityOverride?: UserActivityType;
  mode?: 'soundscape' | 'radio';
  radioChannelId?: string;
  radioChannelTitle?: string;
  radioChannelSubtitle?: string;
  radioGenreLabel?: string;
  radioImageUrl?: string;
}

export interface AutonomousRadioState {
  isEnabled: boolean;
  isLiveOnAir: boolean;
  mode: 'soundscape' | 'radio_stream' | 'hybrid';
  currentChannelName: string;
  activeBroadcastingTrack: SoundscapeId;
  activeAudioType?: 'soundscape' | 'radio';
  activeRadioChannelId?: string;
  activeRadioChannelTitle?: string;
  activeSlotId?: string;
  preferRadioChannel?: boolean;
  nextScheduledTrack: SoundscapeId;
  nextRadioChannelId?: string;
  nextTrackTransitionTime: string;
  secondsUntilNextTransition?: number;
  reasonForCurrentSelection: string;
  batteryEstimatedDrainPerHour: number; // e.g. 0.9%
  backgroundOptimizationActive: boolean;
  lastActivityDetected: UserActivityType;
  lastTransitionTimestamp: number;
  lastEnforcedTimestamp?: number;
}

export type RadioGenre = 'yoga' | 'mindfulness' | 'meditation' | 'ambient_zen' | 'solfeggio' | 'deep_sleep';

export interface RadioChannel {
  id: string;
  title: string;
  subtitle: string;
  genre: RadioGenre;
  genreLabel: string;
  streamUrl: string;
  fallbackStreamUrl?: string;
  imageUrl: string;
  bitrate: string; // e.g. "128 kbps AAC"
  listenersEst: string; // e.g. "14.2k"
  recommendedCircadianPhase: 'morning' | 'day' | 'post_lunch' | 'evening' | 'night';
  recommendedPhaseLabel: string;
  solfeggioHz?: number; // 432, 528 etc.
  description: string;
  tags: string[];
  isVerifiedFreeToUse: boolean;
  sourceInspiration: string; // e.g. "AccuRadio Yoga & Meditation", "ZenRadio", "Radio.net VIP Yoga", "OnlineRadioBox"
}

export interface RadioPlaybackStatus {
  channel: RadioChannel | null;
  isPlaying: boolean;
  isLoading: boolean;
  isOfflineFallback: boolean;
  volume: number;
  error: string | null;
}

export interface AndroidVersionFeatures {
  versionNumber: number; // 12, 13, 14, 15, 16, 17
  versionName: string;
  apiLevel: number;
  keyFeatures: string[];
  permissions: string[];
}

// ==========================================
// 1. APP SECURITY, LOCK & AUTHENTICATION
// ==========================================

export type LockMethod = 'password' | 'pin' | 'pattern' | 'swipe';

export interface SecurityQuestionAnswer {
  question: string;
  answer: string;
}

export interface AppSecurityConfig {
  isLockEnabled: boolean;
  lockMethod: LockMethod;
  password: string; // Max 16 characters (numbers, letters, symbols)
  pinCode: string; // 4 to 8 digits
  patternSequence: number[]; // 0-8 indices on 3x3 grid
  securityQuestions: [SecurityQuestionAnswer, SecurityQuestionAnswer];
  biometricsEnabled: {
    fingerprint: boolean;
    faceId: boolean;
    smartwatchUnlock: boolean;
  };
  showPasswordPlaintext: boolean;
  failedAttempts: number;
  isTemporarilyLocked: boolean;
  lockoutExpiryTime?: number;
  lastUnlockedTimestamp?: number;
}

// ==========================================
// 2. SMARTWATCH COMPANION & WEARABLE INTEGRATION
// ==========================================

export type SmartwatchBrand =
  | 'apple'
  | 'samsung'
  | 'wearos'
  | 'garmin'
  | 'fitbit'
  | 'polar'
  | 'withings'
  | 'amazfit'
  | 'generic';

export interface SmartwatchDevice {
  id: string;
  name: string;
  brand: SmartwatchBrand;
  brandLabel: string;
  model: string;
  batteryLevel: number; // %
  isConnected: boolean;
  isPaired: boolean;
  isWornOnWrist: boolean;
  heartRateBpm: number;
  streamActive: boolean;
  hapticFeedbackEnabled: boolean;
  wristGestureControls: boolean; // double shake = pause/play, twist = next soundscape
  smartUnlockAllowed: boolean;
  lastSyncTime: string;
}

// ==========================================
// 3. XR / AR & MINDROID MEDITATION GLASSES
// ==========================================

export type XRGlassesType =
  | 'mindroid'
  | 'meta_rayban'
  | 'meta_quest'
  | 'apple_vision'
  | 'xreal_air'
  | 'rokid'
  | 'other_ave';

export interface XRGlassesDevice {
  id: string;
  name: string;
  type: XRGlassesType;
  brand: string;
  description: string;
  isConnected: boolean;
  isSimulatedPreview: boolean;
  aveLightStrobeEnabled: boolean;
  strobeFrequencyHz: number;
  brightnessPct: number;
  colorPalette: 'red_blue_mindroid' | 'amber_twilight' | 'emerald_focus' | 'solfeggio_violet' | 'zen_white';
  syncWithBinauralBeat: boolean;
  connectionType: 'usb_c' | 'bluetooth_ble' | 'audio_jack_pulsing' | 'wireless_display';
  photosensitivityWarningAccepted: boolean;
}

export interface DeviceSystemMetadata {
  deviceBrand?: string;
  deviceModel?: string;
  osName?: string;
  osVersion?: string;
  browserName?: string;
  userAgent: string;
  screenResolution?: { width: number; height: number };
  sampleRate?: number;
  exportedTimestamp: string;
  appVersion: string;
}

export interface CaelixAppBackup {
  backupVersion: string; // 'caelix_backup_v2'
  exportedAt: string;
  sourceDevice: DeviceSystemMetadata;
  profiles: UserProfile[];
  activeProfileId?: string;
  securityConfig: AppSecurityConfig;
  preferences: {
    language?: SupportedLanguage;
    batterySaver?: boolean;
    autonomousRadio?: boolean;
    appIdentity?: any;
    sonyConnectConfig?: any;
    savedHomeCoords?: any;
    customVideos?: any;
  };
}

export interface CompatibilityDiscrepancy {
  category: 'hardware' | 'os' | 'security' | 'audio' | 'general';
  severity: 'info' | 'warning' | 'adapted';
  title: string;
  description: string;
  sourceValue?: string;
  targetValue?: string;
  actionTaken: string;
}

export interface BackupCompatibilityReport {
  isCompatible: boolean;
  hasDiscrepancies: boolean;
  fallbackModeApplied: boolean;
  sourceDeviceSummary: string;
  targetDeviceSummary: string;
  restoredProfilesCount: number;
  restoredSecurity: boolean;
  discrepancies: CompatibilityDiscrepancy[];
  instructionsForUser: string[];
}

// ==========================================
// SYNCHRONIZED LISTENING (SAMEN LUISTEREN) TYPES
// ==========================================

export type SyncSessionCategory = 
  | 'intervisie' 
  | 'mindfulness' 
  | 'team_focus' 
  | 'coaching' 
  | 'social_listen';

export type SyncParticipantRole = 'orchestrator' | 'listener';

export interface SyncEmotionItem {
  id?: string;
  emoji: string;
  label: string;
}

export interface SyncEmotionState {
  emoji?: string;
  label?: string;
  emotions?: SyncEmotionItem[]; // Array of up to 4 active emotions
  updatedAt: number;
}

export interface SyncParticipant {
  id: string;
  name: string;
  avatarId: string;
  avatarCustomImage?: string; // Base64 dataUrl if camera selfie photo was taken
  role: SyncParticipantRole;
  isLive: boolean;
  joinedAt: number;
  lastSeenAt: number;
  deviceType?: string;
  currentEmotion?: SyncEmotionState;
}

export interface SyncAudioState {
  audioType?: 'soundscape' | 'radio';
  soundscapeId: string;
  soundscapeName: string;
  soundscapeSubtitle?: string;
  binauralType?: string;
  binauralHz?: number;
  radioChannelId?: string;
  radioChannelTitle?: string;
  radioChannelSubtitle?: string;
  radioGenre?: string;
  radioGenreLabel?: string;
  radioStreamUrl?: string;
  radioImageUrl?: string;
  isPlaying: boolean;
  masterTimestampMs: number;
  serverSentAt: number;
  sessionCategory: SyncSessionCategory;
  sessionTitle: string;
  natureLayers?: Record<string, { enabled: boolean; volume: number }>;
  activeBreathingPhase?: 'inhale' | 'hold' | 'exhale' | 'idle';
  breathingSeconds?: number;
  ambientNoiseDecibels?: number;
}

export interface SyncReaction {
  id: string;
  userId: string;
  userName: string;
  userAvatarId: string;
  userAvatarCustomImage?: string;
  emoji: string;
  timestamp: number;
}

export interface SyncChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatarId: string;
  userAvatarCustomImage?: string;
  text: string;
  timestamp: number;
}

export interface SyncRoomInfo {
  roomCode: string; // e.g. "CX-8492" (15-min rotating code)
  hostId: string;
  hostName: string;
  createdAt: number;
  expiresAt: number;
  timeRemainingSeconds: number;
  category: SyncSessionCategory;
  title: string;
  audioState: SyncAudioState;
  participants: SyncParticipant[];
  recentReactions?: SyncReaction[];
  chatMessages?: SyncChatMessage[];
}

export interface SyncAvatarOption {
  id: string;
  name: string;
  category: 'zen' | 'mindfulness' | 'animals' | 'elements';
  icon: string; // emoji or icon name
  bgColor: string;
  textColor: string;
}




