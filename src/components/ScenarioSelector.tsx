import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Compass,
  Headphones,
  Moon,
  Sparkles,
  Zap,
  Sliders,
  Check,
  Lock,
  Radio,
  Play,
  Pause,
} from 'lucide-react';
import { SOUNDSCAPES, getAllActiveSoundscapes } from '../data/soundscapes';
import { useTranslation } from '../i18n/LanguageContext';
import { Soundscape, SoundscapeCategory, SoundscapeId } from '../types';
import { RadioChannelsStreamDeck } from './RadioChannelsStreamDeck';
import { CaelixScenariosDeck } from './CaelixScenariosDeck';
import { CaelixAlbumPacksDeck } from './CaelixAlbumPacksDeck';
import { CollapsibleSoundscapeFolders } from './CollapsibleSoundscapeFolders';
import { ProBadge } from './ProBadge';
import { subscriptionTierService } from '../services/subscriptionTierService';
import { ActiveAppAccessMode } from '../types/subscription';

interface ScenarioSelectorProps {
  currentSoundscape: Soundscape;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  isPlaying?: boolean;
  isDarkTheme: boolean;
  onRequestUpgrade?: (reason: string) => void;
}

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  currentSoundscape,
  onSelectSoundscape,
  isPlaying = false,
  isDarkTheme,
  onRequestUpgrade,
}) => {
  const { t } = useTranslation();
  const [showAllScenarios, setShowAllScenarios] = useState(false);
  const [modalActiveTab, setModalActiveTab] = useState<'soundscapes' | 'scenarios' | 'albums' | 'radio'>('soundscapes');
  const [activeCategory, setActiveCategory] = useState<SoundscapeCategory | 'all'>('all');
  const [activeSoundscapes, setActiveSoundscapes] = useState<Soundscape[]>(getAllActiveSoundscapes);
  const [accessMode, setAccessMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );

  useEffect(() => {
    const handleUpdate = () => {
      setActiveSoundscapes(getAllActiveSoundscapes());
    };
    window.addEventListener('caelix-packs-updated', handleUpdate);
    const unsubTier = subscriptionTierService.subscribe((mode) => setAccessMode(mode));
    return () => {
      window.removeEventListener('caelix-packs-updated', handleUpdate);
      unsubTier();
    };
  }, []);

  const CORE_FREE_IDS = ['relax', 'focus', 'sleep', 'move'];
  const coreSoundscapes = CORE_FREE_IDS.map(
    (id) => activeSoundscapes.find((s) => s.id === id) || SOUNDSCAPES.find((s) => s.id === id)!
  ).filter(Boolean);

  const getLocalizedName = (s: Soundscape) => {
    if (s.id === 'focus') return t.scenarios?.focus || s.name;
    if (s.id === 'sleep') return t.scenarios?.sleep || s.name;
    if (s.id === 'relax') return t.scenarios?.relax || s.name;
    if (s.id === 'move') return t.scenarios?.move || s.name;
    return s.name;
  };

  useEffect(() => {
    if (showAllScenarios) {
      setActiveCategory('all' as any);
      setTimeout(() => {
        const el = document.getElementById(`scenario-card-${currentSoundscape.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  }, [showAllScenarios, currentSoundscape]);

  const getCategoryIndex = (soundscape: Soundscape): number => {
    const sameCat = activeSoundscapes.filter(
      (s) => s.category === soundscape.category && !CORE_FREE_IDS.includes(s.id)
    );
    return sameCat.findIndex((s) => s.id === soundscape.id);
  };

  const handleGuardedSelectSoundscape = (soundscape: Soundscape, categoryIndexOverride?: number) => {
    const catIndex = categoryIndexOverride ?? getCategoryIndex(soundscape);
    if (!subscriptionTierService.isSoundscapeAllowed(soundscape.id, catIndex)) {
      const reqTier = subscriptionTierService.getRequiredTierLabelForSoundscape(soundscape.id, catIndex);
      onRequestUpgrade?.(`De soundscape "${soundscape.name}" vereist het ${reqTier} pakket.`);
      return;
    }
    onSelectSoundscape(soundscape);
  };

  const handleOpenRadioDeckGuarded = () => {
    if (!subscriptionTierService.isRadioDeckAllowed()) {
      onRequestUpgrade?.('Het Live Radio Streaming Deck vereist het Professional pakket.');
      return;
    }
    setModalActiveTab('radio');
    setShowAllScenarios(true);
  };

  const getSoundscapeIcon = (id: SoundscapeId) => {
    switch (id) {
      case 'focus':
      case 'study':
      case 'reading':
      case 'focus_timer':
      case 'attention_boost':
      case 'create':
      case 'deep_work':
      case 'colored_noises':
      case 'dynamic_focus':
      case 'deeper_focus':
        return <Brain className="w-4 h-4" />;
      case 'sleep':
      case 'deeper_sleep':
      case 'power_nap':
      case 'baby_sleep':
      case 'wind_down':
      case 'ai_lullaby':
      case 'rainy_outside':
        return <Moon className="w-4 h-4" />;
      case 'relax':
      case 'hibernation':
      case 'recovery':
      case 'breathing_pacer':
      case 'anxiety_relief':
      case 'asmr':
      case 'binaural_beats':
      case 'brain_massage':
      case 'self_care':
      case 'tinnitus_relief':
      case '8d_odyssey':
      case 'spatial_orbit':
      case 'wiggly_wisdom':
      case 'meditate':
        return <Sparkles className="w-4 h-4" />;
      case 'move':
      case 'arousal':
      case 'chores':
      case 'wake_up':
        return <Zap className="w-4 h-4" />;
      default:
        return <Compass className="w-4 h-4" />;
    }
  };

  const isRadioLocked = !subscriptionTierService.isRadioDeckAllowed();
  const isProDeckLocked = accessMode === 'basis' || accessMode === 'standaard';

  return (
    <div id="caelix-scenario-selector" className="w-full max-w-xl mx-auto px-4">
      {/* Label: Standaard Basis Soundscapes */}
      <div className="flex items-center justify-between px-1 mb-1.5">
        <span className={`text-[11px] font-semibold tracking-wide uppercase ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-800'}`}>
          Kern Soundscapes (Inbegrepen)
        </span>
        <span className={`text-[10px] font-mono ${isDarkTheme ? 'text-zinc-500' : 'text-zinc-600'}`}>
          Rust • Focus • Slaap • Beweging
        </span>
      </div>

      {/* 4 Core Quick Buttons */}
      <div
        className={`grid grid-cols-4 gap-2 p-1.5 rounded-2xl border transition-all ${
          isDarkTheme ? 'bg-zinc-900/80 border-zinc-800' : 'bg-zinc-100 border-zinc-300 shadow-sm'
        }`}
      >
        {coreSoundscapes.map((s, index) => {
          const isSelected = currentSoundscape.id === s.id;
          const isCurrentlyPlaying = isSelected && isPlaying;
          const isCurrentlyPaused = isSelected && !isPlaying;

          return (
            <motion.button
              key={s.id}
              id={`core-soundscape-${s.id}`}
              onClick={() => handleGuardedSelectSoundscape(s, 0)}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              title={
                isSelected
                  ? isCurrentlyPlaying
                    ? 'Klik om te pauzeren'
                    : 'Klik om verder af te spelen waar je gebleven bent'
                  : 'Klik om af te spelen vanaf het begin'
              }
              className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-colors duration-200 cursor-pointer ${
                isSelected
                  ? isDarkTheme
                    ? 'bg-white text-zinc-950 font-semibold shadow-md'
                    : 'bg-zinc-900 text-white font-semibold shadow-md'
                  : isDarkTheme
                  ? 'text-zinc-400 hover:text-white hover:bg-zinc-800/60'
                  : 'text-zinc-800 hover:text-zinc-950 hover:bg-zinc-200/80'
              }`}
            >
              <div className="mb-1 relative flex items-center justify-center">
                {getSoundscapeIcon(s.id)}
                {isSelected && (
                  <span
                    className={`absolute -top-1 -right-2 w-2 h-2 rounded-full ring-1 ${
                      isCurrentlyPlaying
                        ? 'bg-emerald-500 ring-emerald-300 animate-pulse'
                        : 'bg-amber-400 ring-amber-200'
                    }`}
                    title={isCurrentlyPlaying ? 'Aan het afspelen' : 'Gepauzeerd'}
                  />
                )}
              </div>
              <span className="text-xs tracking-tight">{getLocalizedName(s)}</span>
              <span className="text-[9px] opacity-70 font-mono mt-0.5 uppercase">
                {isCurrentlyPaused ? 'Gepauzeerd' : s.binauralType}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Categorized Collapsible Folders on Main Screen */}
      <CollapsibleSoundscapeFolders
        currentSoundscape={currentSoundscape}
        onSelectSoundscape={handleGuardedSelectSoundscape}
        isPlaying={isPlaying}
        isDarkTheme={isDarkTheme}
        onOpenRadioDeck={handleOpenRadioDeckGuarded}
        onRequestUpgrade={onRequestUpgrade}
      />

      {/* Full Library Modal & Radio Deck Triggers */}
      <div className="flex items-center justify-center gap-2 mt-3 flex-wrap">
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="open-all-scenarios-btn"
          onClick={() => {
            setModalActiveTab('soundscapes');
            setShowAllScenarios(true);
          }}
          className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border transition-all cursor-pointer ${
            isDarkTheme
              ? 'border-zinc-800 bg-zinc-900/80 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-900'
              : 'border-zinc-300 bg-zinc-100 text-zinc-950 font-medium hover:border-zinc-400 hover:bg-zinc-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Volledige Bibliotheek ({SOUNDSCAPES.length})</span>
          <ProBadge size="xs" />
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          id="open-radio-channels-btn"
          onClick={handleOpenRadioDeckGuarded}
          className={`flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full border transition-all shadow-sm cursor-pointer ${
            isRadioLocked
              ? isDarkTheme
                ? 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-amber-500/40'
                : 'border-zinc-300 bg-zinc-100 text-zinc-700 hover:border-amber-400'
              : isDarkTheme
              ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-900/30'
              : 'border-emerald-400 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
          }`}
        >
          {isRadioLocked ? (
            <Lock className="w-3.5 h-3.5 text-amber-500" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          )}
          <Radio className={`w-3.5 h-3.5 ${isDarkTheme ? 'text-emerald-400' : 'text-emerald-700'}`} />
          <span className="font-semibold">Live Radio Streaming Deck</span>
          <ProBadge size="xs" />
        </motion.button>
      </div>

      {/* Modal / Drawer for All Scenarios & Live Radio */}
      {showAllScenarios && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
          <div
            className={`w-full max-w-4xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl border flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300 ${
              isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-300 text-zinc-950 shadow-2xl'
            }`}
          >
            {/* Modal Header with Segmented Navigation */}
            <div
              className={`p-4 sm:p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isDarkTheme ? 'border-zinc-800/80 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-lg font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    Caelix Resonance {modalActiveTab === 'radio' ? 'Streaming Deck' : t.scenarios?.libraryTitle || 'Bibliotheek'}
                  </h3>
                  <ProBadge size="sm" />
                </div>
                <p className={`text-xs mt-0.5 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-700'}`}>
                  {modalActiveTab === 'radio'
                    ? 'Free-to-use radiozenders geoptimaliseerd voor yoga, mindfulness & meditatie'
                    : t.scenarios?.libraryDesc || 'Neuroscience-backed adaptieve soundscapes afgestemd op biologische doelen'}
                </p>
              </div>

              {/* Segmented Switcher & Close */}
              <div className="flex items-center gap-2 self-end sm:self-center max-w-full">
                <div
                  className={`flex p-1 rounded-xl border text-xs overflow-x-auto max-w-full ${
                    isDarkTheme ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-200/70 border-zinc-300'
                  }`}
                >
                  <button
                    onClick={() => setModalActiveTab('soundscapes')}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition cursor-pointer ${
                      modalActiveTab === 'soundscapes'
                        ? isDarkTheme
                          ? 'bg-zinc-800 text-white shadow-sm'
                          : 'bg-white text-zinc-950 shadow-xs'
                        : isDarkTheme
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-zinc-700 hover:text-zinc-950'
                    }`}
                  >
                    Soundscapes
                  </button>
                  <button
                    onClick={() => {
                      if (isProDeckLocked) {
                        onRequestUpgrade?.("De 14 getimede Caelix Scenario's vereisen het Professional pakket.");
                        return;
                      }
                      setModalActiveTab('scenarios');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                      modalActiveTab === 'scenarios'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : isDarkTheme
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-zinc-700 hover:text-zinc-950'
                    }`}
                  >
                    {isProDeckLocked && <Lock className="w-3 h-3 text-amber-500" />}
                    <span>Scenario's (14)</span>
                  </button>
                  <button
                    onClick={() => {
                      if (isProDeckLocked) {
                        onRequestUpgrade?.('De 16 Caelix Opus/FLAC Albums vereisen het Professional pakket.');
                        return;
                      }
                      setModalActiveTab('albums');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                      modalActiveTab === 'albums'
                        ? 'bg-purple-600 text-white shadow-sm'
                        : isDarkTheme
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-zinc-700 hover:text-zinc-950'
                    }`}
                  >
                    {isProDeckLocked && <Lock className="w-3 h-3 text-amber-500" />}
                    <span>Albums (16)</span>
                  </button>
                  <button
                    onClick={() => {
                      if (isRadioLocked) {
                        onRequestUpgrade?.('Live Radio (8 zenders) vereist het Professional pakket.');
                        return;
                      }
                      setModalActiveTab('radio');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap transition flex items-center gap-1.5 cursor-pointer ${
                      modalActiveTab === 'radio'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : isDarkTheme
                        ? 'text-zinc-400 hover:text-white'
                        : 'text-zinc-700 hover:text-zinc-950'
                    }`}
                  >
                    {isRadioLocked ? (
                      <Lock className="w-3 h-3 text-amber-500" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    )}
                    <span>Live Radio</span>
                  </button>
                </div>

                <button
                  id="close-scenarios-modal-btn"
                  onClick={() => setShowAllScenarios(false)}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition shrink-0 cursor-pointer ${
                    isDarkTheme
                      ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white'
                      : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-200 font-bold'
                  }`}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* TAB CONTENT */}
            {modalActiveTab === 'radio' ? (
              <div className="p-4 sm:p-5 overflow-y-auto max-h-[72vh]">
                <RadioChannelsStreamDeck
                  isDarkTheme={isDarkTheme}
                  onFallbackToSoundscape={(s) => {
                    onSelectSoundscape(s);
                    setShowAllScenarios(false);
                  }}
                />
              </div>
            ) : modalActiveTab === 'scenarios' ? (
              <div className="p-4 sm:p-5 overflow-y-auto max-h-[72vh]">
                <CaelixScenariosDeck
                  currentSoundscape={currentSoundscape}
                  onSelectSoundscape={(s) => {
                    onSelectSoundscape(s);
                    setShowAllScenarios(false);
                  }}
                  isDarkTheme={isDarkTheme}
                />
              </div>
            ) : modalActiveTab === 'albums' ? (
              <div className="p-4 sm:p-5 overflow-y-auto max-h-[72vh]">
                <CaelixAlbumPacksDeck
                  currentSoundscape={currentSoundscape}
                  onSelectSoundscape={(s) => {
                    onSelectSoundscape(s);
                    setShowAllScenarios(false);
                  }}
                  isDarkTheme={isDarkTheme}
                />
              </div>
            ) : (
              <>
                {/* Category Filter Pills */}
                <div
                  className={`flex gap-1.5 px-5 py-2.5 overflow-x-auto border-b text-xs no-scrollbar ${
                    isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200 bg-zinc-50/70'
                  }`}
                >
                  {[
                    { id: 'all', label: t.scenarios?.categoryAll || 'Alles' },
                    { id: 'endless', label: 'Endless Soundscapes' },
                    { id: 'exercises', label: 'Exercises' },
                    { id: 'evening', label: 'Ease into the evening' },
                    { id: 'nature', label: 'Natuur' },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id as any)}
                      className={`px-3 py-1 rounded-full whitespace-nowrap border text-xs transition cursor-pointer ${
                        activeCategory === cat.id
                          ? isDarkTheme
                            ? 'bg-white text-zinc-950 font-semibold border-white'
                            : 'bg-zinc-900 text-white font-semibold border-zinc-900'
                          : isDarkTheme
                          ? 'border-zinc-800 text-zinc-400 hover:text-white'
                          : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Scenarios Grid */}
                <div className="p-5 overflow-y-auto space-y-2.5 max-h-[60vh]">
                  {(() => {
                    let filtered = activeSoundscapes;
                    if (activeCategory === 'endless') {
                      filtered = activeSoundscapes.filter(
                        (s) =>
                          ['autoplay', 'deeper_focus', 'focus', 'relax', 'sleep', 'move'].includes(s.id) ||
                          s.id.startsWith('gen_')
                      );
                    } else if (activeCategory === 'exercises') {
                      filtered = activeSoundscapes.filter((s) =>
                        [
                          'focus_boost',
                          'calming_taps',
                          'moving_focus',
                          'anxiety_relief',
                          'active_listening',
                          'body_scan',
                          'instant_calm',
                        ].includes(s.id)
                      );
                    } else if (activeCategory === 'evening') {
                      filtered = activeSoundscapes.filter(
                        (s) =>
                          ['relax', 'wind_down', 'hibernation', 'recovery', 'move', 'sleep', 'rainy_outside'].includes(s.id) ||
                          s.category === 'sleep'
                      );
                    } else if (activeCategory === 'nature') {
                      filtered = activeSoundscapes.filter((s) => s.category === 'nature');
                    }

                    return filtered.map((soundscape) => {
                      const isSelected = currentSoundscape.id === soundscape.id;
                      const catIdx = getCategoryIndex(soundscape);
                      const locked = !subscriptionTierService.isSoundscapeAllowed(soundscape.id, catIdx);
                      const reqTier = subscriptionTierService.getRequiredTierLabelForSoundscape(soundscape.id, catIdx);

                      return (
                        <div
                          key={soundscape.id}
                          id={`scenario-card-${soundscape.id}`}
                          onClick={() => {
                            if (locked) {
                              setShowAllScenarios(false);
                              handleGuardedSelectSoundscape(soundscape, catIdx);
                            } else {
                              onSelectSoundscape(soundscape);
                              setShowAllScenarios(false);
                            }
                          }}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                            locked
                              ? isDarkTheme
                                ? 'bg-zinc-900/25 border-zinc-800/70 opacity-75 hover:border-amber-500/40'
                                : 'bg-zinc-100/70 border-zinc-200 opacity-80 hover:border-amber-400'
                              : isSelected
                              ? isDarkTheme
                                ? 'bg-zinc-900 border-white/60 shadow-lg ring-1 ring-white/30'
                                : 'bg-zinc-100 border-zinc-900 shadow-md ring-1 ring-zinc-900/20'
                              : isDarkTheme
                              ? 'bg-zinc-900/40 border-zinc-800/90 hover:bg-zinc-900 hover:border-zinc-700'
                              : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300'
                          }`}
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center border mt-0.5 shrink-0 ${
                                isSelected
                                  ? isDarkTheme
                                    ? 'bg-white text-zinc-950 border-white'
                                    : 'bg-zinc-900 text-white border-zinc-900'
                                  : isDarkTheme
                                  ? 'bg-zinc-800/80 border-zinc-700 text-zinc-200'
                                  : 'bg-zinc-200 border-zinc-300 text-zinc-900'
                              }`}
                            >
                              {locked ? <Lock className="w-4 h-4 text-amber-500" /> : getSoundscapeIcon(soundscape.id)}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className={`font-bold text-sm ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                                  {getLocalizedName(soundscape)}
                                </h4>
                                <span
                                  className={`text-[10px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                                    isDarkTheme
                                      ? 'bg-zinc-800/60 text-zinc-300 border-zinc-700/50'
                                      : 'bg-zinc-200 text-zinc-900 border-zinc-300'
                                  }`}
                                >
                                  {soundscape.binauralType} ({soundscape.targetFrequency} Hz)
                                </span>
                                {locked ? (
                                  <span
                                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                                      isDarkTheme
                                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                        : 'bg-amber-100 text-amber-950 border-amber-400'
                                    }`}
                                  >
                                    <Lock className="w-2.5 h-2.5" />
                                    {reqTier}
                                  </span>
                                ) : (
                                  !CORE_FREE_IDS.includes(soundscape.id) && <ProBadge size="xs" />
                                )}
                              </div>
                              <p className={`text-xs mt-0.5 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
                                {soundscape.subtitle}
                              </p>
                              <p className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                                {soundscape.description}
                              </p>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {soundscape.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className={`text-[9px] px-2 py-0.5 rounded-full border ${
                                      isDarkTheme
                                        ? 'border-zinc-800 text-zinc-400'
                                        : 'border-zinc-300 bg-white text-zinc-700'
                                    }`}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {locked ? (
                              <span
                                className={`text-xs px-3 py-1.5 rounded-lg border font-semibold ${
                                  isDarkTheme
                                    ? 'border-amber-500/40 text-amber-300 bg-amber-500/10'
                                    : 'border-amber-400 text-amber-950 bg-amber-100'
                                }`}
                              >
                                Ontgrendel
                              </span>
                            ) : isSelected ? (
                              <div
                                className={`w-7 h-7 rounded-full border flex items-center justify-center ${
                                  isPlaying
                                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-500'
                                    : 'bg-amber-500/20 border-amber-500/40 text-amber-500'
                                }`}
                              >
                                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                              </div>
                            ) : (
                              <button
                                className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition cursor-pointer ${
                                  isDarkTheme
                                    ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                                    : 'border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-200'
                                }`}
                              >
                                {t.scenarios?.select || 'Kies'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
