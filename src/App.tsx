import { useCircadian } from './hooks/useCircadian';
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pause,
  Play,
  Sliders,
  Menu,
  Radio,
  Car,
  Bike,
  Footprints,
  Armchair,
  Users,
  ChevronDown,
  ChevronUp,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Lock,
  Activity,
  Sparkles,
} from 'lucide-react';
import {  calculateCircadianState } from './audio/circadianEngine';
import {  setupMediaSession } from './audio/mediaSessionManager';
import {  DEFAULT_SONY_CONFIG, sonyConnectService } from './audio/sonyConnectService';
import {  getBrandById } from './data/headphoneBrands';
import {  soundEngine } from './audio/soundEngine';
import {  AppLockScreenOverlay } from './components/AppLockScreenOverlay';
import {  SecuritySettingsModal } from './components/SecuritySettingsModal';
import {  SmartwatchCompanionModal } from './components/SmartwatchCompanionModal';
import {  XRGlassesModal } from './components/XRGlassesModal';
import { BreathingPacerOverlay } from './components/BreathingPacerOverlay';
import { CircadianRhythmWidget } from './components/CircadianRhythmWidget';
import { CaelixVisualizer } from './components/CaelixVisualizer';
import { VUMeter } from './components/VUMeter';
import {  InstallOnboardingModal } from './components/InstallOnboardingModal';
import {  LanguageSelectorModal } from './components/LanguageSelectorModal';
import {  LocationBiomeModal } from './components/LocationBiomeModal';
import {  MainMenuOverlay } from './components/MainMenuOverlay';
import {  OfflineManagerModal } from './components/OfflineManagerModal';
import {  PWAInstallBanner } from './components/PWAInstallBanner';
import {  ScenarioSelector } from './components/ScenarioSelector';
import {  SensorsBar } from './components/SensorsBar';
import {  SmartHomeAudioModal } from './components/SmartHomeAudioModal';
import {  SonySoundConnectModal } from './components/SonySoundConnectModal';
import {  SoundEngineSettingsModal } from './components/SoundEngineSettingsModal';
import {  ThemeSettingsModal } from './components/ThemeSettingsModal';
import {  AppInfoDisclaimerModal } from './components/AppInfoDisclaimerModal';
import {  TimerModal } from './components/TimerModal';
import {  TunePad } from './components/TunePad';
import {  TussenvoorzieningDashboardModal } from './components/TussenvoorzieningDashboardModal';
import {  PersonalProfileCalibrationModal } from './components/PersonalProfileCalibrationModal';
import {  NatureLayerMixerModal } from './components/NatureLayerMixerModal';
import {  TussenvoorzieningIntroVideoModal } from './components/TussenvoorzieningIntroVideoModal';
import {  VideoLibraryModal } from './components/VideoLibraryModal';
import {  UserProfileModal } from './components/UserProfileModal';
import {  BackupRestoreModal } from './components/BackupRestoreModal';
import {  AiSoundPlanModal } from './components/AiSoundPlanModal';
import {  BiometricHeartRateModal } from './components/BiometricHeartRateModal';
import {  ActivityAdviseBanner } from './components/ActivityAdviseBanner';
import {  AutonomousRadioModal } from './components/AutonomousRadioModal';
import {  SynchronizedListeningModal } from './components/SynchronizedListeningModal';
import {  SyncListeningFloatingBar } from './components/SyncListeningFloatingBar';
import {  SubscriptionTierModal } from './components/SubscriptionTierModal';
import {  MasterAccountModal } from './components/MasterAccountModal';
import {  ProBadge } from './components/ProBadge';
import {  ScrollingMarqueeTitle } from './components/ScrollingMarqueeTitle';
import {  syncListeningService } from './services/syncListeningService';
import {  SOUNDSCAPES } from './data/soundscapes';
import {  FREE_RADIO_CHANNELS } from './data/radioChannels';
import {  useTranslation } from './i18n/LanguageContext';
import {  deviceCapabilitiesService } from './services/deviceCapabilitiesService';
import {  profileService } from './services/profileService';
import {  appSecurityService } from './services/appSecurityService';
import {  sensorPollingService } from './services/sensorPollingService';
import {  activityRecognitionService } from './services/activityRecognitionService';
import {  autonomousRadioService } from './services/autonomousRadioService';
import {  localAiNeuroEngine } from './services/localAiNeuroEngine';
import {  subscriptionTierService } from './services/subscriptionTierService';
import {  masterAuthService } from './services/masterAuthService';
import {  ActiveAppAccessMode } from './types/subscription';
import { 
  AppTheme,
  AutonomousRadioState,
  BiometricInputs,
  CircadianState,
  DetectedActivityState,
  LocationAcousticBiome,
  SonySoundConnectConfig,
  SoundEngineMixer,
  Soundscape,
  SoundscapeId,
  SyncRoomInfo,
  TimerSettings,
  UserProfile,
  VisualGeometry,
} from './types';

