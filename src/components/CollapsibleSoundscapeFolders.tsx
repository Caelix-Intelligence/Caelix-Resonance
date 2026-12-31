import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Compass,
  Headphones,
  Moon,
  Sparkles,
  Zap,
  ChevronDown,
  ChevronUp,
  Folder,
  FolderOpen,
  FolderArchive,
  Layers,
  Download,
  Check,
  Play,
  Music2,
  Radio,
  Search,
  X,
  CheckCircle2,
  HardDrive,
  Volume2,
  Clock,
  Flame,
  Trees,
  Waves,
  Pause,
  Lock,
} from 'lucide-react';
import { Soundscape, GenerativePack } from '../types';
import { SOUNDSCAPES, getAllActiveSoundscapes, CAELIX_SCENARIOS, CaelixScenario } from '../data/soundscapes';
import { CAELIX_ALBUM_PACKS, CaelixAlbumPack } from '../services/caelixAlbumPackService';
import { generativePackService } from '../services/generativePackService';
import { soundEngine } from '../audio/soundEngine';
import { subscriptionTierService } from '../services/subscriptionTierService';
import { ActiveAppAccessMode } from '../types/subscription';
import { ProBadge } from './ProBadge';

interface CollapsibleSoundscapeFoldersProps {
  currentSoundscape: Soundscape;
  onSelectSoundscape: (soundscape: Soundscape, categoryIndexOverride?: number) => void;
  isPlaying?: boolean;
  isDarkTheme: boolean;
  onOpenRadioDeck?: () => void;
  onRequestUpgrade?: (reason: string) => void;
}

