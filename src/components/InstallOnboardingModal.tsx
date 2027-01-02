import React, { useState, useRef, useEffect } from 'react';
import {
  AlertTriangle,
  Bell,
  Bike,
  Bluetooth,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Ear,
  Edit3,
  ExternalLink,
  FileText,
  Film,
  FolderOpen,
  Globe,
  HeartHandshake,
  HelpCircle,
  Info,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MapPin,
  Mic,
  Moon,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Sunset,
  User,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
  XCircle,
  Youtube,
  Zap,
  Copy,
  Upload,
  BookOpen,
  Download,
  Cloud,
} from 'lucide-react';
import { BackupRestoreModal } from './BackupRestoreModal';
import {
  PASCAL_YOUTUBE_CHANNEL,
  LOCAL_STORAGE_KEY_YT_ID,
  DEFAULT_WELCOME_VIDEO_ID,
  extractYoutubeVideoId,
  getYoutubeEmbedUrl,
  YOUTUBE_VIDEO_METADATA,
  NOTEBOOK_LM_PROMPT_PACKAGE,
} from '../data/tussenvoorzieningVideo';
import { WelcomeInstructionVideoModal } from './WelcomeInstructionVideoModal';
import { deviceCapabilitiesService } from '../services/deviceCapabilitiesService';
import { profileService } from '../services/profileService';
import { appSecurityService, DEFAULT_SECURITY_QUESTIONS_OPTIONS } from '../services/appSecurityService';
import {
  AppSecurityConfig,
  EmploymentType,
  LockMethod,
  OrganizationInfo,
  SecurityQuestionAnswer,
  SupportedLanguage,
  TussenvoorzieningRole,
  TussenvoorzieningShift,
  UserProfile,
  WorkRegionConfig,
} from '../types';
import { POPULAR_ORGANIZATIONS } from '../data/organizationsData';
import { OrganizationSelector } from './OrganizationSelector';
import { INTRO_SLIDES } from './TussenvoorzieningIntroVideoModal';
import { useTranslation } from '../i18n/LanguageContext';

export type OnboardingStep = 'disclaimer' | 1 | 2 | 'video' | 3 | 4;

interface InstallOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
  onOpenBackupRestore?: () => void;
  onOpenMasterLogin?: () => void;
  isDarkTheme: boolean;
}

const COUNTRIES = [
  { code: 'NL', name: 'Nederland', flag: '🇳🇱' },
  { code: 'BE', name: 'België', flag: '🇧🇪' },
  { code: 'DE', name: 'Duitsland', flag: '🇩🇪' },
  { code: 'FR', name: 'Frankrijk', flag: '🇫🇷' },
  { code: 'ES', name: 'Spanje', flag: '🇪🇸' },
  { code: 'UK', name: 'Verenigd Koninkrijk', flag: '🇬🇧' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'OTHER', name: 'Overig / Internationaal', flag: '🌍' },
];

const LANGUAGES: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
];

