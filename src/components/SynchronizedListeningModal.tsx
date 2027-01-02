import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Users, 
  Play, 
  Pause, 
  Square,
  Crown, 
  Headphones, 
  Copy, 
  Check, 
  Share2, 
  Clock, 
  RefreshCw, 
  LogOut, 
  X, 
  Sparkles, 
  Shield, 
  Heart, 
  Wind, 
  Target, 
  GraduationCap, 
  Volume2, 
  Camera, 
  Radio,
  ExternalLink,
  MessageCircle,
  Minimize2,
  MessageSquare,
  Send,
  Trash2,
  ShieldAlert,
  EyeOff,
  Lock,
  Smile,
  Flag,
  Ban,
} from 'lucide-react';
import { 
  SyncRoomInfo, 
  SyncParticipant, 
  SyncSessionCategory, 
  Soundscape,
  UserProfile,
  RadioChannel,
  SyncChatMessage
} from '../types';
import { SOUNDSCAPES } from '../data/soundscapes';
import { FREE_RADIO_CHANNELS } from '../data/radioChannels';
import { SYNC_AVATAR_PRESETS, getAvatarById } from '../data/syncAvatarsData';
import { syncListeningService, BlockedSyncUser } from '../services/syncListeningService';
import { soundEngine } from '../audio/soundEngine';
import { CameraSelfieCaptureModal } from './CameraSelfieCaptureModal';

interface SynchronizedListeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: UserProfile;
  currentSoundscape: Soundscape;
  isPlaying: boolean;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  onTogglePlay: () => void;
  isDarkTheme?: boolean;
}

const EMOTION_CATALOG = [
  {
    category: 'Rust & Ontspanning',
    color: 'border-emerald-500/40 text-emerald-800 dark:text-emerald-300 bg-emerald-500/10',
    items: [
      { emoji: '😌', label: 'Ontspannen' },
      { emoji: '🧘', label: 'Meditatief' },
      { emoji: '🌊', label: 'Rustig' },
      { emoji: '🌿', label: 'Natuurlijk' },
      { emoji: '☕', label: 'Op je gemak' },
      { emoji: '🌙', label: 'Zen' },
    ],
  },
  {
    category: 'Focus & Geest',
    color: 'border-cyan-500/40 text-cyan-800 dark:text-cyan-300 bg-cyan-500/10',
    items: [
      { emoji: '🧠', label: 'Gefocust' },
      { emoji: '💡', label: 'Helder' },
      { emoji: '🌟', label: 'Geïnspireerd' },
      { emoji: '🎯', label: 'Doelgericht' },
      { emoji: '🎧', label: 'In de zone' },
    ],
  },
  {
    category: 'Vermoeidheid & Prikkels',
    color: 'border-amber-500/40 text-amber-900 dark:text-amber-300 bg-amber-500/10',
    items: [
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '🛋️', label: 'Uitgeput' },
      { emoji: '🌀', label: 'Rusteloos' },
      { emoji: '💭', label: 'Piekerend' },
      { emoji: '🤯', label: 'Overprikkeld' },
      { emoji: '🔋', label: 'Leeg' },
    ],
  },
  {
    category: 'Balans & Energie',
    color: 'border-purple-500/40 text-purple-800 dark:text-purple-300 bg-purple-500/10',
    items: [
      { emoji: '⚡', label: 'Energiek' },
      { emoji: '😄', label: 'Vrolijk' },
      { emoji: '🙏', label: 'Dankbaar' },
      { emoji: '❤️', label: 'Liefdevol' },
      { emoji: '☯️', label: 'In balans' },
      { emoji: '🛡️', label: 'Veilig' },
    ],
  },
];

const EMOTION_PRESETS = [
  {
    name: '4x Vermoeid (Start)',
    emotions: [
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '😴', label: 'Vermoeid' },
    ],
  },
  {
    name: 'Minder Vermoeid (Overgang)',
    emotions: [
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '😴', label: 'Vermoeid' },
      { emoji: '😌', label: 'Ontspannen' },
      { emoji: '😌', label: 'Ontspannen' },
    ],
  },
  {
    name: '4x Volledig Ontspannen',
    emotions: [
      { emoji: '😌', label: 'Ontspannen' },
      { emoji: '😌', label: 'Ontspannen' },
      { emoji: '😌', label: 'Ontspannen' },
      { emoji: '😌', label: 'Ontspannen' },
    ],
  },
  {
    name: '4x Gefocust & Energiek',
    emotions: [
      { emoji: '🧠', label: 'Gefocust' },
      { emoji: '🧠', label: 'Gefocust' },
      { emoji: '⚡', label: 'Energiek' },
      { emoji: '⚡', label: 'Energiek' },
    ],
  },
];

