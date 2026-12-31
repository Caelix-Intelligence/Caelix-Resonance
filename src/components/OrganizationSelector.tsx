import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  Globe,
  HeartHandshake,
  Hospital,
  MapPin,
  Plus,
  Search,
  Shield,
  Sparkles,
  Users,
  Briefcase,
  Zap,
  Info,
  Layers,
  Compass,
  X,
  Navigation,
  Loader2,
  CheckCircle2,
  Radio,
  Edit3,
  ArrowRight,
  RefreshCw,
  Home,
  Car,
  Volume2,
} from 'lucide-react';
import {
  ALL_DUTCH_ORGANIZATIONS,
  DUTCH_PROVINCES,
  DUTCH_SECURITY_REGIONS,
  POPULAR_ORGANIZATIONS,
  SECTOR_INFO_MAP,
  PROVINCE_COORDINATES,
} from '../data/organizationsData';
import {
  workLocationDiscoveryService,
  DUTCH_MUNICIPALITIES_DATABASE,
} from '../services/workLocationDiscoveryService';
import {
  gpsWorkplaceSyncService,
  GpsSyncState,
} from '../services/gpsWorkplaceSyncService';
import { OrganizationWorkZone } from '../data/organizationWorkZones';
import {
  EmploymentType,
  OrganizationInfo,
  SectorCategory,
  WorkRegionConfig,
  WorkRegionScope,
} from '../types';

interface OrganizationSelectorProps {
  isIndependent: boolean;
  onIndependentChange: (val: boolean) => void;
  employmentType: EmploymentType;
  onEmploymentTypeChange: (type: EmploymentType) => void;
  selectedOrganizations: OrganizationInfo[];
  onOrganizationsChange: (orgs: OrganizationInfo[]) => void;
  activeOrganizationId?: string;
  onActiveOrgChange?: (orgId: string) => void;
  workRegion: WorkRegionConfig;
  onWorkRegionChange: (region: WorkRegionConfig) => void;
  customEmployerName?: string;
  onCustomEmployerNameChange?: (name: string) => void;
  isDarkTheme?: boolean;
}

