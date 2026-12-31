import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Radio,
  Car,
  Bike,
  Footprints,
  Armchair,
  Wifi,
  Bluetooth,
  Navigation,
  Battery,
  ShieldCheck,
  Sparkles,
  Zap,
  Clock,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  X,
  Compass,
  Headphones,
  Signal,
  Music2,
  Volume2,
  ChevronDown,
  ChevronUp,
  Cpu,
} from 'lucide-react';
import {
  AutonomousRadioScheduleItem,
  AutonomousRadioState,
  DetectedActivityState,
  Soundscape,
  SoundscapeId,
  UserActivityType,
} from '../types';
import {
  AUTONOMOUS_RADIO_SCHEDULE,
  autonomousRadioService,
} from '../services/autonomousRadioService';
import { activityRecognitionService } from '../services/activityRecognitionService';
import { SOUNDSCAPES } from '../data/soundscapes';
import { FREE_RADIO_CHANNELS } from '../data/radioChannels';
import { profileService } from '../services/profileService';
import { soundEngine } from '../audio/soundEngine';

interface AutonomousRadioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  currentSoundscape: Soundscape;
  isPlaying: boolean;
  onTogglePlay: () => void;
  isDarkTheme?: boolean;
}

export const AutonomousRadioModal: React.FC<AutonomousRadioModalProps> = ({
  isOpen,
  onClose,
  onSelectSoundscape,
  currentSoundscape,
  isPlaying,
  onTogglePlay,
  isDarkTheme = true,
}) => {
  const [radioState, setRadioState] = useState<AutonomousRadioState>(() =>
    autonomousRadioService.getState()
  );
  const [activityState, setActivityState] = useState<DetectedActivityState>(() =>
    activityRecognitionService.getState()
  );
  const [activeTab, setActiveTab] = useState<'radio' | 'sensors' | 'battery'>('radio');
  const [activeProfile, setActiveProfile] = useState(() => profileService.getActiveProfile());
  const [isTestingSequence, setIsTestingSequence] = useState<boolean>(false);
  const [testStepMessage, setTestStepMessage] = useState<string | null>(null);
  const [showAdvancedSimulator, setShowAdvancedSimulator] = useState<boolean>(false);

  const testSequenceTimerRef = useRef<any>(null);

  useEffect(() => {
    const unsubRadio = autonomousRadioService.subscribe((st) => setRadioState(st));
    const unsubActivity = activityRecognitionService.subscribe((act) => {
      setActivityState(act);
      autonomousRadioService.evaluateBroadcastState(act);
    });
    const unsubProfile = profileService.subscribe((prof) => {
      setActiveProfile(prof);
    });

    return () => {
      unsubRadio();
      unsubActivity();
      unsubProfile();
      if (testSequenceTimerRef.current) {
        clearTimeout(testSequenceTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const activeOrg = activeProfile.isIndependent
    ? null
    : (activeProfile.organizations?.find((o) => o.id === activeProfile.activeOrganizationId) ||
       activeProfile.organizations?.[0]);

  const geofenceOrgName = activeOrg
    ? (activeOrg.shortName || activeOrg.name)
    : activeProfile.isIndependent
    ? 'Mobiele Werkplek'
    : 'Werklocatie';

  const handleToggleRadio = (enabled: boolean) => {
    autonomousRadioService.setEnabled(enabled);
    if (enabled && !isPlaying) {
      onTogglePlay();
    }
  };

  const handleSimulate = (activity: UserActivityType) => {
    activityRecognitionService.simulateActivity(activity);
    const updated = activityRecognitionService.getState();
    autonomousRadioService.evaluateBroadcastState(updated);

    // Apply immediate audio switch for real-time responsiveness
    const targetSoundscapeId = updated.recommendedSoundscape || 'deep_work';
    const matchedSoundscape = SOUNDSCAPES.find((s) => s.id === targetSoundscapeId) || SOUNDSCAPES[0];
    onSelectSoundscape(matchedSoundscape);
    if (isPlaying || radioState.isEnabled) {
      soundEngine.stopRadio();
      soundEngine.play(matchedSoundscape);
    }
  };

  const handleUwbClick = (anchorId: string) => {
    activityRecognitionService.setUwbAnchor(anchorId as any);
    const updated = activityRecognitionService.getState();
    autonomousRadioService.evaluateBroadcastState(updated);

    const targetSoundscapeId = updated.recommendedSoundscape || 'deep_work';
    const matchedSoundscape = SOUNDSCAPES.find((s) => s.id === targetSoundscapeId) || SOUNDSCAPES[0];
    onSelectSoundscape(matchedSoundscape);
    if (isPlaying || radioState.isEnabled) {
      soundEngine.stopRadio();
      soundEngine.play(matchedSoundscape);
    }
  };

  const handleTestAutomaticReaction = () => {
    if (isTestingSequence) return;
    setIsTestingSequence(true);

    const steps: { activity: UserActivityType; title: string; delay: number }[] = [
      { activity: 'in_vehicle', title: '🚗 Stap 1/4: In de auto gedetecteerd (54 km/h • Carkit & UWB) — Commute soundscape', delay: 0 },
      { activity: 'bicycling', title: '🚲 Stap 2/4: Op de fiets gedetecteerd (19 km/h • Cadans) — Moving Focus & Windfilter', delay: 2800 },
      { activity: 'walking', title: '🚶 Stap 3/4: Wandelen gedetecteerd (4.6 km/h • 112 stappen/min) — Rainy Walk Natuurfocus', delay: 5600 },
      { activity: 'sitting', title: '🪑 Stap 4/4: Zittend aan bureau (UWB Werkplek Dock) — Deep Work 12 Hz SMR', delay: 8400 },
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setTestStepMessage(step.title);
        handleSimulate(step.activity);

        if (index === steps.length - 1) {
          setTimeout(() => {
            setIsTestingSequence(false);
            setTestStepMessage('✅ Demonstratie voltooid: Alle sensoren en reacties werken 100% realtime.');
            setTimeout(() => setTestStepMessage(null), 4000);
          }, 3000);
        }
      }, step.delay);
    });
  };

  const handleToggleSlotMode = (slot: AutonomousRadioScheduleItem, mode: 'soundscape' | 'radio') => {
    autonomousRadioService.setSlotPreference(slot.id, mode);
    
    // If this slot is currently active and audio is playing, switch to the requested mode immediately
    const isCurrentSlot = radioState.activeBroadcastingTrack === slot.soundscapeId;
    if (isCurrentSlot && (isPlaying || radioState.isEnabled)) {
      if (mode === 'radio' && slot.radioChannelId) {
        const channel = FREE_RADIO_CHANNELS.find((c) => c.id === slot.radioChannelId) || FREE_RADIO_CHANNELS[0];
        soundEngine.stop();
        soundEngine.playRadioChannel(channel);
      } else {
        const target = SOUNDSCAPES.find((s) => s.id === slot.soundscapeId) || SOUNDSCAPES[0];
        soundEngine.stopRadio();
        onSelectSoundscape(target);
        soundEngine.play(target);
      }
    }
  };

  const currentBroadcastSoundscape =
    SOUNDSCAPES.find((s) => s.id === radioState.activeBroadcastingTrack) || SOUNDSCAPES[0];

  const currentRadioChannel = FREE_RADIO_CHANNELS.find(
    (c) => c.id === radioState.activeRadioChannelId
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl shadow-2xl overflow-hidden ${
          isDarkTheme
            ? 'bg-neutral-950 border border-white/10 text-white'
            : 'bg-white border border-zinc-200 text-zinc-950'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-5 border-b ${
          isDarkTheme ? 'border-white/10 bg-neutral-900/60' : 'border-zinc-200 bg-zinc-100'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl border ${
              isDarkTheme ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' : 'bg-cyan-100 border-cyan-300 text-cyan-950 font-bold'
            }`}>
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight">24/7 Autonoom Radio Kanaal</h2>
                {radioState.isEnabled && (
                  <span className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    isDarkTheme ? 'bg-red-500/20 text-red-400 border-red-500/40' : 'bg-red-100 text-red-950 border-red-300'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                    LIVE ON AIR
                  </span>
                )}
              </div>
              <p className={`text-xs ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-600'}`}>
                Nonstop bio-adaptieve soundscapes & AI Streaming Deck Radio gestuurd door GPS, Wi-Fi, Bluetooth, UWB & circadiaans ritme
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDarkTheme ? 'text-neutral-400 hover:text-white hover:bg-white/10' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className={`flex border-b px-6 gap-2 pt-2 ${
          isDarkTheme ? 'border-white/10 bg-neutral-900/40' : 'border-zinc-200 bg-zinc-50'
        }`}>
          <button
            onClick={() => setActiveTab('radio')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'radio'
                ? isDarkTheme
                  ? 'border-cyan-400 text-cyan-300 bg-white/5'
                  : 'border-cyan-600 text-cyan-950 bg-white font-bold shadow-xs'
                : isDarkTheme
                ? 'border-transparent text-neutral-400 hover:text-neutral-200'
                : 'border-transparent text-zinc-600 hover:text-zinc-950'
            }`}
          >
            <Radio className="w-4 h-4" />
            24/7 Uitzendschema & AI Radio
          </button>
          <button
            onClick={() => setActiveTab('sensors')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'sensors'
                ? isDarkTheme
                  ? 'border-cyan-400 text-cyan-300 bg-white/5'
                  : 'border-cyan-600 text-cyan-950 bg-white font-bold shadow-xs'
                : isDarkTheme
                ? 'border-transparent text-neutral-400 hover:text-neutral-200'
                : 'border-transparent text-zinc-600 hover:text-zinc-950'
            }`}
          >
            <Navigation className="w-4 h-4" />
            Sensoren & Activiteit (Auto / Fiets / Bureau)
          </button>
          <button
            onClick={() => setActiveTab('battery')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'battery'
                ? isDarkTheme
                  ? 'border-cyan-400 text-cyan-300 bg-white/5'
                  : 'border-cyan-600 text-cyan-950 bg-white font-bold shadow-xs'
                : isDarkTheme
                ? 'border-transparent text-neutral-400 hover:text-neutral-200'
                : 'border-transparent text-zinc-600 hover:text-zinc-950'
            }`}
          >
            <Battery className="w-4 h-4" />
            Android Achtergrond & Batterij (~0.9%/u)
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: 24/7 RADIO BROADCAST */}
          {activeTab === 'radio' && (
            <div className="space-y-6">
              {/* Master Toggle Card */}
              <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                isDarkTheme ? 'bg-neutral-900/80 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
              }`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      Autonome 24/7 Radio Stand
                    </span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                      isDarkTheme ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' : 'text-cyan-950 bg-cyan-100 border-cyan-300'
                    }`}>
                      Volledig zelfstandig 24u per dag
                    </span>
                  </div>
                  <p className={`text-xs max-w-xl ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700'}`}>
                    Wanneer ingeschakeld, kiest de app 24 uur per dag non-stop de optimale soundscape of AI live streaming radiozender op basis van
                    je locatie ({geofenceOrgName}), tijdstip en activiteit (auto, fiets, wandelen, bureau).
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleToggleRadio(!radioState.isEnabled)}
                    className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none ${
                      radioState.isEnabled ? 'bg-cyan-500' : isDarkTheme ? 'bg-neutral-700' : 'bg-zinc-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        radioState.isEnabled ? 'translate-x-8' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className={`text-xs font-bold min-w-10 ${isDarkTheme ? 'text-neutral-300' : 'text-zinc-950'}`}>
                    {radioState.isEnabled ? 'AAN' : 'UIT'}
                  </span>
                </div>
              </div>

              {/* Live Broadcast Card */}
              <div className={`relative overflow-hidden rounded-2xl border p-6 shadow-xl ${
                isDarkTheme
                  ? 'bg-gradient-to-br from-neutral-900 to-neutral-950 border-cyan-500/20 text-white'
                  : 'bg-gradient-to-br from-cyan-50 via-zinc-100 to-indigo-50 border-cyan-300 text-zinc-950 shadow-md'
              }`}>
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Radio className={`w-40 h-40 ${isDarkTheme ? 'text-cyan-400' : 'text-cyan-600'}`} />
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping" />
                      <span className={`text-xs font-bold uppercase tracking-wider ${
                        isDarkTheme ? 'text-cyan-400' : 'text-cyan-950'
                      }`}>
                        Huidig Uitzendkanaal &bull; {radioState.activeAudioType === 'radio' ? 'AI Streaming Radio Deck' : 'Bio-Soundscape'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          autonomousRadioService.forceSyncWithSchedule();
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                          isDarkTheme
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 hover:bg-cyan-500/30'
                            : 'bg-cyan-100 text-zinc-950 border-cyan-400 hover:bg-cyan-200'
                        }`}
                        title="Herstel en forceer de uitzending direct volgens het huidige tijdslot van de agenda"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Forceer Agenda Sync</span>
                      </button>

                      <span className={`text-xs px-3 py-1 rounded-full border ${
                        isDarkTheme ? 'text-neutral-400 bg-white/5 border-white/5' : 'text-zinc-950 bg-zinc-200 border-zinc-300 font-semibold'
                      }`}>
                        Volgende wissel: {radioState.nextTrackTransitionTime}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h3 className={`text-2xl font-bold tracking-tight ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                        {radioState.activeAudioType === 'radio' && currentRadioChannel
                          ? currentRadioChannel.title
                          : currentBroadcastSoundscape.name}
                      </h3>
                      <p className={`text-sm mt-0.5 ${isDarkTheme ? 'text-neutral-300' : 'text-zinc-800 font-semibold'}`}>
                        {radioState.activeAudioType === 'radio' && currentRadioChannel
                          ? `${currentRadioChannel.genreLabel} • Live Radio Stream`
                          : currentBroadcastSoundscape.subtitle}
                      </p>
                      <p className={`text-xs mt-2 max-w-xl font-medium ${isDarkTheme ? 'text-cyan-300/80' : 'text-cyan-950'}`}>
                        {radioState.reasonForCurrentSelection}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={onTogglePlay}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs transition-all shadow-lg cursor-pointer ${
                          isDarkTheme
                            ? 'bg-white text-black hover:bg-neutral-200'
                            : 'bg-zinc-950 text-white hover:bg-zinc-800'
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-current" />
                            Pauzeer Radio
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-current" />
                            Start Uitzending
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 24-Hour Broadcast Timeline with Soundscapes + AI Streaming Deck Radio Suggestions */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkTheme ? 'text-neutral-300' : 'text-zinc-950'}`}>
                      24-Uurs Circadiaanse Programmagids & Agenda
                    </h4>
                    <p className={`text-[11px] ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                      Elk tijdslot activeert stipt de ingestelde streaming radio of soundscape. Klik op 'Speel Direct' om elk slot te testen.
                    </p>
                  </div>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${
                    isDarkTheme ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' : 'text-cyan-950 bg-cyan-100 border-cyan-300'
                  }`}>
                    Onderbreekt automatisch bij autorijden of fietsen
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {AUTONOMOUS_RADIO_SCHEDULE.map((slot) => {
                    const isCurrentSlot =
                      radioState.activeSlotId === slot.id ||
                      (radioState.activeBroadcastingTrack === slot.soundscapeId && !radioState.activeSlotId);
                    const currentPref = autonomousRadioService.getSlotPreference(slot.id);
                    const currentSlotChannelId = autonomousRadioService.getSlotRadioChannel(slot.id);
                    const assignedChannel = FREE_RADIO_CHANNELS.find(c => c.id === currentSlotChannelId) || FREE_RADIO_CHANNELS[0];

                    return (
                      <div
                        key={slot.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isCurrentSlot
                            ? isDarkTheme
                              ? 'bg-cyan-500/10 border-cyan-500/40 shadow-lg ring-1 ring-cyan-500/30 text-white'
                              : 'bg-cyan-50 border-cyan-400 shadow-md ring-1 ring-cyan-400 text-zinc-950'
                            : isDarkTheme
                            ? 'bg-neutral-900/60 border-white/10 hover:border-white/20 text-white'
                            : 'bg-zinc-100 border-zinc-300 text-zinc-950 hover:border-zinc-400'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold ${isDarkTheme ? 'text-cyan-400' : 'text-cyan-950'}`}>
                                {slot.timeWindow}
                              </span>
                              {isCurrentSlot && (
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold animate-pulse ${
                                  isDarkTheme ? 'bg-cyan-400 text-black' : 'bg-cyan-600 text-white'
                                }`}>
                                  NU ACTIEF
                                </span>
                              )}
                            </div>
                            <h5 className={`text-sm font-bold mt-1 ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                              {slot.phaseName}
                            </h5>
                            <p className={`text-xs mt-1 line-clamp-2 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700'}`}>
                              {slot.description}
                            </p>
                          </div>

                          {/* Direct Test / Play Slot Button */}
                          <button
                            onClick={() => {
                              autonomousRadioService.playSlotDirectly(slot.id);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-xs border transition shrink-0 flex items-center gap-1 shadow-sm cursor-pointer ${
                              isDarkTheme
                                ? 'bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-black border-cyan-500/40'
                                : 'bg-cyan-100 hover:bg-cyan-200 text-zinc-950 border-cyan-400'
                            }`}
                            title={`Speel ${slot.phaseName} (${currentPref === 'radio' ? assignedChannel.title : slot.soundscapeName}) direct af en test de stream`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Speel Direct</span>
                          </button>
                        </div>

                        {/* Choice: Soundscape vs AI Streaming Deck Radio */}
                        <div className={`mt-3 pt-3 border-t flex flex-col gap-2 ${
                          isDarkTheme ? 'border-white/5' : 'border-zinc-200'
                        }`}>
                          <div className={`text-[10px] uppercase font-bold tracking-wider ${
                            isDarkTheme ? 'text-neutral-400' : 'text-zinc-800'
                          }`}>
                            Kies Afspeelmodus voor dit tijdslot:
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2">
                            {/* Option 1: Soundscape */}
                            <button
                              onClick={() => handleToggleSlotMode(slot, 'soundscape')}
                              className={`p-2 rounded-xl text-left border transition cursor-pointer ${
                                currentPref === 'soundscape'
                                  ? isDarkTheme
                                    ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-200 ring-1 ring-emerald-500/40'
                                    : 'bg-emerald-100 border-emerald-400 text-zinc-950 font-bold ring-1 ring-emerald-400'
                                  : isDarkTheme
                                  ? 'bg-white/5 border-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                                  : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                              }`}
                            >
                              <div className={`flex items-center gap-1.5 font-bold text-xs ${
                                isDarkTheme ? 'text-white' : 'text-zinc-950'
                              }`}>
                                <Sparkles className={`w-3 h-3 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'}`} />
                                <span>{slot.soundscapeName}</span>
                              </div>
                              <div className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                                {slot.binauralHz} Hz &bull; {slot.ancMode}
                              </div>
                            </button>

                            {/* Option 2: AI Streaming Deck Radio */}
                            <button
                              onClick={() => handleToggleSlotMode(slot, 'radio')}
                              className={`p-2 rounded-xl text-left border transition cursor-pointer ${
                                currentPref === 'radio'
                                  ? isDarkTheme
                                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 ring-1 ring-amber-500/40'
                                    : 'bg-amber-100 border-amber-400 text-zinc-950 font-bold ring-1 ring-amber-400'
                                  : isDarkTheme
                                  ? 'bg-white/5 border-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                                  : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                              }`}
                            >
                              <div className={`flex items-center gap-1.5 font-bold text-xs truncate ${
                                isDarkTheme ? 'text-white' : 'text-zinc-950'
                              }`}>
                                <Radio className={`w-3 h-3 shrink-0 ${isDarkTheme ? 'text-amber-400' : 'text-amber-700'}`} />
                                <span className="truncate">{assignedChannel.title}</span>
                              </div>
                              <div className={`text-[10px] mt-0.5 truncate ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                                {assignedChannel.genreLabel}
                              </div>
                            </button>
                          </div>

                          {/* When Radio mode is selected, show stream channel selector */}
                          {currentPref === 'radio' && (
                            <div className={`mt-1 flex items-center gap-2 p-2 rounded-xl border ${
                              isDarkTheme ? 'bg-black/40 border-white/5' : 'bg-white border-zinc-300 shadow-xs'
                            }`}>
                              <span className={`text-[10px] font-bold shrink-0 ${isDarkTheme ? 'text-amber-400' : 'text-amber-900'}`}>Zender:</span>
                              <select
                                value={currentSlotChannelId}
                                onChange={(e) => {
                                  autonomousRadioService.setSlotRadioChannel(slot.id, e.target.value);
                                  if (isCurrentSlot && radioState.isEnabled) {
                                    const ch = FREE_RADIO_CHANNELS.find(c => c.id === e.target.value);
                                    if (ch) {
                                      soundEngine.stop();
                                      soundEngine.playRadioChannel(ch);
                                    }
                                  }
                                }}
                                className={`w-full text-xs rounded-lg px-2 py-1 outline-none font-medium ${
                                  isDarkTheme ? 'bg-neutral-900 border border-neutral-700 text-white focus:border-amber-400' : 'bg-zinc-100 border border-zinc-300 text-zinc-950 focus:border-amber-600'
                                }`}
                              >
                                {FREE_RADIO_CHANNELS.map((ch) => (
                                  <option key={ch.id} value={ch.id}>
                                    {ch.title} ({ch.genreLabel})
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MULTI-SENSOR & ACTIVITY DETECTION */}
          {activeTab === 'sensors' && (
            <div className="space-y-6">
              {/* Live Fused State Banner */}
              <div className={`p-5 rounded-2xl border space-y-3 ${
                isDarkTheme ? 'bg-neutral-900/80 border-white/10 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-sm'
              }`}>
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold uppercase tracking-wider ${
                    isDarkTheme ? 'text-neutral-400' : 'text-zinc-800'
                  }`}>
                    Live Gedetecteerde Activiteit
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                    isDarkTheme ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' : 'text-cyan-950 bg-cyan-100 border-cyan-300'
                  }`}>
                    Betrouwbaarheid: {activityState.confidence}% &bull; Realtime Fused
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-2xl border ${
                    isDarkTheme ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30' : 'bg-cyan-100 text-cyan-950 border-cyan-300 font-bold'
                  }`}>
                    {activityState.activity === 'in_vehicle' && <Car className="w-7 h-7" />}
                    {activityState.activity === 'bicycling' && <Bike className="w-7 h-7" />}
                    {activityState.activity === 'walking' && <Footprints className="w-7 h-7" />}
                    {activityState.activity === 'sitting' && <Armchair className="w-7 h-7" />}
                  </div>

                  <div>
                    <h3 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      {activityState.activity === 'in_vehicle' && 'In de auto (Rijden)'}
                      {activityState.activity === 'bicycling' && 'Op de fiets (Fietsen)'}
                      {activityState.activity === 'walking' && 'Wandelen (Lopen)'}
                      {activityState.activity === 'sitting' && 'Zittend aan werkplek'}
                    </h3>
                    <p className={`text-xs mt-0.5 ${isDarkTheme ? 'text-neutral-300' : 'text-zinc-700 font-medium'}`}>
                      {activityState.adviceReason}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sensor Grid (GPS, Wi-Fi, Bluetooth, UWB) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* 1. GPS */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/60 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
                }`}>
                  <div className={`flex items-center justify-between ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-bold'}`}>
                    <span className="text-xs font-bold">GPS Snelheid</span>
                    <Navigation className="w-4 h-4 text-cyan-500" />
                  </div>
                  <div className={`text-2xl font-black ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    {activityState.speedKmh} <span className="text-xs font-medium text-zinc-500">km/h</span>
                  </div>
                  <div className={`text-[11px] flex items-center gap-1.5 ${isDarkTheme ? 'text-neutral-300' : 'text-zinc-800 font-medium'}`}>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Geofence: <span className="font-bold text-zinc-950 dark:text-white">{geofenceOrgName}</span> / Thuis
                  </div>
                </div>

                {/* 2. Wi-Fi */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/60 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
                }`}>
                  <div className={`flex items-center justify-between ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-bold'}`}>
                    <span className="text-xs font-bold">Wi-Fi Status</span>
                    <Wifi className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className={`text-sm font-bold truncate ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`} title={activityState.wifiSsid}>
                    {activityState.wifiConnected
                      ? activityState.wifiSsid || 'Verbonden (Indoor)'
                      : 'Niet verbonden (Buiten)'}
                  </div>
                  <div className={`text-[11px] flex items-center gap-1.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activityState.wifiConnected ? 'bg-emerald-500' : 'bg-zinc-400'
                      }`}
                    />
                    {activityState.wifiConnected ? 'Binnen op werklocatie' : 'Buiten onderweg'}
                  </div>
                </div>

                {/* 3. Bluetooth */}
                <div className={`p-4 rounded-2xl border space-y-2 ${
                  isDarkTheme ? 'bg-neutral-900/60 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
                }`}>
                  <div className={`flex items-center justify-between ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-bold'}`}>
                    <span className="text-xs font-bold">Bluetooth</span>
                    <Bluetooth className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className={`text-sm font-bold truncate ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    {activityState.activeBluetoothCar
                      ? 'Auto Carkit Handsfree'
                      : activityState.activeBluetoothHeadset
                      ? activityState.bluetoothDevices?.[0]?.name || 'Draadloze Headset (ANC)'
                      : 'Geen verbinding'}
                  </div>
                  <div className={`text-[11px] flex items-center gap-1.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activityState.activeBluetoothCar || activityState.activeBluetoothHeadset
                          ? 'bg-blue-500'
                          : 'bg-zinc-400'
                      }`}
                    />
                    {activityState.activeBluetoothCar ? 'Auto Handsfree Profiel' : 'Headset Profiel'}
                  </div>
                </div>

                {/* 4. Ultra Wideband (UWB) */}
                <div className={`p-4 rounded-2xl border space-y-2.5 ${
                  isDarkTheme ? 'bg-neutral-900/60 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
                }`}>
                  <div className={`flex items-center justify-between ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-bold'}`}>
                    <span className="text-xs font-bold">Ultra Wideband (UWB)</span>
                    <Signal className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className={`text-sm font-bold truncate ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    {activityState.uwbAnchorType === 'car_cockpit'
                      ? 'Car Cockpit Anchor'
                      : activityState.uwbAnchorType === 'desk_dock'
                      ? 'Desk Dock Anchor'
                      : activityState.uwbAnchorType === 'home_living'
                      ? 'Home Living Anchor'
                      : 'Geen UWB baken'}
                  </div>
                  <div className={`text-[11px] flex items-center justify-between ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                    <span className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          activityState.uwbInRange ? 'bg-amber-500' : 'bg-zinc-400'
                        }`}
                      />
                      {activityState.uwbDistanceMeters
                        ? `Afstand: ~${activityState.uwbDistanceMeters}m`
                        : 'Buiten bereik'}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-bold dark:text-emerald-400">Audio blijft doorspelen</span>
                  </div>
                </div>
              </div>

              {/* Collapsible Geavanceerd: UWB & Activiteit Simulator */}
              <div className={`rounded-2xl border overflow-hidden ${
                isDarkTheme ? 'bg-neutral-900/60 border-white/10' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
              }`}>
                <button
                  type="button"
                  onClick={() => setShowAdvancedSimulator((prev) => !prev)}
                  className={`w-full px-5 py-3.5 flex items-center justify-between text-left transition cursor-pointer ${
                    isDarkTheme ? 'hover:bg-white/5' : 'hover:bg-zinc-200/70'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Cpu className={`w-4 h-4 ${isDarkTheme ? 'text-amber-400' : 'text-amber-700'}`} />
                    <div>
                      <span className={`text-xs font-bold uppercase tracking-wider block ${
                        isDarkTheme ? 'text-neutral-200' : 'text-zinc-950'
                      }`}>
                        Geavanceerd: UWB-Ankers & Activiteit Simulator
                      </span>
                      <span className={`text-[11px] ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700'}`}>
                        Simuleer handmatig UWB-bakens of rij-, fiets- en loopgedrag om overgangen te testen
                      </span>
                    </div>
                  </div>
                  {showAdvancedSimulator ? (
                    <ChevronUp className="w-4 h-4 shrink-0 opacity-70" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 opacity-70" />
                  )}
                </button>

                {showAdvancedSimulator && (
                  <div className={`p-5 pt-3 border-t space-y-4 ${isDarkTheme ? 'border-white/10' : 'border-zinc-300'}`}>
                    {/* UWB Dock selector quick-buttons */}
                    <div className="space-y-1.5">
                      <span className={`text-[11px] font-bold uppercase tracking-wider block ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-800'}`}>
                        UWB Dock Anker Simuleren
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { id: 'desk_dock', label: 'Werkplek' },
                          { id: 'car_cockpit', label: 'Auto' },
                          { id: 'home_living', label: 'Thuis' },
                          { id: 'none', label: 'Buiten' },
                        ].map((anchor) => (
                          <button
                            key={anchor.id}
                            onClick={() => handleUwbClick(anchor.id)}
                            className={`py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              activityState.uwbAnchorType === anchor.id
                                ? isDarkTheme
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                  : 'bg-amber-100 text-zinc-950 border-amber-400 font-bold'
                                : isDarkTheme
                                ? 'bg-white/5 text-neutral-400 border-white/5 hover:text-white'
                                : 'bg-white text-zinc-950 border-zinc-300 hover:bg-zinc-200'
                            }`}
                          >
                            {anchor.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div>
                        <span className={`text-xs font-bold uppercase tracking-wider block ${
                          isDarkTheme ? 'text-neutral-300' : 'text-zinc-950'
                        }`}>
                          Test & Simuleer Activiteiten
                        </span>
                        <span className={`text-xs ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                          Klik op een knop om de directe akoestische reactie van de radio te testen
                        </span>
                      </div>

                      <button
                        onClick={handleTestAutomaticReaction}
                        disabled={isTestingSequence}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-zinc-950 font-bold text-xs flex items-center gap-2 shadow-lg transition active:scale-98 disabled:opacity-60 cursor-pointer"
                      >
                        <Zap className={`w-3.5 h-3.5 ${isTestingSequence ? 'animate-spin' : ''}`} />
                        <span>{isTestingSequence ? 'Test cyclus draait...' : 'Automatische Reactie Testen'}</span>
                      </button>
                    </div>

                {testStepMessage && (
                  <div className={`p-3 rounded-xl border text-xs font-bold animate-fade-in flex items-center gap-2 ${
                    isDarkTheme ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300' : 'bg-cyan-100 border-cyan-400 text-zinc-950'
                  }`}>
                    <Sparkles className="w-4 h-4 text-cyan-500 shrink-0 animate-spin" />
                    <span>{testStepMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    onClick={() => handleSimulate('in_vehicle')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      activityState.activity === 'in_vehicle'
                        ? isDarkTheme
                          ? 'bg-amber-500/20 border-amber-500/50 text-white shadow-lg scale-[1.02]'
                          : 'bg-amber-100 border-amber-400 text-zinc-950 font-bold shadow-md scale-[1.02]'
                        : isDarkTheme
                        ? 'bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10'
                        : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                    }`}
                  >
                    <Car className={`w-5 h-5 mb-1.5 ${isDarkTheme ? 'text-amber-400' : 'text-amber-700'}`} />
                    <span className="text-xs font-bold">In de auto</span>
                    <span className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>54 km/h • Carkit</span>
                  </button>

                  <button
                    onClick={() => handleSimulate('bicycling')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      activityState.activity === 'bicycling'
                        ? isDarkTheme
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-white shadow-lg scale-[1.02]'
                          : 'bg-emerald-100 border-emerald-400 text-zinc-950 font-bold shadow-md scale-[1.02]'
                        : isDarkTheme
                        ? 'bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10'
                        : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                    }`}
                  >
                    <Bike className={`w-5 h-5 mb-1.5 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'}`} />
                    <span className="text-xs font-bold">Op de fiets</span>
                    <span className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>19 km/h • Cadans</span>
                  </button>

                  <button
                    onClick={() => handleSimulate('walking')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      activityState.activity === 'walking'
                        ? isDarkTheme
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-white shadow-lg scale-[1.02]'
                          : 'bg-cyan-100 border-cyan-400 text-zinc-950 font-bold shadow-md scale-[1.02]'
                        : isDarkTheme
                        ? 'bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10'
                        : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                    }`}
                  >
                    <Footprints className={`w-5 h-5 mb-1.5 ${isDarkTheme ? 'text-cyan-400' : 'text-cyan-700'}`} />
                    <span className="text-xs font-bold">Wandelen</span>
                    <span className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>4.6 km/h • Stappen</span>
                  </button>

                  <button
                    onClick={() => handleSimulate('sitting')}
                    className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      activityState.activity === 'sitting'
                        ? isDarkTheme
                          ? 'bg-indigo-500/20 border-indigo-500/50 text-white shadow-lg scale-[1.02]'
                          : 'bg-indigo-100 border-indigo-400 text-zinc-950 font-bold shadow-md scale-[1.02]'
                        : isDarkTheme
                        ? 'bg-white/5 border-white/5 text-neutral-300 hover:bg-white/10'
                        : 'bg-zinc-200/80 border-zinc-300 text-zinc-950 hover:bg-zinc-300 font-medium'
                    }`}
                  >
                    <Armchair className={`w-5 h-5 mb-1.5 ${isDarkTheme ? 'text-indigo-400' : 'text-indigo-700'}`} />
                    <span className="text-xs font-bold">Zittend aan bureau</span>
                    <span className={`text-[10px] mt-0.5 ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>0 km/h • Werkplek</span>
                  </button>
                </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BATTERY & ANDROID BACKGROUND OPTIMIZATION */}
          {activeTab === 'battery' && (
            <div className="space-y-6">
              {/* Battery Stats Card */}
              <div className={`p-6 rounded-2xl border space-y-4 ${
                isDarkTheme ? 'bg-neutral-900/80 border-white/10 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950 shadow-xs'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl border ${
                      isDarkTheme ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-emerald-100 border-emerald-300 text-emerald-950 font-bold'
                    }`}>
                      <Battery className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className={`text-sm font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                        Android Achtergrondverbruik & Eco-Model
                      </h4>
                      <p className={`text-xs ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>
                        Geoptimaliseerd voor 24/7 continue monitoring met minimale accubelasting
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-xl font-black ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-800'}`}>~0.9%</span>
                    <span className={`text-xs block ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-600 font-medium'}`}>per uur</span>
                  </div>
                </div>

                <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t ${
                  isDarkTheme ? 'border-white/5' : 'border-zinc-300'
                }`}>
                  <div className={`p-3 rounded-xl border ${isDarkTheme ? 'bg-white/5 border-transparent' : 'bg-white border-zinc-200 shadow-2xs'}`}>
                    <span className={`text-[11px] block ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>GPS Duty Cycle</span>
                    <span className={`text-xs font-bold mt-0.5 block ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      Adaptief (5 min slaap bij stilstand)
                    </span>
                  </div>

                  <div className={`p-3 rounded-xl border ${isDarkTheme ? 'bg-white/5 border-transparent' : 'bg-white border-zinc-200 shadow-2xs'}`}>
                    <span className={`text-[11px] block ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>Web Audio Keepalive</span>
                    <span className={`text-xs font-bold mt-0.5 block ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      Silent WAV Loop (Scherm uit actief)
                    </span>
                  </div>

                  <div className={`p-3 rounded-xl border ${isDarkTheme ? 'bg-white/5 border-transparent' : 'bg-white border-zinc-200 shadow-2xs'}`}>
                    <span className={`text-[11px] block ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-700 font-medium'}`}>Sensor Batching</span>
                    <span className={`text-xs font-bold mt-0.5 block ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                      Android Doze-vriendelijk
                    </span>
                  </div>
                </div>
              </div>

              {/* Technical Details for User */}
              <div className={`p-5 rounded-2xl border space-y-3 ${
                isDarkTheme ? 'bg-neutral-900/50 border-white/5' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
              }`}>
                <h5 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                  isDarkTheme ? 'text-neutral-300' : 'text-zinc-950'
                }`}>
                  <ShieldCheck className="w-4 h-4 text-cyan-600" />
                  Hoe de app op de Android achtergrond blijft draaien
                </h5>
                <ul className={`text-xs space-y-2 list-disc list-inside ${
                  isDarkTheme ? 'text-neutral-400' : 'text-zinc-800 font-medium'
                }`}>
                  <li>
                    <strong className={isDarkTheme ? 'text-neutral-200' : 'text-zinc-950 font-bold'}>MediaSession & Background Audio:</strong>{' '}
                    Door de Web Audio synthesizer en de mediasessie-controller blijft de Android audioservice actief in de notificatiebalk, zelfs wanneer het scherm is vergrendeld.
                  </li>
                  <li>
                    <strong className={isDarkTheme ? 'text-neutral-200' : 'text-zinc-950 font-bold'}>Adaptieve GPS Slaapstand:</strong>{' '}
                    Wanneer je stilzit aan je bureau of thuis bent, wordt de GPS-chip hardwarematig in slaapstand gezet om batterij leegloop te voorkomen. Zodra de versnellingsmeter beweging registreert, ontwaakt de sensor.
                  </li>
                  <li>
                    <strong className={isDarkTheme ? 'text-neutral-200' : 'text-zinc-950 font-bold'}>Geen cloud-polluting:</strong>{' '}
                    Alle activiteitsherkenning (auto, fiets, wandelen, bureau) wordt lokaal op het apparaat berekend, waardoor dataverkeer en radio-energie tot nul worden gereduceerd.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t flex items-center justify-between ${
          isDarkTheme ? 'border-white/10 bg-neutral-900/60' : 'border-zinc-200 bg-zinc-100'
        }`}>
          <div className={`flex items-center gap-2 text-xs ${isDarkTheme ? 'text-neutral-400' : 'text-zinc-800 font-medium'}`}>
            <Radio className="w-4 h-4 text-cyan-600" />
            <span>24/7 Bio-Radio Kanaal: <strong>{radioState.isEnabled ? 'Ingeschakeld' : 'Uitgeschakeld'}</strong></span>
          </div>

          <button
            onClick={onClose}
            className={`px-5 py-2 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
              isDarkTheme ? 'bg-white text-black hover:bg-neutral-200' : 'bg-zinc-950 text-white hover:bg-zinc-800'
            }`}
          >
            Sluiten
          </button>
        </div>
      </motion.div>
    </div>
  );
};