export default function App() {
  const { energyLevel, phaseName } = useCircadian();

  // Active Soundscape (Defaults to Relax)
  const [currentSoundscape, setCurrentSoundscape] = useState<Soundscape>(SOUNDSCAPES[0]); // Relax
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [radioStatus, setRadioStatus] = useState(soundEngine.getRadioStatus());

  // Sync Circadian Energy to Audio Engine
  useEffect(() => {
    if (isPlaying) {
      soundEngine.updateCircadian(energyLevel);
    }
  }, [energyLevel, isPlaying]);
  const [timeRemaining, setTimeRemaining] = useState<number>((SOUNDSCAPES[0]?.defaultDurationMin ?? 20) * 60);

  // Circadian & Biological State
  const [circadian, setCircadian] = useState<CircadianState>(calculateCircadianState());

  // Biometric & Environmental Inputs
  const [biometrics, setBiometrics] = useState<BiometricInputs>({
    heartRate: 68,
    isHeartRateLive: false,
    weather: 'sunny',
    temperatureC: 19,
    daylightLux: 45000,
    motionState: 'sitting',
    stepCadence: 0,
    locationName: 'Amsterdam, Vondelpark',
  });

  // Universal Headphone & ANC Configuration
  const [sonyConfig, setSonyConfig] = useState<SonySoundConnectConfig>(DEFAULT_SONY_CONFIG);
  const activeHeadphoneBrand = getBrandById(sonyConfig.activeBrand || 'generic');

  // Timer Configuration
  const [timer, setTimer] = useState<TimerSettings>({
    mode: 'duration',
    durationMinutes: 45,
    timeRemainingSeconds: 45 * 60,
    isRunning: false,
    pomodoroState: 'focus',
    pomodoroCycleCount: 0,
    smartWakeupFadeInMinutes: 5,
    targetAlarmTime: null,
  });

  // Sound Engine Mixer
  const [mixer, setMixer] = useState<SoundEngineMixer>(soundEngine.getMixer());

  // Visual & Theming Settings (Defaults to 'auto' for Android system setting; light mode upon fresh install)
  const [geometry, setGeometry] = useState<VisualGeometry>('pentagon');
  const [theme, setTheme] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem('caelix_app_theme');
      if (saved === 'auto' || saved === 'light' || saved === 'dark' || saved === 'circadian_auto') {
        return saved as AppTheme;
      }
    } catch {}
    return 'auto';
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // System Dark Mode Live Listener (for Android auto theme)
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false; // Initial fresh install starts in light mode
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemPrefersDark(e.matches);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  // Battery Saver & Background Optimization
  const [batterySaver, setBatterySaver] = useState<boolean>(() => {
    return sensorPollingService.getBatterySaver();
  });

  const handleToggleBatterySaver = (enabled: boolean) => {
    setBatterySaver(enabled);
    sensorPollingService.setBatterySaver(enabled);
    sonyConnectService.updateConfig({ batterySaver: enabled });
  };

  // Modals Visibility
  const [showSonyModal, setShowSonyModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showTimerModal, setShowTimerModal] = useState(false);
  const [showCalibrationModal, setShowCalibrationModal] = useState(false);
  const [showNatureModal, setShowNatureModal] = useState(false);
  const [showAiPlanModal, setShowAiPlanModal] = useState(false);
  const [showHRModal, setShowHRModal] = useState(false);
  const [heartRate, setHeartRate] = useState(70);
  const [isLiveHR, setIsLiveHR] = useState(false);
  const [showTunePad, setShowTunePad] = useState(false);
  const [showSmartHomeModal, setShowSmartHomeModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAppInfoModal, setShowAppInfoModal] = useState(false);
  const [focusPrivacyInAppInfo, setFocusPrivacyInAppInfo] = useState(false);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [lastActiveMenuItem, setLastActiveMenuItem] = useState<string | null>(() => {
    try {
      return localStorage.getItem('caelix_last_menu_item');
    } catch {
      return null;
    }
  });

  // User Profile & De Tussenvoorziening Installation / Onboarding
  const [activeProfile, setActiveProfile] = useState<UserProfile>(() => profileService.getActiveProfile());
  const [showOnboardingModal, setShowOnboardingModal] = useState<boolean>(
    () => !activeProfile.isCompletedOnboarding
  );

  useEffect(() => {
    const unsub = profileService.subscribe((p) => {
      setActiveProfile(p);
    });
    return () => unsub();
  }, []);
  const [showTvDashboardModal, setShowTvDashboardModal] = useState<boolean>(false);
  const [showIntroVideoModal, setShowIntroVideoModal] = useState<boolean>(false);
  const [showVideoLibraryModal, setShowVideoLibraryModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showSecuritySettingsModal, setShowSecuritySettingsModal] = useState<boolean>(false);
  const [showSmartwatchModal, setShowSmartwatchModal] = useState<boolean>(false);
  const [showXRGlassesModal, setShowXRGlassesModal] = useState<boolean>(false);
  const [showBackupRestoreModal, setShowBackupRestoreModal] = useState<boolean>(false);
  const [showSyncListeningModal, setShowSyncListeningModal] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);
  const [showMasterAccountModal, setShowMasterAccountModal] = useState<boolean>(false);
  const [lockedFeatureReason, setLockedFeatureReason] = useState<string | null>(null);
  const [accessMode, setAccessMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );
  const [showSensorsAndAdvice, setShowSensorsAndAdvice] = useState<boolean>(false);

  const openSubscriptionWithReason = (reason?: string) => {
    setLockedFeatureReason(reason || null);
    setShowSubscriptionModal(true);
  };

  useEffect(() => {
    const unsubTier = subscriptionTierService.subscribe((mode) => {
      setAccessMode(mode);
    });
    masterAuthService.refreshStatus();
    return () => unsubTier();
  }, []);

  const [syncRoomInfo, setSyncRoomInfo] = useState<SyncRoomInfo | null>(() =>
    syncListeningService.getCurrentRoom()
  );
  const [isSyncOrchestrator, setIsSyncOrchestrator] = useState<boolean>(() =>
    syncListeningService.isOrchestrator()
  );

  // App Startup Security & Lock Screen State
  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    const cfg = appSecurityService.getConfig();
    return !!cfg.isLockEnabled;
  });

  // 24/7 Autonomous Radio & Sensor Activity Recognition
  const [showAutonomousRadioModal, setShowAutonomousRadioModal] = useState<boolean>(false);
  const [activityState, setActivityState] = useState<DetectedActivityState>(() =>
    activityRecognitionService.getState()
  );
  const [radioState, setRadioState] = useState<AutonomousRadioState>(() =>
    autonomousRadioService.getState()
  );
  const [isAdviseBannerDismissed, setIsAdviseBannerDismissed] = useState<boolean>(false);
  const lastDetectedActivityRef = useRef<string>(activityState.activity);
  const currentSoundscapeRef = useRef<Soundscape>(currentSoundscape);
  const isPlayingRef = useRef<boolean>(isPlaying);

  useEffect(() => {
    currentSoundscapeRef.current = currentSoundscape;
  }, [currentSoundscape]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Sync radio stream status so soundscape playback UI state stays consistent
  useEffect(() => {
    const unsubRadioStatus = soundEngine.subscribeRadioStatus((status) => {
      setRadioStatus(status);
      if (status.isPlaying) {
        setIsPlaying(false);
      }
    });
    return () => {
      unsubRadioStatus();
    };
  }, []);

  // Scroll position detector for floating mini arrow scroll indicator
  const [isScrolledDown, setIsScrolledDown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const rootEl = document.getElementById('caelix-app-root');
      const scrollPos = rootEl ? rootEl.scrollTop : window.scrollY;
      setIsScrolledDown(scrollPos > 80);
    };

    const rootEl = document.getElementById('caelix-app-root');
    if (rootEl) {
      rootEl.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      if (rootEl) {
        rootEl.removeEventListener('scroll', handleScroll);
      }
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleScrollToggle = () => {
    const rootEl = document.getElementById('caelix-app-root');
    if (isScrolledDown) {
      if (rootEl) rootEl.scrollTo({ top: 0, behavior: 'smooth' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const dockEl = document.getElementById('caelix-scenario-selector');
      if (dockEl) {
        dockEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        if (rootEl) rootEl.scrollTo({ top: 400, behavior: 'smooth' });
        window.scrollTo({ top: 400, behavior: 'smooth' });
      }
    }
  };

  // i18n Translation Hook
  const { t, language, setLanguage } = useTranslation();

  // Synchronized Listening Service Subscription
  useEffect(() => {
    const unsubscribe = syncListeningService.subscribe((event) => {
      const room = syncListeningService.getCurrentRoom();
      setSyncRoomInfo(room);
      setIsSyncOrchestrator(syncListeningService.isOrchestrator());

      if (event.type === 'session_closed' || event.type === 'session_expired') {
        setSyncRoomInfo(null);
        setIsPlaying(false);
        soundEngine.pause();
        soundEngine.stopRadio();
      }

      if (event.type === 'audio_state' && event.data && !syncListeningService.isOrchestrator()) {
        const audioState = event.data;
        if (audioState.audioType === 'radio') {
          setIsPlaying(false);
          if (!audioState.isPlaying) {
            soundEngine.pauseRadio();
            soundEngine.stopRadio();
          }
        } else {
          const matched = SOUNDSCAPES.find((s) => s.id === audioState.soundscapeId);
          if (matched) {
            setCurrentSoundscape(matched);
          }
          setIsPlaying(Boolean(audioState.isPlaying));
          if (!audioState.isPlaying) {
            soundEngine.pause();
            soundEngine.stopRadio();
          }
        }
      }
    });

    return unsubscribe;
  }, []);

  // Request wake lock for active background execution
  useEffect(() => {
    deviceCapabilitiesService.requestWakeLock();
  }, []);

  // Set document title
  useEffect(() => {
    document.title = 'Caelix Resonance';
  }, []);

  // Circadian & Android system dynamic theme resolution
  const isDarkTheme =
    theme === 'dark'
      ? true
      : theme === 'light'
      ? false
      : theme === 'circadian_auto'
      ? circadian.phaseCode === 'sleep' ||
        circadian.phaseCode === 'recharge' ||
        circadian.phaseCode === 'wind_down'
      : systemPrefersDark; // 'auto' mode follows Android device setting

  // Synchronize document classes for global theme styling
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isDarkTheme) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      document.body.classList.add('dark');
      document.body.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      document.body.classList.remove('dark');
      document.body.classList.add('light');
    }
  }, [isDarkTheme]);

  // 1. Circadian Clock Interval (updates every 30 seconds)
  useEffect(() => {
    const updateCircadian = () => {
      setCircadian(calculateCircadianState());
    };
    const interval = setInterval(updateCircadian, 30000);
    return () => clearInterval(interval);
  }, []);

  // 2. Subscribe to Sony Sound Connect Service
  useEffect(() => {
    const unsubscribe = sonyConnectService.subscribe((cfg) => {
      setSonyConfig(cfg);
    });
    return unsubscribe;
  }, []);

  // 2b. Sensor Polling Service (dynamic background frequency & battery saver)
  useEffect(() => {
    sensorPollingService.start();
    const unsubscribe = sensorPollingService.subscribe((updates) => {
      setBiometrics((prev) => ({ ...prev, ...updates }));
    });
    return () => {
      unsubscribe();
      sensorPollingService.stop();
    };
  }, []);

  // 2b-2. Local AI Neuro-Engine Sync (Caelix bio-acoustic adaptation)
  useEffect(() => {
    localAiNeuroEngine.updateInputs(circadian, biometrics);
  }, [circadian, biometrics]);

  // 2c. Activity Recognition & 24/7 Autonomous Radio Subscription
  useEffect(() => {
    const unsubActivity = activityRecognitionService.subscribe((act) => {
      setActivityState(act);
      lastDetectedActivityRef.current = act.activity;
      autonomousRadioService.evaluateBroadcastState(act);
    });

    const unsubRadio = autonomousRadioService.subscribe((rad) => {
      setRadioState(rad);
    });

    const unsubTransition = autonomousRadioService.onTrackTransition(
      (soundscapeId, reason, audioType, radioChannelId) => {
        // Only switch automatically if 24/7 autonomous radio is explicitly enabled
        if (!autonomousRadioService.getState().isEnabled) return;

        if (audioType === 'radio' && radioChannelId) {
          const channel =
            FREE_RADIO_CHANNELS.find((c) => c.id === radioChannelId) || FREE_RADIO_CHANNELS[0];
          if (channel) {
            soundEngine.stop();
            setIsPlaying(false);
            soundEngine.playRadioChannel(channel);
            deviceCapabilitiesService.sendLocalNotification(
              '24/7 Autonoom Radio Wissel',
              `${channel.title} is nu on air (${reason})`
            );
            return;
          }
        }

        // Switching to soundscape: stop streaming radio if playing
        if (soundEngine.getRadioStatus().isPlaying) {
          soundEngine.stopRadio();
        }

        const target = SOUNDSCAPES.find((s) => s.id === soundscapeId);
        if (target) {
          setCurrentSoundscape(target);
          setTimeRemaining((target.defaultDurationMin ?? 45) * 60);

          if (isPlayingRef.current) {
            if (currentSoundscapeRef.current?.id === target.id && soundEngine.getIsRunning()) {
              return;
            }
            soundEngine.play(target);
            setIsPlaying(true);
            sonyConnectService.syncAmbientSoundForSoundscape(target.id);
          }

          deviceCapabilitiesService.sendLocalNotification(
            '24/7 Autonoom Radio Wissel',
            `${target.name} is nu on air (${reason})`
          );
        }
      }
    );

    return () => {
      unsubActivity();
      unsubRadio();
      unsubTransition();
    };
  }, []);

  // 3. Timer Countdown Engine
  useEffect(() => {
    if (!timer.isRunning) return;

    const timerInterval = setInterval(() => {
      setTimer((prev) => {
        if (prev.timeRemainingSeconds <= 1) {
          if (prev.mode === 'pomodoro') {
            const nextState = prev.pomodoroState === 'focus' ? 'break' : 'focus';
            const nextDuration = nextState === 'focus' ? 25 * 60 : 5 * 60;
            return {
              ...prev,
              pomodoroState: nextState,
              timeRemainingSeconds: nextDuration,
              pomodoroCycleCount:
                nextState === 'break' ? prev.pomodoroCycleCount + 1 : prev.pomodoroCycleCount,
            };
          } else {
            soundEngine.pause();
            setIsPlaying(false);
            return {
              ...prev,
              isRunning: false,
              timeRemainingSeconds: prev.durationMinutes * 60,
            };
          }
        }
        return {
          ...prev,
          timeRemainingSeconds: prev.timeRemainingSeconds - 1,
        };
      });
    }, 1000);

    return () => clearInterval(timerInterval);
  }, [timer.isRunning, timer.mode]);

  // 4. Android Lockscreen & Bluetooth MediaSession Setup
  useEffect(() => {
    setupMediaSession(
      currentSoundscape,
      isPlaying,
      {
        onPlay: () => handleTogglePlay(),
        onPause: () => handleTogglePlay(),
        onNext: () => handleNextSoundscape(),
        onPrev: () => handlePrevSoundscape(),
      },
      activeProfile
    );
  }, [currentSoundscape, isPlaying, activeProfile]);

  // Audio Playback Handlers
  
  // Countdown Timer
  useEffect(() => {
    let interval: number | undefined;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleStop();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval !== undefined) clearInterval(interval);
    };
  }, [isPlaying]);

  const handleStop = () => {
    soundEngine.pause();
    soundEngine.stopRadio();
    setIsPlaying(false);
    setTimeRemaining((currentSoundscape.defaultDurationMin ?? 45) * 60);

    if (syncListeningService.isOrchestrator()) {
      syncListeningService.broadcastPlaybackToggle(false);
    }
  };

  const handleSyncFloatingTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const radioStatus = soundEngine.getRadioStatus();
    if (isSyncOrchestrator) {
      if (isPlaying || radioStatus.isPlaying) {
        soundEngine.pause();
        soundEngine.pauseRadio();
        setIsPlaying(false);
        syncListeningService.broadcastPlaybackToggle(false);
      } else {
        soundEngine.play(currentSoundscape);
        setIsPlaying(true);
        syncListeningService.broadcastSoundscapeChange(currentSoundscape, true);
      }
    } else {
      if (isPlaying || radioStatus.isPlaying) {
        soundEngine.pause();
        soundEngine.pauseRadio();
        setIsPlaying(false);
      } else {
        const room = syncListeningService.getCurrentRoom();
        if (room?.audioState?.audioType === 'radio' && room.audioState.radioChannelId) {
          const ch = FREE_RADIO_CHANNELS.find(c => c.id === room.audioState?.radioChannelId);
          if (ch) soundEngine.playRadioChannel(ch);
        } else {
          soundEngine.play(currentSoundscape);
          setIsPlaying(true);
        }
      }
    }
  };

  const handleSyncFloatingStopOrLeave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.pause();
    soundEngine.stopRadio();
    setIsPlaying(false);
    if (isSyncOrchestrator) {
      await syncListeningService.closeSessionAsOrchestrator();
    } else {
      await syncListeningService.leaveRoom();
    }
    setSyncRoomInfo(null);
  };

  const formatTime = (seconds: number) => {
    const safeSec = isNaN(seconds) || seconds < 0 ? 0 : Math.floor(seconds);
    const h = Math.floor(safeSec / 3600);
    const m = Math.floor((safeSec % 3600) / 60);
    const s = safeSec % 60;
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleTuneChange = (x: number, y: number) => {
    soundEngine.setTune(x, y, currentSoundscape.category);
  };

  const handleTogglePlay = () => {
    const currentRadio = soundEngine.getRadioStatus();
    if (currentRadio.isPlaying) {
      soundEngine.pauseRadio();
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastPlaybackToggle(false);
      }
      return;
    }

    if (currentRadio.channel && !isPlaying) {
      soundEngine.resumeRadio();
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastPlaybackToggle(true);
      }
      return;
    }

    if (isPlaying) {
      soundEngine.pause();
      setIsPlaying(false);
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastPlaybackToggle(false);
      }
    } else {
      soundEngine.stopRadio();
      soundEngine.play(currentSoundscape, true);
      setIsPlaying(true);
      sonyConnectService.syncAmbientSoundForSoundscape(currentSoundscape.id);
      if (syncListeningService.isOrchestrator()) {
        syncListeningService.broadcastSoundscapeChange(currentSoundscape, true);
      }
    }
  };

  const handleReturnToSoundscape = () => {
    soundEngine.stopRadio();
    soundEngine.play(currentSoundscape, true);
    setIsPlaying(true);
    sonyConnectService.syncAmbientSoundForSoundscape(currentSoundscape.id);
    if (syncListeningService.isOrchestrator()) {
      syncListeningService.broadcastSoundscapeChange(currentSoundscape, true);
    }
  };

  const handleMasterVolumeChange = (nextVol: number) => {
    soundEngine.setMasterVolume(nextVol);
    setMixer(soundEngine.getMixer());
  };

  const handleToggleMute = () => {
    soundEngine.toggleMute();
    setMixer(soundEngine.getMixer());
  };

  const handleSelectSoundscape = (soundscape: Soundscape) => {
    // Capture radio active state before stopping so transitions work accurately
    const isRadioActive = soundEngine.getRadioStatus().isPlaying;
    soundEngine.stopRadio();

    const isSameSoundscape = currentSoundscape.id === soundscape.id;

    if (isSameSoundscape) {
      // If radio was playing, switch to resuming this soundscape
      if (isRadioActive) {
        soundEngine.play(soundscape, true);
        setIsPlaying(true);
        sonyConnectService.syncAmbientSoundForSoundscape(soundscape.id);
        if (syncListeningService.isOrchestrator()) {
          syncListeningService.broadcastSoundscapeChange(soundscape, true);
        }
        return;
      }

      if (isPlaying) {
        // User clicked again on the active playing soundscape -> pause!
        soundEngine.pause();
        setIsPlaying(false);
        // Preserves timeRemaining in memory so it does not reset
        if (syncListeningService.isOrchestrator()) {
          syncListeningService.broadcastPlaybackToggle(false);
        }
      } else {
        // User clicked again on the paused soundscape -> resume from where left off!
        soundEngine.play(soundscape, true);
        setIsPlaying(true);
        sonyConnectService.syncAmbientSoundForSoundscape(soundscape.id);
        if (syncListeningService.isOrchestrator()) {
          syncListeningService.broadcastPlaybackToggle(true);
        }
      }
      return;
    }

    // User clicked on a different soundscape:
    // Reset paused memory and start fresh from the beginning
    soundEngine.resetPlaybackMemory();
    setCurrentSoundscape(soundscape);
    setTimeRemaining((soundscape.defaultDurationMin ?? 45) * 60);
    sonyConnectService.syncAmbientSoundForSoundscape(soundscape.id);
    soundEngine.play(soundscape, false);
    setIsPlaying(true);

    if (syncListeningService.isOrchestrator()) {
      syncListeningService.broadcastSoundscapeChange(soundscape, true);
    }
  };

  const handleNextSoundscape = () => {
    const currentRadio = soundEngine.getRadioStatus();
    if (currentRadio.channel) {
      const idx = FREE_RADIO_CHANNELS.findIndex((c) => c.id === currentRadio.channel?.id);
      const nextChannel = FREE_RADIO_CHANNELS[(idx + 1) % FREE_RADIO_CHANNELS.length];
      if (nextChannel) {
        soundEngine.playRadioChannel(nextChannel);
      }
      return;
    }
    const allowed = SOUNDSCAPES.filter((s, i) =>
      subscriptionTierService.isSoundscapeAllowed(s.id, i)
    );
    const pool = allowed.length > 0 ? allowed : SOUNDSCAPES;
    const currentIndex = pool.findIndex((s) => s.id === currentSoundscape.id);
    const nextIndex = (currentIndex + 1) % pool.length;
    handleSelectSoundscape(pool[nextIndex]);
  };

  const handlePrevSoundscape = () => {
    const currentRadio = soundEngine.getRadioStatus();
    if (currentRadio.channel) {
      const idx = FREE_RADIO_CHANNELS.findIndex((c) => c.id === currentRadio.channel?.id);
      const prevChannel =
        FREE_RADIO_CHANNELS[(idx - 1 + FREE_RADIO_CHANNELS.length) % FREE_RADIO_CHANNELS.length];
      if (prevChannel) {
        soundEngine.playRadioChannel(prevChannel);
      }
      return;
    }
    const allowed = SOUNDSCAPES.filter((s, i) =>
      subscriptionTierService.isSoundscapeAllowed(s.id, i)
    );
    const pool = allowed.length > 0 ? allowed : SOUNDSCAPES;
    const currentIndex = pool.findIndex((s) => s.id === currentSoundscape.id);
    const prevIndex = (currentIndex - 1 + pool.length) % pool.length;
    handleSelectSoundscape(pool[prevIndex]);
  };

  const handleQuickAccessTrigger = (soundscapeId: SoundscapeId) => {
    const target = SOUNDSCAPES.find((s) => s.id === soundscapeId);
    if (target) {
      handleSelectSoundscape(target);
      if (!isPlaying) {
        soundEngine.play(target);
        setIsPlaying(true);
      }
    }
  };

  // Google Maps Location Grounding Tuning Handler
  const handleApplyLocationTuning = (biome: LocationAcousticBiome) => {
    setBiometrics((prev) => ({
      ...prev,
      locationName: biome.locationName,
    }));

    const matchedSoundscape = SOUNDSCAPES.find((s) => s.id === biome.recommendedSoundscape);
    if (matchedSoundscape) {
      handleSelectSoundscape(matchedSoundscape);
    }

    soundEngine.setMixer({
      harmonicDroneVolume: biome.recommendedTuning.harmonicDroneVolume,
      proceduralNoiseVolume: biome.recommendedTuning.noiseMaskingVolume,
    });
    setMixer(soundEngine.getMixer());

    // Sync Sony Sound Connect ANC mode
    sonyConnectService.updateConfig({
      ambientSoundControl: {
        ...sonyConfig.ambientSoundControl,
        mode: biome.recommendedTuning.sonyAncMode === 'cancelling' ? 'cancelling' : 'ambient',
        voiceFocus: biome.recommendedTuning.sonyAncMode === 'ambient_voice',
      },
    });
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Activity Recommendation & Autonomous Radio Handlers
  const handleApplyActivityRecommendation = (
    soundscape: Soundscape,
    ancMode: string,
    _binauralHz: number
  ) => {
    handleSelectSoundscape(soundscape);
    if (!isPlaying) {
      soundEngine.play(soundscape);
      setIsPlaying(true);
    }
    // Update Sony ANC
    sonyConnectService.updateConfig({
      ambientSoundControl: {
        ...sonyConfig.ambientSoundControl,
        mode: ancMode === 'cancelling' ? 'cancelling' : 'ambient',
        voiceFocus: ancMode === 'ambient_voice',
      },
    });
    setIsAdviseBannerDismissed(true);
  };

  const handleEnableAutonomousRadioFromBanner = () => {
    autonomousRadioService.setEnabled(true);
    if (!isPlaying) {
      soundEngine.play(currentSoundscape);
      setIsPlaying(true);
    }
    setIsAdviseBannerDismissed(true);
  };

  const formatTimerBadge = () => {
    const m = Math.floor(timer.timeRemainingSeconds / 60);
    const s = timer.timeRemainingSeconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      id="caelix-app-root"
      className={`relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-between overflow-y-auto overflow-x-hidden font-sans transition-colors duration-500 ${
        isDarkTheme ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'
      }`}
    >
      {/* PWA In-App Install Banner */}
      <PWAInstallBanner isDarkTheme={isDarkTheme} />

      {/* 4-7-8 Breathing Pacer Mode Overlay */}
      <BreathingPacerOverlay
        isActive={currentSoundscape.id === 'breathing_pacer' && isPlaying}
        onClose={() => handleSelectSoundscape(SOUNDSCAPES[0])} // switch to Relax
        isDarkTheme={isDarkTheme}
      />

      {/* --- TOP APP BAR (Bovenaan Caelix Logo, daaronder Menu & Instellingen knoppen voor Android) --- */}
      <header
        className={`sticky top-0 z-30 w-full px-3 sm:px-4 pt-2.5 pb-2 flex flex-col gap-2 transition-colors duration-300 backdrop-blur-md ${
          isDarkTheme ? 'bg-zinc-950/90 border-b border-zinc-800/60' : 'bg-zinc-50/90 border-b border-zinc-200/80'
        }`}
      >
        {/* Row 1: Caelix Logo & App Identity Boven Aan */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2.5 text-left min-w-0">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${
                isDarkTheme ? 'border-zinc-700 bg-zinc-900 shadow-inner' : 'border-zinc-300 bg-white shadow-xs'
              }`}
            >
              <div className="w-3 h-3 rounded-full bg-gradient-to-tr from-cyan-400 to-indigo-500 shadow-sm" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider font-mono">
                  CAELIX RESONANCE
                </span>
                <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-md border uppercase font-bold ${
                  isDarkTheme
                    ? 'bg-zinc-800/60 text-zinc-300 border-zinc-700/50'
                    : 'bg-zinc-200 text-zinc-950 border-zinc-300'
                }`}>
                  {currentSoundscape.binauralType}
                </span>
              </div>
              <span className={`text-[10px] block truncate max-w-[200px] sm:max-w-md ${
                isDarkTheme ? 'opacity-65 text-zinc-300' : 'text-zinc-800 font-semibold'
              }`}>
                {currentSoundscape.name} &bull; {currentSoundscape.subtitle}
              </span>
            </div>
          </div>

          {/* Quick Subscription / Local Trial Badge Pill */}
          <button
            onClick={() => openSubscriptionWithReason()}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition shadow-xs shrink-0 cursor-pointer ${
              isDarkTheme
                ? 'border-amber-400/40 bg-gradient-to-r from-amber-500/15 via-yellow-400/20 to-amber-500/15 text-amber-300 hover:border-amber-300'
                : 'border-amber-500/60 bg-amber-100 text-zinc-950 font-bold hover:bg-amber-200'
            }`}
            title="Abonnementen, 14-dagen proefperiode & lokale licentie"
          >
            <ProBadge size="xs" />
            <span className={`text-[10px] font-bold ${isDarkTheme ? 'text-amber-300' : 'text-zinc-950'}`}>
              {subscriptionTierService.getHeaderBadgeLabel()}
            </span>
          </button>
        </div>

        {/* Row 2: Menu, Instellingen en Snelknoppen Daaronder */}
        <div className="flex items-center gap-1.5 w-full overflow-x-auto no-scrollbar py-0.5">
          {/* Menu knop - duidelijk en direct toegankelijk */}
          <button
            onClick={() => setShowMainMenu(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition shadow-xs shrink-0 cursor-pointer ${
              isDarkTheme
                ? 'bg-zinc-900 border-zinc-700 text-white hover:bg-zinc-800 hover:border-zinc-500'
                : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:bg-zinc-200'
            }`}
            title="Open Hoofdmenu"
          >
            <Menu className="w-4 h-4 text-cyan-500" />
            <span>Menu</span>
          </button>

          {/* Instellingen knop (Sound Engine, Mixer & Visuals) */}
          {(() => {
            const locked = !subscriptionTierService.isMenuAllowed('settings');
            const reqTier = subscriptionTierService.getRequiredTierLabelForMenu('settings');
            return (
              <button
                onClick={() =>
                  locked
                    ? openSubscriptionWithReason(`Sound Engine & Instellingen vereist ${reqTier}.`)
                    : setShowSettingsModal(true)
                }
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition shadow-xs shrink-0 cursor-pointer ${
                  locked
                    ? isDarkTheme
                      ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-amber-500/40'
                      : 'bg-zinc-100/80 border-zinc-300 text-zinc-600 hover:border-amber-400'
                    : isDarkTheme
                    ? 'bg-zinc-900/90 border-zinc-800 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800'
                    : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:bg-zinc-200 font-semibold'
                }`}
                title={locked ? `Vergrendeld — vereist ${reqTier}` : 'Sound Engine, Mixer & Instellingen'}
              >
                {locked ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Sliders className="w-3.5 h-3.5 text-indigo-500" />}
                <span>Instellingen</span>
              </button>
            );
          })()}

          {/* 24/7 Autonoom Radio & Sensor Button */}
          {(() => {
            const locked = !subscriptionTierService.isMenuAllowed('autonomousRadio');
            const reqTier = subscriptionTierService.getRequiredTierLabelForMenu('autonomousRadio');
            return (
              <button
                onClick={() =>
                  locked
                    ? openSubscriptionWithReason(`24/7 Autonoom Radio & Sensoren vereist ${reqTier}.`)
                    : setShowAutonomousRadioModal(true)
                }
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition shrink-0 cursor-pointer ${
                  locked
                    ? isDarkTheme
                      ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-amber-500/40'
                      : 'bg-zinc-100/80 border-zinc-300 text-zinc-600 hover:border-amber-400'
                    : radioState.isEnabled
                    ? isDarkTheme
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-xs'
                      : 'bg-cyan-100 text-zinc-950 font-bold border-cyan-400 shadow-xs'
                    : isDarkTheme
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:border-zinc-400 font-semibold'
                }`}
                title={locked ? `Vergrendeld — vereist ${reqTier}` : '24/7 Autonoom Radio & Sensoren'}
              >
                {locked ? (
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Radio className={`w-3.5 h-3.5 ${radioState.isEnabled ? 'text-cyan-500 animate-pulse' : 'text-zinc-500'}`} />
                )}
                <span className="font-semibold">
                  {radioState.isEnabled ? '24/7 Radio' : 'Radio'}
                </span>
                {!locked && (
                  <span className="flex items-center gap-1 text-[11px] opacity-80 pl-1 border-l border-zinc-400/40 dark:border-zinc-700/50">
                    {activityState.activity === 'in_vehicle' && <><Car className="w-3 h-3 text-amber-500" /><span className="hidden md:inline">Auto</span></>}
                    {activityState.activity === 'bicycling' && <><Bike className="w-3 h-3 text-emerald-500" /><span className="hidden md:inline">Fiets</span></>}
                    {activityState.activity === 'walking' && <><Footprints className="w-3 h-3 text-cyan-500" /><span className="hidden md:inline">Lopen</span></>}
                    {activityState.activity === 'sitting' && <><Armchair className="w-3 h-3 text-indigo-500" /><span className="hidden md:inline">Bureau</span></>}
                  </span>
                )}
              </button>
            );
          })()}

          {/* Synchronized Listening Button */}
          {(() => {
            const locked = !subscriptionTierService.isMenuAllowed('syncListening');
            const reqTier = subscriptionTierService.getRequiredTierLabelForMenu('syncListening');
            return (
              <button
                onClick={() =>
                  locked
                    ? openSubscriptionWithReason(`Samen Luisteren (Realtime Sync) vereist ${reqTier}.`)
                    : setShowSyncListeningModal(true)
                }
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition shrink-0 cursor-pointer ${
                  locked
                    ? isDarkTheme
                      ? 'bg-zinc-900/50 border-zinc-800 text-zinc-500 hover:border-amber-500/40'
                      : 'bg-zinc-100/80 border-zinc-300 text-zinc-600 hover:border-amber-400'
                    : syncRoomInfo
                    ? isDarkTheme
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-xs'
                      : 'bg-amber-100 text-zinc-950 font-bold border-amber-400 shadow-xs'
                    : isDarkTheme
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:border-zinc-400 font-semibold'
                }`}
                title={locked ? `Vergrendeld — vereist ${reqTier}` : 'Samen Luisteren (Realtime Sync & Intervisie)'}
              >
                {locked ? (
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Users className={`w-3.5 h-3.5 ${syncRoomInfo ? 'text-amber-500 animate-pulse' : 'text-zinc-500'}`} />
                )}
                <span className="font-semibold">
                  {syncRoomInfo ? `Sync (${syncRoomInfo.participants?.length || 1})` : 'Sync'}
                </span>
              </button>
            );
          })()}
        </div>
      </header>

      {/* --- COMPACT 1-TAP COLLAPSIBLE SENSORS & ADVICE TOGGLE --- */}
      <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 pt-2 z-20">
        <button
          onClick={() => setShowSensorsAndAdvice((prev) => !prev)}
          className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl border text-[11px] transition-all cursor-pointer ${
            isDarkTheme
              ? 'bg-zinc-900/75 border-zinc-800 text-zinc-300 hover:border-zinc-700'
              : 'bg-white border-zinc-200 text-zinc-900 hover:border-zinc-300 shadow-xs'
          }`}
          aria-expanded={showSensorsAndAdvice}
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            <Activity className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span className="font-bold shrink-0">Sensoren & Advies</span>
            <span className={`font-mono text-[10px] truncate ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {biometrics.heartRate} BPM • {biometrics.temperatureC}°C •{' '}
              {activityState.activity === 'in_vehicle'
                ? 'Auto'
                : activityState.activity === 'bicycling'
                ? 'Fiets'
                : activityState.activity === 'walking'
                ? 'Lopen'
                : 'Rust / Bureau'}
            </span>
          </span>
          <span className="flex items-center gap-1 shrink-0 font-semibold text-[10px] opacity-80">
            {!showSensorsAndAdvice && !isAdviseBannerDismissed && !radioState.isEnabled && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
            )}
            <span>{showSensorsAndAdvice ? 'Verberg' : 'Toon'}</span>
            {showSensorsAndAdvice ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {showSensorsAndAdvice && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden mt-2 space-y-2"
            >
              <SensorsBar
                biometrics={biometrics}
                circadian={circadian}
                onUpdateBiometrics={(updates) => setBiometrics((prev) => ({ ...prev, ...updates }))}
                isDarkTheme={isDarkTheme}
                onOpenLocationBiome={() => setShowLocationModal(true)}
                defaultExpanded={false}
              />

              <ActivityAdviseBanner
                activityState={activityState}
                isAutonomousRadioActive={radioState.isEnabled}
                onApplyRecommendation={handleApplyActivityRecommendation}
                onEnableAutonomousRadio={handleEnableAutonomousRadioFromBanner}
                onDismiss={() => setIsAdviseBannerDismissed(true)}
                isDismissed={isAdviseBannerDismissed}
                isDarkTheme={isDarkTheme}
                defaultExpanded={false}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- SYNCHRONIZED LISTENING ACTIVE LIVE BAR --- */}
      {syncRoomInfo && (
        <SyncListeningFloatingBar
          roomInfo={syncRoomInfo}
          isOrchestrator={isSyncOrchestrator}
          onOpenModal={() => setShowSyncListeningModal(true)}
          onTogglePlay={handleSyncFloatingTogglePlay}
          onStopOrLeave={handleSyncFloatingStopOrLeave}
          isDarkTheme={isDarkTheme}
        />
      )}

      {/* --- CENTER STAGE: GENERATIVE VISUALIZER & PLAY STATE --- */}
      <main className="relative flex-1 w-full max-w-4xl mx-auto flex flex-col items-center justify-center px-4 py-3 sm:py-5 gap-3">
        
        {/* Caelix Breathing Aura */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
          <motion.div
            animate={{
              scale: isPlaying || radioStatus.isPlaying ? [1, 1.1, 1] : 1,
              opacity: isPlaying || radioStatus.isPlaying ? [0.3, 0.6, 0.3] : 0.1,
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className={`w-96 h-96 sm:w-[500px] sm:h-[500px] rounded-full blur-3xl mix-blend-screen ${
              radioStatus.channel
                ? 'bg-emerald-500/30'
                : currentSoundscape.category === 'relax'
                ? 'bg-blue-500/30'
                : currentSoundscape.category === 'focus'
                ? 'bg-amber-500/30'
                : currentSoundscape.category === 'sleep'
                ? 'bg-indigo-600/30'
                : 'bg-emerald-500/30'
            }`}
          />
        </div>

        {/* Soft waving animated text for current soundscape or FM Radio Channel */}
        <div className="z-10 flex flex-col items-center justify-center opacity-95 w-full px-4 max-w-lg mx-auto text-center">
          <div className="flex items-center justify-center gap-2 max-w-full">
            <ScrollingMarqueeTitle
              title={
                radioStatus.channel
                  ? radioStatus.channel.title
                  : currentSoundscape.name
              }
              isDarkTheme={isDarkTheme}
            />
            {(!['relax', 'focus', 'sleep', 'move'].includes(currentSoundscape.id) || !!radioStatus.channel) && (
              <ProBadge size="xs" />
            )}
          </div>
          <motion.span 
             initial={{ opacity: 0 }}
             animate={{ opacity: 0.75 }}
             transition={{ duration: 1.0, delay: 0.2 }}
             className={`mt-1 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase truncate max-w-[280px] sm:max-w-[380px] ${
               isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'
             }`}
          >
            {radioStatus.channel
              ? radioStatus.channel.subtitle
              : currentSoundscape.subtitle}
          </motion.span>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            className="flex items-center gap-1.5 mt-1"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-current opacity-70 animate-pulse" />
            <span className={`text-[9px] font-mono uppercase tracking-widest ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {phaseName} ({(energyLevel * 100).toFixed(0)}% Energy)
            </span>
          </motion.div>
        </div>

        {/* The 60fps Canvas Visualizer */}
        <div className="relative my-1 flex items-center justify-center z-10">
          <CaelixVisualizer
            soundscape={currentSoundscape}
            circadian={circadian}
            biometrics={biometrics}
            geometry={geometry}
            isPlaying={isPlaying || radioStatus.isPlaying}
            isDarkTheme={isDarkTheme}
            isBatterySaver={batterySaver}
            onCenterClick={handleTogglePlay}
          />
        </div>

        {/* Playback Timer / Live Radio Status, Transport & Volume Section */}
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ duration: 0.6 }}
           className="z-10 flex flex-col items-center gap-2.5 my-1 w-full max-w-xs sm:max-w-sm px-2"
        >
           {radioStatus.channel ? (
             <div className="flex flex-col items-center gap-1.5">
               <div className="flex items-center gap-2 flex-wrap justify-center">
                 <span
                   className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${
                     radioStatus.isPlaying
                       ? isDarkTheme
                         ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                         : 'bg-emerald-100 text-emerald-950 border-emerald-400'
                       : radioStatus.isLoading
                       ? isDarkTheme
                         ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                         : 'bg-amber-100 text-amber-950 border-amber-400'
                       : isDarkTheme
                       ? 'bg-zinc-800 text-zinc-300 border-zinc-700'
                       : 'bg-zinc-200 text-zinc-900 border-zinc-300'
                   }`}
                 >
                   <span
                     className={`w-2 h-2 rounded-full ${
                       radioStatus.isPlaying
                         ? 'bg-emerald-500 animate-pulse'
                         : radioStatus.isLoading
                         ? 'bg-amber-500 animate-pulse'
                         : 'bg-zinc-400'
                     }`}
                   />
                   {radioStatus.isLoading
                     ? 'VERBINDEN...'
                     : radioStatus.isPlaying
                     ? 'LIVE ON AIR'
                     : 'GEPAUZEERD'}
                   {radioStatus.channel.bitrateKbps ? ` • ${radioStatus.channel.bitrateKbps} kbps` : ''}
                 </span>

                 <button
                   onClick={handleReturnToSoundscape}
                   className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                     isDarkTheme
                       ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                       : 'bg-white border-zinc-300 text-zinc-900 hover:bg-zinc-100'
                   }`}
                   title="Stop radio en speel je lokale soundscape af"
                 >
                   <Sparkles className="w-3 h-3 text-indigo-500" />
                   Terug naar Soundscape
                 </button>
               </div>
               {radioStatus.error && (
                 <span className={`text-[10px] text-center max-w-xs ${isDarkTheme ? 'text-amber-300' : 'text-amber-900 font-semibold'}`}>
                   {radioStatus.error}
                 </span>
               )}
             </div>
           ) : (
             <div className={`text-2xl sm:text-3xl font-light tabular-nums tracking-wider ${isDarkTheme ? 'text-white' : 'text-zinc-900'}`}>
                {formatTime(timeRemaining)}
             </div>
           )}

           <div className="relative w-full flex items-center justify-center">
               {/* VU Meter positioned on the left side near transport buttons */}
               <div className="absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 flex items-center">
                 <VUMeter isDarkTheme={isDarkTheme} />
               </div>

               <div className="flex items-center gap-2.5 sm:gap-3">
                   <button
                       onClick={handlePrevSoundscape}
                       className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                         isDarkTheme
                           ? 'border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                           : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 shadow-xs'
                       }`}
                       title={radioStatus.channel ? 'Vorige radiozender' : 'Vorige soundscape'}
                   >
                       <SkipBack className="w-3.5 h-3.5" />
                   </button>

                   <button
                       onClick={handleTogglePlay}
                       className={`w-11 h-11 rounded-full flex items-center justify-center border transition-all shadow-sm cursor-pointer ${
                         isPlaying || radioStatus.isPlaying
                           ? isDarkTheme
                             ? 'border-cyan-500/60 bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30'
                             : 'border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800'
                           : isDarkTheme
                           ? 'border-zinc-600 bg-zinc-900 text-white hover:bg-zinc-800'
                           : 'border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800'
                       }`}
                       title={isPlaying || radioStatus.isPlaying ? 'Pauzeer' : 'Afspelen'}
                   >
                       {isPlaying || radioStatus.isPlaying ? (
                         <Pause className="w-4 h-4 fill-current" />
                       ) : (
                         <Play className="w-4 h-4 fill-current ml-0.5" />
                       )}
                   </button>

                   <button
                       onClick={handleStop}
                       className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                         isDarkTheme
                           ? 'border-red-900/50 text-red-400 hover:bg-red-950'
                           : 'border-red-300 bg-white text-red-600 hover:bg-red-50 shadow-xs'
                       }`}
                       title="Stop"
                   >
                       <div className="w-2.5 h-2.5 bg-current rounded-xs" />
                   </button>

                   <button
                       onClick={handleNextSoundscape}
                       className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                         isDarkTheme
                           ? 'border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                           : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100 shadow-xs'
                       }`}
                       title={radioStatus.channel ? 'Volgende radiozender' : 'Volgende soundscape'}
                   >
                       <SkipForward className="w-3.5 h-3.5" />
                   </button>
               </div>
           </div>

           {/* Compact Master Volume & Mute Control */}
           <div
             className={`w-full max-w-[240px] flex items-center gap-2 px-3 py-1.5 rounded-full border ${
               isDarkTheme
                 ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300'
                 : 'bg-white border-zinc-200 text-zinc-900 shadow-xs'
             }`}
           >
             <button
               onClick={handleToggleMute}
               className="p-0.5 hover:opacity-80 transition cursor-pointer shrink-0"
               title={mixer.masterVolume <= 0.01 ? 'Geluid aanzetten' : 'Dempen'}
             >
               {mixer.masterVolume <= 0.01 ? (
                 <VolumeX className="w-3.5 h-3.5 text-red-500" />
               ) : (
                 <Volume2 className="w-3.5 h-3.5 text-cyan-500" />
               )}
             </button>
             <input
               type="range"
               min={0}
               max={1}
               step={0.01}
               value={mixer.masterVolume}
               onChange={(e) => handleMasterVolumeChange(parseFloat(e.target.value))}
               aria-label="Master Volume"
               className="flex-1 h-1.5 accent-cyan-500 cursor-pointer"
             />
             <span className="text-[10px] font-mono font-bold w-8 text-right tabular-nums">
               {Math.round(mixer.masterVolume * 100)}%
             </span>
           </div>
        </motion.div>

        {/* Headphone Hardware Shortcut notification badge */}
        {sonyConfig.quickAccess.enabled && (
          <div className="hidden md:flex items-center gap-1.5 text-[10px] font-mono opacity-60 mt-1">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: activeHeadphoneBrand.color }}
            />
            <span>
              {activeHeadphoneBrand.name} Dubbeltik: {sonyConfig.quickAccess.doubleTapAction}
            </span>
          </div>
        )}
        {showTunePad && (
            <TunePad 
                category={currentSoundscape.category} 
                isDarkTheme={isDarkTheme} 
                onTuneChange={handleTuneChange} 
                onClose={() => setShowTunePad(false)} 
            />
        )}
      </main>

      {/* --- CIRCADIAN CLOCK 24H WIDGET --- */}
      <section className="w-full px-4 my-4 sm:my-6 z-10">
        <CircadianRhythmWidget circadian={circadian} isDarkTheme={isDarkTheme} />
      </section>

      {/* --- BOTTOM CONTROLS & SCENARIO DOCK --- */}
      <footer className="z-30 w-full pb-4 pt-1 flex flex-col items-center gap-2">
        <ScenarioSelector
          currentSoundscape={currentSoundscape}
          onSelectSoundscape={handleSelectSoundscape}
          isPlaying={isPlaying}
          isDarkTheme={isDarkTheme}
          onRequestUpgrade={(reason) => openSubscriptionWithReason(reason)}
        />
        <div className="flex items-center justify-center gap-3 text-[11px] pt-1">
          <button
            type="button"
            onClick={() => {
              setFocusPrivacyInAppInfo(true);
              setShowAppInfoModal(true);
            }}
            className={`underline underline-offset-2 transition cursor-pointer ${
              isDarkTheme ? 'text-zinc-400 hover:text-zinc-200' : 'text-zinc-700 hover:text-zinc-950 font-medium'
            }`}
          >
            Privacybeleid
          </button>
          <span className="opacity-40">•</span>
          <a
            href="/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            className={`underline underline-offset-2 transition ${
              isDarkTheme ? 'text-zinc-400 hover:text-zinc-200' : 'text-zinc-700 hover:text-zinc-950 font-medium'
            }`}
          >
            Openbare Privacy-URL
          </a>
        </div>
      </footer>

      {/* --- FLOATING MINI SCROLL INDICATOR ARROW (RECHTSONDER) --- */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={handleScrollToggle}
        className={`fixed bottom-4 right-4 z-40 flex items-center gap-1.5 px-3 py-2 rounded-full border backdrop-blur-md shadow-xl transition-all duration-300 ${
          isDarkTheme
            ? 'bg-zinc-900/90 border-zinc-700/80 text-zinc-200 hover:border-zinc-500 hover:bg-zinc-800'
            : 'bg-white/90 border-zinc-300 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100 shadow-md'
        }`}
        title={isScrolledDown ? "Scroll naar boven" : "Scroll naar scenario's"}
      >
        <span className="text-[10px] font-mono font-medium uppercase tracking-wider hidden sm:inline">
          {isScrolledDown ? 'Boven' : "Scenario's"}
        </span>
        <motion.div
          animate={{ y: isScrolledDown ? [0, -2, 0] : [0, 2, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          {isScrolledDown ? (
            <ChevronUp className="w-4 h-4 text-cyan-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-cyan-400" />
          )}
        </motion.div>
      </motion.button>

      {/* --- PRO MODALS & OVERLAYS --- */}
      <MainMenuOverlay
        isOpen={showMainMenu}
        onClose={() => setShowMainMenu(false)}
        isDarkTheme={isDarkTheme}
        activeProfile={activeProfile}
        batterySaver={batterySaver}
        onToggleBatterySaver={handleToggleBatterySaver}
        isLiveHR={isLiveHR}
        heartRate={heartRate}
        timer={timer}
        sonyConfig={sonyConfig}
        activeHeadphoneBrand={activeHeadphoneBrand}
        lastActiveMenuItem={lastActiveMenuItem}
        onOpenModal={(modal, lockedReason) => {
          setLastActiveMenuItem(modal);
          try {
            localStorage.setItem('caelix_last_menu_item', modal);
          } catch {}

          if (modal === "lockApp") {
            setShowMainMenu(false);
            setIsAppLocked(true);
            return;
          }

          if (modal === "subscription" || modal === "subscriptions" || modal === "pro") {
            openSubscriptionWithReason(lockedReason);
            return;
          }

          if (modal === "masterAccount") {
            setShowMasterAccountModal(true);
            return;
          }

          // Preserve Main Menu open state so closing a submenu keeps the user in the Menu!
          if (modal === "profile") setShowProfileModal(true);
          if (modal === "tvDashboard") setShowTvDashboardModal(true);
          if (modal === "introVideo" || modal === "videoLibrary" || modal === "video") setShowVideoLibraryModal(true);
          if (modal === "settings") setShowSettingsModal(true);
          if (modal === "appInfo") {
            setFocusPrivacyInAppInfo(false);
            setShowAppInfoModal(true);
          }
          if (modal === "privacy") {
            setFocusPrivacyInAppInfo(true);
            setShowAppInfoModal(true);
          }
          if (modal === "sony") setShowSonyModal(true);
          if (modal === "location") setShowLocationModal(true);
          if (modal === "smartHome") setShowSmartHomeModal(true);
          if (modal === "theme") setShowThemeModal(true);
          if (modal === "timer") setShowTimerModal(true);
          if (modal === "hr") setShowHRModal(true);
          if (modal === "offline") setShowOfflineModal(true);
          if (modal === "language") setShowLanguageModal(true);
          if (modal === "security" || modal === "securitySettings") setShowSecuritySettingsModal(true);
          if (modal === "smartwatch") setShowSmartwatchModal(true);
          if (modal === "xrGlasses") setShowXRGlassesModal(true);
          if (modal === "autonomousRadio") setShowAutonomousRadioModal(true);
          if (modal === "syncListening") setShowSyncListeningModal(true);
        }}
      />
      <SonySoundConnectModal
        isOpen={showSonyModal}
        onClose={() => setShowSonyModal(false)}
        config={sonyConfig}
        onUpdateConfig={(updates) => {
          sonyConnectService.updateConfig(updates);
          if (updates.audioEnhancements?.dseeExtreme !== undefined) {
            soundEngine.setDseeExtreme(updates.audioEnhancements.dseeExtreme);
          }
          if (updates.audioEnhancements?.spatialAudio360 !== undefined) {
            soundEngine.setSpatial360(updates.audioEnhancements.spatialAudio360);
          }
        }}
        onTriggerQuickAccess={handleQuickAccessTrigger}
        isDarkTheme={isDarkTheme}
      />

      <LocationBiomeModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        currentLocationName={biometrics.locationName}
        onApplyLocationTuning={handleApplyLocationTuning}
        isDarkTheme={isDarkTheme}
        activeProfile={activeProfile}
      />

      <BiometricHeartRateModal
        isOpen={showHRModal}
        onClose={() => setShowHRModal(false)}
        onHeartRateUpdate={(hr, live) => {
          setHeartRate(hr);
          setIsLiveHR(live);
          soundEngine.adaptToHeartRate(hr);
        }}
        currentHR={heartRate}
        isLiveHR={isLiveHR}
        isDarkTheme={isDarkTheme}
      />
      <AiSoundPlanModal
        isOpen={showAiPlanModal}
        onClose={() => setShowAiPlanModal(false)}
        onSelectAndPlay={(soundscape) => {
          handleSelectSoundscape(soundscape);
          soundEngine.play(soundscape);
          setIsPlaying(true);
        }}
        isDarkTheme={isDarkTheme}
      />
      <TimerModal
        isOpen={showTimerModal}
        onClose={() => setShowTimerModal(false)}
        timer={timer}
        onUpdateTimer={(updates) => setTimer((prev) => ({ ...prev, ...updates }))}
        onStartTimer={() => {
          setTimer((prev) => ({
            ...prev,
            isRunning: true,
            timeRemainingSeconds: prev.durationMinutes * 60,
          }));
          if (!isPlaying) {
            soundEngine.play(currentSoundscape);
            setIsPlaying(true);
          }
        }}
        onStopTimer={() => {
          setTimer((prev) => ({
            ...prev,
            isRunning: false,
            timeRemainingSeconds: prev.durationMinutes * 60,
          }));
        }}
        isDarkTheme={isDarkTheme}
      />

      <SmartHomeAudioModal
        isOpen={showSmartHomeModal}
        onClose={() => setShowSmartHomeModal(false)}
        isDarkTheme={isDarkTheme}
      />

      <OfflineManagerModal
        isOpen={showOfflineModal}
        onClose={() => setShowOfflineModal(false)}
        isDarkTheme={isDarkTheme}
      />

      <SoundEngineSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        mixer={mixer}
        onUpdateMixer={(updates) => {
          soundEngine.setMixer(updates);
          setMixer(soundEngine.getMixer());
        }}
        geometry={geometry}
        onSelectGeometry={(geom) => setGeometry(geom)}
        theme={theme}
        onSelectTheme={(th) => {
          setTheme(th);
          try {
            localStorage.setItem('caelix_app_theme', th);
          } catch {}
        }}
        isDarkTheme={isDarkTheme}
        batterySaver={batterySaver}
        onToggleBatterySaver={handleToggleBatterySaver}
      />

      <ThemeSettingsModal
        isOpen={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        isDarkTheme={isDarkTheme}
        theme={theme}
        onSelectTheme={(th) => {
          setTheme(th);
          try {
            localStorage.setItem('caelix_app_theme', th);
          } catch {}
        }}
        geometry={geometry}
        onSelectGeometry={setGeometry}
      />

      <AppInfoDisclaimerModal
        isOpen={showAppInfoModal}
        onClose={() => {
          setShowAppInfoModal(false);
          setFocusPrivacyInAppInfo(false);
        }}
        isDarkTheme={isDarkTheme}
        initialFocusPrivacy={focusPrivacyInAppInfo}
      />

      <LanguageSelectorModal
        isOpen={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Caelix Resonance Installation & Onboarding Wizard --- */}
      <InstallOnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onComplete={(newProfile) => {
          setActiveProfile(newProfile);
          if (newProfile.isTussenvoorzieningUser) {
            setShowTvDashboardModal(true);
          }
        }}
        initialProfile={activeProfile}
        onOpenBackupRestore={() => setShowBackupRestoreModal(true)}
        onOpenMasterLogin={() => setShowMasterAccountModal(true)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- De Tussenvoorziening Specialised Acoustic Dashboard --- */}
      <TussenvoorzieningDashboardModal
        isOpen={showTvDashboardModal}
        onClose={() => setShowTvDashboardModal(false)}
        userProfile={activeProfile}
        currentSoundscape={currentSoundscape}
        onSelectSoundscape={handleSelectSoundscape}
        isDarkTheme={isDarkTheme}
        onOpenProfileSettings={() => setShowProfileModal(true)}
        onOpenIntroVideo={() => setShowIntroVideoModal(true)}
        biometrics={biometrics}
      />

      {/* --- User Profile Management & Multi-Profile Modal --- */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        activeProfile={activeProfile}
        onSelectActiveProfile={(p) => setActiveProfile(p)}
        onOpenOnboarding={() => {
          setShowProfileModal(false);
          setShowOnboardingModal(true);
        }}
        onOpenSecuritySettings={() => setShowSecuritySettingsModal(true)}
        onOpenSmartwatchCompanion={() => setShowSmartwatchModal(true)}
        onOpenXRGlasses={() => setShowXRGlassesModal(true)}
        onOpenIntroVideo={() => setShowIntroVideoModal(true)}
        onOpenBackupRestore={() => setShowBackupRestoreModal(true)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Backup, Export & Cloud Herstel Modal (Google Drive, Dropbox, Local) --- */}
      <BackupRestoreModal
        isOpen={showBackupRestoreModal}
        onClose={() => setShowBackupRestoreModal(false)}
        isDarkTheme={isDarkTheme}
        onRestoreSuccess={() => {
          setShowBackupRestoreModal(false);
          window.location.reload();
        }}
      />

      {/* --- App Security & Password Settings Modal --- */}
      <SecuritySettingsModal
        isOpen={showSecuritySettingsModal}
        onClose={() => setShowSecuritySettingsModal(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Smartwatch Companion Hub (Apple Watch, Wear OS, Garmin) --- */}
      <SmartwatchCompanionModal
        isOpen={showSmartwatchModal}
        onClose={() => setShowSmartwatchModal(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Mindroid & XR Glasses Audio-Visual Entrainment (AVE) --- */}
      <XRGlassesModal
        isOpen={showXRGlassesModal}
        onClose={() => setShowXRGlassesModal(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Fullscreen Startup App Lock & Biometric Overlay --- */}
      <AppLockScreenOverlay
        isOpen={isAppLocked}
        onUnlockSuccess={() => setIsAppLocked(false)}
        isDarkTheme={isDarkTheme}
        onFactoryReset={() => {
          setIsAppLocked(false);
          window.location.reload();
        }}
      />

      {/* --- Videomodule & YouTube Playlist Modal (PLPf7GWrnH78M) --- */}
      <VideoLibraryModal
        isOpen={showVideoLibraryModal || showIntroVideoModal}
        onClose={() => {
          setShowVideoLibraryModal(false);
          setShowIntroVideoModal(false);
        }}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Personal Profile Calibration Modal --- */}
      <PersonalProfileCalibrationModal
        isOpen={showCalibrationModal}
        onClose={() => setShowCalibrationModal(false)}
        onApplyProfile={(soundscapeId, profileName) => {
          const target = SOUNDSCAPES.find((s) => s.id === soundscapeId) || SOUNDSCAPES[0];
          handleSelectSoundscape(target);
        }}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Nature Layer Mixer Modal --- */}
      <NatureLayerMixerModal
        isOpen={showNatureModal}
        onClose={() => setShowNatureModal(false)}
        isDarkTheme={isDarkTheme}
      />

      {/* --- 24/7 Autonoom Radio & Sensor Activiteiten Modal --- */}
      <AutonomousRadioModal
        isOpen={showAutonomousRadioModal}
        onClose={() => setShowAutonomousRadioModal(false)}
        onSelectSoundscape={handleSelectSoundscape}
        currentSoundscape={currentSoundscape}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Synchronized Listening (Samen Luisteren) Modal --- */}
      <SynchronizedListeningModal
        isOpen={showSyncListeningModal}
        onClose={() => setShowSyncListeningModal(false)}
        activeProfile={activeProfile}
        currentSoundscape={currentSoundscape}
        isPlaying={isPlaying}
        onSelectSoundscape={handleSelectSoundscape}
        onTogglePlay={handleTogglePlay}
        isDarkTheme={isDarkTheme}
      />

      {/* --- Abonnementen & 3 Principes Licentiemodel Modal (Basis, Standaard, Professional) --- */}
      <SubscriptionTierModal
        isOpen={showSubscriptionModal}
        onClose={() => {
          setShowSubscriptionModal(false);
          setLockedFeatureReason(null);
        }}
        isDarkTheme={isDarkTheme}
        lockedFeatureReason={lockedFeatureReason}
        onOpenMasterLogin={() => setShowMasterAccountModal(true)}
      />

      {/* --- Hoofdaccount & Google Play Reviewer Login Modal --- */}
      <MasterAccountModal
        isOpen={showMasterAccountModal}
        onClose={() => setShowMasterAccountModal(false)}
        isDarkTheme={isDarkTheme}
        onAuthenticated={() => {
          if (showOnboardingModal) {
            const completedProfile = profileService.updateProfile({
              id: activeProfile.id,
              isCompletedOnboarding: true,
            });
            setActiveProfile(completedProfile);
            setShowOnboardingModal(false);
          }
          setLockedFeatureReason(null);
        }}
      />
    </div>
  );
}