export const OrganizationSelector: React.FC<OrganizationSelectorProps> = ({
  isIndependent,
  onIndependentChange,
  employmentType,
  onEmploymentTypeChange,
  selectedOrganizations,
  onOrganizationsChange,
  activeOrganizationId,
  onActiveOrgChange,
  workRegion,
  onWorkRegionChange,
  customEmployerName = '',
  onCustomEmployerNameChange,
  isDarkTheme = true,
}) => {
  const activeOrg = selectedOrganizations.find((o) => o.id === activeOrganizationId) || selectedOrganizations[0];
  const activeSectorInfo = activeOrg ? SECTOR_INFO_MAP[activeOrg.sector] : null;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<SectorCategory | 'all'>('all');
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState<string>('all');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customOrgNameInput, setCustomOrgNameInput] = useState(customEmployerName);
  const [customCityInput, setCustomCityInput] = useState('');
  const [customSectorInput, setCustomSectorInput] = useState<SectorCategory>('care_social');
  const [isGpsDetecting, setIsGpsDetecting] = useState(false);
  const [gpsDetectMessage, setGpsDetectMessage] = useState<string | null>(null);

  // Dynamic Work Zones Search & GPS Sync States
  const [gpsState, setGpsState] = useState<GpsSyncState>(() => gpsWorkplaceSyncService.getState());
  const [workZoneSearchQuery, setWorkZoneSearchQuery] = useState(workRegion.city || 'Zeist');
  const [searchedZones, setSearchedZones] = useState<OrganizationWorkZone[]>([]);
  const [isSearchingZones, setIsSearchingZones] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [customAddressEdit, setCustomAddressEdit] = useState('');
  const [customNameEdit, setCustomNameEdit] = useState('');
  const [zoneActionNotice, setZoneActionNotice] = useState<string | null>(null);

  // Subscribe to live GPS Workplace Sync
  useEffect(() => {
    const unsub = gpsWorkplaceSyncService.subscribe((st) => {
      setGpsState(st);
    });
    return () => unsub();
  }, []);

  // Search workzones whenever search query or active organization changes
  useEffect(() => {
    const q = workZoneSearchQuery.trim();
    if (!q) {
      setSearchedZones([]);
      return;
    }

    let isMounted = true;
    const timer = setTimeout(async () => {
      setIsSearchingZones(true);
      try {
        const zones = await workLocationDiscoveryService.searchWorkZones(
          q,
          activeOrg,
          undefined,
          gpsState.coords || undefined
        );
        if (isMounted) {
          setSearchedZones(zones);
        }
      } catch (err) {
        console.warn('Error searching work zones:', err);
      } finally {
        if (isMounted) setIsSearchingZones(false);
      }
    }, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [workZoneSearchQuery, activeOrg, gpsState.coords]);

  const handleSelectWorkZone = (zone: OrganizationWorkZone) => {
    onWorkRegionChange({
      ...workRegion,
      city: zone.city,
      customGps: zone.coordinates ? { lat: zone.coordinates.lat, lng: zone.coordinates.lon } : workRegion.customGps,
      workZoneId: zone.id,
      workZoneName: zone.name,
      workZoneAddress: zone.address,
      lastGpsSyncTime: new Date().toISOString(),
    });
    setZoneActionNotice(`Werkzone '${zone.name}' (${zone.city}) succesvol geselecteerd!`);
    setTimeout(() => setZoneActionNotice(null), 3500);
  };

  const handleRelocateZone = async (zone: OrganizationWorkZone) => {
    try {
      let newCoords = zone.coordinates || { lat: 52.0893, lon: 5.2276 };
      const newAddress = customAddressEdit.trim() || zone.address;

      if (gpsState.coords) {
        newCoords = gpsState.coords;
      }

      const updated = workLocationDiscoveryService.relocateWorkZone(
        zone.id,
        newAddress,
        newCoords,
        customNameEdit.trim() || zone.name
      );

      handleSelectWorkZone(updated);
      setEditingZoneId(null);
      setCustomAddressEdit('');
      setCustomNameEdit('');
      setZoneActionNotice(`Werkplek succesvol verhuisd & geactualiseerd naar: ${newAddress}`);
      setTimeout(() => setZoneActionNotice(null), 3500);

      // Refresh searched zones
      if (workZoneSearchQuery.trim()) {
        const refreshed = await workLocationDiscoveryService.searchWorkZones(
          workZoneSearchQuery.trim(),
          activeOrg,
          undefined,
          gpsState.coords || undefined
        );
        setSearchedZones(refreshed);
      }
    } catch (e: any) {
      setZoneActionNotice(`Fout bij verhuizen: ${e.message}`);
    }
  };

  const handleDetectWorkplaceGps = async () => {
    setIsGpsDetecting(true);
    setGpsDetectMessage('GPS-coördinaten peilen en actuele werkzone actualiseren...');

    try {
      const syncResult = await gpsWorkplaceSyncService.forceSyncNow();
      if (syncResult.coords) {
        const { lat, lon } = syncResult.coords;
        const geo = await workLocationDiscoveryService.reverseGeocode(lat, lon);
        const matchedMun = DUTCH_MUNICIPALITIES_DATABASE.find(
          (m) => m.name.toLowerCase() === geo.municipality.toLowerCase()
        );

        onWorkRegionChange({
          ...workRegion,
          city: geo.municipality,
          neighborhood: geo.neighborhood,
          province: matchedMun?.province || workRegion.province || 'Utrecht',
          regionName: matchedMun?.securityRegion || workRegion.regionName,
          customGps: { lat, lng: lon },
          detectedAddress: geo.fullAddress,
          lastGpsSyncTime: new Date().toISOString(),
        });

        setWorkZoneSearchQuery(geo.municipality);
        setGpsDetectMessage(
          `Werkplek via live GPS vastgesteld: ${geo.municipality} (${geo.neighborhood}) [${lat.toFixed(4)}°, ${lon.toFixed(4)}°]`
        );
      } else {
        setGpsDetectMessage(syncResult.statusMessage || 'GPS-toegang geweigerd of time-out.');
      }
    } catch {
      setGpsDetectMessage('Fout bij GPS-peiling. Kies een werkzone via de zoekbalk.');
    } finally {
      setIsGpsDetecting(false);
    }
  };

  const handleSelectMunicipalityPreset = (mun: typeof DUTCH_MUNICIPALITIES_DATABASE[0]) => {
    setWorkZoneSearchQuery(mun.name);
    onWorkRegionChange({
      ...workRegion,
      city: mun.name,
      province: mun.province,
      regionName: mun.securityRegion,
      customGps: { lat: mun.coordinates.lat, lng: mun.coordinates.lon },
    });
  };

  // Filtered organizations
  const filteredOrganizations = useMemo(() => {
    return ALL_DUTCH_ORGANIZATIONS.filter((org) => {
      // Sector filter
      if (selectedSectorFilter !== 'all' && org.sector !== selectedSectorFilter) {
        return false;
      }
      // Province filter
      if (selectedProvinceFilter !== 'all' && org.province !== selectedProvinceFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = org.name.toLowerCase().includes(q);
        const matchShort = org.shortName.toLowerCase().includes(q);
        const matchCity = org.city.toLowerCase().includes(q);
        const matchProv = org.province.toLowerCase().includes(q);
        const matchDesc = org.description.toLowerCase().includes(q);
        return matchName || matchShort || matchCity || matchProv || matchDesc;
      }
      return true;
    });
  }, [searchQuery, selectedSectorFilter, selectedProvinceFilter]);

  const isOrgSelected = (orgId: string) => {
    return selectedOrganizations.some((o) => o.id === orgId);
  };

  const handleToggleOrg = (org: OrganizationInfo) => {
    if (isOrgSelected(org.id)) {
      const next = selectedOrganizations.filter((o) => o.id !== org.id);
      onOrganizationsChange(next);
      if (activeOrganizationId === org.id && next.length > 0 && onActiveOrgChange) {
        onActiveOrgChange(next[0].id);
      }
    } else {
      // If single-employment, user can select or multi-select
      const next = [...selectedOrganizations, org];
      onOrganizationsChange(next);
      if (!activeOrganizationId && onActiveOrgChange) {
        onActiveOrgChange(org.id);
      }
      // Auto-update work region GPS if not set
      if (workRegion.scope !== 'national' && org.defaultGps) {
        onWorkRegionChange({
          ...workRegion,
          province: org.province,
          city: org.city.split('/')[0].trim(),
          customGps: org.defaultGps,
        });
      }
    }
  };

  const handleAddCustomOrg = () => {
    if (!customOrgNameInput.trim()) return;
    const newCustomOrg: OrganizationInfo = {
      id: 'org_custom_' + Date.now(),
      name: customOrgNameInput.trim(),
      shortName: customOrgNameInput.trim().split(' ')[0],
      sector: customSectorInput,
      province: workRegion.province || 'Utrecht',
      city: customCityInput.trim() || workRegion.city || 'Nederland',
      defaultGps: workRegion.customGps || { lat: 52.0907, lng: 5.1214 },
      badgeColor: SECTOR_INFO_MAP[customSectorInput]?.color || '#10b981',
      description: `Aangepaste organisatie in ${customCityInput || 'Nederland'}`,
    };

    onOrganizationsChange([...selectedOrganizations, newCustomOrg]);
    if (onActiveOrgChange) {
      onActiveOrgChange(newCustomOrg.id);
    }
    if (onCustomEmployerNameChange) {
      onCustomEmployerNameChange(newCustomOrg.name);
    }
    setCustomOrgNameInput('');
    setShowCustomInput(false);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* 1. KEUZE: ZELFSTANDIG / MET WERKGEVER */}
      <div className={`p-3.5 rounded-2xl border space-y-3 ${
        isDarkTheme ? 'border-zinc-800 bg-zinc-900/60 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950 shadow-sm'
      }`}>
        <label className={`block text-xs font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
          Werkrelatie & Zelfstandigheid:
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Optie 1: Zelfstandig / Particulier */}
          <button
            type="button"
            onClick={() => {
              onIndependentChange(true);
              onEmploymentTypeChange('independent');
            }}
            className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
              isIndependent
                ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold border-zinc-900 dark:border-white shadow-md'
                : isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/80 text-zinc-800 dark:text-zinc-300 opacity-70 hover:opacity-100'
                : 'border-zinc-300 bg-white text-zinc-800 opacity-85 hover:opacity-100'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isIndependent ? 'bg-zinc-950 text-white' : isDarkTheme ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-200 text-zinc-700'
            }`}>
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block text-xs">Zelfstandig / Particulier</span>
              <span className="text-[10px] opacity-75 block mt-0.5 leading-tight">
                Gebruik zonder werkgever, puur voor persoonlijke bioom-soundscapes en focus.
              </span>
            </div>
          </button>

          {/* Optie 2: Werkgever / Zorg / Hulpverlening */}
          <button
            type="button"
            onClick={() => {
              onIndependentChange(false);
              if (employmentType === 'independent') {
                onEmploymentTypeChange('employee');
              }
            }}
            className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
              !isIndependent
                ? 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold border-zinc-900 dark:border-white shadow-md'
                : isDarkTheme
                ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/80 text-zinc-800 dark:text-zinc-300 opacity-70 hover:opacity-100'
                : 'border-zinc-300 bg-white text-zinc-800 opacity-85 hover:opacity-100'
            }`}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              !isIndependent ? 'bg-emerald-600 text-white' : isDarkTheme ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-200 text-zinc-700'
            }`}>
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block text-xs">Aangesloten bij Organisatie(s)</span>
              <span className="text-[10px] opacity-75 block mt-0.5 leading-tight">
                Selecteer 1 of meerdere werkgevers (Zorg, GGZ, Ziekenhuis, Politie, Ambulance, Brandweer).
              </span>
            </div>
          </button>
        </div>

        {/* Contractvorm / Status (indien werkzaam) */}
        {!isIndependent && (
          <div className={`pt-2 border-t space-y-2 ${isDarkTheme ? 'border-zinc-800' : 'border-zinc-200'}`}>
            <span className={`block text-[11px] font-semibold ${isDarkTheme ? 'text-zinc-300' : 'text-zinc-800'}`}>
              Dienstverband & Flexibiliteit:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 'employee' as EmploymentType, label: 'Vast Dienstverband', desc: '1 vaste werkgever' },
                { id: 'zzp' as EmploymentType, label: 'ZZP / Zelfstandig', desc: 'Meerdere opdrachtgevers' },
                { id: 'flex' as EmploymentType, label: 'Flex / Uitzendkracht', desc: 'Wisselende locaties' },
                { id: 'volunteer' as EmploymentType, label: 'Vrijwilliger / Stage', desc: 'Maatschappelijke inzet' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onEmploymentTypeChange(item.id)}
                  className={`p-2 rounded-xl border text-left transition ${
                    employmentType === item.id
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-600 dark:text-emerald-300 font-bold'
                      : isDarkTheme
                      ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                      : 'border-zinc-300 bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-zinc-700 hover:text-zinc-950 dark:hover:text-white dark:text-zinc-950'
                  }`}
                >
                  <span className="block text-[11px] font-semibold">{item.label}</span>
                  <span className="text-[9px] opacity-60 block">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. KEUZELIJST ORGANISATIES / WERKGEVERS */}
      {!isIndependent && (
        <div className={`p-3.5 rounded-2xl border space-y-3 ${
          isDarkTheme ? 'border-zinc-800 bg-zinc-900/60 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950 shadow-sm'
        }`}>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h4 className={`font-bold text-xs flex items-center gap-2 ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                <span>Selecteer Werkgever(s) & Organisaties</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-mono text-[10px]">
                  {selectedOrganizations.length} geselecteerd
                </span>
              </h4>
              <p className="text-[10px] opacity-60">
                Kies uit Nederlandse zorgcentra, instellingen, politie, ambulance, brandweer en ziekenhuizen
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomInput(!showCustomInput)}
              className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showCustomInput ? 'Sluit handmatig invoeren' : 'Mijn organisatie staat er niet bij'}</span>
            </button>
          </div>

          {/* Selected Organizations Badges Bar */}
          {selectedOrganizations.length > 0 && (
            <div className={`p-2.5 rounded-xl border space-y-2 ${
              isDarkTheme ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-zinc-300'
            }`}>
              <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider block">
                Actieve Werkgevers / Opdrachtgevers:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedOrganizations.map((org) => {
                  const isActive = org.id === activeOrganizationId;
                  return (
                    <div
                      key={org.id}
                      className={`px-2.5 py-1 rounded-xl border text-xs flex items-center gap-2 transition ${
                        isActive
                          ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-600 dark:text-emerald-300 font-bold shadow'
                          : isDarkTheme ? 'bg-zinc-900 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-800'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onActiveOrgChange && onActiveOrgChange(org.id)}
                        className="flex items-center gap-1.5 text-left"
                        title="Klik om in te stellen als primair actieve werkgever"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: org.badgeColor || '#10b981' }}
                        />
                        <span>{org.shortName || org.name}</span>
                        {isActive && (
                          <span className="text-[9px] px-1 rounded bg-emerald-500 text-white font-mono">
                            ACTIEF
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleOrg(org)}
                        className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-rose-500/30 text-zinc-600 dark:text-zinc-400 hover:text-rose-600"
                        title="Verwijder"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom Organization Input Form */}
          {showCustomInput && (
            <div className={`p-3 rounded-xl border space-y-2.5 animate-in fade-in ${
              isDarkTheme ? 'bg-zinc-950 border-indigo-500/40 text-white' : 'bg-white border-indigo-300 text-zinc-950 shadow-sm'
            }`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-indigo-600 dark:text-indigo-300">Handmatige Organisatie Toevoegen</span>
                <span className="text-[10px] opacity-60">100% lokaal opgeslagen</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Naam organisatie / werkgever..."
                  value={customOrgNameInput}
                  onChange={(e) => setCustomOrgNameInput(e.target.value)}
                  className={`px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                    isDarkTheme ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
                  }`}
                />
                <input
                  type="text"
                  placeholder="Stad / Vestiging..."
                  value={customCityInput}
                  onChange={(e) => setCustomCityInput(e.target.value)}
                  className={`px-3 py-1.5 rounded-lg border text-xs focus:outline-none ${
                    isDarkTheme ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
                  }`}
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={customSectorInput}
                  onChange={(e) => setCustomSectorInput(e.target.value as SectorCategory)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs flex-1 focus:outline-none ${
                    isDarkTheme ? 'bg-zinc-900 border-zinc-700 text-zinc-300' : 'bg-zinc-100 border-zinc-300 text-zinc-950'
                  }`}
                >
                  {Object.entries(SECTOR_INFO_MAP).map(([secKey, secVal]) => (
                    <option key={secKey} value={secKey}>
                      {secVal.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddCustomOrg}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shrink-0"
                >
                  Toevoegen
                </button>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-zinc-600 dark:text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Zoek op naam van jouw organisatie of werkgever..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-white' : 'bg-white border-zinc-300 text-zinc-950'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Pills */}
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedSectorFilter}
                onChange={(e) => setSelectedSectorFilter(e.target.value as any)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] focus:outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-950'
                }`}
              >
                <option value="all">Alle Sectoren (Zorg, GGZ, Hulp, Ziekenhuis, Politie)</option>
                {Object.entries(SECTOR_INFO_MAP).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedProvinceFilter}
                onChange={(e) => setSelectedProvinceFilter(e.target.value)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] focus:outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-zinc-300' : 'bg-white border-zinc-300 text-zinc-950'
                }`}
              >
                <option value="all">Alle Provincies (Landelijk)</option>
                {DUTCH_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Organizations Scroll List */}
          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
            {filteredOrganizations.length === 0 ? (
              <div className={`p-4 text-center rounded-xl ${
                isDarkTheme ? 'text-zinc-500 bg-zinc-950/60' : 'text-zinc-600 bg-zinc-100'
              }`}>
                Geen organisaties gevonden voor '{searchQuery}'. Gebruik 'Mijn organisatie staat er niet bij' om deze toe te voegen.
              </div>
            ) : (
              filteredOrganizations.map((org) => {
                const selected = isOrgSelected(org.id);
                const sectorInfo = SECTOR_INFO_MAP[org.sector];

                return (
                  <div
                    key={org.id}
                    onClick={() => handleToggleOrg(org)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between gap-3 transition ${
                      selected
                        ? isDarkTheme ? 'bg-emerald-950/30 border-emerald-500/60 shadow' : 'bg-emerald-50 border-emerald-400 shadow'
                        : isDarkTheme ? 'bg-zinc-950/50 border-zinc-800/80 hover:bg-zinc-900/80' : 'bg-white border-zinc-200 hover:bg-zinc-100'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] text-zinc-950 dark:text-white shrink-0 shadow-sm"
                        style={{ backgroundColor: org.badgeColor || '#10b981' }}
                      >
                        {org.shortName.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`font-bold text-xs truncate ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>{org.name}</span>
                          <span
                            className="text-[9px] px-1.5 py-0.2 rounded font-mono truncate"
                            style={{
                              backgroundColor: `${org.badgeColor}25`,
                              color: org.badgeColor || '#10b981',
                            }}
                          >
                            {sectorInfo?.label.split('&')[0].trim() || org.sector}
                          </span>
                        </div>
                        <p className={`text-[10px] truncate ${isDarkTheme ? 'opacity-60 text-zinc-400' : 'text-zinc-600'}`}>
                          {org.city} • {org.province}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-emerald-500 border-emerald-500 text-black'
                          : isDarkTheme ? 'border-zinc-700' : 'border-zinc-400'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 3. WERKGEBIED / REGIO & GPS LOGARITME */}
      <div className={`p-3.5 rounded-2xl border space-y-3 ${
        isDarkTheme ? 'border-zinc-800 bg-zinc-900/60 text-white' : 'border-zinc-300 bg-zinc-100 text-zinc-950 shadow-sm'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-500" />
            <h4 className={`font-bold text-xs ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>Werkgebied & Locatie-Logaritme</h4>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 font-mono">
            GPS Afstemming
          </span>
        </div>

        <p className="text-[10px] opacity-70 leading-relaxed">
          Geef op waar je werkzaam bent. Caelix Resonance stemt hierop automatisch het akoestische algoritme, de GPS-locatiereferentie en de omgevingssoundscapes af.
        </p>

        {/* Scope selector */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {[
            { scope: 'national' as WorkRegionScope, label: 'Landelijk' },
            { scope: 'province' as WorkRegionScope, label: 'Provincie' },
            { scope: 'region' as WorkRegionScope, label: 'Veiligheidsregio' },
            { scope: 'city' as WorkRegionScope, label: 'Stad / Gemeente' },
            { scope: 'neighborhood' as WorkRegionScope, label: 'Wijk' },
          ].map((sc) => (
            <button
              key={sc.scope}
              type="button"
              onClick={() => {
                const next: WorkRegionConfig = { ...workRegion, scope: sc.scope };
                if (sc.scope === 'national') {
                  next.customGps = { lat: 52.0907, lng: 5.1214 };
                } else if (sc.scope === 'province' && !next.province) {
                  next.province = '';
                  next.customGps = undefined;
                }
                onWorkRegionChange(next);
              }}
              className={`p-1.5 rounded-xl border text-center transition ${
                workRegion.scope === sc.scope
                  ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-600 dark:text-cyan-300 font-bold'
                  : isDarkTheme
                  ? 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  : 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white border-zinc-300 text-zinc-700 hover:text-zinc-950 dark:hover:text-white dark:text-zinc-950'
              }`}
            >
              <span className="text-[11px]">{sc.label}</span>
            </button>
          ))}
        </div>

        {/* Granular Region Pickers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {/* Province picker */}
          <div>
            <label className={`block text-[10px] font-semibold mb-1 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>Provincie:</label>
            <select
              value={workRegion.province || ''}
              onChange={(e) => {
                const prov = e.target.value;
                const coords = PROVINCE_COORDINATES[prov] || { lat: 52.0907, lng: 5.1214 };
                onWorkRegionChange({
                  ...workRegion,
                  province: prov,
                  customGps: prov ? { lat: coords.lat, lng: coords.lng } : undefined,
                });
              }}
              className={`w-full px-2.5 py-1.5 rounded-xl border text-xs focus:outline-none ${
                isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-white border-zinc-300 text-zinc-950'
              }`}
            >
              <option value="">Selecteer provincie (optioneel)...</option>
              {DUTCH_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          {/* Region / Veiligheidsregio picker */}
          {workRegion.scope === 'region' && (
            <div>
              <label className={`block text-[10px] font-semibold mb-1 ${isDarkTheme ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Veiligheidsregio / Hulpverleningsregio:
              </label>
              <select
                value={workRegion.regionName || ''}
                onChange={(e) => {
                  onWorkRegionChange({
                    ...workRegion,
                    regionName: e.target.value,
                  });
                }}
                className={`w-full px-2.5 py-1.5 rounded-xl border text-xs focus:outline-none ${
                  isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-white border-zinc-300 text-zinc-950'
                }`}
              >
                <option value="">Selecteer regio...</option>
                {DUTCH_SECURITY_REGIONS.map((vr) => (
                  <option key={vr} value={vr}>
                    {vr}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Dynamische Werkzone & Werkplek Zoekmachine */}
          {(workRegion.scope === 'city' || workRegion.scope === 'neighborhood') && (
            <div className="sm:col-span-2 space-y-3 pt-1">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-500" />
                  <label className={`block text-[11px] font-bold ${isDarkTheme ? 'text-white' : 'text-zinc-950'}`}>
                    Werkzone & Werklocatie Zoeken:
                  </label>
                </div>
                {workRegion.customGps && (
                  <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/30">
                    GPS: {workRegion.customGps.lat.toFixed(4)}°, {workRegion.customGps.lng.toFixed(4)}°
                  </span>
                )}
              </div>

              {/* Zoekbalk voor Werkzone / Plaats / Gemeente */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 dark:text-zinc-400 pointer-events-none" />
                  <input
                    type="text"
                    value={workZoneSearchQuery}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWorkZoneSearchQuery(val);
                      const match = DUTCH_MUNICIPALITIES_DATABASE.find(
                        (m) => m.name.toLowerCase() === val.trim().toLowerCase()
                      );
                      onWorkRegionChange({
                        ...workRegion,
                        city: val,
                        province: match?.province || workRegion.province || '',
                        regionName: match?.securityRegion || workRegion.regionName,
                        customGps: match
                          ? { lat: match.coordinates.lat, lng: match.coordinates.lon }
                          : workRegion.customGps,
                      });
                    }}
                    placeholder="Zoek werkzone of plaats..."
                    className={`w-full pl-9 pr-8 py-2 rounded-xl border text-xs focus:outline-none focus:border-cyan-400 ${
                      isDarkTheme ? 'bg-zinc-950 border-zinc-700 text-white' : 'bg-white border-zinc-300 text-zinc-950'
                    }`}
                  />
                  {workZoneSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setWorkZoneSearchQuery('');
                        setSearchedZones([]);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-white p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleDetectWorkplaceGps}
                  disabled={isGpsDetecting}
                  className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 shrink-0 transition shadow-sm"
                  title="Detecteer actuele werklocatie via live GPS"
                >
                  {isGpsDetecting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Navigation className="w-3.5 h-3.5" />
                  )}
                  <span className="hidden sm:inline">Live GPS Peilen</span>
                </button>
              </div>

              {/* Snelkeuze Gemeenten & Werkzones */}
              <div className="space-y-1">
                <span className="text-[10px] opacity-60 block">Snelkeuze werkzones & gemeenten:</span>
                <div className="flex flex-wrap gap-1.5">
                  {['Zeist', 'Utrecht', 'Amersfoort', 'Driebergen', 'Nieuwegein', 'De Bilt', 'Hilversum', 'Almere'].map((munName) => {
                    const isSelected =
                      workZoneSearchQuery.toLowerCase() === munName.toLowerCase() ||
                      workRegion.city?.toLowerCase() === munName.toLowerCase();
                    const munObj = DUTCH_MUNICIPALITIES_DATABASE.find(
                      (m) => m.name.toLowerCase() === munName.toLowerCase()
                    );
                    return (
                      <button
                        key={munName}
                        type="button"
                        onClick={() => {
                          if (munObj) handleSelectMunicipalityPreset(munObj);
                          else setWorkZoneSearchQuery(munName);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono border transition ${
                          isSelected
                            ? 'bg-cyan-500/30 border-cyan-500 text-cyan-800 dark:text-cyan-200 font-bold shadow-sm'
                            : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {munName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action / Success notice */}
              {zoneActionNotice && (
                <div className="p-2.5 rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{zoneActionNotice}</span>
                </div>
              )}

              {/* GPS status feedback */}
              {gpsDetectMessage && (
                <div className="p-2 rounded-lg border border-cyan-500/30 bg-cyan-50 dark:bg-cyan-950/20 text-cyan-800 dark:text-cyan-200 text-[10px] flex items-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>{gpsDetectMessage}</span>
                </div>
              )}

              {/* Gevonden Werkzones Lijst */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-zinc-800 dark:text-zinc-300 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400" />
                    <span>
                      Werkzones voor &ldquo;{workZoneSearchQuery || workRegion.city || 'Actieve Omgeving'}&rdquo;
                    </span>
                    {searchedZones.length > 0 && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 font-mono">
                        {searchedZones.length}
                      </span>
                    )}
                  </span>
                  {isSearchingZones && (
                    <span className="text-[10px] text-zinc-600 dark:text-zinc-400 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin text-cyan-400" />
                      <span>Zoeken in GPS-database...</span>
                    </span>
                  )}
                </div>

                {searchedZones.length === 0 && !isSearchingZones ? (
                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-600 dark:text-zinc-400 text-center">
                    Geen specifieke werkzones gevonden voor &ldquo;{workZoneSearchQuery}&rdquo;. Typ een plaatsnaam zoals &ldquo;Zeist&rdquo; of &ldquo;Utrecht&rdquo;.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {searchedZones.map((zone) => {
                      const isSelected =
                        workRegion.workZoneId === zone.id ||
                        (!workRegion.workZoneId && workRegion.city?.toLowerCase() === zone.city.toLowerCase() && zone.id.includes('bureau'));
                      const isEditingThis = editingZoneId === zone.id;

                      return (
                        <div
                          key={zone.id}
                          className={`p-3 rounded-2xl border transition ${
                            isSelected
                              ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-500/80 shadow-md ring-1 ring-cyan-500/50'
                              : 'bg-zinc-50 dark:bg-zinc-950/80 border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-400 dark:hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-xs text-zinc-950 dark:text-white">{zone.name}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-cyan-500/20 text-cyan-800 dark:text-cyan-300">
                                  {zone.typeLabel}
                                </span>
                                {zone.currentDistanceMeters !== undefined && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded font-mono bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-center gap-0.5">
                                    <MapPin className="w-2.5 h-2.5" />
                                    {zone.currentDistanceMeters < 500
                                      ? `${zone.currentDistanceMeters}m (op locatie)`
                                      : `${(zone.currentDistanceMeters / 1000).toFixed(1)} km`}
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-zinc-800 dark:text-zinc-300 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-zinc-500 shrink-0" />
                                <span className="truncate">{zone.address}</span>
                              </p>

                              <p className="text-[10px] text-zinc-600 dark:text-zinc-400 line-clamp-1">
                                {zone.description}
                              </p>

                              <div className="flex items-center gap-3 pt-1 text-[10px] text-zinc-600 dark:text-zinc-400">
                                <span className="flex items-center gap-1">
                                  <Volume2 className="w-3 h-3 text-cyan-400" />
                                  <span>{zone.decibelEst} dB</span>
                                </span>
                                <span>ANC: {zone.recommendedTuning.sonyAncMode}</span>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleSelectWorkZone(zone)}
                                className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
                                  isSelected
                                    ? 'bg-cyan-500 text-zinc-950 shadow-sm'
                                    : 'bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-950 dark:text-white'
                                }`}
                              >
                                {isSelected ? (
                                  <>
                                    <Check className="w-3 h-3 stroke-[3]" />
                                    <span>Gekozen</span>
                                  </>
                                ) : (
                                  <span>Selecteer</span>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditingThis) {
                                    setEditingZoneId(null);
                                  } else {
                                    setEditingZoneId(zone.id);
                                    setCustomAddressEdit(zone.address);
                                    setCustomNameEdit(zone.name);
                                  }
                                }}
                                className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>{isEditingThis ? 'Sluiten' : 'Verhuis / Adres'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Inline Relocation & Address Edit Form */}
                          {isEditingThis && (
                            <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5 bg-zinc-100 dark:bg-zinc-900/90 p-2.5 rounded-xl">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold text-zinc-950 dark:text-white flex items-center gap-1">
                                  <Edit3 className="w-3 h-3 text-cyan-400" />
                                  <span>Werkplek Verhuizen of Adres Wijzigen</span>
                                </span>
                                <span className="text-[9px] text-zinc-600 dark:text-zinc-400">Dynamische update</span>
                              </div>

                              <div>
                                <label className="block text-[10px] text-zinc-600 dark:text-zinc-400 mb-0.5">Nieuw Adres / Straat:</label>
                                <input
                                  type="text"
                                  value={customAddressEdit}
                                  onChange={(e) => setCustomAddressEdit(e.target.value)}
                                  placeholder="Bijv. Nieuwe post, Kerkebosch 4, 3701 HS Zeist"
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-950 dark:text-white focus:outline-none"
                                />
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!gpsState.coords) {
                                      await gpsWorkplaceSyncService.forceSyncNow();
                                    }
                                    if (gpsState.currentAddress) {
                                      setCustomAddressEdit(gpsState.currentAddress);
                                    }
                                  }}
                                  className="px-2 py-1 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-500/40 text-cyan-800 dark:text-cyan-300 text-[10px] flex items-center gap-1 hover:bg-cyan-50 dark:bg-cyan-900/60 transition"
                                >
                                  <Navigation className="w-3 h-3" />
                                  <span>Neem huidige GPS over</span>
                                </button>

                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingZoneId(null)}
                                    className="px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-400"
                                  >
                                    Annuleer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRelocateZone(zone)}
                                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                                  >
                                    Opslaan & Koppelen
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Continu GPS Auto-Tracking Panel */}
              <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 flex items-center justify-center shrink-0">
                      <Navigation className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-bold text-xs text-zinc-950 dark:text-white">Live GPS Werkplek Auto-Tracking</span>
                      <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                        {gpsState.isAutoSyncEnabled
                          ? 'Ingeschakeld — aldoor up-to-date bij verplaatsing of verhuizing'
                          : 'Handmatig — alleen bijwerken op verzoek'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => gpsWorkplaceSyncService.setAutoSyncEnabled(!gpsState.isAutoSyncEnabled)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold transition border ${
                      gpsState.isAutoSyncEnabled
                        ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-800 dark:text-cyan-300'
                        : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500'
                    }`}
                  >
                    {gpsState.isAutoSyncEnabled ? 'Auto-Sync AAN' : 'UIT'}
                  </button>
                </div>

                <div className="pt-1 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-600 dark:text-zinc-400">
                  <span className="truncate max-w-[280px]">
                    {gpsState.statusMessage}
                  </span>
                  <button
                    type="button"
                    onClick={() => gpsWorkplaceSyncService.forceSyncNow()}
                    disabled={gpsState.isSyncing}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 shrink-0"
                  >
                    <RefreshCw className={`w-3 h-3 ${gpsState.isSyncing ? 'animate-spin' : ''}`} />
                    <span>Sync Nu</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Neighborhood input */}
          {workRegion.scope === 'neighborhood' && (
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-semibold text-zinc-600 dark:text-zinc-400 mb-1">Wijk / Werkgebied:</label>
              <input
                type="text"
                value={workRegion.neighborhood || ''}
                onChange={(e) =>
                  onWorkRegionChange({
                    ...workRegion,
                    neighborhood: e.target.value,
                  })
                }
                placeholder="Bijv. Binnenstad, Overvecht, Kanaleneiland, Centrum-Oost..."
                className="w-full px-2.5 py-1.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-950 dark:text-white focus:outline-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* 4. ADAPTIEF LOGARITME & AKOESTISCHE FEEDBACK */}
      {activeSectorInfo && (
        <div
          className="p-3.5 rounded-2xl border space-y-2 animate-in fade-in"
          style={{
            backgroundColor: `${activeSectorInfo.color}15`,
            borderColor: `${activeSectorInfo.color}40`,
          }}
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" style={{ color: activeSectorInfo.color }} />
            <span className="font-bold text-xs text-zinc-950 dark:text-white">
              Toegepast Algoritme voor {activeOrg?.shortName || activeSectorInfo.label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800">
              <span className="opacity-60 block text-[9px] font-mono">AKOESTISCHE FOCUS:</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-200">{activeSectorInfo.acousticFocus}</span>
            </div>
            <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800">
              <span className="opacity-60 block text-[9px] font-mono">BINAURAL BASISFREQUENTIE:</span>
              <span className="font-bold font-mono" style={{ color: activeSectorInfo.color }}>
                {activeSectorInfo.defaultBinauralHz} Hz
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
