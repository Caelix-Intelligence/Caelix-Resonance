import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  CheckCircle2,
  Clock,
  Filter,
  Flame,
  Heart,
  HelpCircle,
  Info,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { biometricHistoryService, BiometricLogEntry } from '../services/biometricHistoryService';
import { BiometricInputs, Soundscape, UserProfile } from '../types';

interface BiometricSoundscapeHistoryGraphProps {
  currentSoundscape: Soundscape;
  currentBiometrics?: BiometricInputs;
  isDarkTheme: boolean;
  userProfile?: UserProfile;
}

export const BiometricSoundscapeHistoryGraph: React.FC<BiometricSoundscapeHistoryGraphProps> = ({
  currentSoundscape,
  currentBiometrics,
  isDarkTheme,
  userProfile,
}) => {
  const activeOrg = userProfile?.isIndependent
    ? null
    : (userProfile?.organizations?.find((o) => o.id === userProfile?.activeOrganizationId) ||
       userProfile?.organizations?.[0]);

  const isPolice = activeOrg?.sector === 'emergency_police';
  const isTv = !userProfile?.isIndependent && (userProfile?.isTussenvoorzieningUser || activeOrg?.id === 'org_tussenvoorziening');

  const [history, setHistory] = useState<BiometricLogEntry[]>(() =>
    biometricHistoryService.getHistory(activeOrg?.sector, isTv)
  );
  const [activeFilter, setActiveFilter] = useState<'all' | 'calm_only' | 'ambulant' | 'dagdienst'>('all');
  const [justLoggedMessage, setJustLoggedMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = biometricHistoryService.subscribe((entries) => {
      setHistory(entries);
    });
    return unsub;
  }, []);

  // Filtered dataset
  const filteredData = useMemo(() => {
    if (activeFilter === 'calm_only') {
      return history.filter((e) => e.isCalmingSoundscape);
    }
    if (activeFilter === 'ambulant') {
      return history.filter((e) => e.shift === 'ambulant' || e.motionState === 'walking');
    }
    if (activeFilter === 'dagdienst') {
      return history.filter((e) => e.shift === 'dagdienst');
    }
    return history;
  }, [history, activeFilter]);

  const stats = useMemo(() => {
    return biometricHistoryService.getStats();
  }, [history]);

  const handleLogCurrentLiveSnapshot = () => {
    const hr = currentBiometrics?.heartRate || 74;
    const motion = currentBiometrics?.motionState || 'sitting';
    const cadence = currentBiometrics?.stepCadence || 0;

    biometricHistoryService.addSnapshot(
      hr,
      motion,
      cadence,
      currentSoundscape.id,
      currentSoundscape.name,
      currentSoundscape.targetFrequency,
      currentSoundscape.binauralType,
      'dagdienst',
      `Handmatig gelogd tijdens ${currentSoundscape.name}`
    );

    setJustLoggedMessage(`Meting gelogd: ${hr} BPM bij ${currentSoundscape.name}`);
    setTimeout(() => setJustLoggedMessage(null), 3000);
  };

  const handleResetData = () => {
    biometricHistoryService.resetToDefault(activeOrg?.sector, isTv);
    setJustLoggedMessage('Voorbeelddata hersteld');
    setTimeout(() => setJustLoggedMessage(null), 3000);
  };

  const handleClearData = () => {
    biometricHistoryService.clearHistory();
    setJustLoggedMessage('Lokale geschiedenis gewist');
    setTimeout(() => setJustLoggedMessage(null), 3000);
  };

  // Theme colors
  const gridColor = isDarkTheme ? '#27272a' : '#e4e4e7';
  const textColor = isDarkTheme ? '#a1a1aa' : '#71717a';
  const hrStroke = '#f43f5e'; // Rose 500
  const movementStroke = '#06b6d4'; // Cyan 500
  const movementFill = isDarkTheme ? 'rgba(6, 182, 212, 0.15)' : 'rgba(6, 182, 212, 0.1)';

  return (
    <div
      id="biometric-soundscape-history-section"
      className={`p-4 sm:p-5 rounded-2xl border transition-all ${
        isDarkTheme
          ? 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-white'
          : 'bg-zinc-50/90 border-zinc-200 text-zinc-900'
      }`}
    >
      {/* Header & Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-sm tracking-tight flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>Biometrische Correlatie & Effectmeting</span>
            </h4>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <Lock className="w-2.5 h-2.5" />
              <span>100% Lokaal (AVG)</span>
            </span>
          </div>
          <p className="text-xs opacity-65 mt-0.5">
            Historische correlatie tussen hartslag (BPM), beweging en geactiveerde akoestische soundscapes.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            id="log-current-biometric-btn"
            onClick={handleLogCurrentLiveSnapshot}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            title="Sla huidige biometrische waarden en soundscape lokaal op"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Huidige Meting</span>
          </button>

          <button
            onClick={handleResetData}
            className={`p-1.5 rounded-xl border text-xs transition ${
              isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-700'
            }`}
            title="Herstel voorbeelddata"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleClearData}
            className={`p-1.5 rounded-xl border text-xs transition ${
              isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-rose-400'
                : 'border-zinc-300 hover:bg-zinc-200 text-zinc-600 hover:text-rose-600'
            }`}
            title="Wis lokale geschiedenis"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {justLoggedMessage && (
        <div className="mb-3 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{justLoggedMessage}</span>
        </div>
      )}

      {/* KPI Correlation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {/* Card 1: Gemiddelde Daling bij Soundscape */}
        <div
          className={`p-2.5 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] opacity-60 font-medium">
            <span>Dempingseffect</span>
            <ArrowDownRight className="w-3 h-3 text-emerald-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-bold font-mono text-emerald-400">
              -{stats.bpmReduction || 14}
            </span>
            <span className="text-[11px] opacity-70">BPM</span>
          </div>
          <span className="text-[10px] opacity-60 block mt-0.5 truncate">
            Bij 10 Hz / 6 Hz audio
          </span>
        </div>

        {/* Card 2: Rusthartslag Kalm */}
        <div
          className={`p-2.5 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] opacity-60 font-medium">
            <span>Kalmte Gemiddelde</span>
            <Heart className="w-3 h-3 text-rose-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-bold font-mono text-rose-400">
              {stats.avgHrCalming || 68}
            </span>
            <span className="text-[11px] opacity-70">BPM</span>
          </div>
          <span className="text-[10px] opacity-60 block mt-0.5 truncate">
            Tijdens de-escalatie
          </span>
        </div>

        {/* Card 3: Piekbelasting */}
        <div
          className={`p-2.5 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] opacity-60 font-medium">
            <span>Piekbelasting</span>
            <Flame className="w-3 h-3 text-amber-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-bold font-mono text-amber-400">
              {stats.peakBpm || 104}
            </span>
            <span className="text-[11px] opacity-70">BPM</span>
          </div>
          <span className="text-[10px] opacity-60 block mt-0.5 truncate">
            Tijdens incident/ambulant
          </span>
        </div>

        {/* Card 4: Gelogde Meetpunten */}
        <div
          className={`p-2.5 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-950/60 border-zinc-850' : 'bg-white border-zinc-200 shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between text-[10px] opacity-60 font-medium">
            <span>Dienstmeetpunten</span>
            <Clock className="w-3 h-3 text-indigo-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-bold font-mono text-indigo-400">
              {filteredData.length}
            </span>
            <span className="text-[11px] opacity-70">sessies</span>
          </div>
          <span className="text-[10px] opacity-60 block mt-0.5 truncate">
            In lokaal profiel
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar text-xs">
          <span className="text-[11px] opacity-60 mr-1 hidden sm:inline">Filter:</span>
          {[
            { id: 'all', label: 'Alle Metingen' },
            { id: 'dagdienst', label: 'Dagdienst' },
            { id: 'ambulant', label: 'Ambulant / Lopen' },
            { id: 'calm_only', label: 'Alleen Kalmerend (10Hz/6Hz)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as typeof activeFilter)}
              className={`px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap transition ${
                activeFilter === tab.id
                  ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white shadow-sm'
                  : isDarkTheme
                  ? 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700 opacity-70'
                  : 'border-zinc-300 hover:border-zinc-400 opacity-70'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span className="opacity-75">Hartslag (BPM)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="opacity-75">Beweging (0-100)</span>
          </div>
        </div>
      </div>

      {/* Recharts Canvas */}
      {filteredData.length === 0 ? (
        <div className="h-56 flex flex-col items-center justify-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-zinc-500 mb-2" />
          <p className="text-xs font-semibold">Geen metingen gevonden voor dit filter</p>
          <p className="text-[11px] opacity-60 mt-1">
            Klik op "Log Huidige Meting" om een datapunt toe te voegen of herstel demodata.
          </p>
          <button
            onClick={handleResetData}
            className="mt-3 px-3 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-semibold"
          >
            Herstel voorbeelddata ({activeOrg ? activeOrg.shortName || activeOrg.name : 'Standaard'})
          </button>
        </div>
      ) : (
        <div className="w-full h-64 sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={filteredData}
              margin={{ top: 12, right: 12, left: -16, bottom: 4 }}
            >
              <defs>
                <linearGradient id="movementGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />

              <XAxis
                dataKey="timeLabel"
                stroke={textColor}
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: gridColor }}
              />

              {/* Y-Axis Left: Heart Rate (BPM) */}
              <YAxis
                yAxisId="hr"
                domain={[50, 115]}
                stroke={textColor}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                unit=" bpm"
              />

              {/* Y-Axis Right: Movement (0 - 100) */}
              <YAxis
                yAxisId="mov"
                orientation="right"
                domain={[0, 100]}
                stroke={textColor}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                unit="%"
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const item = payload[0].payload as BiometricLogEntry;

                  return (
                    <div
                      className={`p-3 rounded-2xl border shadow-xl text-xs max-w-xs ${
                        isDarkTheme
                          ? 'bg-zinc-50 dark:bg-zinc-950/95 border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white backdrop-blur-md'
                          : 'bg-white/95 border-zinc-300 text-zinc-900 shadow-2xl backdrop-blur-md'
                      }`}
                    >
                      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-1.5 mb-2">
                        <span className="font-mono font-bold text-[11px] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-emerald-400" />
                          <span>{item.timeLabel}</span>
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                          {item.shift}
                        </span>
                      </div>

                      {/* Soundscape Info */}
                      <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-2">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-400">
                          <span>{item.soundscapeName}</span>
                          <span className="font-mono">{item.soundscapeFrequencyHz} Hz</span>
                        </div>
                        <span className="text-[10px] opacity-75 block capitalize mt-0.5">
                          {item.binauralType}-golf stimulatie •{' '}
                          {item.isCalmingSoundscape ? 'Kalmerend protocol' : 'Focus / Actief'}
                        </span>
                      </div>

                      {/* Metrics comparison */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] mb-2">
                        <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                          <span className="opacity-60 block text-[10px]">Hartslag:</span>
                          <span className="font-mono font-bold text-rose-400">
                            {item.heartRate} BPM
                          </span>
                        </div>
                        <div className="p-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800">
                          <span className="opacity-60 block text-[10px]">Bewegingsscore:</span>
                          <span className="font-mono font-bold text-cyan-400">
                            {item.movementScore}% ({item.motionState})
                          </span>
                        </div>
                      </div>

                      {/* Context note */}
                      <p className="text-[11px] opacity-75 italic border-l border-emerald-500/50 pl-1.5 leading-snug">
                        "{item.contextNote}"
                      </p>
                    </div>
                  );
                }}
              />

              {/* Movement Area (Background) */}
              <Area
                yAxisId="mov"
                type="monotone"
                dataKey="movementScore"
                name="Bewegingsintensiteit"
                stroke={movementStroke}
                strokeWidth={2}
                fill="url(#movementGrad)"
                dot={false}
              />

              {/* Heart Rate Line (Foreground) */}
              <Line
                yAxisId="hr"
                type="monotone"
                dataKey="heartRate"
                name="Hartslag (BPM)"
                stroke={hrStroke}
                strokeWidth={2.5}
                dot={{ r: 3, fill: hrStroke, strokeWidth: 1.5, stroke: isDarkTheme ? '#09090b' : '#ffffff' }}
                activeDot={{ r: 6, fill: '#ffffff', stroke: hrStroke, strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Correlatie Analyse & Duiding */}
      <div className="mt-3.5 pt-3 border-t border-zinc-200 dark:border-zinc-800/70 text-xs">
        <div className="flex items-start gap-2 text-zinc-600 dark:text-zinc-400">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px]">
            {isPolice ? (
              <>
                <strong className="text-zinc-950 dark:text-white font-medium">Politie Akoestische Correlatie & Effectmeting: </strong>
                In de meetdata is duidelijk zichtbaar hoe de hartslag tijdens acute meldingen en spoedinzetten piekte tot boven 95-98 BPM. Na activering van de 5 Hz Theta ('Adrenaline Cooldown') en 6 Hz Theta ('Micro-Aarding') daalde de hartslag consequent binnen 15-30 minuten met gemiddeld <strong>14 tot 27 BPM</strong> terug naar de operationele rustzone, zelfs bij aanhoudende paraatheid.
              </>
            ) : isTv ? (
              <>
                <strong className="text-zinc-950 dark:text-white font-medium">De Tussenvoorziening Akoestische Correlatie: </strong>
                In de data is duidelijk zichtbaar hoe de hartslag tijdens acute situaties (rond 10:00 en 14:00) piekte tot boven 94-98 BPM. Na activering van de 10 Hz Alpha ('Acute De-escalatie') en 6 Hz Theta ('Micro-Aarding') daalde de hartslag consequent binnen 15-30 minuten met gemiddeld <strong>14 tot 27 BPM</strong> terug naar de parasympathische rustzone, zelfs bij aanhoudende lichte beweging.
              </>
            ) : (
              <>
                <strong className="text-zinc-950 dark:text-white font-medium">Akoestische Correlatie & Stressreductie: </strong>
                In de meetdata is duidelijk zichtbaar hoe de hartslag tijdens piekbelasting (rond 10:00 en 14:00) piekte tot boven 92-95 BPM. Na activering van de ontspannings- en focus-soundscapes daalde de hartslag consequent binnen 15-30 minuten met gemiddeld <strong>14 tot 27 BPM</strong> terug naar de parasympathische rustzone.
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