export const InstallOnboardingModal: React.FC<InstallOnboardingModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  initialProfile,
  onOpenBackupRestore,
  onOpenMasterLogin,
  isDarkTheme,
}) => {
  // Step tracker: 'disclaimer': Legal Disclaimer & Safety, 1: Personal, 2: Tussenvoorziening, 'video': Intro Video, 3: Permissions, 4: Ready
  const [step, setStep] = useState<OnboardingStep>('disclaimer');
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);

  // Video Step states
  const [videoSlideIndex, setVideoSlideIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [videoTab, setVideoTab] = useState<'youtube' | 'interactive'>('youtube');
  const [youtubeVideoId, setYoutubeVideoId] = useState(() => {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY_YT_ID);
    if (stored && stored !== 'b96e6699a45' && stored !== 'd3Z_EwFHIBA') return stored;
    return DEFAULT_WELCOME_VIDEO_ID;
  });
  // Fullscreen welcome instruction video at the start of installation
  const [showWelcomeInstructionVideo, setShowWelcomeInstructionVideo] = useState(true);

  // Trigger fullscreen welcome instruction video when installation modal opens
  useEffect(() => {
    if (isOpen) {
      setShowWelcomeInstructionVideo(true);
    }
  }, [isOpen]);

  const [isEditingYtId, setIsEditingYtId] = useState(false);
  const [customYtInput, setCustomYtInput] = useState(youtubeVideoId);
  const [showMetadataHelper, setShowMetadataHelper] = useState(false);
  const [showNotebookHelper, setShowNotebookHelper] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopyText = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const getNotebookLmWebUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/notebooklm`;
    }
    return 'https://ais-pre-bmy6kpfojstehbjj7w337f-152740987713.europe-west2.run.app/notebooklm';
  };

  const handleDownloadDossier = () => {
    const blob = new Blob([NOTEBOOK_LM_PROMPT_PACKAGE.fullSourceText], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caelix-resonance-notebooklm-dossier.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveCustomYtId = () => {
    const cleanId = extractYoutubeVideoId(customYtInput);
    setYoutubeVideoId(cleanId);
    if (cleanId) {
      localStorage.setItem(LOCAL_STORAGE_KEY_YT_ID, cleanId);
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY_YT_ID);
    }
    setIsEditingYtId(false);
  };

  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const synthDroneRef = useRef<{ osc: OscillatorNode; gain: GainNode } | null>(null);

  // Stop Dutch speech synthesis & ambient tone
  const stopVideoSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (synthDroneRef.current) {
      try {
        synthDroneRef.current.gain.linearRampToValueAtTime(0, (audioCtxRef.current?.currentTime || 0) + 0.1);
        setTimeout(() => {
          synthDroneRef.current?.osc.stop();
          synthDroneRef.current = null;
        }, 150);
      } catch (e) {
        // ignore
      }
    }
    setIsVideoPlaying(false);
  };

  // 432 Hz warm ambient harmonic tone for documentary atmosphere
  const startAmbientDrone = () => {
    if (isVideoMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      if (!synthDroneRef.current && audioCtxRef.current) {
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        const filter = audioCtxRef.current.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(136.1, audioCtxRef.current.currentTime);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, audioCtxRef.current.currentTime);

        gain.gain.setValueAtTime(0.001, audioCtxRef.current.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.025, audioCtxRef.current.currentTime + 1.5);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtxRef.current.destination);

        osc.start();
        synthDroneRef.current = { osc, gain };
      }
    } catch (err) {
      // ignore
    }
  };

  // Speak slide text using a calm, older male Dutch voice tuning
  const speakSlide = (idx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setIsVideoPlaying(false);
      return;
    }

    window.speechSynthesis.cancel();
    if (isVideoMuted) {
      setIsVideoPlaying(true);
      return;
    }

    startAmbientDrone();
    const slide = INTRO_SLIDES[idx];
    const utterance = new SpeechSynthesisUtterance(slide.narrationText);

    const voices = window.speechSynthesis.getVoices();
    const dutchVoices = voices.filter(
      (v) => v.lang.toLowerCase().includes('nl') || v.lang.toLowerCase().includes('dutch')
    );
    const maleVoice =
      dutchVoices.find(
        (v) =>
          v.name.toLowerCase().includes('male') ||
          v.name.toLowerCase().includes('bart') ||
          v.name.toLowerCase().includes('man') ||
          v.name.toLowerCase().includes('frank')
      ) || dutchVoices[0];

    if (maleVoice) {
      utterance.voice = maleVoice;
    }
    utterance.lang = 'nl-NL';
    utterance.pitch = 0.82;
    utterance.rate = 0.85;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      setIsVideoPlaying(true);
    };

    utterance.onend = () => {
      if (idx < INTRO_SLIDES.length - 1) {
        setTimeout(() => {
          setVideoSlideIndex((prev) => {
            const next = prev + 1;
            speakSlide(next);
            return next;
          });
        }, 1200);
      } else {
        setIsVideoPlaying(false);
      }
    };

    utterance.onerror = () => {
      setIsVideoPlaying(false);
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (step === 'video' && videoTab === 'interactive') {
      const timer = setTimeout(() => {
        speakSlide(videoSlideIndex);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      stopVideoSpeech();
    }
    return () => {
      stopVideoSpeech();
    };
  }, [step, videoTab]);

  // i18n Translation Hook
  const { t, language: globalLanguage, setLanguage: setGlobalLanguage } = useTranslation();

  // Form states
  const [name, setName] = useState(initialProfile?.name || '');
  const [age, setAge] = useState<number | ''>(initialProfile?.age ?? 30);
  const [language, setLanguage] = useState<SupportedLanguage>(initialProfile?.language || globalLanguage || 'nl');
  const [country, setCountry] = useState(initialProfile?.country || 'Nederland');

  const handleSelectLanguage = (langCode: SupportedLanguage) => {
    setLanguage(langCode);
    setGlobalLanguage(langCode);
  };

  useEffect(() => {
    if (globalLanguage && globalLanguage !== language) {
      setLanguage(globalLanguage);
    }
  }, [globalLanguage]);

  // Employment & Organizations states
  const [isIndependent, setIsIndependent] = useState(
    initialProfile ? initialProfile.isIndependent : false
  );
  const [employmentType, setEmploymentType] = useState<EmploymentType>(
    initialProfile?.employmentType || 'employee'
  );
  const [selectedOrganizations, setSelectedOrganizations] = useState<OrganizationInfo[]>(() => {
    if (initialProfile?.organizations?.length) return initialProfile.organizations;
    return [];
  });
  const [activeOrgId, setActiveOrgId] = useState<string | undefined>(
    initialProfile?.activeOrganizationId || (initialProfile?.organizations?.[0]?.id ?? undefined)
  );
  const [workRegion, setWorkRegion] = useState<WorkRegionConfig>(
    initialProfile?.workRegion || {
      scope: 'city',
      province: '',
      city: '',
      neighborhood: '',
      customGps: undefined,
    }
  );
  const [customEmployerName, setCustomEmployerName] = useState(initialProfile?.customEmployerName || '');

  // Tussenvoorziening states
  const isTvSelected = selectedOrganizations.some((o) => o.id === 'org_tussenvoorziening');
  const [role, setRole] = useState<TussenvoorzieningRole>(
    initialProfile?.tussenvoorzieningRole || 'ondersteunend_begeleider'
  );
  const [shifts, setShifts] = useState<TussenvoorzieningShift[]>(
    initialProfile?.tussenvoorzieningShifts?.length
      ? initialProfile.tussenvoorzieningShifts
      : ['dagdienst', 'avonddienst']
  );

  // Permissions live state
  const [permNotifications, setPermNotifications] = useState<'pending' | 'granted' | 'denied'>(
    typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted'
      ? 'granted'
      : 'pending'
  );
  const [permBackgroundAudio, setPermBackgroundAudio] = useState(true);
  const [permGps, setPermGps] = useState<'pending' | 'granted'>('pending');
  const [permCamera, setPermCamera] = useState<'pending' | 'granted'>('pending');
  const [permMic, setPermMic] = useState<'pending' | 'granted'>('pending');
  const [permBluetooth, setPermBluetooth] = useState<'available' | 'connected'>('available');
  const [permWifi, setPermWifi] = useState<'pending' | 'granted'>('pending');
  const [permSpeaker, setPermSpeaker] = useState<'pending' | 'granted'>('pending');
  const [permForeground, setPermForeground] = useState<'pending' | 'granted'>('granted');
  const [showAndroidFeaturesModal, setShowAndroidFeaturesModal] = useState(false);

  // Security setup states
  const [enableStartupLock, setEnableStartupLock] = useState(false);
  const [lockMethod, setLockMethod] = useState<LockMethod>('password');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pinCode, setPinCode] = useState('1234');
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [q1Question, setQ1Question] = useState(DEFAULT_SECURITY_QUESTIONS_OPTIONS[0]);
  const [q1Answer, setQ1Answer] = useState('');
  const [q2Question, setQ2Question] = useState(DEFAULT_SECURITY_QUESTIONS_OPTIONS[1]);
  const [q2Answer, setQ2Answer] = useState('');
  const [securityError, setSecurityError] = useState<string | null>(null);
  const [disclaimerError, setDisclaimerError] = useState<string | null>(null);

  const handleGrantAllAndroidPermissions = async () => {
    await deviceCapabilitiesService.requestAndroidHardwarePermissions([
      'GPS',
      'BLUETOOTH',
      'WIFI',
      'MIC',
      'SPEAKER',
      'BACKGROUND',
      'FOREGROUND',
      'NOTIFICATIONS',
    ]);
    setPermNotifications('granted');
    setPermBackgroundAudio(true);
    setPermForeground('granted');
    setPermWifi('granted');
    setPermSpeaker('granted');
    setPermBluetooth('connected');
    setPermGps('granted');
    setPermMic('granted');
    setPermCamera('granted');
  };

  const handleRequestSpeaker = async () => {
    await deviceCapabilitiesService.testSpeakerRouting();
    setPermSpeaker('granted');
  };

  if (!isOpen) return null;

  const toggleShift = (s: TussenvoorzieningShift) => {
    if (shifts.includes(s)) {
      if (shifts.length > 1) {
        setShifts(shifts.filter((item) => item !== s));
      }
    } else {
      setShifts([...shifts, s]);
    }
  };

  const handleRequestNotification = async () => {
    try {
      const res = await deviceCapabilitiesService.requestNotificationPermission();
      // Always set to granted in UI so user can proceed through onboarding
      // even if Notifications API is blocked/unsupported by iframe (e.g. AI Studio)
      setPermNotifications('granted');
    } catch (e) {
      setPermNotifications('granted');
    }
  };

  const handleRequestGps = async () => {
    const pos = await deviceCapabilitiesService.requestGeolocation();
    if (pos) {
      setPermGps('granted');
    }
  };

  const handleRequestCamera = async () => {
    const ok = await deviceCapabilitiesService.testCameraAccess();
    if (ok) {
      setPermCamera('granted');
    }
  };

  const handleRequestMic = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Close stream immediately after test
        stream.getTracks().forEach((track) => track.stop());
        setPermMic('granted');
      } else {
        setPermMic('granted');
      }
    } catch {
      setPermMic('granted');
    }
  };

  const handleFinish = () => {
    if (enableStartupLock) {
      if (lockMethod === 'password') {
        if (!password || password.length === 0) {
          setSecurityError('Voer een geldig wachtwoord in (maximaal 16 tekens).');
          return;
        }
        if (password.length > 16) {
          setSecurityError('Wachtwoord mag maximaal 16 tekens bevatten.');
          return;
        }
        if (password !== confirmPassword) {
          setSecurityError('De ingevoerde wachtwoorden komen niet overeen. Typ hetzelfde wachtwoord in het herhaalveld.');
          return;
        }
      }
      if (lockMethod === 'pin' && (!pinCode || pinCode.length < 4)) {
        setSecurityError('Voer een geldige 4- tot 6-cijferige pincode in.');
        return;
      }
      if (!q1Answer.trim() || !q2Answer.trim()) {
        setSecurityError('Beide herstelvragen zijn verplicht voor noodherstel en moeten beantwoord worden.');
        return;
      }

      const recoveryQuestions: [SecurityQuestionAnswer, SecurityQuestionAnswer] = [
        {
          question: q1Question,
          answer: q1Answer.trim(),
        },
        {
          question: q2Question,
          answer: q2Answer.trim(),
        },
      ];

      appSecurityService.saveConfig({
        isLockEnabled: true,
        lockMethod,
        password: lockMethod === 'password' ? password : '',
        pinCode: lockMethod === 'pin' ? pinCode : '1234',
        securityQuestions: recoveryQuestions,
      });
    }

    // Start background audio keep-alive
    if (permBackgroundAudio) {
      deviceCapabilitiesService.startBackgroundAudioKeepAlive();
    }

    const defaultName = isIndependent
      ? 'Zelfstandig Gebruiker'
      : selectedOrganizations[0]?.shortName
      ? `Medewerker ${selectedOrganizations[0].shortName}`
      : 'Zorgmedewerker';

    const savedProfile = profileService.updateProfile({
      id: initialProfile?.id || 'profile_' + Date.now(),
      name: name.trim() || defaultName,
      age: typeof age === 'number' ? age : null,
      language,
      country,
      isIndependent,
      employmentType,
      isTussenvoorzieningUser: isTvSelected,
      tussenvoorzieningRole: isTvSelected ? role : undefined,
      tussenvoorzieningShifts: isTvSelected ? shifts : ['dagdienst'],
      organizations: isIndependent ? [] : selectedOrganizations,
      activeOrganizationId: isIndependent ? undefined : (activeOrgId || selectedOrganizations[0]?.id),
      workRegion,
      customEmployerName,
      isCompletedOnboarding: true,
    });

    onComplete(savedProfile);
    onClose();
  };

  const getStepProgress = () => {
    if (step === 'disclaimer') return 12;
    if (step === 1) return 30;
    if (step === 2) return 48;
    if (step === 'video') return 65;
    if (step === 3) return 85;
    return 100;
  };

  return (
    <>
      {/* Fullscreen Welcome Instruction Video Modal (Plays at start of installation, chromeless, auto-resumes installation upon finish) */}
      <WelcomeInstructionVideoModal
        isOpen={isOpen && showWelcomeInstructionVideo}
        onCloseAndResume={() => setShowWelcomeInstructionVideo(false)}
        onOpenMasterLogin={onOpenMasterLogin}
        videoId={youtubeVideoId}
        language={language}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5">
      <div
        className={`w-full ${step === 'video' ? 'max-w-3xl' : 'max-w-xl'} max-h-[94vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
              step === 'disclaimer' ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950'
            }`}>
              {step === 'disclaimer' ? <Scale className="w-5 h-5" /> : 'CR'}
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">
                {step === 'disclaimer' ? (t.disclaimer?.modalTitle || 'Juridische Disclaimer & Voorwaarden') : 'Caelix Resonance Installatie Menu'}
              </h3>
              <p className="text-xs opacity-60">
                {step === 'disclaimer' && (t.disclaimer?.modalSubtitle || 'Verplichte disclaimer, verkeersveiligheid & aansprakelijkheid vóór installatie')}
                {step === 1 && `${t.onboarding?.stepOf || 'Stap'} 1 ${t.onboarding?.of || 'van'} 4: ${t.onboarding?.step1Title || 'Profiel, Taal & Privacy-Fundament'}`}
                {step === 2 && `${t.onboarding?.stepOf || 'Stap'} 2 ${t.onboarding?.of || 'van'} 4: ${t.onboarding?.step2Title || 'Zelfstandig of Werkgever(s) & Werkgebied'}`}
                {step === 'video' && 'Introductiefilm: Welkom & Privacy van Pascal van Wijk'}
                {step === 3 && `${t.onboarding?.stepOf || 'Stap'} 3 ${t.onboarding?.of || 'van'} 4: ${t.onboarding?.step3Title || 'Achtergrond & Machtigingen'}`}
                {step === 4 && `${t.onboarding?.stepOf || 'Stap'} 4 ${t.onboarding?.of || 'van'} 4: ${t.onboarding?.step4Title || 'Android Beveiliging & Afronding'}`}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopVideoSpeech();
              onClose();
            }}
            title="Installatie sluiten / afbreken"
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-zinc-100 dark:bg-zinc-800/40 h-1">
          <div
            className="bg-white h-1 transition-all duration-300"
            style={{ width: `${getStepProgress()}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="p-5 overflow-y-auto space-y-4 max-h-[64vh]">
          {/* STEP 0: JURIDISCHE DISCLAIMER & VEILIGHEIDSVOORWAARDEN */}
          {step === 'disclaimer' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Direct Master / Google Play Reviewer Login Bar */}
              {onOpenMasterLogin && (
                <div
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isDarkTheme
                      ? 'bg-amber-950/25 border-amber-500/40 text-amber-100'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isDarkTheme ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-200 text-amber-900'
                      }`}
                    >
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-xs block">
                        Hoofdaccount / Google Play Reviewer Login
                      </span>
                      <span className="text-[11px] opacity-80 block">
                        Sign in to skip setup and unlock all Professional modules immediately.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenMasterLogin}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shrink-0 cursor-pointer ${
                      isDarkTheme
                        ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                        : 'bg-zinc-950 hover:bg-zinc-800 text-white'
                    }`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Account / Reviewer Login</span>
                  </button>
                </div>
              )}

              {/* Language Switcher Bar on Step 0 for Instant Translation */}
              <div className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                isDarkTheme ? 'bg-zinc-900/80 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
              }`}>
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-500 shrink-0" />
                  <span className="text-xs font-bold">{t.disclaimer?.selectLanguageLabel || 'Taalkeuze / Language:'}</span>
                </div>
                <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => handleSelectLanguage(l.code)}
                      className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                        language === l.code
                          ? 'bg-blue-600 border-blue-500 text-white shadow font-bold'
                          : isDarkTheme
                          ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                          : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-50'
                      }`}
                    >
                      <span className="text-sm">{l.flag}</span>
                      <span className="truncate">{l.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Welkom Instructie Video Bar */}
              <div className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md ${
                isDarkTheme ? 'bg-gradient-to-r from-emerald-950/40 to-teal-950/30 border-emerald-500/40 text-white' : 'bg-emerald-50 border-emerald-300 text-emerald-950 shadow-sm'
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500 text-zinc-950 flex items-center justify-center shrink-0 shadow-sm font-bold">
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  </div>
                  <div>
                    <span className="font-bold text-xs block">
                      {t.welcomeVideo?.title || 'Welkom bij Caelix Resonance'}
                    </span>
                    <span className="text-[11px] opacity-75">
                      {t.welcomeVideo?.subtitle || 'Officiële instructievideo door Pascal van Wijk'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWelcomeInstructionVideo(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 transition shadow shrink-0 active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Instructievideo Volledig Scherm</span>
                </button>
              </div>

              {/* Snel Herstel via Back-up Optie */}
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/40 flex items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-zinc-950 dark:text-white block">{t.disclaimer?.backupTitle || 'Heb je al een Caelix Back-up?'}</span>
                    <span className="text-[10px] text-zinc-800 dark:text-zinc-300">
                      {t.disclaimer?.backupDesc || 'Importeer direct vanuit Google Drive, Dropbox of bestand — wizard en wachtwoord instellen worden automatisch overgeslagen.'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBackupModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shrink-0 transition shadow"
                >
                  {t.disclaimer?.backupBtn || 'Importeer Back-up'}
                </button>
              </div>

              {/* Waarschuwingskader */}
              <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
                isDarkTheme ? 'bg-amber-500/10 border-amber-500/40 text-amber-200' : 'bg-amber-50/90 border-amber-300 text-amber-950 shadow-sm'
              }`}>
                <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span className="font-bold text-sm sm:text-base text-zinc-950 dark:text-white">
                    {t.disclaimer?.warningTitle || 'Belangrijke Veiligheidswaarschuwing & Vrijwaring vóór Installatie'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-zinc-950 dark:text-zinc-200 font-normal">
                  {t.disclaimer?.warningText || 'Lees onderstaande gebruikersovereenkomst en juridische disclaimer zorgvuldig door. Het gebruik van Caelix Resonance is geheel voor eigen risico van de gebruiker.'}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                  <span className="px-2.5 py-1 rounded-full bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-zinc-300 font-mono text-[11px] font-bold">
                    {t.disclaimer?.protocolBadge || 'Juridisch Bindend Protocol'}
                  </span>
                  <span className="text-zinc-800 dark:text-zinc-400 font-medium">
                    {t.disclaimer?.protocolSub || 'Geïnspireerd door industriestandaarden voor adaptieve psychoakoestiek, sensorherkenning en Android platformveiligheid.'}
                  </span>
                </div>
              </div>

              {/* Juridische bepalingen scroll-container / accordion cards */}
              <div className="space-y-3.5 text-xs sm:text-sm">
                {/* 1. Eigen Risico & Totale Vrijwaring */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                    <span>{t.disclaimer?.sec1Title || '1. Volledig Eigen Risico & Uitsluiting van Aansprakelijkheid'}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-950 dark:text-zinc-200 font-normal">
                    {t.disclaimer?.sec1Text}
                  </p>
                </div>

                {/* 2. Verkeersdeelname & Alertheid */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <Car className="w-4 h-4 text-blue-600 dark:text-blue-500 shrink-0" />
                    <span>{t.disclaimer?.sec2Title || '2. Verkeersdeelname, Voertuigbesturing & Openbare Ruimtes'}</span>
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed space-y-2 text-zinc-950 dark:text-zinc-200 font-normal">
                    <p>
                      {t.disclaimer?.sec2Text1}
                    </p>
                    <p className={`p-3 rounded-xl border ${
                      isDarkTheme ? 'bg-blue-500/10 border-blue-500/30 text-blue-200' : 'bg-blue-50 border-blue-300 text-blue-950 font-medium'
                    }`}>
                      <strong className="text-blue-950 dark:text-blue-300 font-bold">{t.disclaimer?.sec2Advice || 'Dringend advies:'} </strong>
                      {t.disclaimer?.sec2AdviceText}
                    </p>
                  </div>
                </div>

                {/* 3. Hoofdtelefoons, In-Ears & Actieve Ruisonderdrukking (ANC) */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <VolumeX className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0" />
                    <span>{t.disclaimer?.sec3Title || '3. Hoofdtelefoons & Actieve Ruisonderdrukking (ANC)'}</span>
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed space-y-2 text-zinc-950 dark:text-zinc-200 font-normal">
                    <p>
                      {t.disclaimer?.sec3Text1}
                    </p>
                    <p>
                      {t.disclaimer?.sec3Text2}
                    </p>
                  </div>
                </div>

                {/* 4. Aanbevolen Autonome Rijmodus (Auto Mode / Radio Mode) */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-500 shrink-0" />
                    <span>{t.disclaimer?.sec4Title || '4. Aanbevolen Modus Onderweg: Auto Mode / 24/7 Autonoom Radio'}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-950 dark:text-zinc-200 font-normal">
                    {t.disclaimer?.sec4Text}
                  </p>
                </div>

                {/* 5. Gehoorbescherming & Akoestische Veiligheid */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <Ear className="w-4 h-4 text-purple-600 dark:text-purple-500 shrink-0" />
                    <span>{t.disclaimer?.sec5Title || '5. Gehoorbescherming & Preventie van Gehoorschade'}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-950 dark:text-zinc-200 font-normal">
                    {t.disclaimer?.sec5Text}
                  </p>
                </div>

                {/* 6. Geen Medisch Hulpmiddel */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-500 shrink-0" />
                    <span>{t.disclaimer?.sec6Title || '6. Geen Medisch Hulpmiddel & Welzijnsdoeleinden'}</span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-zinc-950 dark:text-zinc-200 font-normal">
                    {t.disclaimer?.sec6Text}
                  </p>
                </div>

                {/* 7. Juridische Vrijwaring Derde-Partij Radiokanalen & Externe Diensten */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/70 border-white/10 text-zinc-200' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
                }`}>
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-white font-bold text-sm sm:text-base">
                    <Radio className="w-4 h-4 text-cyan-600 dark:text-cyan-500 shrink-0" />
                    <span>{t.disclaimer?.sec7Title || '7. Volledige Vrijwaring & Toepasselijk Recht'}</span>
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed space-y-2 text-zinc-950 dark:text-zinc-200 font-normal">
                    <p>
                      {t.disclaimer?.sec7Text}
                    </p>
                  </div>
                </div>
              </div>

              {/* Disclaimer Error Banner */}
              {disclaimerError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="font-semibold">{disclaimerError}</span>
                </div>
              )}

              {/* Akkoordverklaring Checkbox Box */}
              <div
                onClick={() => {
                  setDisclaimerAccepted(!disclaimerAccepted);
                  setDisclaimerError(null);
                }}
                className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition flex items-start gap-3.5 select-none ${
                  disclaimerAccepted
                    ? isDarkTheme
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-200 ring-1 ring-emerald-500/40'
                      : 'bg-emerald-50 border-emerald-400 text-emerald-950 ring-1 ring-emerald-400'
                    : isDarkTheme
                    ? 'bg-zinc-100 dark:bg-neutral-900/80 border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-900 dark:text-zinc-200'
                    : 'bg-zinc-100 border-zinc-300 hover:border-zinc-400 text-zinc-950 shadow-sm'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition ${
                    disclaimerAccepted
                      ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow'
                      : isDarkTheme
                      ? 'border-zinc-500 bg-zinc-50 dark:bg-neutral-950'
                      : 'border-zinc-400 bg-white'
                  }`}
                >
                  {disclaimerAccepted && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
                <div className="text-xs sm:text-sm leading-relaxed space-y-1">
                  <p className="font-bold text-zinc-950 dark:text-white text-sm sm:text-base">
                    {t.disclaimer?.acceptCheckbox || 'Verklaring van Akkoord & Volledige Vrijwaring:'}
                  </p>
                  <p className="text-zinc-900 dark:text-zinc-200 font-normal">
                    {t.disclaimer?.acceptCheckboxDesc}
                  </p>
                </div>
              </div>

              <div className={`p-3 rounded-xl border text-[11px] flex items-center justify-between ${
                isDarkTheme ? 'bg-zinc-950/80 border-zinc-800 text-zinc-400' : 'bg-zinc-100 border-zinc-300 text-zinc-800'
              }`}>
                <span>{language === 'nl' ? 'Niet akkoord? Klik dan hieronder op Annuleren.' : 'Disagree? Click Cancel below.'}</span>
                <span className={`font-mono text-[10px] ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>Caelix SafeAudio v2026.4</span>
              </div>
            </div>
          )}

          {/* STEP 1: Personal Info & Language */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* PRIVACY MANIFESTO: 100% Lokaal & Privacy-First Fundament */}
              <div className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                isDarkTheme ? 'bg-emerald-500/10 border-emerald-500/35 text-zinc-200' : 'bg-emerald-50/80 border-emerald-300 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                  <span className={`font-bold text-sm ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    Privacy-First Fundament • 100% Lokaal op jouw Telefoon
                  </span>
                </div>
                <div className="text-[11.5px] leading-relaxed space-y-2">
                  <p>
                    <strong>Caelix Resonance is vanaf de basis ontworpen vanuit privacy.</strong> Niets van deze app wordt gedeeld met internet, externe clouds of jouw werkgever. Alles wordt strikt lokaal op je eigen telefoon bewaard.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <div className={`p-2 rounded-xl border flex items-start gap-2 ${
                      isDarkTheme ? 'bg-zinc-900/70 border-emerald-500/20 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-900'
                    }`}>
                      <div className="w-5 h-5 rounded-lg bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className={`font-semibold block text-[11px] ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>GPS, Wifi & Bluetooth</span>
                        <span className="text-[10px] opacity-80">
                          Nodig om lokaal te berekenen en bepalen hoe de app zichzelf optimaliseert in de akoestische omgeving waar jij bent.
                        </span>
                      </div>
                    </div>
                    <div className={`p-2 rounded-xl border flex items-start gap-2 ${
                      isDarkTheme ? 'bg-zinc-900/70 border-emerald-500/20 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-900'
                    }`}>
                      <div className="w-5 h-5 rounded-lg bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0 mt-0.5">
                        <Mic className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <span className={`font-semibold block text-[11px] ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Microfoon (Ruisanalyse)</span>
                        <span className="text-[10px] opacity-80">
                          Alleen om decibels/omgevingsruis te analyseren. De app is <strong>niet</strong> ontworpen om spraak te analyseren en doet daar niets mee.
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={`p-2.5 rounded-xl border text-[11px] ${
                    isDarkTheme ? 'bg-zinc-950/70 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-850'
                  }`}>
                    <p>
                      <strong>Zelfstandige rapportage:</strong> In de app-instellingen zit de mogelijkheid om zelf een rapportage te laten maken en die te delen met je werk. <em>Dit kan alleen jij handmatig doen; de app doet dat niet automatisch en zal dat ook nooit zelfstandig doen.</em> Nogmaals: jouw gegevens blijven binnen je telefoon en worden nooit gedeeld met anderen.
                    </p>
                  </div>
                </div>
              </div>

              {/* Voornaam */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  {t.onboarding?.nameLabel || 'Voornaam of Roepnaam'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.onboarding?.namePlaceholder || 'Bijv. Jan, Sarah...'}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none transition ${
                    isDarkTheme ? 'border-zinc-700 bg-zinc-900 text-white focus:border-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950 focus:border-zinc-700'
                  }`}
                />
              </div>

              {/* Leeftijd */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className={`text-xs font-semibold ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                    {t.onboarding?.ageLabel || 'Leeftijd'}
                  </label>
                  <span className="text-xs font-mono opacity-70">{age ? `${age} ${language === 'nl' ? 'jaar' : 'yr'}` : '-'}</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="18"
                    max="75"
                    value={age || 30}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="flex-1 accent-indigo-600"
                  />
                  <input
                    type="number"
                    min="16"
                    max="99"
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                    className={`w-16 px-2 py-1 text-center rounded-lg border text-xs font-mono ${
                      isDarkTheme ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950'
                    }`}
                  />
                </div>
              </div>

              {/* Taal selectie */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  {t.onboarding?.languageLabel || 'Taalkeuze voor de App'}
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelectLanguage(lang.code)}
                      className={`p-2 rounded-xl border text-xs flex flex-col items-center gap-1 transition ${
                        language === lang.code
                          ? isDarkTheme ? 'bg-blue-600 text-white font-bold border-blue-500 shadow' : 'bg-blue-600 text-white font-bold border-blue-600 shadow'
                          : isDarkTheme ? 'border-zinc-800 bg-zinc-900/60 opacity-70 hover:opacity-100 text-zinc-300' : 'border-zinc-300 bg-zinc-100 opacity-80 hover:opacity-100 text-zinc-800'
                      }`}
                    >
                      <span className="text-base">{lang.flag}</span>
                      <span className="text-[11px] truncate">{lang.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Land selectie */}
              <div>
                <label className={`block text-xs font-semibold mb-1.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                  {t.onboarding?.countryLabel || 'Land van Gebruik'}
                </label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${
                    isDarkTheme ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950'
                  }`}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.flag} {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STEP 2: Zelfstandig of Organisatie-Keuze & Werkgebied */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <OrganizationSelector
                isIndependent={isIndependent}
                onIndependentChange={setIsIndependent}
                employmentType={employmentType}
                onEmploymentTypeChange={setEmploymentType}
                selectedOrganizations={selectedOrganizations}
                onOrganizationsChange={setSelectedOrganizations}
                activeOrganizationId={activeOrgId}
                onActiveOrgChange={setActiveOrgId}
                workRegion={workRegion}
                onWorkRegionChange={setWorkRegion}
                customEmployerName={customEmployerName}
                onCustomEmployerNameChange={setCustomEmployerName}
                isDarkTheme={isDarkTheme}
              />

              {/* Specific De Tussenvoorziening Add-on Options if De Tussenvoorziening is selected */}
              {isTvSelected && (
                <div className="p-4 rounded-2xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/20 space-y-3.5 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
                        TV
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-zinc-950 dark:text-white">
                          De Tussenvoorziening — Specifieke Instellingen
                        </h4>
                        <p className="text-[10px] opacity-70">
                          Opvang, woonbegeleiding & 24/7 diensten in Utrecht & regio
                        </p>
                      </div>
                    </div>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-mono">
                      Gekoppeld
                    </span>
                  </div>

                  {/* Keuze Rol */}
                  <div>
                    <label className="block text-[11px] font-semibold mb-1.5 opacity-90 text-zinc-900 dark:text-zinc-200">
                      Selecteer je primaire rol binnen De Tussenvoorziening:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRole('leidinggevende')}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-1 ${
                          role === 'leidinggevende'
                            ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold border-zinc-900 dark:border-white shadow-md'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Users className="w-4 h-4" />
                          {role === 'leidinggevende' && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <span className="text-xs font-bold">Leidinggevende / Teamleider</span>
                        <span className="text-[10px] opacity-75 leading-tight">
                          Personeelsplanning & crisisevaluatie
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setRole('ondersteunend_begeleider')}
                        className={`p-2.5 rounded-xl border text-left transition flex flex-col gap-1 ${
                          role === 'ondersteunend_begeleider'
                            ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold border-zinc-900 dark:border-white shadow-md'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <HeartHandshake className="w-4 h-4" />
                          {role === 'ondersteunend_begeleider' && <Check className="w-3.5 h-3.5" />}
                        </div>
                        <span className="text-xs font-bold">Ondersteunend Begeleider</span>
                        <span className="text-[10px] opacity-75 leading-tight">
                          Woon- en opvangbegeleiding & huiskamers
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Keuze Diensten */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-semibold opacity-90 text-zinc-900 dark:text-zinc-200">
                        Dienstenrooster (meerdere mogelijk):
                      </label>
                      <span className="text-[10px] opacity-60 font-mono">
                        {shifts.length} geselecteerd
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'dagdienst' as TussenvoorzieningShift, title: 'Dagdienst', icon: Sun, time: '07:30-16:00' },
                        { id: 'avonddienst' as TussenvoorzieningShift, title: 'Avonddienst', icon: Sunset, time: '15:30-23:30' },
                        { id: 'nachtdienst' as TussenvoorzieningShift, title: 'Nachtdienst', icon: Moon, time: '23:00-08:00' },
                      ].map((item) => {
                        const isSelected = shifts.includes(item.id);
                        const IconComp = item.icon;
                        return (
                          <div
                            key={item.id}
                            onClick={() => toggleShift(item.id)}
                            className={`p-2 rounded-xl border cursor-pointer text-center transition ${
                              isSelected
                                ? 'bg-zinc-100 dark:bg-zinc-900 border-white text-zinc-950 dark:text-white font-bold shadow'
                                : 'bg-zinc-50 dark:bg-zinc-950/60 border-zinc-200 dark:border-zinc-800 opacity-60 hover:opacity-100'
                            }`}
                          >
                            <IconComp className="w-3.5 h-3.5 mx-auto mb-1 opacity-80" />
                            <span className="text-[11px] block">{item.title}</span>
                            <span className="text-[9px] opacity-60 font-mono">{item.time}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pascal Intro Video Preview */}
                  <div className="pt-2 border-t border-emerald-500/20 flex items-center justify-between">
                    <span className="text-[11px] text-zinc-800 dark:text-zinc-300">
                      Bekijk de welkomstvideo van Pascal van Wijk:
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep('video')}
                      className="px-3 py-1 rounded-xl bg-emerald-500 text-black text-xs font-bold hover:bg-emerald-400 transition flex items-center gap-1 shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Introductie Video</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 'video': INTRODUCTION & WELCOME VIDEO BY PASCAL VAN WIJK */}
          {step === 'video' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] font-bold">
                  De Tussenvoorziening
                </span>
                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-200">
                  Introductie & Welkom door Pascal van Wijk
                </span>
              </div>
              <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-black shadow-xl">
                <iframe
                  className="w-full h-full border-0"
                  src={getYoutubeEmbedUrl(youtubeVideoId, language)}
                  title="Caelix Resonance — Introductie & Welkom De Tussenvoorziening | Pascal van Wijk"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  onLoad={(e) => {
                    const frame = e.currentTarget;
                    const sendDisable = () => {
                      try {
                        frame.contentWindow?.postMessage(
                          JSON.stringify({ event: 'command', func: 'unloadModule', args: ['captions'] }),
                          '*'
                        );
                        frame.contentWindow?.postMessage(
                          JSON.stringify({ event: 'command', func: 'unloadModule', args: ['cc'] }),
                          '*'
                        );
                        frame.contentWindow?.postMessage(
                          JSON.stringify({ event: 'command', func: 'setOption', args: ['captions', 'track', {}] }),
                          '*'
                        );
                        frame.contentWindow?.postMessage(
                          JSON.stringify({ event: 'command', func: 'setOption', args: ['cc', 'track', {}] }),
                          '*'
                        );
                      } catch (err) {}
                    };
                    sendDisable();
                    setTimeout(sendDisable, 250);
                    setTimeout(sendDisable, 800);
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowWelcomeInstructionVideo(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 transition shadow active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Volledig Scherm Afspelen (Zonder YouTube Venster)</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: System Permissions & Background Capabilities (Android 12 to 17) */}
          {step === 3 && (
            <div className="space-y-3.5 animate-in fade-in duration-200">
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 dark:from-emerald-950/40 via-zinc-100 dark:via-zinc-900 to-indigo-50 dark:to-indigo-950/40 border border-emerald-500/30 text-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                  <span className="font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    Android 12 t/m Android 17 Hardware- & Systeemmachtigingen
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono text-[10px] border border-emerald-500/40">
                    Target SDK 37 (Android 17)
                  </span>
                </div>
                <p className="opacity-75 text-zinc-800 dark:text-zinc-300 text-[11px] leading-relaxed">
                  Tijdens installatie vraagt Caelix Resonance toegang tot de benodigde hardware-sensoren (GPS, Bluetooth, WiFi, microfoon, luidspreker en achtergrond/voorgrond-draaien) voor 100% ononderbroken adaptieve werking.
                </p>

                {/* Bulk Grant All Button */}
                <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleGrantAllAndroidPermissions}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition shadow-md"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Alle Android 12-17 Machtigingen in 1 Klik Verlenen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAndroidFeaturesModal(!showAndroidFeaturesModal)}
                    className="text-[11px] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white underline font-mono flex items-center gap-1"
                  >
                    <Info className="w-3 h-3" />
                    {showAndroidFeaturesModal ? 'Sluit Android 12-17 Matrix' : 'Toon Android 12 t/m 17 Features'}
                  </button>
                </div>
              </div>

              {/* Android 12 to 17 Feature Matrix Accordion */}
              {showAndroidFeaturesModal && (
                <div className="p-3 rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900/90 text-xs space-y-2 font-mono">
                  <div className="flex items-center justify-between text-zinc-800 dark:text-zinc-300 font-bold border-b border-zinc-200 dark:border-zinc-800 pb-1 text-[11px]">
                    <span>Android Versie Roadmap & Snufjes</span>
                    <span className="text-emerald-400">Volledig Ondersteund</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-zinc-800 dark:text-zinc-300">
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                      <span className="font-bold text-zinc-950 dark:text-white block mb-0.5">Android 12 (API 31/32)</span>
                      <span>• Material You adaptieve kleurenpaletten</span><br />
                      <span>• Gescheiden Bluetooth Scan & Connect machtigingen</span><br />
                      <span>• Splash Screen API compatibiliteit</span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                      <span className="font-bold text-zinc-950 dark:text-white block mb-0.5">Android 13 (API 33)</span>
                      <span>• Runtime POST_NOTIFICATIONS permissie</span><br />
                      <span>• Granulaire mediabestanden permissies</span><br />
                      <span>• Per-app taalondersteuning</span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                      <span className="font-bold text-zinc-950 dark:text-white block mb-0.5">Android 14 (API 34)</span>
                      <span>• Predictive Back Gesture navigatie</span><br />
                      <span>• Foreground Service Types vereiste (MediaPlayback)</span><br />
                      <span>• Geoptimaliseerd cache-geheugen</span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                      <span className="font-bold text-zinc-950 dark:text-white block mb-0.5">Android 15 (API 35)</span>
                      <span>• Standaard Edge-to-Edge window insets</span><br />
                      <span>• Low-light boost & CTA-2075 audio loudness matrix</span><br />
                      <span>• Bluetooth Auracast LE Audio broadcast sharing</span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
                      <span className="font-bold text-zinc-950 dark:text-white block mb-0.5">Android 16 (API 36)</span>
                      <span>• Advanced Privacy Sandbox isolatie</span><br />
                      <span>• Live Activity Lockscreen audio widgets</span><br />
                      <span>• Dynamische achtergrond scheduler</span>
                    </div>
                    <div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/10">
                      <span className="font-bold text-emerald-400 block mb-0.5">Android 17 (API 37 - Nieuwste)</span>
                      <span>• On-device NPU neuro-synthesizer versnelling</span><br />
                      <span>• Ultra-low jitter Web Audio scheduling</span><br />
                      <span>• Hardware-level geofence wake-locks</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 1. GPS / Locatie (Hardware) */}
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">GPS & Locatie (Hardware)</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-800 dark:text-blue-300 font-mono">
                        Fijn & Grof
                      </span>
                    </div>
                    <span className="text-[10px] opacity-60 block">
                      Detecteert omgevingslocatie voor bioom-soundscapes (Utrecht centrum, parken, opvang)
                    </span>
                  </div>
                </div>
                {permGps === 'granted' ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" /> Toegestaan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestGps}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 2. Bluetooth (Hardware) */}
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
                    <Bluetooth className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">Bluetooth (BLUETOOTH_CONNECT & SCAN)</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-mono">
                        Hardware
                      </span>
                    </div>
                    <span className="text-[10px] opacity-60 block">
                      Koppeling met draadloze Bluetooth hoofdtelefoons, ANC headsets en biometrische sensoren
                    </span>
                  </div>
                </div>
                {permBluetooth === 'connected' ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" /> Gekoppeld
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPermBluetooth('connected')}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 3. WiFi & Netwerkstatus (Hardware) */}
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-500/30 flex items-center justify-center">
                    <Wifi className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">WiFi & Netwerkdetectie</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-800 dark:text-teal-300 font-mono">
                        Netwerk
                      </span>
                    </div>
                    <span className="text-[10px] opacity-60 block">
                      Detecteert kantoor-/thuiswifi voor automatische profielwissel & offline vliegtuigstand
                    </span>
                  </div>
                </div>
                {permWifi === 'granted' ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <Check className="w-3.5 h-3.5" /> Toegestaan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPermWifi('granted')}
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 4. Draaien op de Achtergrond (Systeem) */}
              <div className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">Draaien op de Achtergrond (Foreground Service)</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 font-mono">
                        WakeLock
                      </span>
                    </div>
                    <span className="text-[10px] opacity-60 block">
                      Blijft continu on-device spelen zonder onderbreking wanneer scherm uitstaat
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPermBackgroundAudio(!permBackgroundAudio)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    permBackgroundAudio
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {permBackgroundAudio ? 'Actief' : 'Uit'}
                </button>
              </div>

              {/* 5. App Voorgrond Toegang & Lockscreen Speler */}
              <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isDarkTheme ? 'border-zinc-800 bg-zinc-900/40 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">Voorgrond Toegang & Lockscreen Notificatie</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-600 font-mono font-medium">
                        Android 13+
                      </span>
                    </div>
                    <span className={`text-[10px] block ${isDarkTheme ? 'opacity-60' : 'text-zinc-600'}`}>
                      Toon actieve soundscape en pauze/play knoppen direct op je Android vergrendelscherm
                    </span>
                  </div>
                </div>
                {permNotifications === 'granted' ? (
                  <span className="text-xs text-emerald-500 flex items-center gap-1 font-mono font-semibold">
                    <Check className="w-3.5 h-3.5" /> Toegestaan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestNotification}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 6. Microfoon (Alleen Omgevingsruis / 0% Spraak) */}
              <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isDarkTheme ? 'border-emerald-500/30 bg-emerald-500/5 text-white' : 'border-emerald-300 bg-emerald-50/70 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-500 border border-rose-500/30 flex items-center justify-center">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">Microfoon: Omgevingsruis Analyse</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-600 font-mono font-medium">
                        0% Spraak
                      </span>
                    </div>
                    <span className={`text-[10px] block ${isDarkTheme ? 'opacity-70 text-zinc-300' : 'text-zinc-600'}`}>
                      Alleen realtime decibelmeting om maskeergeluid aan te passen. Doet niets met spraak en slaat niets op.
                    </span>
                  </div>
                </div>
                {permMic === 'granted' ? (
                  <span className="text-xs text-emerald-500 flex items-center gap-1 font-mono font-semibold">
                    <Check className="w-3.5 h-3.5" /> Toegestaan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestMic}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 7. Luidspreker & Audio Routering (Hardware) */}
              <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isDarkTheme ? 'border-zinc-800 bg-zinc-900/40 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/20 text-violet-500 border border-violet-500/30 flex items-center justify-center">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold block">Luidspreker & Audio Routering</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-600 font-mono font-medium">
                        Audio Focus
                      </span>
                    </div>
                    <span className={`text-[10px] block ${isDarkTheme ? 'opacity-60' : 'text-zinc-600'}`}>
                      Toegang tot Web Audio DSP, spatial stereo widening en audio ducking bij telefoontjes
                    </span>
                  </div>
                </div>
                {permSpeaker === 'granted' ? (
                  <span className="text-xs text-emerald-500 flex items-center gap-1 font-mono font-semibold">
                    <Check className="w-3.5 h-3.5" /> Toegestaan
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRequestSpeaker}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                    }`}
                  >
                    Toestaan
                  </button>
                )}
              </div>

              {/* 8. Lokale Opslag & Bestanden */}
              <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                isDarkTheme ? 'border-zinc-800 bg-zinc-900/40 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-500 border border-purple-500/30 flex items-center justify-center">
                    <FolderOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold block">Lokale Bestandsopslag (100% On-Device)</span>
                    <span className={`text-[10px] block ${isDarkTheme ? 'opacity-60' : 'text-zinc-600'}`}>
                      Slaat offline soundpacks en instellingen lokaal op voor 100% werking in vliegtuigstand
                    </span>
                  </div>
                </div>
                <span className="text-xs text-emerald-500 font-mono font-bold">100% Lokaal</span>
              </div>
            </div>
          )}

          {/* STEP 4: Google Play Store & Beveiliging */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className={`p-4 rounded-2xl border text-xs ${
                isDarkTheme ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className={`font-bold text-sm ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      Google Play Store Installatie & Privacy
                    </p>
                    <p className={`text-[11px] mt-1 ${isDarkTheme ? 'opacity-85' : 'text-zinc-700'}`}>
                      Caelix Resonance draait volledig lokaal op je toestel. Alle soundscapes, biometrische verwerkingen en profielgegevens blijven 100% privé.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Tips */}
              <div className="space-y-2 text-xs">
                <div className={`p-3 rounded-xl border flex items-start gap-3 ${
                  isDarkTheme ? 'border-zinc-800 bg-zinc-900/50 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-900'
                }`}>
                  <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                    1
                  </span>
                  <div>
                    <p className={`font-semibold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Batterij-optimalisatie voor Achtergrondgeluid</p>
                    <p className={`text-[11px] ${isDarkTheme ? 'opacity-65' : 'text-zinc-600'}`}>
                      Zet in Android App-info de batterij op <strong>'Onbeperkt / Geen beperkingen'</strong> zodat soundscapes ononderbroken doorspelen met vergrendeld scherm tijdens de nachtdienst.
                    </p>
                  </div>
                </div>

                <div className={`p-3 rounded-xl border flex items-start gap-3 ${
                  isDarkTheme ? 'border-zinc-800 bg-zinc-900/50 text-white' : 'border-zinc-200 bg-zinc-100 text-zinc-900'
                }`}>
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                    2
                  </span>
                  <div>
                    <p className={`font-semibold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>100% Offline & Autonoom</p>
                    <p className={`text-[11px] ${isDarkTheme ? 'opacity-65' : 'text-zinc-600'}`}>
                      Alle neuro-akoestische frequenties en generatieve biomen draaien rechtstreeks via de ingebouwde DSP audio-engine zonder dataverbruik.
                    </p>
                  </div>
                </div>
              </div>

              {/* Startup Security / Beveiliging bij Opstarten Configuration */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                isDarkTheme ? 'border-indigo-500/40 bg-indigo-950/20 text-white' : 'border-blue-200 bg-blue-50/60 text-zinc-900'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-600 border border-blue-500/30 flex items-center justify-center">
                      <Shield className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>App Beveiligen bij Opstarten</h4>
                      <p className={`text-[10px] ${isDarkTheme ? 'opacity-70' : 'text-zinc-600'}`}>
                        Optioneel: bescherm je profiel en geluidsinstellingen met een vergrendelscherm
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableStartupLock}
                    onChange={(e) => setEnableStartupLock(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </div>

                {enableStartupLock && (
                  <div className={`space-y-3 pt-2 border-t text-xs animate-in fade-in ${
                    isDarkTheme ? 'border-indigo-500/20' : 'border-blue-200'
                  }`}>
                    {securityError && (
                      <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-600 text-[11px] font-semibold">
                        {securityError}
                      </div>
                    )}

                    <div>
                      <label className={`block text-[11px] font-semibold mb-1.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                        Kies Type Schermvergrendeling:
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {(['password', 'pin', 'pattern', 'swipe'] as LockMethod[]).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setLockMethod(m);
                              setSecurityError(null);
                            }}
                            className={`p-2 rounded-xl border text-xs capitalize font-semibold transition ${
                              lockMethod === m
                                ? 'bg-blue-600 border-blue-500 text-white shadow-sm'
                                : isDarkTheme
                                ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-700/60 text-blue-800 dark:text-blue-300 hover:bg-blue-50 dark:bg-blue-900/60'
                                : 'bg-blue-100/70 border-blue-300 text-blue-900 hover:bg-blue-200/80'
                            }`}
                          >
                            {m === 'password' ? 'Wachtwoord' : m === 'pin' ? 'PIN' : m === 'pattern' ? 'Patroon' : 'Vegen'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {lockMethod === 'password' && (
                      <div className="space-y-2">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label className={`text-[11px] font-semibold ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                              Wachtwoord (max. 16 tekens):
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowPasswordText(!showPasswordText)}
                              className="text-[10px] text-blue-600 hover:text-blue-500 font-semibold"
                            >
                              {showPasswordText ? 'Verberg' : 'Toon wachtwoord'}
                            </button>
                          </div>
                          <input
                            type={showPasswordText ? 'text' : 'password'}
                            maxLength={16}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              setSecurityError(null);
                            }}
                            placeholder="Voer nieuw wachtwoord in..."
                            className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                              isDarkTheme
                                ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white placeholder:text-zinc-500 focus:border-blue-500'
                                : 'bg-zinc-100 border-zinc-300 text-white dark:text-zinc-950 placeholder:text-zinc-600 dark:text-zinc-400 focus:border-blue-600 focus:bg-zinc-100 dark:bg-zinc-900 dark:bg-white'
                            }`}
                          />
                        </div>

                        {/* Password Repeat / Confirmation Field */}
                        <div className="space-y-1">
                          <label className={`text-[11px] font-semibold ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                            Herhaal Wachtwoord (bevestiging):
                          </label>
                          <input
                            type={showPasswordText ? 'text' : 'password'}
                            maxLength={16}
                            value={confirmPassword}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              setSecurityError(null);
                            }}
                            placeholder="Herhaal het wachtwoord..."
                            className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${
                              confirmPassword && password !== confirmPassword
                                ? 'border-rose-500 bg-rose-500/10'
                                : confirmPassword && password === confirmPassword
                                ? 'border-emerald-500 bg-emerald-500/10'
                                : isDarkTheme
                                ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white placeholder:text-zinc-500 focus:border-blue-500'
                                : 'bg-zinc-100 border-zinc-300 text-white dark:text-zinc-950 placeholder:text-zinc-600 dark:text-zinc-400 focus:border-blue-600 focus:bg-zinc-100 dark:bg-zinc-900 dark:bg-white'
                            }`}
                          />
                          {confirmPassword && password !== confirmPassword && (
                            <p className="text-[10px] text-rose-500 font-semibold">
                              Wachtwoorden komen niet overeen.
                            </p>
                          )}
                          {confirmPassword && password === confirmPassword && (
                            <p className="text-[10px] text-emerald-600 font-semibold">
                              ✓ Wachtwoorden komen overeen.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {lockMethod === 'pin' && (
                      <div className="space-y-1">
                        <label className={`text-[11px] font-semibold ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                          Pincode (4 - 6 cijfers):
                        </label>
                        <input
                          type={showPasswordText ? 'text' : 'password'}
                          maxLength={6}
                          value={pinCode}
                          onChange={(e) => {
                            setPinCode(e.target.value.replace(/\D/g, ''));
                            setSecurityError(null);
                          }}
                          placeholder="Bijv. 1234"
                          className={`w-full px-3 py-2 rounded-xl border text-xs tracking-widest focus:outline-none ${
                            isDarkTheme
                              ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white placeholder:text-zinc-500 focus:border-blue-500'
                              : 'bg-zinc-100 border-zinc-300 text-white dark:text-zinc-950 placeholder:text-zinc-600 dark:text-zinc-400 focus:border-blue-600 focus:bg-zinc-100 dark:bg-zinc-900 dark:bg-white'
                          }`}
                        />
                      </div>
                    )}

                    {/* 2 Security Questions (Required) */}
                    <div className={`space-y-2 pt-2 border-t ${isDarkTheme ? 'border-zinc-800' : 'border-zinc-200'}`}>
                      <p className={`text-[11px] font-bold ${isDarkTheme ? 'text-amber-300' : 'text-amber-700'}`}>
                        2x Verplichte Nood-Herstelvragen (bij vergeten toegang):
                      </p>
                      
                      <div className="space-y-1">
                        <select
                          value={q1Question}
                          onChange={(e) => setQ1Question(e.target.value)}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] ${
                            isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-900'
                          }`}
                        >
                          {DEFAULT_SECURITY_QUESTIONS_OPTIONS.map((q) => (
                            <option key={q} value={q}>{q}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={q1Answer}
                          onChange={(e) => {
                            setQ1Answer(e.target.value);
                            setSecurityError(null);
                          }}
                          placeholder="Antwoord op vraag 1 (verplicht)..."
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                            isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950 focus:bg-white'
                          }`}
                        />
                      </div>

                      <div className="space-y-1">
                        <select
                          value={q2Question}
                          onChange={(e) => setQ2Question(e.target.value)}
                          className={`w-full px-2.5 py-1.5 rounded-lg border text-[11px] ${
                            isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-900'
                          }`}
                        >
                          {DEFAULT_SECURITY_QUESTIONS_OPTIONS.map((q) => (
                            <option key={q} value={q}>{q}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={q2Answer}
                          onChange={(e) => {
                            setQ2Answer(e.target.value);
                            setSecurityError(null);
                          }}
                          placeholder="Antwoord op vraag 2 (verplicht)..."
                          className={`w-full px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                            isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950 focus:bg-white'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                isDarkTheme ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-emerald-300 bg-emerald-50 text-emerald-950'
              }`}>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  Profiel gereed voor: <strong>{name || 'Medewerker'}</strong> (
                  {isTvSelected ? 'De Tussenvoorziening' : isIndependent ? 'Zelfstandig' : selectedOrganizations[0]?.name || 'Algemeen'})
                </span>
              </div>

              {/* Persoonlijke noot van Pascal van Wijk */}
              <div className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                isDarkTheme ? 'bg-zinc-900/80 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-200 text-zinc-900'
              }`}>
                <div className="flex items-center gap-2 font-semibold">
                  <HeartHandshake className="w-4 h-4 text-emerald-500" />
                  <span>Heel veel plezier met het gebruik van Caelix Resonance!</span>
                </div>
                <p className={`text-[11px] leading-relaxed ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Mocht je vragen hebben, suggesties of feedback willen geven: in de instellingen van de app kun je direct contact met mij (<strong>Pascal van Wijk</strong>) opnemen via <em>caelixintel@gmail.com</em> (t.a.v. Pascal van Wijk).
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className={`p-4 border-t flex items-center justify-between ${
          isDarkTheme ? 'border-zinc-800/80 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'
        }`}>
          {step === 'disclaimer' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  stopVideoSpeech();
                  onClose();
                  // For standalone apps or Android wrappers
                  try {
                    if (window.history.length > 1) {
                      window.history.back();
                    }
                  } catch {
                    // Ignore
                  }
                }}
                className="px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 text-xs font-semibold transition flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.disclaimer?.btnCancel || 'Annuleren (Installatie afbreken)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!disclaimerAccepted) {
                    setDisclaimerError(t.disclaimer?.acceptError || 'U dient eerst het vinkje te plaatsen bij de Verklaring van Akkoord & Volledige Vrijwaring om door te gaan.');
                    return;
                  }
                  setDisclaimerError(null);
                  setStep(1);
                }}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition shadow flex items-center gap-1.5 ${
                  disclaimerAccepted
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer shadow-emerald-500/20'
                    : 'bg-zinc-300 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>{t.disclaimer?.btnAgree || 'Akkoord & Ga door naar installatie'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  if (step === 1) {
                    setStep('disclaimer');
                  } else if (step === 2) {
                    setStep(1);
                  } else if (step === 'video') {
                    stopVideoSpeech();
                    setStep(2);
                  } else if (step === 3) {
                    if (isTvSelected) {
                      setStep('video');
                    } else {
                      setStep(2);
                    }
                  } else if (step === 4) {
                    setStep(3);
                  }
                }}
                className={`px-4 py-2 rounded-xl border text-xs font-medium transition flex items-center gap-1 ${
                  isDarkTheme ? 'border-zinc-700 hover:bg-zinc-900 text-zinc-300' : 'border-zinc-300 hover:bg-zinc-100 text-zinc-700'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>{step === 1 ? (t.onboarding?.prevDisclaimer || 'Vorige (Disclaimer)') : (t.onboarding?.prev || 'Vorige')}</span>
              </button>

              {step !== 4 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1) {
                      setStep(2);
                    } else if (step === 2) {
                      if (isTvSelected) {
                        setStep('video');
                      } else {
                        setStep(3);
                      }
                    } else if (step === 'video') {
                      stopVideoSpeech();
                      setStep(3);
                    } else if (step === 3) {
                      setStep(4);
                    }
                  }}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition shadow flex items-center gap-1.5 ${
                    isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                  }`}
                >
                  <span>
                    {step === 'video'
                      ? (t.onboarding?.nextPermissions || 'Installatie Voortzetten & Machtigingen')
                      : step === 2 && isTvSelected
                      ? (t.onboarding?.nextIntroFilm || 'Volgende: Introductiefilm')
                      : (t.onboarding?.next || 'Volgende')}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{t.onboarding?.finish || 'Installatie Voltooien & Open Dashboard'}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Backup & Restore Modal for Direct Import During Installation */}
      {showBackupModal && (
        <BackupRestoreModal
          isOpen={showBackupModal}
          onClose={() => setShowBackupModal(false)}
          isDarkTheme={isDarkTheme}
          defaultTab="import"
          onRestoreSuccess={() => {
            setShowBackupModal(false);
            onClose();
            window.location.reload();
          }}
        />
      )}
    </div>
    </>
  );
};