export const SynchronizedListeningModal: React.FC<SynchronizedListeningModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  currentSoundscape,
  isPlaying,
  onSelectSoundscape,
  onTogglePlay,
  isDarkTheme = true,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');
  const [roomInfo, setRoomInfo] = useState<SyncRoomInfo | null>(() => syncListeningService.getCurrentRoom());
  const [isOrchestrator, setIsOrchestrator] = useState<boolean>(() => syncListeningService.isOrchestrator());
  
  const activeOrg = activeProfile.isIndependent
    ? null
    : (activeProfile.organizations?.find((o) => o.id === activeProfile.activeOrganizationId) ||
       activeProfile.organizations?.[0]);

  const isPolice = activeOrg?.sector === 'emergency_police';
  const isTv = !activeProfile.isIndependent && (activeProfile.isTussenvoorzieningUser || activeOrg?.id === 'org_tussenvoorziening');

  const sessionCategories = useMemo(() => {
    if (isPolice) {
      return [
        {
          id: 'intervisie' as SyncSessionCategory,
          name: 'Debriefing & Nabespreking',
          desc: 'Voor incidentdebriefing, adrenaline-decompressie en collegiale ondersteuning (TBO/BOT).',
          icon: Shield,
          defaultTitle: 'Operationele Debriefing & Decompressie',
        },
        {
          id: 'mindfulness' as SyncSessionCategory,
          name: 'Adrenaline Reset & Aarding',
          desc: '4-7-8 ademsynchronisatie en 6 Hz Theta voor acute rust na spoedinzetten.',
          icon: Wind,
          defaultTitle: 'Team Adrenaline Reset',
        },
        {
          id: 'team_focus' as SyncSessionCategory,
          name: 'Proces-Verbaal & Meos Focus',
          desc: 'Bèta-frequenties voor geconcentreerd uitwerken van processen-verbaal en mutaties.',
          icon: Target,
          defaultTitle: 'Proces-Verbaal Focusgroep',
        },
        {
          id: 'coaching' as SyncSessionCategory,
          name: 'Briefing & Leiding (OvD / Coördinator)',
          desc: 'Coördinator of teamleider leidt de gezamenlijke operationele voorbereiding.',
          icon: GraduationCap,
          defaultTitle: 'Operationele Briefing & Focus',
        },
      ];
    }
    if (isTv) {
      return [
        {
          id: 'intervisie' as SyncSessionCategory,
          name: 'Intervisie & Zorgteam',
          desc: 'Voor casusreflectie, de-escalatie en teamrust in de opvang of ambulant.',
          icon: Shield,
          defaultTitle: 'Intervisie & Reflectie',
        },
        {
          id: 'mindfulness' as SyncSessionCategory,
          name: 'Mindfulness & Ademhaling',
          desc: '4-7-8 synchronisatie en kalmerende frequenties voor zorgprofessionals.',
          icon: Wind,
          defaultTitle: 'Samen Ademen & Kalmeren',
        },
        {
          id: 'team_focus' as SyncSessionCategory,
          name: 'Team Focus & ECD Rapportage',
          desc: 'Bèta-ritmes voor efficiënte overdracht en verslaglegging.',
          icon: Target,
          defaultTitle: 'Rapportage Focusgroep',
        },
        {
          id: 'coaching' as SyncSessionCategory,
          name: 'Coaching & Begeleiding',
          desc: 'Coach of leidinggevende leidt de audiosessie.',
          icon: GraduationCap,
          defaultTitle: 'Coaching & Zorgwelzijn',
        },
      ];
    }
    return [
      {
        id: 'intervisie' as SyncSessionCategory,
        name: 'Teamoverleg & Decompressie',
        desc: 'Voor gezamenlijke ontspanning na intensieve meetings of projectdeadlines.',
        icon: Shield,
        defaultTitle: 'Team Decompressie & Rust',
      },
      {
        id: 'mindfulness' as SyncSessionCategory,
        name: 'Mindfulness & Ademhaling',
        desc: '4-7-8 synchronisatie en kalmerende frequenties voor mentale balans.',
        icon: Wind,
        defaultTitle: 'Gezamenlijke Ademhaling & Reset',
      },
      {
        id: 'team_focus' as SyncSessionCategory,
        name: 'Diepe Focus & Co-Working',
        desc: 'Cognitieve productiviteit en bèta-ritmes voor gezamenlijke werksessies.',
        icon: Target,
        defaultTitle: 'Diepe Focus Co-Working',
      },
      {
        id: 'coaching' as SyncSessionCategory,
        name: 'Coaching & Begeleiding',
        desc: 'Trainer, coach of lead faciliteert de synchrone luistersessie.',
        icon: GraduationCap,
        defaultTitle: 'Coaching & Focus Sessie',
      },
    ];
  }, [isPolice, isTv]);

  // Creation state
  const [nickname, setNickname] = useState<string>('');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('zen_lotus');
  const [customAvatarImage, setCustomAvatarImage] = useState<string | undefined>(undefined);
  const [sessionCategory, setSessionCategory] = useState<SyncSessionCategory>('intervisie');
  const [sessionTitle, setSessionTitle] = useState<string>(
    isPolice
      ? 'Operationele Debriefing & Decompressie'
      : isTv
      ? 'Intervisie & Reflectie'
      : 'Team Decompressie & Rust'
  );

  // Join state
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Modals & Floating UI
  const [showCameraModal, setShowCameraModal] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [recentReactions, setRecentReactions] = useState<{ id: string; emoji: string; name: string }[]>([]);
  const [personalVolume, setPersonalVolume] = useState<number>(syncListeningService.getPersonalVolume());

  // Chat & Emotion State (Up to 4 Emotion Slots)
  const [activeSubTab, setActiveSubTab] = useState<'audio' | 'chat'>('audio');
  const [chatInput, setChatInput] = useState<string>('');
  const [activeSlots, setActiveSlots] = useState<{ emoji: string; label: string }[]>([
    { emoji: '😴', label: 'Vermoeid' },
    { emoji: '😴', label: 'Vermoeid' },
    { emoji: '😴', label: 'Vermoeid' },
    { emoji: '😴', label: 'Vermoeid' },
  ]);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);
  const [showPrivacyShield, setShowPrivacyShield] = useState<boolean>(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Moderation (Block & Report) state
  const [blockedUsers, setBlockedUsers] = useState<BlockedSyncUser[]>(() =>
    syncListeningService.getBlockedUsers()
  );
  const [reportTarget, setReportTarget] = useState<{
    userId: string;
    userName: string;
    messageId?: string;
    messagePreview?: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState<'harassment' | 'inappropriate' | 'spam' | 'other'>('inappropriate');
  const [reportDetails, setReportDetails] = useState<string>('');
  const [reportAlsoBlock, setReportAlsoBlock] = useState<boolean>(true);
  const [isSubmittingReport, setIsSubmittingReport] = useState<boolean>(false);

  // Countdown timer for 15-min rotating code
  const [secondsRemaining, setSecondsRemaining] = useState<number>(15 * 60);

  // Screen Capture & PrintScreen Protection
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen' || e.code === 'PrintScreen' || e.keyCode === 44) {
        setShowPrivacyShield(true);
        setStatusMessage('🔒 Screenshots, schermopnames en Google Cast zijn geblokkeerd voor de privacy van de deelnemers.');
        setTimeout(() => setShowPrivacyShield(false), 3500);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyDown);
    };
  }, [isOpen]);

  // Subscribe to real-time service events
  useEffect(() => {
    const unsubscribe = syncListeningService.subscribe((event) => {
      if (event.type === 'room_update' || event.type === 'chat_message' || event.type === 'chat_deleted') {
        const room = syncListeningService.getCurrentRoom();
        setRoomInfo(room ? { ...room } : null);
        setIsOrchestrator(syncListeningService.isOrchestrator());
        if (room) {
          const now = Date.now();
          setSecondsRemaining(Math.max(0, Math.floor((room.expiresAt - now) / 1000)));
        }
        if (event.type === 'chat_message') {
          setTimeout(() => {
            chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      } else if (event.type === 'reaction') {
        const rx = event.data;
        if (rx && !syncListeningService.isUserBlocked(rx.userId)) {
          setRecentReactions((prev) => [...prev.slice(-6), { id: rx.id, emoji: rx.emoji, name: rx.userName }]);
        }
      } else if (event.type === 'blocked_users_updated') {
        setBlockedUsers(syncListeningService.getBlockedUsers());
      } else if (event.type === 'moderation_report') {
        const rep = event.data;
        setStatusMessage(
          `Melding ontvangen over ${rep?.targetUserName || 'een deelnemer'} (${rep?.reason || 'ongepast'}). Je kunt het bericht direct verwijderen of de deelnemer blokkeren.`
        );
      } else if (event.type === 'participant_removed') {
        setStatusMessage(event.data?.message || 'Je bent door de host uit deze sessie verwijderd.');
        setRoomInfo(null);
        setIsOrchestrator(false);
      } else if (event.type === 'session_closed') {
        setStatusMessage('De teamleider heeft de gezamenlijke sessie beëindigd. De tijdelijke chat is automatisch gewist.');
        setRoomInfo(null);
        setIsOrchestrator(false);
      } else if (event.type === 'session_expired') {
        setStatusMessage('De 15-minuten geldigheid van de code is verstreken. De chat is automatisch gewist.');
        setRoomInfo(null);
        setIsOrchestrator(false);
      }
    });

    return unsubscribe;
  }, []);

  const blockedUserIdSet = useMemo(
    () => new Set(blockedUsers.map((u) => u.userId)),
    [blockedUsers]
  );

  const handleToggleBlockUser = async (userId: string, userName: string) => {
    if (blockedUserIdSet.has(userId)) {
      syncListeningService.unblockUser(userId);
      setStatusMessage(`${userName} is gedeblokkeerd. Berichten zijn weer zichtbaar.`);
      return;
    }
    await syncListeningService.blockUser(userId, userName, isOrchestrator);
    setStatusMessage(
      isOrchestrator
        ? `${userName} is geblokkeerd en uit deze sessie verwijderd.`
        : `${userName} is geblokkeerd. Berichten en reacties worden verborgen.`
    );
  };

  const handleOpenReport = (params: {
    userId: string;
    userName: string;
    messageId?: string;
    messagePreview?: string;
  }) => {
    setReportTarget(params);
    setReportReason('inappropriate');
    setReportDetails('');
    setReportAlsoBlock(true);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    setIsSubmittingReport(true);
    try {
      const result = await syncListeningService.reportContent({
        targetUserId: reportTarget.userId,
        targetUserName: reportTarget.userName,
        messageId: reportTarget.messageId,
        reason: reportReason,
        details: reportDetails,
        alsoBlock: reportAlsoBlock,
      });
      if (result.success) {
        setStatusMessage(
          reportAlsoBlock
            ? `Melding verzonden naar de host en ${reportTarget.userName} is direct geblokkeerd.`
            : `Melding over ${reportTarget.userName} is verzonden naar de sessie-moderator.`
        );
        setReportTarget(null);
      } else {
        setStatusMessage('Melding kon niet worden verzonden. Probeer het opnieuw.');
      }
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Handle Send Emotion State ("Hoe voel jij je?" - 4 Simultaneous Slots)
  const handleSelectEmoticonForSlot = (item: { emoji: string; label: string }) => {
    const newSlots = [...activeSlots];
    newSlots[activeSlotIndex] = { emoji: item.emoji, label: item.label };
    setActiveSlots(newSlots);
    syncListeningService.sendEmotions(newSlots);

    // Automatically advance to the next slot for quick smooth picking
    setActiveSlotIndex((prev) => (prev + 1) % 4);
    setStatusMessage(`Sleuf ${activeSlotIndex + 1} bijgewerkt met ${item.emoji} ${item.label}`);
  };

  const handleApplyPreset = (presetEmotions: { emoji: string; label: string }[], presetName: string) => {
    setActiveSlots(presetEmotions);
    syncListeningService.sendEmotions(presetEmotions);
    setStatusMessage(`Gemoedstoestand ingesteld op: "${presetName}"`);
  };

  // Handle Send Chat Message
  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    const textToSend = chatInput.trim();
    setChatInput('');
    await syncListeningService.sendChatMessage(textToSend);
    setTimeout(() => {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Handle Delete Own Chat Message
  const handleDeleteChat = async (messageId: string) => {
    await syncListeningService.deleteChatMessage(messageId);
  };

  // Update countdown clock
  useEffect(() => {
    if (!roomInfo) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const left = Math.max(0, Math.floor((roomInfo.expiresAt - now) / 1000));
      setSecondsRemaining(left);
    }, 1000);
    return () => clearInterval(interval);
  }, [roomInfo]);

  // Handle Create Session
  const handleCreateSession = async () => {
    setIsLoading(true);
    setJoinError(null);
    try {
      const room = await syncListeningService.createRoom({
        hostName: nickname.trim() || activeProfile.displayName || activeProfile.name || 'Teamleider',
        avatarId: selectedAvatarId,
        avatarCustomImage: customAvatarImage,
        category: sessionCategory,
        title: sessionTitle.trim() || 'Gezamenlijke Sessie',
        currentSoundscapeId: currentSoundscape.id,
        isPlaying: isPlaying,
      });
      setRoomInfo(room);
      setIsOrchestrator(true);
    } catch (err: any) {
      setJoinError(err.message || 'Fout bij starten van luistersessie');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Join Session
  const handleJoinSession = async () => {
    if (!joinCodeInput.trim()) {
      setJoinError('Vul een geldige 6-cijferige sessiecode in (bijv. CX-7492)');
      return;
    }
    setIsLoading(true);
    setJoinError(null);
    try {
      const room = await syncListeningService.joinRoom({
        roomCode: joinCodeInput.trim(),
        userName: nickname.trim() || activeProfile.displayName || activeProfile.name || 'Luisteraar',
        avatarId: selectedAvatarId,
        avatarCustomImage: customAvatarImage,
      });
      setRoomInfo(room);
      setIsOrchestrator(false);
    } catch (err: any) {
      setJoinError(err.message || 'Kon niet verbinden met sessie');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Leave Session (Listener)
  const handleLeaveSession = async () => {
    await syncListeningService.leaveRoom();
    setRoomInfo(null);
    setIsOrchestrator(false);
  };

  // Handle Close Session (Orchestrator)
  const handleCloseSession = async () => {
    await syncListeningService.closeSessionAsOrchestrator();
    setRoomInfo(null);
    setIsOrchestrator(false);
  };

  // Handle Copy Code
  const handleCopyCode = () => {
    if (!roomInfo) return;
    navigator.clipboard?.writeText(roomInfo.roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Handle WhatsApp Share
  const handleWhatsAppShare = () => {
    if (!roomInfo) return;
    const url = syncListeningService.generateWhatsAppInvite(roomInfo.roomCode, roomInfo.title);
    window.open(url, '_blank');
  };

  // Handle Renew Code
  const handleRenewCode = async () => {
    setIsLoading(true);
    try {
      await syncListeningService.renewCode(false);
      setCopiedCode(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Orchestrator switch soundscape
  const handleOrchestratorSelectSoundscape = (soundscape: Soundscape) => {
    onSelectSoundscape(soundscape);
    if (isOrchestrator) {
      syncListeningService.broadcastSoundscapeChange(soundscape, true);
    }
  };

  // Orchestrator switch radio channel
  const handleOrchestratorSelectRadioChannel = async (channel: RadioChannel) => {
    await soundEngine.playRadioChannel(channel);
    if (isOrchestrator) {
      syncListeningService.broadcastRadioChange(channel, true);
    }
  };

  // Orchestrator toggle playback
  const handleOrchestratorTogglePlay = () => {
    const isRadio = roomInfo?.audioState?.audioType === 'radio';
    const radioStatus = soundEngine.getRadioStatus();

    if (isRadio && radioStatus.channel) {
      if (radioStatus.isPlaying) {
        soundEngine.pauseRadio();
        if (isOrchestrator) {
          syncListeningService.broadcastRadioChange(radioStatus.channel, false);
        }
      } else {
        soundEngine.playRadioChannel(radioStatus.channel);
        if (isOrchestrator) {
          syncListeningService.broadcastRadioChange(radioStatus.channel, true);
        }
      }
      return;
    }

    const nextState = !isPlaying;
    onTogglePlay();
    if (isOrchestrator) {
      syncListeningService.broadcastPlaybackToggle(nextState);
    }
  };

  // Orchestrator stop audio completely
  const handleOrchestratorStopAudio = () => {
    soundEngine.stopRadio();
    soundEngine.stop();
    if (isPlaying) {
      onTogglePlay();
    }
    if (isOrchestrator) {
      syncListeningService.broadcastPlaybackToggle(false);
    }
    setStatusMessage('⏹️ Audio is voor de hele groep volledig gestopt.');
  };

  // Listener toggle local playback
  const handleListenerToggleLocalAudio = () => {
    const isRadio = roomInfo?.audioState?.audioType === 'radio';
    if (soundEngine.getIsAnyAudioPlaying()) {
      soundEngine.pauseRadio();
      soundEngine.pause();
      setStatusMessage('⏸️ Lokale audio op jouw apparaat gepauzeerd.');
    } else {
      if (isRadio && roomInfo?.audioState?.radioChannelId) {
        const channel = FREE_RADIO_CHANNELS.find(c => c.id === roomInfo.audioState?.radioChannelId) || FREE_RADIO_CHANNELS[0];
        soundEngine.playRadioChannel(channel);
      } else {
        soundEngine.play(currentSoundscape);
      }
      setStatusMessage('▶️ Lokale audio op jouw apparaat hervat.');
    }
  };

  // Listener stop local audio
  const handleListenerStopLocalAudio = () => {
    soundEngine.stopRadio();
    soundEngine.stop();
    setStatusMessage('⏹️ Lokale audio op jouw apparaat gestopt.');
  };

  // Send reaction emoji
  const handleSendReaction = (emoji: string) => {
    syncListeningService.sendReaction(emoji);
  };

  const formatCountdown = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div
        className={`w-full max-w-2xl my-auto rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transition-all ${
          isDarkTheme ? 'bg-zinc-900/95 border-zinc-700 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold">Synchronized Listening</h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-semibold uppercase tracking-wider">
                  Realtime Sync
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Samen synchroon luisteren binnen hetzelfde Wi-Fi netwerk of op afstand
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {roomInfo && (
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-xs font-semibold text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5 transition"
                title="Minimaliseer sessie en wissel vrij van soundscape of radio in de app"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Minimaliseren</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition"
              title="Sluiten"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* STATUS MESSAGE NOTIFICATION */}
        {statusMessage && (
          <div className="mx-4 mt-3 p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs flex items-center justify-between">
            <span>{statusMessage}</span>
            <button onClick={() => setStatusMessage(null)} className="font-bold underline ml-2">
              Sluiten
            </button>
          </div>
        )}

        {/* MAIN BODY CONTENT */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* ============================================================ */}
          {/* STATE 1: ACTIVE SYNCHRONIZED LISTENING ROOM (CONNECTED)     */}
          {/* ============================================================ */}
          {roomInfo ? (
            <div className="space-y-6">
              {/* Active Room Top Info Banner */}
              <div
                className={`p-4 sm:p-5 rounded-2xl border ${
                  isOrchestrator
                    ? isDarkTheme ? 'bg-amber-950/20 border-amber-500/40' : 'bg-amber-50 border-amber-300'
                    : isDarkTheme ? 'bg-cyan-950/20 border-cyan-500/40' : 'bg-cyan-50 border-cyan-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Role & Session Title */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {isOrchestrator ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-300 font-bold border border-amber-500/40">
                          <Crown className="w-3.5 h-3.5" /> Teamleider / Orchestrator
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-bold border border-cyan-500/40">
                          <Headphones className="w-3.5 h-3.5" /> Luisteraar (Aangesloten)
                        </span>
                      )}
                      <span className="text-xs text-zinc-600 dark:text-zinc-400 capitalize">
                        &bull; {roomInfo.category.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold">{roomInfo.title}</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      {isOrchestrator
                        ? 'Jij hebt de regie over het geluid, de frequenties en de pauzes.'
                        : `Je luistert synchroon mee met ${roomInfo.hostName}.`}
                    </p>
                  </div>

                  {/* Right: 15-Minute Rotating Code Box */}
                  <div className="flex flex-col sm:items-end gap-2 bg-zinc-100 dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-300 dark:border-zinc-700/60">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">Sessiecode:</span>
                      <span className="font-mono text-base font-extrabold tracking-widest text-cyan-400">
                        {roomInfo.roomCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>Code geldig: </span>
                      <span className="font-mono font-bold text-amber-900 dark:text-amber-300">
                        {formatCountdown(secondsRemaining)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={handleCopyCode}
                        className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs text-zinc-900 dark:text-zinc-200 flex items-center gap-1 transition"
                        title="Kopieer Code"
                      >
                        {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedCode ? 'Gekopieerd' : 'Kopieer'}</span>
                      </button>

                      <button
                        onClick={handleWhatsAppShare}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs text-white font-semibold flex items-center gap-1 transition"
                        title="Deel via WhatsApp"
                      >
                        <Share2 className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </button>

                      {isOrchestrator && (
                        <button
                          onClick={handleRenewCode}
                          disabled={isLoading}
                          className="px-2 py-1 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-900 dark:text-amber-300 text-xs flex items-center gap-1 transition"
                          title="Vernieuw 15-min geldigheid"
                        >
                          <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
                          <span>+15m</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SUBTAB SWITCHER: AUDIO & PARTICIPANTS vs PRIVÉ GROEPSCHAT */}
              <div className="flex rounded-2xl bg-zinc-200 dark:bg-zinc-800/80 p-1 border border-zinc-300 dark:border-zinc-700/60">
                <button
                  onClick={() => setActiveSubTab('audio')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                    activeSubTab === 'audio'
                      ? 'bg-cyan-500 text-zinc-950 shadow-md'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>Audio & Deelnemers</span>
                </button>

                <button
                  onClick={() => setActiveSubTab('chat')}
                  className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition relative ${
                    activeSubTab === 'chat'
                      ? 'bg-cyan-500 text-zinc-950 shadow-md'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Groepschat (Privé)</span>
                  {roomInfo.chatMessages && roomInfo.chatMessages.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-zinc-950 font-extrabold text-[10px]">
                      {roomInfo.chatMessages.length}
                    </span>
                  )}
                </button>
              </div>

              {activeSubTab === 'audio' ? (
                <>
                  {/* CURRENT PLAYBACK & AUDIO SYNC STRIP */}
                  <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-300 dark:border-zinc-700/50 space-y-3">
                    {(() => {
                      const isRadio = roomInfo.audioState?.audioType === 'radio';
                      const isCurrentPlaying = Boolean(roomInfo.audioState?.isPlaying);
                      const displayTitle = isRadio 
                        ? (roomInfo.audioState?.radioChannelTitle || 'Live Radio')
                        : (roomInfo.audioState?.soundscapeName || currentSoundscape.name);
                      const displaySubtitle = isRadio
                        ? `${roomInfo.audioState?.radioGenreLabel || 'Radio'} • Live Stream`
                        : (roomInfo.audioState?.soundscapeSubtitle || currentSoundscape.subtitle);

                      return (
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isRadio ? 'bg-amber-500/20 text-amber-400' : 'bg-cyan-500/20 text-cyan-400'
                            }`}>
                              {isRadio ? <Radio className="w-5 h-5 animate-pulse" /> : <Sparkles className="w-5 h-5 animate-pulse" />}
                            </div>
                            <div>
                              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                                {isRadio ? 'Actieve Radiozender (Live Synchroon)' : 'Actieve Soundscape (Live Synchroon)'}
                              </div>
                              <div className="font-bold text-sm">
                                {displayTitle} &bull; <span className="opacity-75 font-normal">{displaySubtitle}</span>
                              </div>
                            </div>
                          </div>

                          {/* Play / Pause / Stop Controls */}
                          {isOrchestrator ? (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleOrchestratorTogglePlay}
                                className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
                                title={isCurrentPlaying ? "Pauzeer audio voor de hele groep" : "Start audio voor de hele groep"}
                              >
                                {isCurrentPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                <span>{isCurrentPlaying ? 'Pauzeren' : 'Starten'}</span>
                              </button>

                              <button
                                onClick={handleOrchestratorStopAudio}
                                className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-800 dark:text-rose-300 border border-rose-500/40 font-bold text-xs flex items-center gap-1.5 transition"
                                title="Stop audio voor de hele groep volledig"
                              >
                                <Square className="w-3.5 h-3.5 fill-rose-400" />
                                <span>Stoppen</span>
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleListenerToggleLocalAudio}
                                className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition"
                                title="Pauzeer/Hervat lokale audio op je apparaat"
                              >
                                {soundEngine.getIsAnyAudioPlaying() ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                                <span>{soundEngine.getIsAnyAudioPlaying() ? 'Pauzeer Lokaal' : 'Hervat Lokaal'}</span>
                              </button>

                              <button
                                onClick={handleListenerStopLocalAudio}
                                className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-800 dark:text-rose-300 border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition"
                                title="Stop lokale audio op je apparaat"
                              >
                                <Square className="w-3 h-3 fill-rose-400" />
                                <span>Stop Lokaal</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Listener Personal Volume Slider */}
                    {!isOrchestrator && (
                      <div className="pt-2 border-t border-zinc-300 dark:border-zinc-700/40 flex items-center gap-3">
                        <Volume2 className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                        <span className="text-xs text-zinc-800 dark:text-zinc-300 whitespace-nowrap">Jouw Volume:</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={personalVolume}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setPersonalVolume(val);
                            syncListeningService.setPersonalVolume(val);
                          }}
                          className="w-full accent-cyan-400 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg cursor-pointer"
                        />
                        <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 min-w-[32px]">
                          {Math.round(personalVolume * 100)}%
                        </span>
                      </div>
                    )}

                    {/* Orchestrator Quick Soundscape & Radio Switcher */}
                    {isOrchestrator && (
                      <div className="pt-2 border-t border-zinc-300 dark:border-zinc-700/40 space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-zinc-600 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                              🎧 Kies Soundscape voor de groep ({SOUNDSCAPES.length}):
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                            {SOUNDSCAPES.map((sc) => {
                              const isSelected = roomInfo.audioState?.audioType !== 'radio' && (roomInfo.audioState?.soundscapeId === sc.id || currentSoundscape.id === sc.id);
                              return (
                                <button
                                  key={sc.id}
                                  onClick={() => handleOrchestratorSelectSoundscape(sc)}
                                  className={`p-2 rounded-xl text-left border text-xs transition ${
                                    isSelected
                                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-800 dark:text-cyan-300 font-bold'
                                      : 'bg-zinc-200 dark:bg-zinc-800/80 border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-300'
                                  }`}
                                >
                                  <div className="truncate">{sc.name}</div>
                                  <div className="text-[10px] opacity-60 capitalize truncate">{sc.binauralType} &bull; {sc.category}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] text-zinc-600 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                              📻 Of Schakel naar Live Radio ({FREE_RADIO_CHANNELS.length} zenders):
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                            {FREE_RADIO_CHANNELS.map((ch) => {
                              const isSelected = roomInfo.audioState?.audioType === 'radio' && roomInfo.audioState?.radioChannelId === ch.id;
                              return (
                                <button
                                  key={ch.id}
                                  onClick={() => handleOrchestratorSelectRadioChannel(ch)}
                                  className={`p-2 rounded-xl text-left border text-xs transition ${
                                    isSelected
                                      ? 'bg-amber-500/20 border-amber-400 text-amber-900 dark:text-amber-300 font-bold'
                                      : 'bg-zinc-200 dark:bg-zinc-800/80 border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-300'
                                  }`}
                                >
                                  <div className="truncate">{ch.title}</div>
                                  <div className="text-[10px] opacity-60 truncate">{ch.genreLabel}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-[11px] text-cyan-800 dark:text-cyan-300 flex items-center justify-between">
                          <span>💡 <strong>Tip:</strong> Je kunt deze modal minimaliseren en overal in de app vrij soundscapes of radiozenders kiezen; alles synct automatisch realtime mee met je luisteraars!</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* HOE VOEL JIJ JE? - 4 MULTI-EMOTION SLOTS & RICH CATALOG */}
                  <div className="p-4 rounded-2xl bg-zinc-200 dark:bg-zinc-800/60 border border-zinc-300 dark:border-zinc-700/60 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Smile className="w-4 h-4 text-amber-400" />
                        <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wide">
                          Hoe voel jij je? (4 Gemoedstoestanden tegelijk)
                        </h4>
                      </div>
                      <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Klik op een sleuf om te bewerken
                      </span>
                    </div>

                    {/* 4 ACTIVE SLOTS CARDS */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {activeSlots.map((slot, idx) => {
                        const isSelected = activeSlotIndex === idx;
                        return (
                          <button
                            key={idx}
                            onClick={() => setActiveSlotIndex(idx)}
                            className={`p-2.5 rounded-xl border text-xs flex flex-col items-center justify-center gap-1 transition relative ${
                              isSelected
                                ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400 text-cyan-800 dark:text-cyan-200 font-bold scale-[1.02] shadow-lg'
                                : 'bg-zinc-200 dark:bg-zinc-800/90 border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-500'
                            }`}
                          >
                            <span className="absolute top-1 left-2 text-[9px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-mono">
                              Sleuf {idx + 1}
                            </span>
                            <span className="text-2xl mt-2">{slot.emoji}</span>
                            <span className="text-[11px] font-semibold text-center truncate max-w-[100px]">
                              {slot.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* QUICK PRESETS */}
                    <div className="space-y-1.5 pt-1">
                      <div className="text-[10px] text-zinc-600 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                        ⚡ Snelle overgang presets:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {EMOTION_PRESETS.map((preset, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => handleApplyPreset(preset.emotions, preset.name)}
                            className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-700/80 hover:bg-zinc-600 text-zinc-900 dark:text-zinc-200 border border-zinc-600/60 text-[11px] font-medium transition flex items-center gap-1"
                          >
                            <span>{preset.emotions.map((e) => e.emoji).join('')}</span>
                            <span>{preset.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* EMOTICON CATALOG BY CATEGORY */}
                    <div className="space-y-3 pt-2 border-t border-zinc-300 dark:border-zinc-700/40">
                      <div className="text-[11px] text-zinc-800 dark:text-zinc-300 font-semibold flex items-center justify-between">
                        <span>Kies een emoticon voor <strong className="text-cyan-400">Sleuf {activeSlotIndex + 1}</strong>:</span>
                      </div>

                      <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                        {EMOTION_CATALOG.map((cat, cIdx) => (
                          <div key={cIdx} className="space-y-1">
                            <div className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider">
                              {cat.category}
                            </div>
                            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                              {cat.items.map((item, itemIdx) => {
                                const isSlotActive = activeSlots[activeSlotIndex]?.emoji === item.emoji;
                                return (
                                  <button
                                    key={itemIdx}
                                    onClick={() => handleSelectEmoticonForSlot(item)}
                                    className={`p-2 rounded-xl border text-xs flex flex-col items-center justify-center gap-1 transition ${
                                      isSlotActive
                                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-800 dark:text-cyan-200 font-bold shadow-sm'
                                        : 'bg-zinc-200 dark:bg-zinc-800/80 border-zinc-300 dark:border-zinc-700/80 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700/60'
                                    }`}
                                    title={`Selecteer ${item.emoji} ${item.label} voor Sleuf ${activeSlotIndex + 1}`}
                                  >
                                    <span className="text-xl">{item.emoji}</span>
                                    <span className="text-[10px] truncate max-w-[65px]">{item.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* PARTICIPANTS LIST & AVATARS GRID */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" />
                        <h4 className="text-sm font-bold">
                          Aangesloten Deelnemers ({roomInfo.participants?.length || 1})
                        </h4>
                      </div>
                      <span className="text-xs text-zinc-600 dark:text-zinc-400">Realtime zichtbaar</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {roomInfo.participants?.map((participant: SyncParticipant) => {
                        const avatarPreset = getAvatarById(participant.avatarId);
                        const isHost = participant.role === 'orchestrator';
                        const isMe = participant.id === syncListeningService.getUserId();

                        return (
                          <div
                            key={participant.id}
                            className={`p-3 rounded-2xl border flex items-center justify-between transition ${
                              isHost
                                ? 'bg-amber-50 dark:bg-amber-950/15 border-amber-500/40'
                                : 'bg-zinc-100 dark:bg-zinc-800/40 border-zinc-300 dark:border-zinc-700/60'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              {/* Avatar representation (Camera selfie or Preset Icon) */}
                              <div className="relative">
                                {participant.avatarCustomImage ? (
                                  <img
                                    src={participant.avatarCustomImage}
                                    alt={participant.name}
                                    className="w-10 h-10 rounded-full object-cover border-2 border-cyan-400 shadow-sm"
                                  />
                                ) : (
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border ${avatarPreset.bgColor} border-zinc-600`}
                                  >
                                    {avatarPreset.icon}
                                  </div>
                                )}

                                {/* Role Badge Indicator on Avatar */}
                                {isHost ? (
                                  <div className="absolute -top-1 -right-1 p-0.5 rounded-full bg-amber-500 text-zinc-950">
                                    <Crown className="w-3 h-3" />
                                  </div>
                                ) : (
                                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-zinc-900" />
                                )}
                              </div>

                              {/* Name, Role & Emotion Badge */}
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-bold truncate max-w-[140px]">
                                    {participant.name}
                                  </span>
                                  {isMe && (
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-300">
                                      Jij
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1 text-xs text-zinc-600 dark:text-zinc-400">
                                  {isHost ? (
                                    <span className="text-amber-400 font-semibold">Teamleider / Host</span>
                                  ) : (
                                    <span>Luisteraar</span>
                                  )}
                                  <span>&bull; {participant.deviceType || 'App'}</span>
                                </div>

                                {/* Active Emotion Badges (Up to 4 emotions) */}
                                {participant.currentEmotion && (
                                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                    {participant.currentEmotion.emotions && participant.currentEmotion.emotions.length > 0 ? (
                                      participant.currentEmotion.emotions.map((emo, emoIdx) => (
                                        <span
                                          key={emoIdx}
                                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 text-[11px] font-semibold"
                                          title={`Gemoedstoestand ${emoIdx + 1}: ${emo.label}`}
                                        >
                                          <span>{emo.emoji}</span>
                                          <span className="text-[10px] hidden sm:inline">{emo.label}</span>
                                        </span>
                                      ))
                                    ) : (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-500/30 text-[11px] font-semibold">
                                        <span>{participant.currentEmotion.emoji || '😌'}</span>
                                        <span className="text-[10px]">{participant.currentEmotion.label || 'Ontspannen'}</span>
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Status Badge & Moderation Controls */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              {!isMe && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOpenReport({
                                        userId: participant.id,
                                        userName: participant.name,
                                      })
                                    }
                                    className="p-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-400/60 transition cursor-pointer"
                                    title={`Rapporteer ${participant.name} / Report user`}
                                    aria-label={`Rapporteer ${participant.name}`}
                                  >
                                    <Flag className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleBlockUser(participant.id, participant.name)
                                    }
                                    className={`p-1.5 rounded-lg border transition cursor-pointer ${
                                      blockedUserIdSet.has(participant.id)
                                        ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                        : 'border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-400/60'
                                    }`}
                                    title={
                                      blockedUserIdSet.has(participant.id)
                                        ? `Deblokkeer ${participant.name} / Unblock user`
                                        : `Blokkeer ${participant.name} / Block user`
                                    }
                                    aria-label={
                                      blockedUserIdSet.has(participant.id)
                                        ? `Deblokkeer ${participant.name}`
                                        : `Blokkeer ${participant.name}`
                                    }
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {participant.isLive ? (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                                  Live
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400">
                                  Uitgestapt
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* LIVE EMOJI REACTIONS BAR */}
                  <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800/40 border border-zinc-300 dark:border-zinc-700/50 space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="flex items-center gap-1 font-semibold">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        Stuur een snelle live harten/reactie:
                      </span>
                    </div>

                    <div className="flex items-center justify-around gap-1">
                      {['❤️', '🧘', '🌿', '🌊', '⚡', '👏', '☕', '🌟'].map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleSendReaction(emoji)}
                          className="p-2 rounded-xl hover:bg-zinc-300 dark:hover:bg-zinc-700 text-lg sm:text-xl transition active:scale-125"
                          title={`Stuur ${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>

                    {/* Floating Reaction Feed */}
                    {recentReactions.length > 0 && (
                      <div className="flex items-center gap-2 overflow-x-auto py-1 text-xs text-zinc-800 dark:text-zinc-300">
                        {recentReactions.slice(-4).map((r) => (
                          <span
                            key={r.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-200 dark:bg-zinc-700/80 text-[11px] animate-bounce"
                          >
                            <span>{r.emoji}</span>
                            <span className="text-zinc-600 dark:text-zinc-400">{r.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* ============================================================ */
                /* SUBTAB: EPHEMERAL LIVE GROEPSCHAT                            */
                /* ============================================================ */
                <div className="space-y-4">
                  {/* Security Notice */}
                  <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                    <div>
                      <strong>Privé Groepschat:</strong> Alle berichten zijn uitsluitend zichtbaar voor deelnemers aan deze sessie.
                      <br />
                      <span className="text-[11px] text-amber-900 dark:text-amber-200/80">
                        &bull; Berichten worden <u>niet opgeslagen</u> (in-memory only).
                        <br />
                        &bull; Tekst is <u>beveiligd tegen selecteren, kopiëren en plakken</u>.
                        <br />
                        &bull; Bij het beëindigen van de luister sessie wordt alle chatgeschiedenis <u>definitief gewist</u>.
                      </span>
                    </div>
                  </div>

                  {/* Blocked Users Info Bar */}
                  {blockedUsers.length > 0 && (
                    <div className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                        <Ban className="w-4 h-4 text-rose-500 shrink-0" />
                        <span className="font-semibold">
                          Geblokkeerd ({blockedUsers.length}):
                        </span>
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {blockedUsers.map((u) => u.userName).join(', ')}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {blockedUsers.map((u) => (
                          <button
                            key={u.userId}
                            type="button"
                            onClick={() => handleToggleBlockUser(u.userId, u.userName)}
                            className="px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-[11px] font-semibold transition cursor-pointer"
                          >
                            Deblokkeer {u.userName}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Chat Messages Container with Anti-Copy and Anti-Select Protection */}
                  <div 
                    className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 min-h-[220px] max-h-[320px] overflow-y-auto space-y-3 select-none"
                    style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
                    onCopy={(e) => {
                      e.preventDefault();
                      setStatusMessage('Kopiëren van chatberichten is geblokkeerd voor de privacy van de groep.');
                    }}
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                  >
                    {(() => {
                      const visibleMessages = (roomInfo.chatMessages || []).filter(
                        (m) => !blockedUserIdSet.has(m.userId)
                      );
                      if (visibleMessages.length === 0) {
                        return (
                          <div className="py-12 text-center space-y-2">
                            <MessageCircle className="w-8 h-8 text-zinc-500 mx-auto" />
                            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                              Er zijn nog geen zichtbare berichten in deze sessie.
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              Stuur een bericht naar de groep om de chat te openen.
                            </p>
                          </div>
                        );
                      }
                      return visibleMessages.map((msg: SyncChatMessage) => {
                        const isMyMsg = msg.userId === syncListeningService.getUserId();
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMyMsg ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-600 dark:text-zinc-400 mb-0.5 px-1">
                              <span className="font-bold text-zinc-800 dark:text-zinc-300">{msg.userName}</span>
                              <span>&bull;</span>
                              <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <div className="flex items-center gap-1.5 max-w-[92%]">
                              <div
                                className={`p-3 rounded-2xl text-xs break-words shadow-sm ${
                                  isMyMsg
                                    ? 'bg-cyan-600 text-white rounded-br-none font-medium'
                                    : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 border border-zinc-300 dark:border-zinc-700/70 rounded-bl-none'
                                }`}
                              >
                                {msg.text}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {!isMyMsg && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOpenReport({
                                          userId: msg.userId,
                                          userName: msg.userName,
                                          messageId: msg.id,
                                          messagePreview: msg.text,
                                        })
                                      }
                                      className="p-1.5 rounded-lg hover:bg-amber-500/20 text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400 transition cursor-pointer"
                                      title="Rapporteer dit bericht / Report message"
                                      aria-label={`Rapporteer bericht van ${msg.userName}`}
                                    >
                                      <Flag className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleToggleBlockUser(msg.userId, msg.userName)
                                      }
                                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                                      title={`Blokkeer ${msg.userName} / Block user`}
                                      aria-label={`Blokkeer ${msg.userName}`}
                                    >
                                      <Ban className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {(isMyMsg || isOrchestrator) && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteChat(msg.id)}
                                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-zinc-500 hover:text-rose-500 transition cursor-pointer"
                                    title="Verwijder dit bericht voor iedereen in de groep"
                                    aria-label="Verwijder bericht"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      });
                    })()}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Chat Input Bar */}
                  <form onSubmit={handleSendChat} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Typ een vertrouwelijk groepsbericht..."
                      maxLength={500}
                      className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-950 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim()}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-zinc-950 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Versturen</span>
                    </button>
                  </form>
                </div>
              )}

              {/* SESSION ACTION BUTTONS */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                {isOrchestrator ? (
                  <button
                    onClick={handleCloseSession}
                    className="w-full py-3 px-4 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-800 dark:text-rose-300 border border-rose-500/40 font-bold flex items-center justify-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sluit Sessie voor Iedereen</span>
                  </button>
                ) : (
                  <button
                    onClick={handleLeaveSession}
                    className="w-full py-3 px-4 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 font-bold flex items-center justify-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Verlaat Samenluisteren</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* ============================================================ */
            /* STATE 2: LOBBY (START NEW SESSION OR JOIN EXISTING CODE)     */
            /* ============================================================ */
            <div className="space-y-6">
              {/* Tab Selector: Start Session vs Join Session */}
              <div className="flex rounded-2xl bg-zinc-200 dark:bg-zinc-800/80 p-1 border border-zinc-300 dark:border-zinc-700/60">
                <button
                  onClick={() => {
                    setActiveTab('create');
                    setJoinError(null);
                  }}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                    activeTab === 'create'
                      ? 'bg-cyan-500 text-zinc-950 shadow-md'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  <Crown className="w-4 h-4" />
                  <span>Start als Teamleider / Host</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab('join');
                    setJoinError(null);
                  }}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition ${
                    activeTab === 'join'
                      ? 'bg-cyan-500 text-zinc-950 shadow-md'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                  <span>Deelnemen met Code</span>
                </button>
              </div>

              {/* USER PROFILE & AVATAR PICKER */}
              <div className="p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/40 border border-zinc-300 dark:border-zinc-700/50 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider">
                    Jouw Weergave & Avatar in de Sessie:
                  </label>
                  <span className="text-[11px] text-zinc-500">Zichtbaar voor alle deelnemers</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Avatar Preview + Camera Button */}
                  <div className="relative group">
                    {customAvatarImage ? (
                      <img
                        src={customAvatarImage}
                        alt="Jouw gezichtsfoto"
                        className="w-16 h-16 rounded-full object-cover border-2 border-cyan-400 shadow-md"
                      />
                    ) : (
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl border ${
                          getAvatarById(selectedAvatarId).bgColor
                        } border-zinc-600`}
                      >
                        {getAvatarById(selectedAvatarId).icon}
                      </div>
                    )}

                    <button
                      onClick={() => setShowCameraModal(true)}
                      className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-zinc-950 shadow-md transition"
                      title="Maak gezichtsfoto met camera"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Nickname Input & Camera Snap CTA */}
                  <div className="flex-1 w-full space-y-1.5">
                    <label className="text-xs font-bold text-cyan-800 dark:text-cyan-300 uppercase tracking-wider block">
                      Kies je tijdelijke naam:
                    </label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Typ je tijdelijke naam..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-cyan-400 text-sm font-semibold text-zinc-950 dark:text-zinc-100 outline-none transition"
                    />

                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        onClick={() => setShowCameraModal(true)}
                        className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Camera className="w-3 h-3" />
                        {customAvatarImage ? 'Gezichtsfoto wijzigen' : 'Maak foto met camera (Selfie)'}
                      </button>
                      {customAvatarImage && (
                        <button
                          onClick={() => setCustomAvatarImage(undefined)}
                          className="text-xs text-zinc-500 hover:text-zinc-300"
                        >
                          (Verwijder foto)
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Preset Avatar Grid */}
                {!customAvatarImage && (
                  <div className="space-y-2 pt-2 border-t border-zinc-300 dark:border-zinc-700/40">
                    <div className="text-[11px] text-zinc-600 dark:text-zinc-400">Of kies een Zen / Natuur Avatar:</div>
                    <div className="grid grid-cols-8 gap-2">
                      {SYNC_AVATAR_PRESETS.slice(0, 8).map((av) => (
                        <button
                          key={av.id}
                          onClick={() => setSelectedAvatarId(av.id)}
                          className={`p-2 rounded-xl text-xl flex items-center justify-center border transition ${
                            selectedAvatarId === av.id
                              ? 'border-cyan-400 bg-cyan-500/20 scale-110'
                              : 'border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 bg-zinc-100 dark:bg-zinc-900'
                          }`}
                          title={av.name}
                        >
                          {av.icon}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* TAB 1 CONTENT: CREATE SESSION (ORCHESTRATOR) */}
              {activeTab === 'create' && (
                <div className="space-y-4">
                  {/* Category Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider">
                      Kies Type Luistersessie ({activeOrg ? activeOrg.shortName || activeOrg.name : 'Algemeen'}):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {sessionCategories.map((item) => {
                        const Icon = item.icon;
                        const isSel = sessionCategory === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSessionCategory(item.id);
                              setSessionTitle(item.defaultTitle);
                            }}
                            className={`p-3.5 rounded-2xl border text-left transition ${
                              isSel
                                ? 'bg-cyan-500/15 border-cyan-400 text-cyan-800 dark:text-cyan-300'
                                : 'bg-zinc-100 dark:bg-zinc-800/40 border-zinc-300 dark:border-zinc-700/60 hover:border-zinc-400 dark:hover:border-zinc-500 text-zinc-800 dark:text-zinc-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Icon className={`w-4 h-4 ${isSel ? 'text-cyan-400' : 'text-zinc-600 dark:text-zinc-400'}`} />
                              <span className="font-bold text-sm">{item.name}</span>
                            </div>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Session Title Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider">
                      Titel van de Sessie:
                    </label>
                    <input
                      type="text"
                      value={sessionTitle}
                      onChange={(e) => setSessionTitle(e.target.value)}
                      placeholder={isPolice ? 'Bijv. Noodhulp Debriefing Midden-Nederland' : isTv ? 'Bijv. Intervisie Zorgteam Utrecht' : 'Bijv. Team Focus & Decompressie'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-cyan-400 text-sm font-semibold text-zinc-950 dark:text-zinc-100 outline-none transition"
                    />
                  </div>

                  {/* Create Button */}
                  <button
                    onClick={handleCreateSession}
                    disabled={isLoading}
                    className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold flex items-center justify-center gap-2 shadow-lg transition active:scale-98 disabled:opacity-50"
                  >
                    <Crown className="w-5 h-5" />
                    <span>{isLoading ? 'Sessie aanmaken...' : 'Start Sessie & Genereer 15-Min Code'}</span>
                  </button>
                </div>
              )}

              {/* TAB 2 CONTENT: JOIN SESSION WITH CODE */}
              {activeTab === 'join' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-800 dark:text-zinc-300 uppercase tracking-wider">
                      Vul de Sessiecode in van de Teamleider:
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={joinCodeInput}
                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                        placeholder="CX-7492"
                        maxLength={8}
                        className="w-full px-4 py-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus:border-cyan-400 font-mono text-center text-xl font-extrabold tracking-widest text-cyan-400 outline-none uppercase transition"
                      />
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Vraag de teamleider om de 6-cijferige code of de WhatsApp uitnodigingslink.
                    </p>
                  </div>

                  {joinError && (
                    <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-800 dark:text-rose-300 text-xs">
                      {joinError}
                    </div>
                  )}

                  <button
                    onClick={handleJoinSession}
                    disabled={isLoading}
                    className="w-full py-3.5 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold flex items-center justify-center gap-2 shadow-lg transition active:scale-98 disabled:opacity-50"
                  >
                    <Headphones className="w-5 h-5" />
                    <span>{isLoading ? 'Verbinden...' : 'Verbind met Luistersessie'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Camera Face Selfie Modal */}
      <CameraSelfieCaptureModal
        isOpen={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onCapture={(dataUrl) => {
          setCustomAvatarImage(dataUrl);
        }}
        isDarkTheme={isDarkTheme}
      />

      {/* Report User / Content Modal (Google Play UGC Compliance) */}
      {reportTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Flag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">
                    Rapporteer {reportTarget.messageId ? 'bericht' : 'deelnemer'}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {reportTarget.userName} · Melding aan sessie-moderator
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                aria-label="Sluiten"
                className="min-w-[40px] min-h-[40px] rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="p-5 space-y-4">
              {reportTarget.messagePreview && (
                <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-800 dark:text-zinc-200">
                  <span className="block text-[10px] font-semibold text-zinc-500 mb-1">
                    Gerapporteerd bericht:
                  </span>
                  <p className="line-clamp-3 break-words">&ldquo;{reportTarget.messagePreview}&rdquo;</p>
                </div>
              )}

              <div className="space-y-2">
                <span className="block text-xs font-bold">Reden van melding:</span>
                <div className="grid grid-cols-1 gap-1.5">
                  {[
                    { id: 'harassment' as const, label: 'Ongewenst gedrag of intimidatie' },
                    { id: 'inappropriate' as const, label: 'Ongepaste of aanstootgevende inhoud' },
                    { id: 'spam' as const, label: 'Spam of misleiding' },
                    { id: 'other' as const, label: 'Overige reden' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setReportReason(opt.id)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold transition cursor-pointer ${
                        reportReason === opt.id
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-500/15 text-amber-950 dark:text-amber-200'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-300 hover:border-zinc-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold" htmlFor="sync-report-details">
                  Toelichting (optioneel)
                </label>
                <textarea
                  id="sync-report-details"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="Korte toelichting voor de host/moderator..."
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-950 dark:text-zinc-100 placeholder-zinc-500 outline-none focus:border-amber-500"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={reportAlsoBlock}
                  onChange={(e) => setReportAlsoBlock(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-600"
                />
                <span>Blokkeer {reportTarget.userName} ook direct (verberg alle berichten)</span>
              </label>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                >
                  Annuleren
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReport}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
                >
                  {isSubmittingReport ? 'Versturen...' : 'Melding Versturen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Screen Capture / Screenshot Privacy Shield Overlay */}
      {showPrivacyShield && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 text-white p-6 text-center animate-fade-in select-none">
          <div className="max-w-md p-6 sm:p-8 rounded-3xl bg-zinc-100 dark:bg-zinc-900 border border-rose-500/50 shadow-2xl space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto">
              <EyeOff className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="text-lg font-bold text-rose-800 dark:text-rose-300">
              🔒 Inhoud Beschermd — Privé Sessie
            </h3>
            <p className="text-xs text-zinc-800 dark:text-zinc-300 leading-relaxed">
              Voor de privacy van alle deelnemers in Synchronized Listening is het maken van screenshots, schermopnames of het delen via externe schermen / Google Cast uitgeschakeld.
            </p>
            <button
              onClick={() => setShowPrivacyShield(false)}
              className="w-full py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition"
            >
              Begrepen & Terug naar Sessie
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
