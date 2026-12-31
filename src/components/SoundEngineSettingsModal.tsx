import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Battery,
  BatteryCharging,
  Bike,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Copy,
  Ear,
  FileText,
  Headphones,
  HeartHandshake,
  Layers,
  Leaf,
  Mail,
  MessageSquare,
  Mic,
  Moon,
  Music,
  Palette,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { sensorPollingService } from '../services/sensorPollingService';
import { AppTheme, SensorPollingStatus, SoundEngineMixer, VisualGeometry } from '../types';
import { useTranslation } from '../i18n/LanguageContext';
import { ProBadge } from './ProBadge';

interface SoundEngineSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  mixer: SoundEngineMixer;
  onUpdateMixer: (updates: Partial<SoundEngineMixer>) => void;
  geometry: VisualGeometry;
  onSelectGeometry: (geom: VisualGeometry) => void;
  theme: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  isDarkTheme: boolean;
  batterySaver?: boolean;
  onToggleBatterySaver?: (enabled: boolean) => void;
  initialTab?: 'audio' | 'instruments';
}

export const SoundEngineSettingsModal: React.FC<SoundEngineSettingsModalProps> = ({
  isOpen,
  onClose,
  mixer,
  onUpdateMixer,
  geometry,
  onSelectGeometry,
  theme,
  onSelectTheme,
  isDarkTheme,
  batterySaver = false,
  onToggleBatterySaver,
  initialTab = 'audio',
}) => {
  const { t } = useTranslation();
  const [pollingStatus, setPollingStatus] = useState<SensorPollingStatus>(() =>
    sensorPollingService.getStatus()
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'audio' | 'instruments'>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setSettingsTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const unsub = sensorPollingService.subscribeStatus((st) => setPollingStatus(st));
    return unsub;
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div
        className={`w-full max-w-xl rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              settingsTab === 'instruments'
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white'
            }`}>
              {settingsTab === 'instruments' ? (
                <Music className="w-5 h-5" />
              ) : (
                <Sliders className="w-5 h-5 text-zinc-900 dark:text-zinc-200" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">
                  {settingsTab === 'instruments'
                    ? (t.soundEngine?.modalTitleInstruments || 'Caelix Instrumenten & Stemmen Mixer')
                    : (t.soundEngine?.modalTitleAudio || 'Pro Audio & Visuele Instellingen')}
                </h3>
                <ProBadge size="xs" />
              </div>
              <p className="text-xs opacity-60">
                {settingsTab === 'instruments'
                  ? (t.soundEngine?.modalSubtitleInstruments || 'Realtime FM-synthese, akoestische strijkers, beats & 8D vocalen')
                  : (t.soundEngine?.modalSubtitleAudio || 'Stemming, volumelagen, binaurale mix & batterijbeheer')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
            title={t.common?.close || 'Sluiten'}
          >
            ✕
          </button>
        </div>

        {/* Tabs Switcher */}
        <div className="px-5 pt-3 pb-2 border-b border-zinc-200 dark:border-zinc-800/60 bg-zinc-50 dark:bg-zinc-900/30 flex gap-2">
          <button
            type="button"
            onClick={() => setSettingsTab('audio')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              settingsTab === 'audio'
                ? isDarkTheme
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-950 dark:text-white border border-zinc-300 dark:border-zinc-700 shadow-sm'
                  : 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border border-zinc-300 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800/40'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{t.soundEngine?.tabMixer || 'Mixer'}</span>
          </button>
          <button
            type="button"
            onClick={() => setSettingsTab('instruments')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 ${
              settingsTab === 'instruments'
                ? isDarkTheme
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border border-indigo-500/50 shadow-sm'
                  : 'bg-indigo-50 text-indigo-900 border border-indigo-300 shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800/40'
            }`}
          >
            <Music className="w-3.5 h-3.5 text-indigo-400" />
            <span>{t.soundEngine?.tabInstruments || 'Instrumenten & Beats'}</span>
            <ProBadge size="xs" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* TAB 1: AUDIO & VISUALS */}
          {settingsTab === 'audio' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* 0. BATTERY SAVER TOGGLE (ECO & BACKGROUND OPTIMIZATION) */}
              <div
                id="battery-saver-settings-card"
                className={`p-4 rounded-2xl border transition-all duration-300 ${
                  batterySaver
                    ? isDarkTheme
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500/40 text-zinc-950 dark:text-white'
                      : 'bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-sm'
                    : isDarkTheme
                    ? 'bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-white'
                    : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                }`}
              >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border transition ${
                    batterySaver
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      : isDarkTheme
                      ? 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                      : 'bg-zinc-200 border-zinc-300 text-zinc-600'
                  }`}
                >
                  {batterySaver ? (
                    <Leaf className="w-5 h-5 text-emerald-400 animate-pulse" />
                  ) : (
                    <Battery className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">
                      {t.soundEngine?.batterySaverTitle || 'Batterijbesparing / Battery Saver'}
                    </span>
                    <ProBadge size="xs" />
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${
                        batterySaver
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      {batterySaver
                        ? (t.soundEngine?.batterySaverActive || 'Actief (Eco)')
                        : (t.soundEngine?.batterySaverDisabled || 'Uit (60 FPS)')}
                    </span>
                  </div>
                  <p className="text-xs opacity-70 mt-0.5">
                    {batterySaver
                      ? (t.soundEngine?.batterySaverActiveDesc || 'Schakelt 60 FPS visualizer uit & verlaagt achtergrond sensorpolling')
                      : (t.soundEngine?.batterySaverDisabledDesc || 'Schakelt 60 FPS visualizer uit & verlaagt achtergrond sensorpolling')}
                  </p>
                </div>
              </div>

              {/* Custom Accessible Toggle Switch */}
              <button
                id="battery-saver-toggle-button"
                type="button"
                role="switch"
                aria-checked={batterySaver}
                onClick={() => onToggleBatterySaver?.(!batterySaver)}
                className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                  batterySaver ? 'bg-emerald-500' : isDarkTheme ? 'bg-zinc-700' : 'bg-zinc-300'
                }`}
                title={batterySaver ? (t.soundEngine?.toggleOff || 'Schakel Batterijbesparing uit') : (t.soundEngine?.toggleOn || 'Schakel Batterijbesparing in')}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    batterySaver ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Active Telemetry & Frequency Details */}
            <div className="mt-3.5 pt-3 border-t border-zinc-200 dark:border-zinc-800/60 grid grid-cols-2 gap-2 text-[11px]">
              <div
                className={`p-2.5 rounded-xl border ${
                  isDarkTheme ? 'bg-zinc-900/60 border-zinc-800/80' : 'bg-white border-zinc-200'
                }`}
              >
                <span className="opacity-60 block text-[10px] uppercase font-semibold">
                  {t.soundEngine?.visualizerRendering || 'Visualizer Rendering:'}
                </span>
                <span
                  className={`font-mono font-medium block mt-0.5 ${
                    batterySaver ? 'text-emerald-400' : 'text-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {batterySaver ? (t.soundEngine?.fpsEco || '0 FPS (Statisch / 0% GPU)') : (t.soundEngine?.fpsNormal || '60/120 FPS Realtime')}
                </span>
                <span className="text-[10px] opacity-60 block mt-0.5">
                  {batterySaver ? (t.soundEngine?.fpsEcoDesc || 'Geen CPU/GPU belasting') : (t.soundEngine?.fpsNormalDesc || 'Vloeiende vloeistof-animatie')}
                </span>
              </div>
              <div
                className={`p-2.5 rounded-xl border ${
                  isDarkTheme ? 'bg-zinc-900/60 border-zinc-800/80' : 'bg-white border-zinc-200'
                }`}
              >
                <span className="opacity-60 block text-[10px] uppercase font-semibold">
                  {t.soundEngine?.backgroundSensors || 'Achtergrond Sensoren:'}
                </span>
                <span
                  className={`font-mono font-medium block mt-0.5 ${
                    batterySaver ? 'text-emerald-400' : 'text-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {batterySaver ? (t.soundEngine?.sensorsEco || 'Elke 5m (Bio) / 10m (GPS)') : (t.soundEngine?.sensorsNormal || 'Elke 45s (Bio) / 90s (GPS)')}
                </span>
                <span className="text-[10px] opacity-60 block mt-0.5">
                  {batterySaver ? (t.soundEngine?.sensorsEcoDesc || 'Achtergrond GPS gepauzeerd') : (t.soundEngine?.sensorsNormalDesc || 'Periodieke peiling')}
                </span>
              </div>
            </div>

            <div className="mt-2.5 text-[11px] opacity-70 leading-relaxed flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">✓</span>
              <span>
                {batterySaver
                  ? (t.soundEngine?.batteryTipEco || 'Aanbevolen bij lange shifts, mobiel gebruik in je broekzak en vergrendeld scherm.')
                  : (t.soundEngine?.batteryTipNormal || 'Schakel in om batterij te sparen bij langdurig achtergrondgebruik.')}
              </span>
            </div>
          </div>

          {/* 1. TUNING FREQUENCY */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-70 block">
                {t.soundEngine?.tuningFrequency || 'Harmonische Stemfrequentie'}
              </label>
              <ProBadge size="xs" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { hz: 432, name: '432 Hz', desc: t.soundEngine?.tuning432Desc || 'Pythagoreïsch & Natuur' },
                { hz: 440, name: '440 Hz', desc: t.soundEngine?.tuning440Desc || 'Concert Standaard' },
                { hz: 528, name: '528 Hz', desc: t.soundEngine?.tuning528Desc || 'Solfeggio Transformatie' },
              ].map((t) => (
                <button
                  key={t.hz}
                  onClick={() => onUpdateMixer({ soundTuningHz: t.hz as 432 | 440 | 528 })}
                  className={`p-3 rounded-2xl border text-center transition ${
                    mixer.soundTuningHz === t.hz
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <span className="block font-mono text-sm">{t.name}</span>
                  <span className="text-[10px] opacity-70 block mt-0.5">{t.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 2. LAYER MIXER */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider opacity-70 block">
                  {t.soundEngine?.layerMixer || 'Akoestische Laag-Mixer'}
                </label>
                <ProBadge size="xs" />
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateMixer({
                    masterVolume: 0.85,
                    binauralBeatVolume: 0.22,
                    harmonicDroneVolume: 0.20,
                    melodicChimeVolume: 0.45,
                    proceduralNoiseVolume: 0.18,
                    subBassVolume: 0.30,
                    spatialStereoWidth: 0.65,
                    soundTuningHz: 432,
                  })
                }
                className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-1 rounded-full"
                title={t.soundEngine?.resetStudio || 'Herstel Studio Balans'}
              >
                <RefreshCw className="w-3 h-3" />
                <span>{t.soundEngine?.resetStudio || 'Herstel Studio Balans'}</span>
              </button>
            </div>

            {/* Master Volume */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5 font-medium">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{t.soundEngine?.masterVolume || 'Master Uitvoervolume'}</span>
                </span>
                <span className="font-mono">{Math.round(mixer.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={mixer.masterVolume}
                onChange={(e) => onUpdateMixer({ masterVolume: parseFloat(e.target.value) })}
                className="w-full accent-zinc-900 dark:accent-white bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Binaural Beat Volume */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{t.soundEngine?.binauralBeats || 'Binaurale Beats (Hersengolfstimulatie)'}</span>
                </span>
                <span className="font-mono">{Math.round(mixer.binauralBeatVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={mixer.binauralBeatVolume}
                onChange={(e) => onUpdateMixer({ binauralBeatVolume: parseFloat(e.target.value) })}
                className="w-full accent-indigo-400 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Harmonic Drone */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t.soundEngine?.musicalHarmonies || 'Harmonische Drones & Boventonen'}</span>
                </span>
                <span className="font-mono">{Math.round(mixer.harmonicDroneVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={mixer.harmonicDroneVolume}
                onChange={(e) => onUpdateMixer({ harmonicDroneVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-400 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Melodic Chimes */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t.soundEngine?.soundLayers || 'Generatieve Pentatonische Klokken'}</span>
                </span>
                <span className="font-mono">{Math.round(mixer.melodicChimeVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={mixer.melodicChimeVolume}
                onChange={(e) => onUpdateMixer({ melodicChimeVolume: parseFloat(e.target.value) })}
                className="w-full accent-emerald-400 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Procedural Noise */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-rose-400" />
                  <span>{t.soundEngine?.naturalAtmosphere || 'Natuur- & Kleurruis (Pink / Brown / Regen)'}</span>
                </span>
                <span className="font-mono">{Math.round(mixer.proceduralNoiseVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={mixer.proceduralNoiseVolume}
                onChange={(e) => onUpdateMixer({ proceduralNoiseVolume: parseFloat(e.target.value) })}
                className="w-full accent-rose-400 bg-zinc-200 dark:bg-zinc-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>

            {/* Studio Reference Info Box */}
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
              <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-400" />
              <div>
                <span className="font-semibold text-emerald-800 dark:text-emerald-200">Caelix Akoestische Stems:</span> Standard 20-30% volume balance for organic immersion.
              </div>
            </div>
          </div>

          {/* 3. VISUALIZER GEOMETRY */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-70 block">
                {t.soundEngine?.visualizerTheme || 'Caelix Visuele Geometrie'}
              </label>
              <ProBadge size="xs" />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'pentagon', label: 'Caelix Pentagon' },
                { id: 'circadian_orbit', label: 'Circadiane Baan' },
                { id: 'soundwave', label: 'Klankhorizon' },
                { id: 'sacred_mesh', label: 'Heilige Geometrie' },
                { id: 'minimal_pulse', label: 'Minimale Puls' },
              ].map((g) => (
                <button
                  key={g.id}
                  onClick={() => onSelectGeometry(g.id as VisualGeometry)}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    geometry === g.id
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 opacity-70'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* CONTACT, FEEDBACK & PRIVACY GARANTIE */}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800/60 space-y-2.5">
            <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{t.soundEngine?.systemActive || 'Privacy-Garantie & Lokale Opslag'}</span>
              </div>
              <p className="text-[11px] text-zinc-800 dark:text-zinc-300 leading-relaxed">
                Alles wat Caelix Resonance meet blijft 100% lokaal op je telefoon. Er worden geen gegevens verzonden naar clouds of je werkgever. De microfoon analyseert louter omgevingsruis en is niet ontworpen voor spraak.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-semibold text-zinc-950 dark:text-white block">
                      {t.soundEngine?.supportContact || 'Vragen, Suggesties of Feedback?'}
                    </span>
                    <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
                      {t.soundEngine?.supportDesc || 'Direct contact met Pascal van Wijk'}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-500/30">
                  Caelix Intelligence
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 text-[11px]">
                <div className="flex flex-col">
                  <span className="font-mono text-zinc-900 dark:text-zinc-200 select-all font-semibold">caelixintel@gmail.com</span>
                  <span className="text-[10px] text-zinc-600 dark:text-zinc-400">t.a.v. Pascal van Wijk</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText('caelixintel@gmail.com');
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[10px] font-medium transition flex items-center gap-1 text-zinc-800 dark:text-zinc-300"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">{t.soundEngine?.emailCopied || 'Gekopieerd'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Kopieer</span>
                      </>
                    )}
                  </button>
                  <a
                    href="mailto:caelixintel@gmail.com?subject=Caelix%20Resonance%20Feedback%20%26%20Vragen%20(t.a.v.%20Pascal%20van%20Wijk)"
                    className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 text-[10px] font-bold transition flex items-center gap-1"
                  >
                    <Mail className="w-3 h-3" />
                    <span>E-mail</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Einde TAB 1: AUDIO & VISUALS */}
          </div>
          )}

          {/* TAB 2: CAELIX INSTRUMENTEN, FM SYNTHS, VIOOL, BEATS & VOCALEN */}
          {settingsTab === 'instruments' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* Scientific Header Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 dark:from-indigo-950/40 via-purple-50 dark:via-purple-950/30 to-zinc-100 dark:to-zinc-900 border border-indigo-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 flex items-center justify-center">
                      <Music className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-zinc-950 dark:text-white flex items-center gap-1.5">
                        <span>Caelix Multi-Instrumentale Neuro-Engine</span>
                        <ProBadge size="xs" />
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-800 dark:text-indigo-200 border border-indigo-500/40 font-mono">
                          DSP Core
                        </span>
                      </h4>
                      <p className="text-[11px] text-zinc-800 dark:text-zinc-300">
                        Realtime akoestische synthese & fysieke modellering (geen gigabyte audiobestanden)
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-zinc-800 dark:text-zinc-300 leading-relaxed pt-1 border-t border-indigo-500/20">
                  Aangedreven door de geavanceerde akoestische engine van Caelix Intelligence 
                  genereert deze DSP-module realtime FM-klanken, organische beats, akoestische vioolresonanties en 8D-vocalen, 
                  wetenschappelijk afgestemd op je hersengolven en circadiaans ritme.
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    FM Rhodes 1:2
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    Viool Hout 280 Hz
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    808 Sub-Kick
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    8D Vocal Formants
                  </span>
                </div>
              </div>

              {/* Quick Preset Buttons */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 block px-1">
                  Snelle Artist Presets
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMixer({
                        isFmEnabled: true,
                        fmSynthVolume: 0.65,
                        isStringsEnabled: true,
                        acousticStringsVolume: 0.6,
                        isBeatsEnabled: false,
                        isVocalsEnabled: true,
                        vocalsVolume: 0.5,
                      });
                    }}
                    className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:border-indigo-500/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/50 transition text-left"
                  >
                    <div className="text-[11px] font-bold text-indigo-800 dark:text-indigo-300">James Blake</div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400">Rhodes & Viool</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMixer({
                        isFmEnabled: true,
                        fmSynthVolume: 0.5,
                        isStringsEnabled: false,
                        isBeatsEnabled: true,
                        drumsBeatsVolume: 0.55,
                        beatsBpm: 75,
                        isVocalsEnabled: false,
                      });
                    }}
                    className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:border-indigo-500/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/50 transition text-left"
                  >
                    <div className="text-[11px] font-bold text-amber-900 dark:text-amber-300">Plastikman</div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400">FM Beats & Sub</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMixer({
                        isFmEnabled: true,
                        fmSynthVolume: 0.45,
                        isStringsEnabled: true,
                        acousticStringsVolume: 0.4,
                        isBeatsEnabled: false,
                        isVocalsEnabled: true,
                        vocalsVolume: 0.7,
                      });
                    }}
                    className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:border-indigo-500/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/50 transition text-left"
                  >
                    <div className="text-[11px] font-bold text-pink-800 dark:text-pink-300">Grimes Lullaby</div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400">8D Vocalen & Bells</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateMixer({
                        isFmEnabled: false,
                        isStringsEnabled: true,
                        acousticStringsVolume: 0.85,
                        isBeatsEnabled: false,
                        isVocalsEnabled: false,
                        soundTuningHz: 432,
                      });
                    }}
                    className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:border-indigo-500/50 hover:bg-zinc-200 dark:hover:bg-zinc-800/50 transition text-left"
                  >
                    <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">Vioolsanctuarium</div>
                    <div className="text-[10px] text-zinc-600 dark:text-zinc-400">Puur Strijkers 432Hz</div>
                  </button>
                </div>
              </div>

              {/* 1. FM SYNTHESIZER CARD */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
                      <Music className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-zinc-950 dark:text-white flex items-center gap-2">
                        <span>FM Synthesizer (Rhodes & Bell Chimes)</span>
                        <span className="text-[10px] font-mono text-purple-800 dark:text-purple-300 px-1.5 py-0.2 rounded bg-purple-500/20">
                          DX7 / FM 2-Op
                        </span>
                      </h5>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Warme elektrische pianotonen, harmonische arpeggio's en metallic tines
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateMixer({ isFmEnabled: !mixer.isFmEnabled })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition border ${
                      mixer.isFmEnabled
                        ? 'bg-purple-500/25 border-purple-500/50 text-purple-800 dark:text-purple-200'
                        : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mixer.isFmEnabled ? 'Aan' : 'Uit'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                    <span>FM Volume</span>
                    <span className="font-mono text-zinc-950 dark:text-white">{Math.round(mixer.fmSynthVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    disabled={!mixer.isFmEnabled}
                    value={mixer.fmSynthVolume}
                    onChange={(e) => onUpdateMixer({ fmSynthVolume: parseFloat(e.target.value) })}
                    className="w-full accent-purple-400 bg-zinc-200 dark:bg-zinc-800 rounded-lg h-2"
                  />
                </div>
              </div>

              {/* 2. ACOUSTIC STRINGS & VIOLIN CARD */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-zinc-950 dark:text-white flex items-center gap-2">
                        <span>Akoestische Strijkers & Viool (Fysieke Modellering)</span>
                        <span className="text-[10px] font-mono text-amber-900 dark:text-amber-300 px-1.5 py-0.2 rounded bg-amber-500/20">
                          Hout Formant
                        </span>
                      </h5>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Bowed viool & cello met natuurlijke kastresonanties (280 Hz B1) en menselijk vibrato
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateMixer({ isStringsEnabled: !mixer.isStringsEnabled })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition border ${
                      mixer.isStringsEnabled
                        ? 'bg-amber-500/25 border-amber-500/50 text-amber-900 dark:text-amber-200'
                        : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mixer.isStringsEnabled ? 'Aan' : 'Uit'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                    <span>Strijkers & Viool Volume</span>
                    <span className="font-mono text-zinc-950 dark:text-white">{Math.round(mixer.acousticStringsVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    disabled={!mixer.isStringsEnabled}
                    value={mixer.acousticStringsVolume}
                    onChange={(e) => onUpdateMixer({ acousticStringsVolume: parseFloat(e.target.value) })}
                    className="w-full accent-amber-400 bg-zinc-200 dark:bg-zinc-800 rounded-lg h-2"
                  />
                </div>
              </div>

              {/* 3. NEURO-DRUMS & BEATS CARD */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-zinc-950 dark:text-white flex items-center gap-2">
                        <span>Neuro Rhythmic Beats & Drums (Percussie)</span>
                        <span className="text-[10px] font-mono text-rose-800 dark:text-rose-300 px-1.5 py-0.2 rounded bg-rose-500/20">
                          808 / Shaker
                        </span>
                      </h5>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        808 sub-kick, zachte organische shaker en ritmische hartslag-synchronisatie
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateMixer({ isBeatsEnabled: !mixer.isBeatsEnabled })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition border ${
                      mixer.isBeatsEnabled
                        ? 'bg-rose-500/25 border-rose-500/50 text-rose-800 dark:text-rose-200'
                        : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mixer.isBeatsEnabled ? 'Aan' : 'Uit'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span>Beats Volume</span>
                      <span className="font-mono text-zinc-950 dark:text-white">{Math.round(mixer.drumsBeatsVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      disabled={!mixer.isBeatsEnabled}
                      value={mixer.drumsBeatsVolume}
                      onChange={(e) => onUpdateMixer({ drumsBeatsVolume: parseFloat(e.target.value) })}
                      className="w-full accent-rose-400 bg-zinc-200 dark:bg-zinc-800 rounded-lg h-2"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span>Tempo (BPM / Hartslag)</span>
                      <span className="font-mono text-zinc-950 dark:text-white">{mixer.beatsBpm} BPM</span>
                    </div>
                    <input
                      type="range"
                      min="45"
                      max="135"
                      step="1"
                      disabled={!mixer.isBeatsEnabled}
                      value={mixer.beatsBpm}
                      onChange={(e) => onUpdateMixer({ beatsBpm: parseInt(e.target.value, 10) })}
                      className="w-full accent-rose-400 bg-zinc-200 dark:bg-zinc-800 rounded-lg h-2"
                    />
                  </div>
                </div>
              </div>

              {/* 4. 8D VOCAL FORMANT TEXTURES CARD */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
                      <Mic className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-zinc-950 dark:text-white flex items-center gap-2">
                        <span>8D Human Formant Vocalen (Koor & Shimmers)</span>
                        <span className="text-[10px] font-mono text-pink-800 dark:text-pink-300 px-1.5 py-0.2 rounded bg-pink-500/20">
                          Vocal Tract 8D
                        </span>
                      </h5>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Menselijke klinkervocalen ('Ah', 'Oh', 'Mm') met bilaterale ruimtelijke 8D-rotatie
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onUpdateMixer({ isVocalsEnabled: !mixer.isVocalsEnabled })}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition border ${
                      mixer.isVocalsEnabled
                        ? 'bg-pink-500/25 border-pink-500/50 text-pink-800 dark:text-pink-200'
                        : 'bg-zinc-200 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mixer.isVocalsEnabled ? 'Aan' : 'Uit'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                    <span>Vocalen Volume</span>
                    <span className="font-mono text-zinc-950 dark:text-white">{Math.round(mixer.vocalsVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    disabled={!mixer.isVocalsEnabled}
                    value={mixer.vocalsVolume}
                    onChange={(e) => onUpdateMixer({ vocalsVolume: parseFloat(e.target.value) })}
                    className="w-full accent-pink-400 bg-zinc-200 dark:bg-zinc-800 rounded-lg h-2"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
          >
            Opslaan & Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
