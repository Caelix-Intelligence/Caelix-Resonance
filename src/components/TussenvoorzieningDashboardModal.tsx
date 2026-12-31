import React, { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Film,
  Flame,
  Heart,
  HeartHandshake,
  Info,
  Layers,
  Moon,
  Play,
  Radio,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Sunset,
  Users,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { getScenarioAdviceForProfile } from '../data/tussenvoorzieningAdvice';
import { SOUNDSCAPES } from '../data/soundscapes';
import { BiometricSoundscapeHistoryGraph } from './BiometricSoundscapeHistoryGraph';
import { WeeklyWellnessReportSection } from './WeeklyWellnessReportSection';
import {
  BiometricInputs,
  Soundscape,
  TussenvoorzieningRole,
  TussenvoorzieningScenarioAdvice,
  TussenvoorzieningShift,
  UserProfile,
} from '../types';

interface TussenvoorzieningDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  currentSoundscape: Soundscape;
  onSelectSoundscape: (soundscape: Soundscape) => void;
  isDarkTheme: boolean;
  onOpenProfileSettings: () => void;
  onOpenIntroVideo?: () => void;
  biometrics?: BiometricInputs;
}

export const TussenvoorzieningDashboardModal: React.FC<TussenvoorzieningDashboardModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  currentSoundscape,
  onSelectSoundscape,
  isDarkTheme,
  onOpenProfileSettings,
  onOpenIntroVideo,
  biometrics,
}) => {
  const [activeShiftFilter, setActiveShiftFilter] = useState<TussenvoorzieningShift | 'alle'>('alle');
  const [activeRoleView, setActiveRoleView] = useState<TussenvoorzieningRole>(
    userProfile.tussenvoorzieningRole || 'ondersteunend_begeleider'
  );
  const [activeDashboardTab, setActiveDashboardTab] = useState<
    'all' | 'graph' | 'weekly_report' | 'interventions'
  >('all');
  const [activatedAdviceId, setActivatedAdviceId] = useState<string | null>(null);

  const activeOrg = userProfile.isIndependent
    ? null
    : (userProfile.organizations?.find((o) => o.id === userProfile.activeOrganizationId) ||
       userProfile.organizations?.[0]);

  const isPolice = activeOrg?.sector === 'emergency_police';
  const isTv = !userProfile.isIndependent && (userProfile.isTussenvoorzieningUser || activeOrg?.id === 'org_tussenvoorziening');

  const orgBadgeColor = activeOrg?.badgeColor || (isPolice ? '#3b82f6' : isTv ? '#10b981' : '#6366f1');

  const orgInitials = isPolice
    ? 'POL'
    : isTv
    ? 'TV'
    : activeOrg
    ? (activeOrg.shortName || activeOrg.name).slice(0, 3).toUpperCase()
    : 'CR';

  const orgDashboardTitle = activeOrg
    ? `${activeOrg.shortName || activeOrg.name} Akoestisch Welzijnsdashboard`
    : 'Akoestisch Welzijnsdashboard';

  const orgRegionBadge = activeOrg?.region || userProfile.workRegion?.city || (isPolice ? 'Midden-Nederland' : 'Nederland');

  const orgSubtitlePrefix = isPolice
    ? 'Operationele alertheid, adrenaline-cooldown & herstel na onregelmatige diensten • Medewerker: '
    : isTv
    ? 'Opvang, ambulante woonbegeleiding & herstelgericht werken • Medewerker: '
    : `${activeOrg ? activeOrg.description || activeOrg.name : 'Persoonlijk bio-akoestisch welzijn'} • Medewerker / Gebruiker: `;

  const roleLabel1 = isPolice
    ? 'Operationeel / Noodhulp'
    : isTv
    ? 'Ondersteunend Begeleider'
    : 'Operationeel / Uitvoerend';

  const roleLabel2 = isPolice
    ? 'Leidinggevend / OvD'
    : isTv
    ? 'Leidinggevende'
    : 'Leidinggevend / Coördinator';

  if (!isOpen) return null;

  // Filter advice by role and shift dynamically
  const adviceList = getScenarioAdviceForProfile(userProfile);
  const filteredAdvice = adviceList.filter((item) => {
    const matchesRole = item.targetRole === 'beide' || item.targetRole === activeRoleView;
    const matchesShift =
      activeShiftFilter === 'alle' || item.shifts.includes(activeShiftFilter);
    return matchesRole && matchesShift;
  });

  const handleApplyAdvice = (advice: TussenvoorzieningScenarioAdvice) => {
    const targetSoundscape = SOUNDSCAPES.find((s) => s.id === advice.recommendedSoundscapeId);
    if (targetSoundscape) {
      onSelectSoundscape({
        ...targetSoundscape,
        targetFrequency: advice.frequencyHz,
      });
      setActivatedAdviceId(advice.id);
      setTimeout(() => setActivatedAdviceId(null), 3500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2.5 sm:p-5">
      <div
        className={`w-full max-w-3xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header with Dynamic Organization Branding */}
        <div className={`p-4 sm:p-5 border-b flex items-center justify-between ${
          isDarkTheme ? 'border-zinc-800/80 bg-zinc-950 text-white' : 'border-zinc-200 bg-zinc-50 text-zinc-900'
        }`}>
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl border flex items-center justify-center font-black tracking-tight text-base shadow-inner shrink-0"
              style={{
                backgroundColor: `${orgBadgeColor}20`,
                borderColor: `${orgBadgeColor}40`,
                color: orgBadgeColor,
              }}
            >
              {orgInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold tracking-tight">
                  {orgDashboardTitle}
                </h3>
                <span
                  className="hidden sm:inline-block text-[10px] font-mono px-2 py-0.5 rounded-full border font-semibold"
                  style={{
                    backgroundColor: `${orgBadgeColor}15`,
                    borderColor: `${orgBadgeColor}35`,
                    color: orgBadgeColor,
                  }}
                >
                  {orgRegionBadge}
                </span>
              </div>
              <p className={`text-xs ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {orgSubtitlePrefix}
                <span className={`font-semibold underline decoration-dotted cursor-pointer ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`} onClick={onOpenProfileSettings}>
                  {userProfile.name}
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isTv && onOpenIntroVideo && (
              <button
                onClick={() => {
                  onClose();
                  onOpenIntroVideo();
                }}
                className="hidden sm:flex px-3 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs font-semibold items-center gap-1.5 transition shadow-sm"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Bekijk Introfilm</span>
              </button>
            )}
            <button
              id="tv-btn-header-weekreport"
              onClick={() => setActiveDashboardTab('weekly_report')}
              className={`hidden md:flex px-3 py-1.5 rounded-xl border text-xs font-semibold items-center gap-1.5 transition shadow-sm ${
                activeDashboardTab === 'weekly_report'
                  ? 'bg-emerald-500 text-black border-emerald-400 font-bold'
                  : isDarkTheme
                  ? 'border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200'
                  : 'border-zinc-300 bg-zinc-100 hover:bg-zinc-200 text-zinc-800'
              }`}
              title="Open geanonimiseerd wekelijks teamrapport"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              <span>Weekrapport Export</span>
            </button>
            <button
              onClick={onClose}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
                isDarkTheme ? 'border-zinc-700 hover:bg-zinc-800 text-zinc-400 hover:text-white' : 'border-zinc-300 hover:bg-zinc-200 text-zinc-600 hover:text-black'
              }`}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Top Control Bar: Layer 1 Context + Role Switcher + Shift Filter + View Tab */}
        <div className={`border-b px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs ${
          isDarkTheme ? 'border-zinc-800/60 bg-zinc-900/40' : 'border-zinc-200 bg-zinc-100/70'
        }`}>
          {/* Main View Tabs (All vs Graph vs Protocols vs Weekly Report) */}
          <div className={`flex items-center gap-1 p-1 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-200/80 border-zinc-300'
          }`}>
            <button
              onClick={() => setActiveDashboardTab('all')}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeDashboardTab === 'all'
                  ? isDarkTheme ? 'bg-white text-zinc-950 font-bold shadow' : 'bg-white text-zinc-950 font-bold shadow'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <span>Alles</span>
            </button>
            <button
              id="tv-tab-graph"
              onClick={() => setActiveDashboardTab('graph')}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeDashboardTab === 'graph'
                  ? 'bg-emerald-500 text-black font-bold shadow'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Biometrie</span>
            </button>
            <button
              id="tv-tab-weekly-report"
              onClick={() => setActiveDashboardTab('weekly_report')}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeDashboardTab === 'weekly_report'
                  ? 'bg-emerald-500 text-black font-bold shadow'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Weekrapport</span>
            </button>
            <button
              onClick={() => setActiveDashboardTab('interventions')}
              className={`px-2.5 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeDashboardTab === 'interventions'
                  ? isDarkTheme ? 'bg-white text-zinc-950 font-bold shadow' : 'bg-white text-zinc-950 font-bold shadow'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Protocollen</span>
            </button>
          </div>

          {/* Role selector */}
          <div className={`flex items-center gap-1.5 p-1 rounded-xl border ${
            isDarkTheme ? 'bg-zinc-900 border-zinc-800' : 'bg-zinc-200/80 border-zinc-300'
          }`}>
            <button
              onClick={() => setActiveRoleView('ondersteunend_begeleider')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeRoleView === 'ondersteunend_begeleider'
                  ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow font-semibold'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>{roleLabel1}</span>
            </button>
            <button
              onClick={() => setActiveRoleView('leidinggevende')}
              className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeRoleView === 'leidinggevende'
                  ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow font-semibold'
                  : isDarkTheme ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{roleLabel2}</span>
            </button>
          </div>

          {/* Shift selector */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <span className="text-[11px] opacity-60 mr-1 hidden sm:inline">Dienstfilter:</span>
            {[
              { id: 'alle', label: 'Alle Diensten', icon: Sliders },
              { id: 'dagdienst' as TussenvoorzieningShift, label: 'Dag', icon: Sun },
              { id: 'avonddienst' as TussenvoorzieningShift, label: 'Avond', icon: Sunset },
              { id: 'nachtdienst' as TussenvoorzieningShift, label: 'Nacht', icon: Moon },
            ].map((shiftTab) => {
              const IconComp = shiftTab.icon;
              return (
                <button
                  key={shiftTab.id}
                  onClick={() => setActiveShiftFilter(shiftTab.id as typeof activeShiftFilter)}
                  className={`px-2.5 py-1 rounded-lg border text-xs flex items-center gap-1 transition ${
                    activeShiftFilter === shiftTab.id
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 border-zinc-900 dark:border-white font-semibold shadow-sm'
                      : isDarkTheme
                      ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 opacity-65 hover:opacity-100 text-zinc-800 dark:text-zinc-300'
                      : 'border-zinc-300 bg-zinc-100 opacity-75 hover:opacity-100 text-zinc-800'
                  }`}
                >
                  <IconComp className="w-3 h-3" />
                  <span>{shiftTab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Main Area */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5 max-h-[68vh]">
          {/* ========================================================= */}
          {/* LAAG 1: ACUTE INTERVENTIES & DE-ESCALATIE BAROMETER */}
          {/* ========================================================= */}
          {(activeDashboardTab === 'all' || activeDashboardTab === 'interventions') && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span>
                    Laag 1: Acute Interventies voor {activeOrg ? activeOrg.shortName || activeOrg.name : 'de Werklocatie'}
                  </span>
                </h4>
                <span className="text-[10px] font-mono opacity-50">1-Klik Directe Start</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Quick Card 1: Acute De-escalatie */}
                <button
                  onClick={() => {
                    const target = SOUNDSCAPES.find((s) => s.id === (isPolice ? 'recovery' : 'relax'));
                    if (target) onSelectSoundscape({ ...target, targetFrequency: isPolice ? 5 : 10 });
                  }}
                  className="p-3.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 text-left hover:border-rose-500/60 hover:bg-rose-500/15 transition group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-500/30">
                        {isPolice ? 'Noodhulp / Melderde-escalatie' : isTv ? 'Huiskamer / Inloop' : 'Werkzone / Focus'}
                      </span>
                      <Volume2 className="w-3.5 h-3.5 text-rose-800 dark:text-rose-300 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="font-bold text-xs text-zinc-950 dark:text-white">
                      {isPolice ? 'Adrenaline Cooldown (P1)' : 'Acute De-escalatie & Kalmte'}
                    </h5>
                    <p className="text-[11px] opacity-75 mt-1 leading-snug">
                      {isPolice
                        ? '5 Hz Theta + roze ruis voor directe rust en focus na een 112-spoedinzet of fysieke aanhouding.'
                        : isTv
                        ? '10 Hz Alpha + roze ruis akoestisch filter dempt harde stemmen en spanning tussen bewoners.'
                        : '10 Hz Alpha + roze ruis akoestisch filter dempt omgevingsrumoer en herstelt mentale rust.'}
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1">
                    <Play className="w-3 h-3 fill-current" /> Activeer Speaker / Headset
                  </span>
                </button>

                {/* Quick Card 2: 5-Min Micro-Aarding */}
                <button
                  onClick={() => {
                    const target = SOUNDSCAPES.find((s) => s.id === 'breathing_pacer');
                    if (target) onSelectSoundscape({ ...target, targetFrequency: 6 });
                  }}
                  className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-left hover:border-amber-500/60 hover:bg-amber-500/15 transition group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30">
                        {isPolice ? 'Post-Inzet / Cooldown' : isTv ? 'Ambulant / Post-Incident' : 'Post-Stress / Decompressie'}
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-900 dark:text-amber-300 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="font-bold text-xs text-zinc-950 dark:text-white">5-Minuten Micro-Aarding</h5>
                    <p className="text-[11px] opacity-75 mt-1 leading-snug">
                      {isPolice
                        ? '4-7-8 adembegeleider met 6 Hz Theta-golf om adrenaline en hypervigilantie na een zware melding te ontladen.'
                        : isTv
                        ? '4-7-8 adembegeleider met 6 Hz Theta-golf om adrenaline en stress na een zwaar huisbezoek te ontladen.'
                        : '4-7-8 adembegeleider met 6 Hz Theta-golf om acute spanning en vermoeidheid na meetings te ontladen.'}
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1">
                    <Play className="w-3 h-3 fill-current" /> Start Reset
                  </span>
                </button>

                {/* Quick Card 3: Gesprek & Focus Ambiance */}
                <button
                  onClick={() => {
                    const target = SOUNDSCAPES.find((s) => s.id === (isPolice ? 'focus' : 'rainy_walk'));
                    if (target) onSelectSoundscape({ ...target, targetFrequency: isPolice ? 18 : 8 });
                  }}
                  className="p-3.5 rounded-2xl border border-blue-500/30 bg-blue-500/10 text-left hover:border-blue-500/60 hover:bg-blue-500/15 transition group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/30">
                        {isPolice ? 'Verhoorkamer / Briefing' : isTv ? '1-op-1 Gesprek' : 'Overleg / Focus'}
                      </span>
                      <Compass className="w-3.5 h-3.5 text-blue-800 dark:text-blue-300 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="font-bold text-xs text-zinc-950 dark:text-white">
                      {isPolice ? 'Verhoor & Proces-Verbaal' : isTv ? 'Rustig Keukentafelgesprek' : 'Vertrouwelijk Gesprek & Focus'}
                    </h5>
                    <p className="text-[11px] opacity-75 mt-1 leading-snug">
                      {isPolice
                        ? 'Akoestische cocon die concentratie en privacy waarborgt bij verhoren en juridische dossiervoering.'
                        : isTv
                        ? 'Natuurlijke akoestische achtergrond die privacy waarborgt en spanning rondom formulieren vermindert.'
                        : 'Natuurlijke akoestische achtergrond die concentratie en spraakprivacy ondersteunt.'}
                    </p>
                  </div>
                  <span className="mt-3 text-[10px] font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                    <Play className="w-3 h-3 fill-current" /> Start Sfeer
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LOKALE BIOMETRISCHE CORRELATIEGRAFIEK (RECHARTS) */}
          {/* ========================================================= */}
          {(activeDashboardTab === 'all' || activeDashboardTab === 'graph') && (
            <BiometricSoundscapeHistoryGraph
              currentSoundscape={currentSoundscape}
              currentBiometrics={biometrics}
              isDarkTheme={isDarkTheme}
              userProfile={userProfile}
            />
          )}

          {/* ========================================================= */}
          {/* WEKELIJKS ACOUSTIC WELLNESS TEAMRAPPORT (EXPORTEERBAAR & GEANONIMISEERD) */}
          {/* ========================================================= */}
          {(activeDashboardTab === 'all' || activeDashboardTab === 'weekly_report') && (
            <WeeklyWellnessReportSection
              userProfile={userProfile}
              isDarkTheme={isDarkTheme}
            />
          )}

          {/* ========================================================= */}
          {/* LAAG 2: EXPERT ADVIES & GERICHTE SOUNDSCAPES */}
          {/* ========================================================= */}
          {(activeDashboardTab === 'all' || activeDashboardTab === 'interventions') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    Laag 2: Wetenschappelijk Advies voor {activeRoleView === 'leidinggevende' ? (isPolice ? 'Leidinggevenden & OvD' : isTv ? 'Leidinggevenden' : 'Leidinggevenden & Coördinatoren') : (isPolice ? 'Noodhulp & Handhaving' : isTv ? 'Ondersteunend Begeleiders' : 'Medewerkers & Specialisten')}
                  </span>
                </h4>
                <span className="text-[10px] font-mono opacity-50">
                  {filteredAdvice.length} protocollen beschikbaar
                </span>
              </div>

              <div className="space-y-3">
                {filteredAdvice.map((advice) => {
                  const isCurrentPlaying = currentSoundscape.id === advice.recommendedSoundscapeId;
                  const wasJustActivated = activatedAdviceId === advice.id;

                  return (
                    <div
                      key={advice.id}
                      className={`p-4 rounded-2xl border transition-all duration-200 ${
                        wasJustActivated
                          ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-400'
                          : isCurrentPlaying
                          ? isDarkTheme ? 'bg-zinc-900 border-white/60 shadow-lg text-white' : 'bg-white border-zinc-400 shadow-md text-zinc-950'
                          : isDarkTheme ? 'bg-zinc-900/40 border-zinc-800/80 hover:bg-zinc-900/70 hover:border-zinc-700 text-zinc-100' : 'bg-zinc-100 border-zinc-300 hover:bg-zinc-200/70 text-zinc-900'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h5 className={`font-bold text-sm ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>{advice.title}</h5>
                            <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                              isDarkTheme ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-zinc-200 text-zinc-800 border-zinc-300'
                            }`}>
                              {advice.frequencyHz} Hz • {advice.durationMin} min
                            </span>
                            <div className="flex items-center gap-1">
                              {advice.shifts.map((s) => (
                                <span
                                  key={s}
                                  className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Situatie context */}
                          <div className={`p-2 rounded-xl border text-xs ${
                            isDarkTheme ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200' : 'bg-white border-zinc-300 text-zinc-800'
                          }`}>
                            <span className={isDarkTheme ? 'text-zinc-400 font-medium' : 'text-zinc-500 font-medium'}>Situatie: </span>
                            <span className={isDarkTheme ? 'text-zinc-200' : 'text-zinc-900'}>{advice.situationContext}</span>
                          </div>

                          {/* Psycho-akoestisch mechanisme */}
                          <p className={`text-xs leading-relaxed pt-1 ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-700'}`}>
                            <strong className="text-emerald-600 dark:text-emerald-400 font-medium">Neuraal effect: </strong>
                            {advice.psychologicalMechanism}
                          </p>

                          {/* Praktische tip */}
                          <p className={`text-[11px] italic border-l-2 border-emerald-500/40 pl-2 mt-1 ${
                            isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'
                          }`}>
                            "{advice.operationalTip}"
                          </p>
                        </div>

                        {/* Action Button */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 shrink-0">
                          <button
                            onClick={() => handleApplyAdvice(advice)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow ${
                              isCurrentPlaying
                                ? 'bg-emerald-500 text-black shadow-emerald-500/20'
                                : isDarkTheme ? 'bg-white text-zinc-950 hover:bg-zinc-200' : 'bg-zinc-900 text-white hover:bg-zinc-800'
                            }`}
                          >
                            <Play className={`w-3.5 h-3.5 ${isCurrentPlaying ? 'fill-black' : isDarkTheme ? 'fill-zinc-950' : 'fill-white'}`} />
                            <span>{isCurrentPlaying ? 'Nu Actief' : 'Kies Protocol'}</span>
                          </button>
                          <span className="text-[10px] font-mono opacity-60">
                            {advice.noiseType}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* LAAG 3: SECTOR-SPECIFIEK HERSTEL & WELZIJNSFILOSOFIE */}
          {/* ========================================================= */}
          {(activeDashboardTab === 'all' || activeDashboardTab === 'interventions') && (
            <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isPolice
                    ? 'Laag 3: Politie Midden-Nederland • Operationele Veerkracht & Herstel'
                    : isTv
                    ? 'Laag 3: De Tussenvoorziening Zorg-filosofie & Welzijn'
                    : `Laag 3: ${activeOrg ? activeOrg.shortName || activeOrg.name : 'Acoustic Wellness'} • Duurzame Inzetbaarheid`}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed opacity-80">
                {isPolice ? (
                  <>
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Situational Awareness & Kalmte</h6>
                      <p className="text-[11px]">
                        Binnen de politie is continue waakzaamheid cruciaal, maar chronische hypervigilantie put het zenuwstelsel uit. Neuro-akoestische stimulatie ondersteunt scherpte tijdens de dienst zonder dat adrenaline onnodig piekt.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Adrenaline-Decompressie & PTSS-Preventie</h6>
                      <p className="text-[11px]">
                        Door direct na zware incidenten en spoedritten 10 minuten auditieve decompressie (6 Hz Theta / 4-7-8 ademhaling) toe te passen, daalt de cumulatieve stressbelasting en herstelt de parasympathische rustzone.
                      </p>
                    </div>
                  </>
                ) : isTv ? (
                  <>
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Presentiebenadering & Rust</h6>
                      <p className="text-[11px]">
                        Binnen De Tussenvoorziening is er 'zijn' voor de ander de basis. Akoestische harmonie voorkomt dat medewerkers continu 'aan' staan en helpt om met open aandacht aanwezig te blijven, ook bij heftige problematiek.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Preventie Compassie-moeheid</h6>
                      <p className="text-[11px]">
                        Door dagelijks 2x 10 minuten auditieve decompressie toe te passen (in de overdracht of tijdens woonbegeleidingsreizen) daalt de cumulatieve emotionele belasting significant.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Cognitieve Rust & Focusbalans</h6>
                      <p className="text-[11px]">
                        Akoestische maskering en binaurale frequenties beschermen het brein tegen continue prikkeldruk en overbelasting door kantoorgeluiden of multitasking.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800/80">
                      <h6 className="font-bold text-zinc-950 dark:text-white mb-1">Stresspreventie & Herstelmomenten</h6>
                      <p className="text-[11px]">
                        Regelmatige korte decompressiesessies van 10 minuten herstellen de parasympathische balans en voorkomen langdurige cognitieve vermoeidheid.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="opacity-70">
              Huidige soundscape: <strong>{currentSoundscape.name}</strong> ({currentSoundscape.targetFrequency} Hz)
            </span>
          </div>
          <div className="flex items-center gap-2">
            {activeDashboardTab !== 'weekly_report' && (
              <button
                onClick={() => setActiveDashboardTab('weekly_report')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-zinc-200 text-xs font-semibold transition shadow-sm"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400" />
                <span>Bekijk Weekrapport</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-semibold transition"
            >
              Sluiten
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
