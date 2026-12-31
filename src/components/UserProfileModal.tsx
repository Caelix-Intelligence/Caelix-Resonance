import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Download,
  Edit2,
  Film,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  User,
  Lock,
  Unlock,
  Key,
  Watch,
  Glasses,
  Cloud,
  Navigation,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { deviceCapabilitiesService } from '../services/deviceCapabilitiesService';
import { profileService } from '../services/profileService';
import { appSecurityService } from '../services/appSecurityService';
import {
  AppSecurityConfig,
  EmploymentType,
  OrganizationInfo,
  SupportedLanguage,
  TussenvoorzieningRole,
  TussenvoorzieningShift,
  UserProfile,
  WorkRegionConfig,
} from '../types';
import { POPULAR_ORGANIZATIONS } from '../data/organizationsData';
import { OrganizationSelector } from './OrganizationSelector';
import { gpsWorkplaceSyncService, GpsSyncState } from '../services/gpsWorkplaceSyncService';
import { useTranslation } from '../i18n/LanguageContext';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeProfile: UserProfile;
  onSelectActiveProfile: (profile: UserProfile) => void;
  onOpenOnboarding: () => void;
  onOpenSecuritySettings?: () => void;
  onOpenSmartwatchCompanion?: () => void;
  onOpenXRGlasses?: () => void;
  onOpenIntroVideo?: () => void;
  onOpenBackupRestore?: () => void;
  isDarkTheme: boolean;
}