export const CollapsibleSoundscapeFolders: React.FC<CollapsibleSoundscapeFoldersProps> = ({
  currentSoundscape,
  onSelectSoundscape,
  isPlaying = false,
  isDarkTheme,
  onOpenRadioDeck,
  onRequestUpgrade,
}) => {
  const [activeSoundscapes, setActiveSoundscapes] = useState<Soundscape[]>(getAllActiveSoundscapes);
  const [searchQuery, setSearchQuery] = useState('');
  const [accessMode, setAccessMode] = useState<ActiveAppAccessMode>(() =>
    subscriptionTierService.getActiveMode()
  );
  
  // Track open state of each category folder
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    relax: false,
    focus: false,
    sleep: false,
    activity: false,
    nature: false,
    solfeggio: false,
    scenarios: false,
    albums: false,
    cached: false,
  });

  // Track cached uninstalled packs
  const [cachedPacks, setCachedPacks] = useState<GenerativePack[]>(() => {
    return generativePackService.getPacks().filter((p) => p.inCache && !p.installedInApp);
  });

  useEffect(() => {
    const handleUpdate = () => {
      setActiveSoundscapes(getAllActiveSoundscapes());
      setCachedPacks(
        generativePackService.getPacks().filter((p) => p.inCache && !p.installedInApp)
      );
    };
    window.addEventListener('caelix-packs-updated', handleUpdate);
    const unsubTier = subscriptionTierService.subscribe((m) => setAccessMode(m));
    return () => {
      window.removeEventListener('caelix-packs-updated', handleUpdate);
      unsubTier();
    };
  }, []);

  const toggleFolder = (folderKey: string) => {
    setOpenFolders((prev) => ({
      ...prev,
      [folderKey]: !prev[folderKey],
    }));
  };

  const handleExpandAll = () => {
    setOpenFolders({
      relax: true,
      focus: true,
      sleep: true,
      activity: true,
      nature: true,
      solfeggio: true,
      scenarios: true,
      albums: true,
      cached: true,
    });
  };

  const handleCollapseAll = () => {
    setOpenFolders({
      relax: false,
      focus: false,
      sleep: false,
      activity: false,
      nature: false,
      solfeggio: false,
      scenarios: false,
      albums: false,
      cached: false,
    });
  };

  // Exclude the 4 core standard soundscapes from category folders so there is no duplicate clutter!
  const nonCoreSoundscapes = useMemo(() => {
    return activeSoundscapes.filter((s) => !['relax', 'focus', 'sleep', 'move'].includes(s.id));
  }, [activeSoundscapes]);

  // Group soundscapes into logical categories
  const relaxItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) =>
        s.category === 'relax' &&
        !(s.tags && s.tags.some((t) => t.toLowerCase().includes('solfeggio') || t.toLowerCase().includes('hz'))) &&
        (searchQuery === '' ||
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const solfeggioItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) =>
        (s.category === 'solfeggio' ||
          (s.tags && s.tags.some((t) => t.toLowerCase().includes('solfeggio') || t.toLowerCase().includes('hz')))) &&
        (searchQuery === '' ||
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const focusItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) => s.category === 'focus' && (searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const sleepItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) => s.category === 'sleep' && (searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const activityItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) => s.category === 'activity' && (searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const natureItems = useMemo(() => {
    return nonCoreSoundscapes.filter(
      (s) => s.category === 'nature' && (searchQuery === '' || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [nonCoreSoundscapes, searchQuery]);

  const scenarioItems = useMemo(() => {
    if (!searchQuery) return CAELIX_SCENARIOS;
    const q = searchQuery.toLowerCase();
    return CAELIX_SCENARIOS.filter((sc) => sc.name.toLowerCase().includes(q) || sc.subtitle.toLowerCase().includes(q));
  }, [searchQuery]);

  const albumItems = useMemo(() => {
    if (!searchQuery) return CAELIX_ALBUM_PACKS;
    const q = searchQuery.toLowerCase();
    return CAELIX_ALBUM_PACKS.filter((a) => a.name.toLowerCase().includes(q) || (a.artist && a.artist.toLowerCase().includes(q)) || a.description.toLowerCase().includes(q));
  }, [searchQuery]);

  const cachedFiltered = useMemo(() => {
    if (!searchQuery) return cachedPacks;
    const q = searchQuery.toLowerCase();
    return cachedPacks.filter((p) => p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q));
  }, [cachedPacks, searchQuery]);

  // Install pack from cache into visible app
  const handleInstallPack = (pack: GenerativePack) => {
    generativePackService.installToApp(pack.id);
    const soundscape = generativePackService.packToSoundscape(pack);
    onSelectSoundscape(soundscape);
    soundEngine.playCue('scenario_start');
  };

  const handleInstallAllCached = () => {
    const ids = cachedPacks.map((p) => p.id);
    generativePackService.bulkInstallToApp(ids);
    soundEngine.playCue('scenario_finish');
  };

  const isProCollectionLocked = accessMode === 'basis' || accessMode === 'standaard';

  // Play a Caelix Scenario
  const handleSelectScenario = (scenario: CaelixScenario) => {
    if (isProCollectionLocked) {
      onRequestUpgrade?.(`Het scenario "${scenario.name}" vereist het Professional pakket.`);
      return;
    }
    const baseSoundscape = SOUNDSCAPES.find((s) => s.id === scenario.soundscapeId) || SOUNDSCAPES[0];
    const customized: Soundscape = {
      ...baseSoundscape,
      id: scenario.id,
      name: scenario.name,
      subtitle: scenario.subtitle,
      description: scenario.description || baseSoundscape.description,
      category: scenario.category,
      defaultDurationMin: scenario.durationMin,
      lottieFile: scenario.lottieFile,
      binauralType: scenario.binauralType || baseSoundscape.binauralType,
      targetFrequency: scenario.targetFrequency || baseSoundscape.targetFrequency,
      baseCarrierFrequency: scenario.baseCarrierFrequency || baseSoundscape.baseCarrierFrequency,
      tempo: scenario.tempo || baseSoundscape.tempo,
      noiseType: scenario.noiseType || baseSoundscape.noiseType,
      tags: [...scenario.tags, 'Caelix Scenario'],
    };
    onSelectSoundscape(customized);
    soundEngine.playCue('scenario_start');
  };

  // Play a Caelix Album
  const handleSelectAlbum = (album: CaelixAlbumPack) => {
    if (isProCollectionLocked) {
      onRequestUpgrade?.(`Het album "${album.name}" vereist het Professional pakket.`);
      return;
    }
    const matching = SOUNDSCAPES.find((s) => s.albumId === album.id);
    if (matching) {
      onSelectSoundscape(matching);
    } else {
      const fallback: Soundscape = {
        id: album.id,
        name: album.name,
        subtitle: album.artist || 'Caelix Dynamic Feature Pack',
        description: album.description,
        category: album.category as any,
        defaultDurationMin: 45,
        isPro: true,
        binauralType: 'alpha',
        targetFrequency: 10,
        baseCarrierFrequency: 216,
        tempo: 68,
        noiseType: 'pink',
        sonyRecommendedANC: 'cancelling',
        tags: ['Caelix Pack', 'Opus Stems'],
        albumId: album.id,
        lottieFile: album.modeLottieFile,
        lottieTapFile: album.modeLottieTapFile,
        hasStemAudio: album.hasOpusAudio,
      };
      onSelectSoundscape(fallback);
    }
    soundEngine.playCue('scenario_start');
  };

  const anyFolderOpen = Object.values(openFolders).some(Boolean);

  return (
    <div id="collapsible-soundscape-folders" className="w-full space-y-3 mt-3">
      {/* Control bar: Search + Expand/Collapse All */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div
          className={`flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition ${
            isDarkTheme ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-800'
          }`}
        >
          <Search className="w-3.5 h-3.5 opacity-50 shrink-0" />
          <input
            type="text"
            placeholder="Zoek in mappen, scenario's en albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent outline-none placeholder:opacity-50 text-xs"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="opacity-50 hover:opacity-100">
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <button
          onClick={anyFolderOpen ? handleCollapseAll : handleExpandAll}
          className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition shrink-0 ${
            isDarkTheme
              ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              : 'border-zinc-300 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900'
          }`}
        >
          {anyFolderOpen ? 'Vouw Alles In' : 'Vouw Alles Uit'}
        </button>
      </div>

      {/* ========================================================
          FOLDER 1: ONTSPANNING & HERSTEL (RELAX)
         ======================================================== */}
      {relaxItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('relax')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Ontspanning & Herstel</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {relaxItems.length} soundscapes
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Verlicht stress, kalmeert het zenuwstelsel & bevordert innerlijke rust
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.relax ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.relax && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {relaxItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 2: FOCUS & CONCENTRATIE (FOCUS)
         ======================================================== */}
      {focusItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('focus')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Diepe Focus & Concentratie</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {focusItems.length} soundscapes
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Bèta- en gammagolven voor productiviteit, studeren & cognitieve flow
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.focus ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.focus && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {focusItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 3: SLAAP & NACHTRUST (SLEEP)
         ======================================================== */}
      {sleepItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('sleep')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Slaap & Nachtrust</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {sleepItems.length} soundscapes
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Deltagolven, zachte akoestiek & regen voor diepe, herstellende slaap
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.sleep ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.sleep && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {sleepItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 4: ENERGIE & BEWEGING (ACTIVITY)
         ======================================================== */}
      {activityItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('activity')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Energie & Beweging</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    {activityItems.length} soundscapes
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Dynamische ritmes & cadansen voor workouts, wandelen & energie
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.activity ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.activity && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {activityItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 5: NATUUR & BIOOM
         ======================================================== */}
      {natureItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('nature')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 shrink-0">
                <Trees className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Natuur & Akoestische Biomes</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20">
                    {natureItems.length} soundscapes
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Organische natuurgeluiden, oceaanbranding, regen en wouden
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.nature ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.nature && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {natureItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 6: SOLFEGGIO & RESONANTIE FREQUENTIES
         ======================================================== */}
      {solfeggioItems.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('solfeggio')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 shrink-0">
                <Waves className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Solfeggio & Resonantie Frequenties</h4>
                  <ProBadge size="xs" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    {solfeggioItems.length} soundscapes
                  </span>
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20">
                    432Hz • 528Hz • 963Hz
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Solfeggio frequentiematrices, celregeneratie, binaural beats & helende resonanties
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.solfeggio ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.solfeggio && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {solfeggioItems.map((s, idx) => (
                  <SoundscapeFolderCard
                    key={s.id}
                    soundscape={s}
                    isSelected={currentSoundscape.id === s.id}
                    isPlaying={isPlaying}
                    onSelect={() => onSelectSoundscape(s, idx)}
                    isDarkTheme={isDarkTheme}
                    categoryIndex={idx}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 6: 14 GETIMEDE CAELIX SCENARIO'S (MET LOTTIE ART)
         ======================================================== */}
      <div
        className={`rounded-2xl border transition-all overflow-hidden ${
          isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
        }`}
      >
        <button
          onClick={() => toggleFolder('scenarios')}
          className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
            isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-sm">Getimede Caelix Scenario's</h4>
                <ProBadge size="xs" />
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  {scenarioItems.length} sessies
                </span>
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Lottie Art
                </span>
              </div>
              <p className="text-[11px] opacity-60 mt-0.5">
                Doelgerichte sessies met wetenschappelijk afgestemde tijdsduren & vector visuals
              </p>
            </div>
          </div>
          <div className="p-1 opacity-60">
            {openFolders.scenarios ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence>
          {openFolders.scenarios && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
              }`}
            >
              {scenarioItems.map((scenario) => {
                const isActive =
                  currentSoundscape.name === scenario.name ||
                  (currentSoundscape.id === scenario.soundscapeId &&
                    currentSoundscape.lottieFile === scenario.lottieFile);
                const isCurrentlyPlaying = isActive && isPlaying;

                return (
                  <div
                    key={scenario.id}
                    onClick={() => handleSelectScenario(scenario)}
                    title={
                      isProCollectionLocked
                        ? 'Vereist het Professional pakket'
                        : isActive
                        ? isCurrentlyPlaying
                          ? 'Klik om te pauzeren'
                          : 'Klik om verder af te spelen waar je gebleven bent'
                        : 'Klik om af te spelen vanaf het begin'
                    }
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isProCollectionLocked
                        ? isDarkTheme
                          ? 'bg-zinc-900/30 border-zinc-800/70 text-zinc-400 opacity-75 hover:border-amber-500/40'
                          : 'bg-zinc-100/70 border-zinc-200 text-zinc-700 opacity-85 hover:border-amber-400'
                        : isActive
                        ? isDarkTheme
                          ? 'bg-purple-950/40 border-purple-500 text-white shadow-md'
                          : 'bg-purple-50 border-purple-500 text-purple-950 shadow-sm'
                        : isDarkTheme
                        ? 'bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-800/80 hover:border-zinc-700'
                        : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-950'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h5 className="font-semibold text-xs truncate">{scenario.name}</h5>
                        {isProCollectionLocked ? (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                              isDarkTheme
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                : 'bg-amber-100 text-amber-950 border-amber-400'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Professional
                          </span>
                        ) : (
                          <ProBadge size="xs" />
                        )}
                        {isActive && !isProCollectionLocked && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isCurrentlyPlaying ? 'bg-purple-400 animate-pulse' : 'bg-amber-400'
                            }`}
                            title={isCurrentlyPlaying ? 'Aan het afspelen' : 'Gepauzeerd'}
                          />
                        )}
                        {isActive && !isProCollectionLocked && (
                          <span
                            className={`text-[8px] font-mono px-1 py-0.2 rounded border ${
                              isCurrentlyPlaying
                                ? isDarkTheme
                                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                                  : 'bg-purple-100 text-purple-950 border-purple-300'
                                : isDarkTheme
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                : 'bg-amber-100 text-amber-950 border-amber-300'
                            }`}
                          >
                            {isCurrentlyPlaying ? 'Speelt' : 'Gepauzeerd'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] opacity-70 truncate mt-0.5">{scenario.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          isDarkTheme
                            ? 'bg-zinc-800/60 text-zinc-300 border-zinc-700/50'
                            : 'bg-zinc-200 text-zinc-900 border-zinc-300'
                        }`}
                      >
                        {scenario.durationMin}m
                      </span>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                          isProCollectionLocked
                            ? isDarkTheme
                              ? 'bg-zinc-800 text-amber-400'
                              : 'bg-amber-100 text-amber-800'
                            : isActive
                            ? isCurrentlyPlaying
                              ? 'bg-purple-500 text-white shadow-sm'
                              : 'bg-amber-500 text-white shadow-sm'
                            : isDarkTheme
                            ? 'bg-zinc-800 text-zinc-300'
                            : 'bg-zinc-200 text-zinc-800'
                        }`}
                      >
                        {isProCollectionLocked ? (
                          <Lock className="w-3 h-3" />
                        ) : isActive && isCurrentlyPlaying ? (
                          <Pause className="w-3 h-3" />
                        ) : (
                          <Play className="w-3 h-3 ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========================================================
          FOLDER 7: GECOMPRIMEERDE OPUS / FLAC STEMS ALBUMS
         ======================================================== */}
      <div
        className={`rounded-2xl border transition-all overflow-hidden ${
          isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
        }`}
      >
        <button
          onClick={() => toggleFolder('albums')}
          className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
            isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
              <FolderArchive className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold text-sm">Gecomprimeerde Opus / FLAC Stems Albums</h4>
                <ProBadge size="xs" />
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  {albumItems.length} albums
                </span>
                <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Opus 48kHz / FLAC
                </span>
              </div>
              <p className="text-[11px] opacity-60 mt-0.5">
                Volledige Caelix multitrack audiobanken met manifest & MIDI-sequenties
              </p>
            </div>
          </div>
          <div className="p-1 opacity-60">
            {openFolders.albums ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        <AnimatePresence>
          {openFolders.albums && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`px-3 pb-3 pt-1 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
              }`}
            >
              {albumItems.map((album) => {
                const isActive = currentSoundscape.albumId === album.id;
                const isCurrentlyPlaying = isActive && isPlaying;

                return (
                  <div
                    key={album.id}
                    onClick={() => handleSelectAlbum(album)}
                    title={
                      isProCollectionLocked
                        ? 'Vereist het Professional pakket'
                        : isActive
                        ? isCurrentlyPlaying
                          ? 'Klik om te pauzeren'
                          : 'Klik om verder af te spelen waar je gebleven bent'
                        : 'Klik om af te spelen vanaf het begin'
                    }
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isProCollectionLocked
                        ? isDarkTheme
                          ? 'bg-zinc-900/30 border-zinc-800/70 text-zinc-400 opacity-75 hover:border-amber-500/40'
                          : 'bg-zinc-100/70 border-zinc-200 text-zinc-700 opacity-85 hover:border-amber-400'
                        : isActive
                        ? isDarkTheme
                          ? 'bg-rose-950/40 border-rose-500 text-white shadow-md'
                          : 'bg-rose-50 border-rose-500 text-rose-950 shadow-sm'
                        : isDarkTheme
                        ? 'bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-800/80 hover:border-zinc-700'
                        : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-950'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h5 className="font-semibold text-xs truncate">{album.name}</h5>
                        {isProCollectionLocked ? (
                          <span
                            className={`inline-flex items-center gap-0.5 text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                              isDarkTheme
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                : 'bg-amber-100 text-amber-950 border-amber-400'
                            }`}
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Professional
                          </span>
                        ) : (
                          <ProBadge size="xs" />
                        )}
                        {isActive && !isProCollectionLocked && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isCurrentlyPlaying ? 'bg-rose-400 animate-pulse' : 'bg-amber-400'
                            }`}
                            title={isCurrentlyPlaying ? 'Aan het afspelen' : 'Gepauzeerd'}
                          />
                        )}
                        {isActive && !isProCollectionLocked && (
                          <span
                            className={`text-[8px] font-mono px-1 py-0.2 rounded border ${
                              isCurrentlyPlaying
                                ? isDarkTheme
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                  : 'bg-rose-100 text-rose-950 border-rose-300'
                                : isDarkTheme
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                : 'bg-amber-100 text-amber-950 border-amber-300'
                            }`}
                          >
                            {isCurrentlyPlaying ? 'Speelt' : 'Gepauzeerd'}
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] opacity-70 truncate mt-0.5">
                        {album.artist || album.description}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[9px] font-mono">
                        <span
                          className={`px-1.5 py-0.2 rounded border ${
                            isDarkTheme
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-emerald-50 text-emerald-900 border-emerald-300'
                          }`}
                        >
                          Opus VBR
                        </span>
                        <span className="opacity-50">•</span>
                        <span className="opacity-75">{album.sizeMB} MB</span>
                        {album.midiCount > 0 && (
                          <>
                            <span className="opacity-50">•</span>
                            <span className={isDarkTheme ? 'text-amber-400/90' : 'text-amber-800 font-semibold'}>
                              {album.midiCount} MIDI
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                          isProCollectionLocked
                            ? isDarkTheme
                              ? 'bg-zinc-800 text-amber-400'
                              : 'bg-amber-100 text-amber-800'
                            : isActive
                            ? isCurrentlyPlaying
                              ? 'bg-rose-500 text-white shadow-sm'
                              : 'bg-amber-500 text-white shadow-sm'
                            : isDarkTheme
                            ? 'bg-zinc-800 text-zinc-300'
                            : 'bg-zinc-200 text-zinc-800'
                        }`}
                      >
                        {isProCollectionLocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : isActive && isCurrentlyPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========================================================
          FOLDER 8: IN CACHE (KLAAR VOOR INSTALLATIE)
         ======================================================== */}
      {cachedFiltered.length > 0 && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={() => toggleFolder('cached')}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shrink-0">
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-sm">In Cache (Klaar voor Installatie)</h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    {cachedFiltered.length} beschikbaar
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Lokaal in browsercache aanwezig • 1-klik toevoegen aan je actieve bibliotheek
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              {openFolders.cached ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          <AnimatePresence>
            {openFolders.cached && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className={`px-3 pb-3 pt-1 border-t space-y-2 ${
                  isDarkTheme ? 'border-zinc-800/40' : 'border-zinc-200'
                }`}
              >
                {/* Bulk Install Action */}
                <div className="flex items-center justify-between p-2 rounded-xl bg-cyan-500/5 border border-cyan-500/20 text-xs">
                  <span className="text-[11px] opacity-75">
                    Totaal: {cachedFiltered.reduce((acc, p) => acc + p.sizeMB, 0).toFixed(1)} MB in cache
                  </span>
                  <button
                    onClick={handleInstallAllCached}
                    className="px-3 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold text-[11px] flex items-center gap-1 transition shadow-sm"
                  >
                    <Download className="w-3 h-3" />
                    Installeer Alles ({cachedFiltered.length})
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {cachedFiltered.map((pack) => (
                    <div
                      key={pack.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        isDarkTheme ? 'bg-zinc-900/60 border-zinc-800' : 'bg-zinc-50 border-zinc-200'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <h5 className="font-semibold text-xs truncate">{pack.name}</h5>
                        <p className="text-[10px] opacity-60 truncate mt-0.5">{pack.subtitle}</p>
                        <div className="flex items-center gap-1.5 mt-1 text-[9px] font-mono opacity-65">
                          <span>{pack.sizeMB} MB</span>
                          <span>•</span>
                          <span>{pack.category}</span>
                          <span>•</span>
                          <span>{pack.binauralType} ({pack.targetFrequency}Hz)</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleInstallPack(pack)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition shrink-0 ${
                          isDarkTheme
                            ? 'bg-cyan-500/20 hover:bg-cyan-500 text-cyan-300 hover:text-zinc-950 border border-cyan-500/40'
                            : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                        }`}
                      >
                        <Download className="w-3 h-3" />
                        Installeer
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ========================================================
          FOLDER 9: LIVE RADIO & STREAMING DECK
         ======================================================== */}
      {onOpenRadioDeck && (
        <div
          className={`rounded-2xl border transition-all overflow-hidden ${
            isDarkTheme ? 'bg-zinc-900/50 border-zinc-800/90' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <button
            onClick={onOpenRadioDeck}
            className={`w-full px-4 py-3 flex items-center justify-between text-left transition ${
              isDarkTheme ? 'hover:bg-zinc-800/40' : 'hover:bg-zinc-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-sm">Live Radio & Streaming Deck</h4>
                  <ProBadge size="xs" />
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Live 24/7
                  </span>
                </div>
                <p className="text-[11px] opacity-60 mt-0.5">
                  Free-to-use radiozenders geoptimaliseerd voor yoga, mindfulness & meditatie
                </p>
              </div>
            </div>
            <div className="p-1 opacity-60">
              <Play className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
};

// Reusable Soundscape Card inside folder
interface SoundscapeFolderCardProps {
  soundscape: Soundscape;
  isSelected: boolean;
  isPlaying?: boolean;
  onSelect: () => void;
  isDarkTheme: boolean;
  categoryIndex?: number;
}

const SoundscapeFolderCard: React.FC<SoundscapeFolderCardProps> = ({
  soundscape,
  isSelected,
  isPlaying = false,
  onSelect,
  isDarkTheme,
  categoryIndex = 0,
}) => {
  const isCurrentlyPlaying = isSelected && isPlaying;
  const isLocked = !subscriptionTierService.isSoundscapeAllowed(soundscape.id, categoryIndex);
  const reqTier = subscriptionTierService.getRequiredTierLabelForSoundscape(soundscape.id, categoryIndex);

  return (
    <div
      onClick={onSelect}
      title={
        isLocked
          ? `Vergrendeld — vereist ${reqTier}`
          : isSelected
          ? isCurrentlyPlaying
            ? 'Klik om te pauzeren'
            : 'Klik om verder af te spelen waar je gebleven bent'
          : 'Klik om af te spelen vanaf het begin'
      }
      className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
        isLocked
          ? isDarkTheme
            ? 'bg-zinc-900/30 border-zinc-800/70 text-zinc-400 opacity-75 hover:border-amber-500/40'
            : 'bg-zinc-100/70 border-zinc-200 text-zinc-700 opacity-85 hover:border-amber-400'
          : isSelected
          ? isDarkTheme
            ? 'bg-white/10 border-white text-white shadow-md ring-1 ring-white/20'
            : 'bg-zinc-900 text-white border-zinc-900 shadow-md'
          : isDarkTheme
          ? 'bg-zinc-900/60 border-zinc-800/80 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-200'
          : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 hover:border-zinc-300 text-zinc-950'
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h5 className="font-semibold text-xs truncate">{soundscape.name}</h5>
          {isLocked ? (
            <span
              className={`inline-flex items-center gap-0.5 text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                isDarkTheme
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-amber-100 text-amber-950 border-amber-400'
              }`}
            >
              <Lock className="w-2.5 h-2.5" />
              {reqTier}
            </span>
          ) : (
            !['relax', 'focus', 'sleep', 'move'].includes(soundscape.id) && <ProBadge size="xs" />
          )}
          {isSelected && !isLocked && (
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isCurrentlyPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
              title={isCurrentlyPlaying ? 'Aan het afspelen' : 'Gepauzeerd'}
            />
          )}
          {isSelected && !isLocked && (
            <span
              className={`text-[8px] font-mono px-1 py-0.2 rounded border ${
                isCurrentlyPlaying
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
            >
              {isCurrentlyPlaying ? 'Speelt' : 'Gepauzeerd'}
            </span>
          )}
          {soundscape.hasStemAudio && (
            <span
              className={`text-[8px] font-mono uppercase px-1 py-0.2 rounded border ${
                isDarkTheme
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'bg-purple-100 text-purple-950 border-purple-300'
              }`}
            >
              Stems
            </span>
          )}
        </div>
        <p className="text-[10px] opacity-70 truncate mt-0.5">{soundscape.subtitle}</p>
        <div className="flex items-center gap-1.5 mt-1 text-[9px] font-mono opacity-70">
          <span>
            {soundscape.binauralType} ({soundscape.targetFrequency}Hz)
          </span>
          <span>•</span>
          <span>{soundscape.noiseType} ruis</span>
        </div>
      </div>
      <div className="shrink-0">
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
            isLocked
              ? isDarkTheme
                ? 'bg-zinc-800 text-amber-400'
                : 'bg-amber-100 text-amber-800'
              : isSelected
              ? isCurrentlyPlaying
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'bg-amber-500 text-white shadow-sm'
              : isDarkTheme
              ? 'bg-zinc-800 text-zinc-300'
              : 'bg-zinc-200 text-zinc-800'
          }`}
        >
          {isLocked ? (
            <Lock className="w-3 h-3" />
          ) : isSelected && isCurrentlyPlaying ? (
            <Pause className="w-3 h-3" />
          ) : (
            <Play className="w-3 h-3 ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
};