const LANGUAGES: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  activeProfile,
  onSelectActiveProfile,
  onOpenOnboarding,
  onOpenSecuritySettings,
  onOpenSmartwatchCompanion,
  onOpenXRGlasses,
  onOpenIntroVideo,
  onOpenBackupRestore,
  isDarkTheme,
}) => {
  const { setLanguage: setGlobalLanguage } = useTranslation();
  const [profiles, setProfiles] = useState<UserProfile[]>(() => profileService.getProfiles());
  const [securityConfig, setSecurityConfig] = useState<AppSecurityConfig>(() => appSecurityService.getConfig());
  const [gpsState, setGpsState] = useState<GpsSyncState>(() => gpsWorkplaceSyncService.getState());
  const [isEditing, setIsEditing] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  useEffect(() => {
    const unsub = appSecurityService.subscribe((cfg) => {
      setSecurityConfig(cfg);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = gpsWorkplaceSyncService.subscribe((st) => {
      setGpsState(st);
    });
    return () => unsub();
  }, []);

  // Edit / Create Form States
  const [editName, setEditName] = useState(activeProfile.name);
  const [editAge, setEditAge] = useState<number | ''>(activeProfile.age ?? 30);
  const [editLanguage, setEditLanguage] = useState<SupportedLanguage>(activeProfile.language);
  const [editCountry, setEditCountry] = useState(activeProfile.country);
  const [editIsIndependent, setEditIsIndependent] = useState(activeProfile.isIndependent ?? false);
  const [editEmploymentType, setEditEmploymentType] = useState<EmploymentType>(
    activeProfile.employmentType || 'employee'
  );
  const [editOrganizations, setEditOrganizations] = useState<OrganizationInfo[]>(() => {
    if (activeProfile.organizations?.length) return activeProfile.organizations;
    if (activeProfile.isIndependent) return [];
    return [POPULAR_ORGANIZATIONS[0]];
  });
  const [editActiveOrgId, setEditActiveOrgId] = useState<string | undefined>(
    activeProfile.activeOrganizationId || (activeProfile.organizations?.[0]?.id ?? 'org_tussenvoorziening')
  );
  const [editWorkRegion, setEditWorkRegion] = useState<WorkRegionConfig>(
    activeProfile.workRegion || {
      scope: 'city',
      province: 'Utrecht',
      city: 'Utrecht',
      neighborhood: 'Binnenstad / Overvecht',
      customGps: { lat: 52.0907, lng: 5.1214 },
    }
  );
  const [editCustomEmployerName, setEditCustomEmployerName] = useState(
    activeProfile.customEmployerName || ''
  );
  const [editRole, setEditRole] = useState<TussenvoorzieningRole>(
    activeProfile.tussenvoorzieningRole || 'ondersteunend_begeleider'
  );
  const [editShifts, setEditShifts] = useState<TussenvoorzieningShift[]>(
    activeProfile.tussenvoorzieningShifts || ['dagdienst', 'avonddienst']
  );

  if (!isOpen) return null;

  const refreshProfiles = () => {
    setProfiles(profileService.getProfiles());
  };

  const handleStartEdit = () => {
    setEditName(activeProfile.name);
    setEditAge(activeProfile.age ?? 30);
    setEditLanguage(activeProfile.language);
    setEditCountry(activeProfile.country);
    setEditIsIndependent(activeProfile.isIndependent ?? false);
    setEditEmploymentType(activeProfile.employmentType || 'employee');
    setEditOrganizations(
      activeProfile.organizations?.length
        ? activeProfile.organizations
        : activeProfile.isIndependent
        ? []
        : [POPULAR_ORGANIZATIONS[0]]
    );
    setEditActiveOrgId(activeProfile.activeOrganizationId || activeProfile.organizations?.[0]?.id);
    setEditWorkRegion(
      activeProfile.workRegion || {
        scope: 'city',
        province: 'Utrecht',
        city: 'Utrecht',
        neighborhood: 'Binnenstad / Overvecht',
        customGps: { lat: 52.0907, lng: 5.1214 },
      }
    );
    setEditCustomEmployerName(activeProfile.customEmployerName || '');
    setEditRole(activeProfile.tussenvoorzieningRole || 'ondersteunend_begeleider');
    setEditShifts(activeProfile.tussenvoorzieningShifts || ['dagdienst']);
    setIsEditing(true);
    setIsCreatingNew(false);
  };

  const handleStartNewProfile = () => {
    setEditName('Tweede Profiel (bijv. Privé / Zelfstandig)');
    setEditAge(activeProfile.age ?? 30);
    setEditLanguage(activeProfile.language);
    setEditCountry(activeProfile.country);
    setEditIsIndependent(true);
    setEditEmploymentType('freelance');
    setEditOrganizations([]);
    setEditActiveOrgId(undefined);
    setEditWorkRegion({
      scope: 'national',
      province: 'Utrecht',
      city: 'Utrecht',
    });
    setEditCustomEmployerName('');
    setEditRole('ondersteunend_begeleider');
    setEditShifts(['dagdienst']);
    setIsCreatingNew(true);
    setIsEditing(false);
  };

  const handleSaveEdit = () => {
    const isTvSelected = !editIsIndependent && editOrganizations.some((o) => o.id === 'org_tussenvoorziening');

    const updated = profileService.updateProfile({
      id: activeProfile.id,
      name: editName.trim() || 'Medewerker',
      age: typeof editAge === 'number' ? editAge : null,
      language: editLanguage,
      country: editCountry,
      isIndependent: editIsIndependent,
      employmentType: editEmploymentType,
      isTussenvoorzieningUser: isTvSelected,
      tussenvoorzieningRole: isTvSelected ? editRole : undefined,
      tussenvoorzieningShifts: isTvSelected ? editShifts : ['dagdienst'],
      organizations: editIsIndependent ? [] : editOrganizations,
      activeOrganizationId: editIsIndependent ? undefined : (editActiveOrgId || editOrganizations[0]?.id),
      workRegion: editWorkRegion,
      customEmployerName: editCustomEmployerName,
    });

    onSelectActiveProfile(updated);
    setGlobalLanguage(editLanguage);
    refreshProfiles();
    setIsEditing(false);
    setSaveNotice(`Profiel '${updated.name}' succesvol opgeslagen!`);
    setTimeout(() => setSaveNotice(null), 4000);
  };

  const handleSaveNewProfile = () => {
    const isTvSelected = !editIsIndependent && editOrganizations.some((o) => o.id === 'org_tussenvoorziening');

    const created = profileService.createProfile({
      name: editName.trim() || 'Tweede Profiel',
      age: typeof editAge === 'number' ? editAge : null,
      language: editLanguage,
      country: editCountry,
      isIndependent: editIsIndependent,
      employmentType: editEmploymentType,
      isTussenvoorzieningUser: isTvSelected,
      tussenvoorzieningRole: isTvSelected ? editRole : undefined,
      tussenvoorzieningShifts: isTvSelected ? editShifts : ['dagdienst'],
      organizations: editIsIndependent ? [] : editOrganizations,
      activeOrganizationId: editIsIndependent ? undefined : (editActiveOrgId || editOrganizations[0]?.id),
      workRegion: editWorkRegion,
      customEmployerName: editCustomEmployerName,
    });

    onSelectActiveProfile(created);
    setGlobalLanguage(editLanguage);
    refreshProfiles();
    setIsCreatingNew(false);
    setSaveNotice(`Nieuw profiel '${created.name}' succesvol aangemaakt en geactiveerd!`);
    setTimeout(() => setSaveNotice(null), 4000);
  };

  const handleDeleteProfile = (id: string) => {
    const result = profileService.deleteProfile(id);
    setProfiles(result.remainingProfiles);
    onSelectActiveProfile(result.newActiveProfile);
    setConfirmDeleteId(null);
  };

  const handleExportProfile = () => {
    deviceCapabilitiesService.exportDataToFile(
      { profile: activeProfile, allProfiles: profiles, exportedAt: new Date().toISOString() },
      `caelix_profile_${activeProfile.name.toLowerCase().replace(/\s+/g, '_')}.json`
    );
  };

  const toggleShift = (s: TussenvoorzieningShift) => {
    if (editShifts.includes(s)) {
      if (editShifts.length > 1) {
        setEditShifts(editShifts.filter((i) => i !== s));
      }
    } else {
      setEditShifts([...editShifts, s]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5">
      <div
        className={`w-full max-w-xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-2xl'
        }`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-zinc-950 dark:text-white">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">Profielbeheer & Multi-Profielen</h3>
              <p className="text-xs opacity-60">Inzien, bewerken, tweede profiel aanmaken of wisselen</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            ✕
          </button>
        </div>

        {/* Profiles List / Switcher Bar */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800/50 bg-zinc-50 dark:bg-zinc-900/30 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2">
            <span className="text-[11px] opacity-60 shrink-0">Wissel Profiel:</span>
            {profiles.map((p) => {
              const isSelected = p.id === activeProfile.id;
              return (
                <button
                  key={p.id}
                  onClick={() => {
                    profileService.setActiveProfileId(p.id);
                    onSelectActiveProfile(p);
                    if (p.language) {
                      setGlobalLanguage(p.language);
                    }
                    setIsEditing(false);
                    setIsCreatingNew(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white shadow'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 opacity-65 hover:opacity-100'
                  }`}
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{p.name}</span>
                  {p.isTussenvoorzieningUser ? (
                    <span className="text-[9px] px-1 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                      TV
                    </span>
                  ) : p.organizations?.[0] ? (
                    <span
                      className="text-[9px] px-1 rounded font-mono truncate max-w-[60px]"
                      style={{
                        backgroundColor: `${p.organizations[0].badgeColor || '#3b82f6'}25`,
                        color: p.organizations[0].badgeColor || '#60a5fa',
                      }}
                    >
                      {p.organizations[0].shortName || p.organizations[0].name.slice(0, 6)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {!isCreatingNew && (
            <button
              onClick={handleStartNewProfile}
              className="px-2.5 py-1.5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 dark:hover:border-white text-xs flex items-center gap-1 shrink-0 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nieuw Profiel</span>
            </button>
          )}
        </div>

        {/* Content Area */}
        <div className="p-5 overflow-y-auto space-y-4 max-h-[62vh] text-xs">
          {/* Save Confirmation Notification */}
          {saveNotice && (
            <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold">{saveNotice}</span>
            </div>
          )}

          {/* VIEW ACTIVE PROFILE */}
          {!isEditing && !isCreatingNew && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Profile Card */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2 flex-wrap">
                      <span>{activeProfile.name}</span>
                      {activeProfile.isIndependent ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30">
                          Zelfstandig / Particulier
                        </span>
                      ) : activeProfile.employmentType ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-500/30">
                          {activeProfile.employmentType === 'freelance'
                            ? 'ZZP Zelfstandige'
                            : activeProfile.employmentType === 'flex'
                            ? 'Flexer / Uitzendkracht'
                            : activeProfile.employmentType === 'volunteer'
                            ? 'Vrijwilliger'
                            : 'Vast Dienstverband'}
                        </span>
                      ) : null}
                      {activeProfile.isTussenvoorzieningUser ? (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          De Tussenvoorziening
                        </span>
                      ) : activeProfile.organizations?.[0] ? (
                        <span
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: `${activeProfile.organizations[0].badgeColor || '#3b82f6'}20`,
                            color: activeProfile.organizations[0].badgeColor || '#60a5fa',
                            borderColor: `${activeProfile.organizations[0].badgeColor || '#3b82f6'}40`,
                          }}
                        >
                          {activeProfile.organizations[0].name}
                        </span>
                      ) : null}
                    </h4>
                    <p className="text-xs opacity-60 mt-0.5">
                      {activeProfile.age ? `${activeProfile.age} jaar` : 'Leeftijd niet ingesteld'} •{' '}
                      {activeProfile.country} • Taal: {activeProfile.language.toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={handleStartEdit}
                    className="px-3 py-1.5 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Wijzigen</span>
                  </button>
                </div>

                {/* Organization & Work Region Details */}
                {!activeProfile.isIndependent && activeProfile.organizations && activeProfile.organizations.length > 0 ? (
                  <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">Gekoppelde Organisatie(s):</span>
                      <span className="text-[10px] font-mono opacity-60">{activeProfile.organizations.length} werkgever(s)</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeProfile.organizations.map((org) => (
                        <div
                          key={org.id}
                          className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-950 dark:text-white text-[11px] flex items-center gap-1.5"
                        >
                          <span className="font-semibold">{org.name}</span>
                          <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-800 dark:text-zinc-300 font-mono">
                            {org.sector.toUpperCase()}
                          </span>
                        </div>
                      ))}
                    </div>

                    {activeProfile.workRegion && (
                      <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-[11px]">
                        <span className="text-zinc-600 dark:text-zinc-400">Werkgebied / Logaritme:</span>
                        <span className="font-medium text-emerald-400">
                          {activeProfile.workRegion.scope === 'national' && 'Landelijk (Heel Nederland)'}
                          {activeProfile.workRegion.scope === 'province' && `Provincie ${activeProfile.workRegion.province || 'Utrecht'}`}
                          {activeProfile.workRegion.scope === 'safety_region' && (activeProfile.workRegion.safetyRegion || 'Veiligheidsregio')}
                          {activeProfile.workRegion.scope === 'city' && `${activeProfile.workRegion.city || 'Utrecht'}${activeProfile.workRegion.neighborhood ? ` (${activeProfile.workRegion.neighborhood})` : ''}`}
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 flex items-center justify-between">
                    <span>Zelfstandig gebruik zonder werkgeverkoppeling.</span>
                    {activeProfile.workRegion && (
                      <span className="text-[10px] text-emerald-400 font-mono">
                        Regio: {activeProfile.workRegion.scope}
                      </span>
                    )}
                  </div>
                )}

                {/* Dynamic Organization & Sector Details */}
                {!activeProfile.isIndependent && activeProfile.organizations && activeProfile.organizations.length > 0 && (
                  <div
                    className="p-3.5 rounded-2xl border space-y-2.5"
                    style={{
                      backgroundColor: `${activeProfile.organizations[0].badgeColor || '#3b82f6'}15`,
                      borderColor: `${activeProfile.organizations[0].badgeColor || '#3b82f6'}30`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-zinc-950 dark:text-white">Werkorganisatie / Eenheid:</span>
                      <span className="font-bold text-zinc-950 dark:text-white text-right">{activeProfile.organizations[0].name}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-zinc-200 dark:border-white/10 text-[11px] opacity-80">
                      <span>Branche / Sector:</span>
                      <span className="capitalize">{activeProfile.organizations[0].sector.replace(/_/g, ' ')}</span>
                    </div>

                    {/* Dynamic Role & Shifts based on sector */}
                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-white/10 space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-300">
                          {activeProfile.organizations[0].sector === 'emergency_police'
                            ? 'Functie / Rang:'
                            : activeProfile.isTussenvoorzieningUser
                            ? 'Organisatierol:'
                            : 'Functie / Rol:'}
                        </span>
                        <span className="font-bold text-zinc-950 dark:text-white">
                          {activeProfile.organizations[0].sector === 'emergency_police'
                            ? 'Hoofdagent / Noodhulp & Handhaving'
                            : activeProfile.isTussenvoorzieningUser
                            ? (activeProfile.tussenvoorzieningRole === 'leidinggevende'
                                ? 'Leidinggevende / Teamleider'
                                : 'Ondersteunend Begeleider')
                            : (activeProfile.customEmployerName || 'Professioneel Medewerker')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-zinc-200 dark:border-white/10">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-300">Diensten / Rooster:</span>
                        <div className="flex gap-1 flex-wrap justify-end">
                          {(activeProfile.organizations[0].sector === 'emergency_police'
                            ? ['Vroege Dienst', 'Late Dienst', 'Nachtdienst']
                            : activeProfile.isTussenvoorzieningUser
                            ? activeProfile.tussenvoorzieningShifts || ['Dagdienst', 'Avonddienst']
                            : [activeProfile.shiftScheduleType === 'irregular_24_7' ? '24/7 Onregelmatig' : 'Regulier Rooster']
                          ).map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-white/10 text-zinc-950 dark:text-white text-[10px] capitalize font-medium"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Actieve Werkzone & Adres (Dynamisch via GPS of Zoeken) */}
                    <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Actieve Werkzone:</span>
                        </span>
                        <span className="text-[10px] font-bold text-cyan-800 dark:text-cyan-300">
                          {activeProfile.workRegion?.workZoneName ||
                            (activeProfile.workRegion?.city
                              ? `${activeProfile.organizations[0].sector === 'emergency_police' ? 'Politiebureau & Wijkpost' : 'Werklocatie'} ${activeProfile.workRegion.city}`
                              : 'Standaard Werkplek')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-zinc-800 dark:text-zinc-300">
                        <span className="opacity-70">Adres:</span>
                        <span className="truncate max-w-[220px] font-mono">
                          {activeProfile.workRegion?.workZoneAddress ||
                            activeProfile.workRegion?.detectedAddress ||
                            (activeProfile.workRegion?.city ? `${activeProfile.workRegion.city} Centrum` : 'Nederland')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-zinc-200 dark:border-white/5">
                        <span className="text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                          <Navigation className="w-3 h-3 text-cyan-400" />
                          <span>
                            {gpsState.distanceMeters !== null
                              ? `${gpsState.distanceMeters < 500 ? gpsState.distanceMeters + 'm (op locatie)' : (gpsState.distanceMeters / 1000).toFixed(1) + ' km van GPS'}`
                              : 'GPS gekoppeld'}
                          </span>
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-cyan-500/20 text-cyan-800 dark:text-cyan-300">
                          {gpsState.isAutoSyncEnabled ? 'GPS Auto-Sync Aan' : 'Handmatig'}
                        </span>
                      </div>
                    </div>

                    {/* Quick action buttons to search/change workzone or sync live GPS */}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleStartEdit}
                        className="px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-950 dark:text-white font-medium text-[11px] flex items-center gap-1.5 transition flex-1 justify-center border border-zinc-200 dark:border-white/15"
                      >
                        <Edit2 className="w-3 h-3 text-cyan-400" />
                        <span>Werkzone Zoeken / Wijzigen</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => gpsWorkplaceSyncService.forceSyncNow()}
                        disabled={gpsState.isSyncing}
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-[11px] flex items-center gap-1 transition shrink-0"
                        title="Synchroniseer actuele werkplek direct met live GPS"
                      >
                        <RefreshCw className={`w-3 h-3 ${gpsState.isSyncing ? 'animate-spin' : ''}`} />
                        <span>GPS Sync</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

                {/* Beveiliging & Wachtwoord Status Card */}
                <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                        securityConfig.isLockEnabled ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                      }`}>
                        {securityConfig.isLockEnabled ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-zinc-950 dark:text-white">
                          Opstartbeveiliging: {securityConfig.isLockEnabled ? 'Ingeschakeld' : 'Uitgeschakeld'}
                        </span>
                        <p className="text-[10px] opacity-60">
                          {securityConfig.isLockEnabled
                            ? `Vergrendeling via ${securityConfig.lockMethod.toUpperCase()} & Biometrie`
                            : 'Niet beveiligd bij het starten van de app'}
                        </p>
                      </div>
                    </div>
                    {onOpenSecuritySettings && (
                      <button
                        onClick={() => {
                          onClose();
                          onOpenSecuritySettings();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 transition"
                      >
                        <Key className="w-3 h-3" />
                        <span>Beheer & Wijzig</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Cloud Back-up & Herstel Banner */}
                {onOpenBackupRestore && (
                  <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                        <Cloud className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-zinc-950 dark:text-white">Back-up & Cloud Herstel</p>
                        <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                          Exporteer naar Google Drive / Dropbox of herstel vanaf een ander toestel
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenBackupRestore();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shrink-0 transition shadow-sm"
                    >
                      Open Back-up Hub
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {onOpenSecuritySettings && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenSecuritySettings();
                      }}
                      className="p-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Shield className="w-4 h-4" />
                      <span className="text-[11px] font-semibold">Wachtwoorden</span>
                    </button>
                  )}

                  {onOpenSmartwatchCompanion && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenSmartwatchCompanion();
                      }}
                      className="p-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Watch className="w-4 h-4" />
                      <span className="text-[11px] font-semibold">Smartwatch Hub</span>
                    </button>
                  )}

                  {onOpenXRGlasses && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenXRGlasses();
                      }}
                      className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Glasses className="w-4 h-4" />
                      <span className="text-[11px] font-semibold">Mindroid & XR</span>
                    </button>
                  )}

                  {onOpenBackupRestore ? (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenBackupRestore();
                      }}
                      className="p-2.5 rounded-xl border border-indigo-500/30 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-800/40 text-indigo-800 dark:text-indigo-300 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Cloud className="w-4 h-4 text-indigo-400" />
                      <span className="text-[11px] font-semibold">Cloud Back-up</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleExportProfile}
                      className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Download className="w-4 h-4 text-zinc-800 dark:text-zinc-300" />
                      <span className="text-[11px]">Exporteer JSON</span>
                    </button>
                  )}

                  {onOpenIntroVideo && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenIntroVideo();
                      }}
                      className="p-2.5 rounded-xl border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-800 dark:text-red-300 flex flex-col items-center justify-center gap-1 transition text-center"
                    >
                      <Film className="w-4 h-4" />
                      <span className="text-[11px] font-semibold">Intro Video</span>
                    </button>
                  )}
                </div>

              {/* Delete / Reset Profile */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between">
                {confirmDeleteId === activeProfile.id ? (
                  <div className="w-full p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between gap-3">
                    <span className="text-rose-800 dark:text-rose-200 text-xs">
                      Weet je zeker dat je profiel '{activeProfile.name}' wilt verwijderen?
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteProfile(activeProfile.id)}
                        className="px-3 py-1 rounded-lg bg-rose-500 text-white font-bold text-xs"
                      >
                        Ja, Verwijder
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-xs"
                      >
                        Annuleer
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDeleteId(activeProfile.id)}
                    className="text-xs text-rose-400/80 hover:text-rose-300 flex items-center gap-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Dit profiel verwijderen</span>
                  </button>
                )}

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5 pt-1">
                  <button
                    onClick={onOpenOnboarding}
                    className="text-xs opacity-60 hover:opacity-100 flex items-center gap-1 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Herstart Installatie Wizard</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EDIT OR CREATE PROFILE FORM */}
          {(isEditing || isCreatingNew) && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-zinc-950 dark:text-white">
                  {isCreatingNew ? 'Tweede Profiel Aanmaken' : 'Profiel Wijzigen'}
                </h4>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreatingNew(false);
                  }}
                  className="text-xs opacity-60 hover:opacity-100"
                >
                  Annuleren
                </button>
              </div>

              {/* Naam */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Voornaam / Profielnaam</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs focus:outline-none focus:border-zinc-900 dark:focus:border-white"
                />
              </div>

              {/* Leeftijd & Land */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">Leeftijd</label>
                  <input
                    type="number"
                    min="18"
                    max="99"
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value ? Number(e.target.value) : '')}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">Land</label>
                  <input
                    type="text"
                    value={editCountry}
                    onChange={(e) => setEditCountry(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Taal */}
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">Taal</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setEditLanguage(lang.code)}
                      className={`p-1.5 rounded-lg border text-center text-xs transition ${
                        editLanguage === lang.code
                          ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 opacity-60'
                      }`}
                    >
                      {lang.flag} {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Organisatie, Dienstverband & Werkgebied Keuze */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
                <OrganizationSelector
                  isIndependent={editIsIndependent}
                  onIndependentChange={setEditIsIndependent}
                  employmentType={editEmploymentType}
                  onEmploymentTypeChange={setEditEmploymentType}
                  selectedOrganizations={editOrganizations}
                  onOrganizationsChange={setEditOrganizations}
                  activeOrganizationId={editActiveOrgId}
                  onActiveOrgChange={setEditActiveOrgId}
                  workRegion={editWorkRegion}
                  onWorkRegionChange={setEditWorkRegion}
                  customEmployerName={editCustomEmployerName}
                  onCustomEmployerNameChange={setEditCustomEmployerName}
                  isDarkTheme={isDarkTheme}
                />
              </div>

              {/* Tussenvoorziening Specifics if selected */}
              {!editIsIndependent && editOrganizations.some((o) => o.id === 'org_tussenvoorziening') && (
                <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-zinc-950 dark:text-white">De Tussenvoorziening — Instellingen</span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono">
                      Gekoppeld
                    </span>
                  </div>

                  {/* Rol */}
                  <div>
                    <span className="block text-[11px] opacity-70 mb-1">Rol binnen De Tussenvoorziening:</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEditRole('ondersteunend_begeleider')}
                        className={`p-2 rounded-xl border text-xs text-left transition ${
                          editRole === 'ondersteunend_begeleider'
                            ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white shadow'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 opacity-60'
                        }`}
                      >
                        Ondersteunend Begeleider
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditRole('leidinggevende')}
                        className={`p-2 rounded-xl border text-xs text-left transition ${
                          editRole === 'leidinggevende'
                            ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white shadow'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 opacity-60'
                        }`}
                      >
                        Leidinggevende / Teamleider
                      </button>
                    </div>
                  </div>

                  {/* Diensten */}
                  <div>
                    <span className="block text-[11px] opacity-70 mb-1">Diensten (meerdere keuzes mogelijk):</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'dagdienst' as TussenvoorzieningShift, label: 'Dagdienst' },
                        { id: 'avonddienst' as TussenvoorzieningShift, label: 'Avonddienst' },
                        { id: 'nachtdienst' as TussenvoorzieningShift, label: 'Nachtdienst' },
                      ].map((shift) => (
                        <button
                          key={shift.id}
                          type="button"
                          onClick={() => toggleShift(shift.id)}
                          className={`p-2 rounded-xl border text-xs font-medium transition ${
                            editShifts.includes(shift.id)
                              ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold border-zinc-900 dark:border-white shadow'
                              : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 opacity-60'
                          }`}
                        >
                          {shift.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreatingNew(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs"
                >
                  Annuleren
                </button>
                <button
                  type="button"
                  onClick={isCreatingNew ? handleSaveNewProfile : handleSaveEdit}
                  className="px-5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold text-xs hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200 transition"
                >
                  {isCreatingNew ? 'Aanmaken & Activeren' : 'Wijzigingen Opslaan'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="opacity-50">Caelix Resonance v2.4</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 font-semibold transition"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
