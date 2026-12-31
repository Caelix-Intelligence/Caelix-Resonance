import React, { useState, useEffect, useMemo } from 'react';
import {
  Check,
  Compass,
  Headphones,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  TreePine,
  Volume2,
  Sun,
  Moon,
  CloudRain,
  Wind,
  Cloud,
  Building2,
  Waves,
  Train,
  ShieldCheck,
  Zap,
  Home,
  Car,
  Briefcase,
  Layers,
  ChevronRight,
  Info,
  CheckCircle2,
  Shield,
  HeartHandshake,
  Activity,
  Bookmark,
  Save,
  RefreshCw,
  Droplets,
  Thermometer,
  Flower2,
} from 'lucide-react';
import { SOUNDSCAPES } from '../data/soundscapes';
import { LocationAcousticBiome, OrganizationInfo, SoundscapeId, UserProfile } from '../types';
import {
  CAELIX_BIOME_PRESETS,
  CaelixBiomeCategory,
  generateCaelixAcousticBiome,
  calculateSolarCircadian,
  fetchLiveWeather,
  KNOWN_LOCATIONS,
} from '../services/caelixBiomeEngine';
import {
  DutchNatureArea,
  COMPREHENSIVE_DUTCH_NATURE_DATABASE,
  discoverRealNatureAreasForLocation,
} from '../data/dutchNatureBiomesData';
import {
  TUSSENVOORZIENING_LOCATIONS,
  TussenvoorzieningLocation,
  TussenvoorzieningRegion,
  calculateDistanceMeters,
  detectTussenvoorzieningLocationFromGps,
} from '../data/tussenvoorzieningLocations';
import {
  OrganizationWorkZone,
  getOrganizationWorkZones,
  detectOrganizationZoneFromGps,
} from '../data/organizationWorkZones';
import { workLocationDiscoveryService } from '../services/workLocationDiscoveryService';

interface LocationBiomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLocationName: string;
  onApplyLocationTuning: (biome: LocationAcousticBiome) => void;
  isDarkTheme: boolean;
  activeProfile?: UserProfile;
  isTussenvoorzieningUser?: boolean;
}

const SAVED_HOME_COORDS_KEY = 'caelix_saved_home_coords_v1';

export const LocationBiomeModal: React.FC<LocationBiomeModalProps> = ({
  isOpen,
  onClose,
  currentLocationName,
  onApplyLocationTuning,
  isDarkTheme,
  activeProfile,
  isTussenvoorzieningUser,
}) => {
  // Determine active organization if user belongs to an organization (e.g. Politie Eenheid Midden-Nederland)
  const activeOrg: OrganizationInfo | null = useMemo(() => {
    if (!activeProfile || activeProfile.isIndependent) return null;
    if (activeProfile.organizations && activeProfile.organizations.length > 0) {
      if (activeProfile.activeOrganizationId) {
        const found = activeProfile.organizations.find((o) => o.id === activeProfile.activeOrganizationId);
        if (found) return found;
      }
      return activeProfile.organizations[0];
    }
    return null;
  }, [activeProfile]);

  // Determine if the current active profile is specifically De Tussenvoorziening
  const isTvUser = useMemo(() => {
    if (activeProfile) {
      if (activeProfile.isIndependent) return false;
      // If user has an active organization that is NOT Tussenvoorziening (e.g. Politie), they are definitely NOT a TV user!
      if (activeOrg && activeOrg.id !== 'org_tussenvoorziening') return false;
      if (activeProfile.organizations && activeProfile.organizations.length > 0) {
        return activeProfile.organizations.some((o) => o.id === 'org_tussenvoorziening');
      }
      return Boolean(activeProfile.isTussenvoorzieningUser);
    }
    // If no activeProfile is passed, respect the prop flag
    return Boolean(isTussenvoorzieningUser);
  }, [activeProfile, activeOrg, isTussenvoorzieningUser]);

  // Workplace / Organization acoustic zones (if non-TV or independent)
  const rawOrgZones = useMemo(() => {
    if (isTvUser) return [];
    return getOrganizationWorkZones(activeOrg, activeProfile);
  }, [isTvUser, activeOrg, activeProfile]);

  // Modal mode & tab states
  const [isTvMode, setIsTvMode] = useState<boolean>(isTvUser);
  const [selectedTvRegion, setSelectedTvRegion] = useState<string>('all');
  const [selectedTvLocationId, setSelectedTvLocationId] = useState<string>('tv_groeneweg');
  const [selectedOrgZoneId, setSelectedOrgZoneId] = useState<string>(() => rawOrgZones[0]?.id || '');
  const [workplaceSearchQuery, setWorkplaceSearchQuery] = useState<string>('');
  const [discoveredZones, setDiscoveredZones] = useState<OrganizationWorkZone[]>([]);
  const [isSearchingDynamic, setIsSearchingDynamic] = useState<boolean>(false);
  const [savedZoneNotice, setSavedZoneNotice] = useState<string | null>(null);

  // GPS and Distance States
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string | null>(null);
  const [isHomeOfficeFallback, setIsHomeOfficeFallback] = useState<boolean>(false);
  const [savedHomeCoords, setSavedHomeCoords] = useState<{ lat: number; lon: number } | null>(() => {
    try {
      const stored = localStorage.getItem(SAVED_HOME_COORDS_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // General Biome States
  const [activeTab, setActiveTab] = useState<'workplace' | 'general'>('workplace');
  const [searchQuery, setSearchQuery] = useState(
    currentLocationName ||
      (activeOrg
        ? `${activeOrg.city || 'Utrecht'}, ${activeOrg.name}`
        : isTvUser
        ? 'Utrecht, De Tussenvoorziening'
        : 'Utrecht Binnenstad')
  );
  const [selectedCategory, setSelectedCategory] = useState<CaelixBiomeCategory>('workplace');
  const [isLoading, setIsLoading] = useState(false);
  const [biomeData, setBiomeData] = useState<LocationAcousticBiome | null>(null);
  const [applied, setApplied] = useState(false);

  // Real Nature Discovery State (Zeist & Nederland)
  const [discoveredNatureAreas, setDiscoveredNatureAreas] = useState<DutchNatureArea[]>([]);
  const [isSearchingNature, setIsSearchingNature] = useState<boolean>(false);
  const [selectedNatureTypeFilter, setSelectedNatureTypeFilter] = useState<string>('all');
  const [selectedNatureAreaId, setSelectedNatureAreaId] = useState<string | null>(null);
  const [natureSearchQuery, setNatureSearchQuery] = useState<string>(() => {
    return activeProfile?.workRegion?.city || (currentLocationName ? currentLocationName.split(',')[0].trim() : 'Zeist');
  });
  const [isRefreshingWeather, setIsRefreshingWeather] = useState<boolean>(false);
  const [natureGpsNotice, setNatureGpsNotice] = useState<string | null>(null);

  // Filtered nature areas
  const filteredNatureAreas = useMemo(() => {
    let list = discoveredNatureAreas;
    if (selectedNatureTypeFilter !== 'all') {
      list = list.filter((a) => a.type === selectedNatureTypeFilter);
    }
    return list;
  }, [discoveredNatureAreas, selectedNatureTypeFilter]);

  // Load nature areas helper
  const loadNatureAreas = async (query: string, coords?: { lat: number; lon: number }) => {
    setIsSearchingNature(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set('q', query);
      if (coords) {
        params.set('lat', coords.lat.toString());
        params.set('lon', coords.lon.toString());
      }
      const res = await fetch(`/api/nature-discovery?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setDiscoveredNatureAreas(json.data);
          setIsSearchingNature(false);
          return;
        }
      }
    } catch {
      // offline fallback
    }

    try {
      const localAreas = await discoverRealNatureAreasForLocation(query, coords?.lat, coords?.lon);
      setDiscoveredNatureAreas(localAreas);
    } catch (err) {
      console.warn('Nature discovery fallback warning:', err);
    } finally {
      setIsSearchingNature(false);
    }
  };

  // Sync state whenever activeProfile or isTvUser updates
  useEffect(() => {
    setIsTvMode(isTvUser);
    if (rawOrgZones.length > 0 && !selectedOrgZoneId) {
      const preferred = activeProfile?.workRegion?.workZoneId
        ? rawOrgZones.find((z) => z.id === activeProfile.workRegion?.workZoneId)
        : null;
      setSelectedOrgZoneId(preferred?.id || rawOrgZones[0].id);
    }
  }, [isTvUser, rawOrgZones, activeProfile]);

  // Initial load when modal opens
  useEffect(() => {
    if (isOpen) {
      const initialCity = activeProfile?.workRegion?.city || 'Zeist';
      const initialCoords = gpsCoords || (activeProfile?.workRegion?.customGps ? { lat: activeProfile.workRegion.customGps.lat, lon: activeProfile.workRegion.customGps.lng } : undefined);
      loadNatureAreas(initialCity, initialCoords);

      if (!biomeData) {
        if (isTvUser && isTvMode) {
          handleSelectTvLocation('tv_groeneweg');
        } else if (!isTvUser && rawOrgZones.length > 0) {
          const preferred = activeProfile?.workRegion?.workZoneId
            ? rawOrgZones.find((z) => z.id === activeProfile.workRegion?.workZoneId)
            : null;
          handleSelectOrgZone(preferred || rawOrgZones[0]);
        } else {
          handleLoadGeneralPreset('workplace', 'Utrecht Binnenstad');
        }
      }
    }
  }, [isOpen, isTvUser, isTvMode]);

  // Compute live distances to Tussenvoorziening locations if GPS is available
  const tvLocationsWithDistance = useMemo(() => {
    if (!isTvUser) return [];
    return TUSSENVOORZIENING_LOCATIONS.map((loc) => {
      if (!gpsCoords || loc.isSpecialMode) {
        return { ...loc, currentDistanceMeters: undefined };
      }
      const dist = calculateDistanceMeters(
        gpsCoords.lat,
        gpsCoords.lon,
        loc.coordinates.lat,
        loc.coordinates.lon
      );
      return { ...loc, currentDistanceMeters: dist };
    });
  }, [isTvUser, gpsCoords]);

  // Filtered Tussenvoorziening locations based on region & search
  const filteredTvLocations = useMemo(() => {
    if (!isTvUser) return [];
    return tvLocationsWithDistance.filter((loc) => {
      if (selectedTvRegion !== 'all') {
        if (selectedTvRegion === 'Thuis & Ambulant' && !loc.isSpecialMode) return false;
        if (selectedTvRegion !== 'Thuis & Ambulant' && loc.region !== selectedTvRegion) return false;
      }
      if (workplaceSearchQuery.trim()) {
        const q = workplaceSearchQuery.toLowerCase();
        const matches =
          loc.name.toLowerCase().includes(q) ||
          loc.address.toLowerCase().includes(q) ||
          loc.city.toLowerCase().includes(q) ||
          loc.typeLabel.toLowerCase().includes(q) ||
          loc.region.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [isTvUser, tvLocationsWithDistance, selectedTvRegion, workplaceSearchQuery]);

  // Dynamic Geocoding & Workplace Discovery when user searches for any town/region (e.g. "Zeist")
  useEffect(() => {
    const q = workplaceSearchQuery.trim();
    if (isTvUser || q.length < 2) return;

    let isMounted = true;
    const timer = setTimeout(async () => {
      setIsSearchingDynamic(true);
      try {
        const generated = await workLocationDiscoveryService.searchWorkZones(
          q,
          activeOrg,
          activeProfile,
          gpsCoords || undefined
        );
        if (isMounted && generated.length > 0) {
          setDiscoveredZones((prev) => {
            const next = [...prev];
            for (const g of generated) {
              if (!next.some((n) => n.id === g.id)) {
                next.unshift(g);
              }
            }
            return next;
          });
        }
      } catch (err) {
        console.warn('Dynamic workplace geocoding error:', err);
      } finally {
        if (isMounted) setIsSearchingDynamic(false);
      }
    }, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [workplaceSearchQuery, isTvUser, activeOrg, activeProfile, gpsCoords]);

  // Combine rawOrgZones with discovered dynamic zones
  const allOrgZones = useMemo(() => {
    if (isTvUser) return [];
    const merged = [...rawOrgZones];
    for (const dz of discoveredZones) {
      if (!merged.some((m) => m.id === dz.id)) {
        merged.push(dz);
      }
    }
    return merged;
  }, [isTvUser, rawOrgZones, discoveredZones]);

  // Compute live distances for organization workplace zones
  const orgZonesWithDistance = useMemo(() => {
    if (isTvUser) return [];
    return allOrgZones.map((z) => {
      if (!gpsCoords || z.isSpecialMode || !z.coordinates) {
        return { ...z, currentDistanceMeters: undefined };
      }
      const dist = calculateDistanceMeters(
        gpsCoords.lat,
        gpsCoords.lon,
        z.coordinates.lat,
        z.coordinates.lon
      );
      return { ...z, currentDistanceMeters: Math.round(dist) };
    });
  }, [isTvUser, allOrgZones, gpsCoords]);

  // Filtered organization workplace zones
  const filteredOrgZones = useMemo(() => {
    if (isTvUser) return [];
    if (!workplaceSearchQuery.trim()) return orgZonesWithDistance;
    const q = workplaceSearchQuery.toLowerCase();
    return orgZonesWithDistance.filter(
      (z) =>
        z.name.toLowerCase().includes(q) ||
        z.city.toLowerCase().includes(q) ||
        z.typeLabel.toLowerCase().includes(q) ||
        z.address.toLowerCase().includes(q) ||
        z.description.toLowerCase().includes(q) ||
        z.acousticBiomeTitle.toLowerCase().includes(q)
    );
  }, [isTvUser, orgZonesWithDistance, workplaceSearchQuery]);

  // 1. Select specific De Tussenvoorziening Location
  const handleSelectTvLocation = async (locationId: string) => {
    setSelectedTvLocationId(locationId);
    setIsLoading(true);
    setApplied(false);

    try {
      const res = await fetch('/api/location-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tussenvoorzieningLocationId: locationId,
          isTussenvoorzieningUser: true,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setBiomeData(json.data);
        setIsHomeOfficeFallback(json.data.isHomeOfficeFallback || locationId === 'tv_thuiswerkplek');
        setIsLoading(false);
        return;
      }
    } catch {
      // Fallback to client engine
    }

    const localBiome = await generateCaelixAcousticBiome({
      tussenvoorzieningLocationId: locationId,
      isTussenvoorzieningUser: true,
    });
    setBiomeData(localBiome);
    setIsHomeOfficeFallback(localBiome.isHomeOfficeFallback || locationId === 'tv_thuiswerkplek');
    setIsLoading(false);
  };

  // 2. Select specific Organization Work Zone (e.g. Politie bureau, noodhulp voertuig, etc.)
  const handleSelectOrgZone = async (zone: OrganizationWorkZone) => {
    setSelectedOrgZoneId(zone.id);
    setIsLoading(true);
    setApplied(false);

    const lat = zone.coordinates?.lat ?? (gpsCoords?.lat ?? (activeProfile?.workRegion?.customGps?.lat ?? 52.09));
    const lon = zone.coordinates?.lon ?? (gpsCoords?.lon ?? (activeProfile?.workRegion?.customGps?.lng ?? 5.24));

    const solar = calculateSolarCircadian(lat, lon);
    const liveWeather = await fetchLiveWeather(lat, lon);

    const isHome = Boolean(zone.isSpecialMode && zone.id.includes('thuis'));
    const finalWeather = liveWeather?.weather || solar.weatherState;
    const finalTemp = liveWeather?.temperatureC ?? (solar.sunElevation > 0 ? 19 : 14);

    let decibels = zone.decibelEst;
    if (liveWeather) {
      if (liveWeather.weather === 'rain') decibels += 6;
      else if (liveWeather.windSpeedKmh > 35) decibels += 8;
    }

    const weatherAddon = liveWeather
      ? ` • Huidig lokaal weer: ${liveWeather.temperatureC}°C (${liveWeather.weatherDescription}), windsnelheid ${liveWeather.windSpeedKmh} km/u ${liveWeather.windDirectionText}.`
      : '';

    const biome: LocationAcousticBiome = {
      locationName: zone.name,
      acousticBiome: zone.acousticBiomeTitle,
      ambientNoiseLevel: decibels <= 45 ? 'laag' : decibels <= 62 ? 'gemiddeld' : 'hoog',
      decibelEst: decibels,
      noiseDescription: `${zone.description} (${zone.address}).${weatherAddon} Circadiaanse fase: ${solar.phaseName} (Zonstand: ${solar.sunElevation}°).`,
      recommendedSoundscape: zone.recommendedSoundscape,
      recommendedTuning: {
        binauralHz: zone.recommendedTuning.binauralHz,
        natureVolume: zone.recommendedTuning.natureVolume,
        noiseMaskingVolume: zone.recommendedTuning.noiseMaskingVolume,
        harmonicDroneVolume: zone.recommendedTuning.harmonicDroneVolume,
        sonyAncMode: zone.recommendedTuning.sonyAncMode,
      },
      calmingPointsOfInterest: zone.calmingPointsOfInterest || ['Rustzone', 'Pauzehoek', 'Buitenlucht'],
      soundscapeRecommendationNote: `${zone.recommendedTuning.binauralHz} Hz binaurale stimulatie gecombineerd met ${zone.recommendedSoundscape.replace(/_/g, ' ')} soundscape en actieve ruisonderdrukking (${zone.recommendedTuning.sonyAncMode === 'cancelling' ? 'Actieve ANC' : zone.recommendedTuning.sonyAncMode === 'off' ? 'ANC Uit' : 'Transparantiemodus'}).`,
      isHomeOfficeFallback: isHome,
      biomeCategory: 'workplace',
      weather: finalWeather,
      temperatureC: finalTemp,
      feelsLikeC: liveWeather?.feelsLikeC ?? finalTemp,
      humidityPercent: liveWeather?.humidityPercent,
      windSpeedKmh: liveWeather?.windSpeedKmh,
      windDirectionText: liveWeather?.windDirectionText,
      precipitationMm: liveWeather?.precipitationMm,
      cloudCoverPercent: liveWeather?.cloudCoverPercent,
      weatherDescription: liveWeather?.weatherDescription || (solar.weatherState === 'sunny' ? 'Helder & Wolkenloos' : 'Rustig weer'),
      observationTime: liveWeather?.observationTime || `${solar.timeFormatted}`,
      localTimeFormatted: solar.timeFormatted,
      isVerifiedLiveWeather: Boolean(liveWeather?.isVerifiedLiveWeather),
      weatherProvider: liveWeather?.weatherProvider || 'Open-Meteo KNMI/WMO Live Netwerk',
      circadianPhaseName: solar.phaseName,
      daylightLux: solar.daylightLux,
      sunElevation: solar.sunElevation,
    };

    setBiomeData(biome);
    setIsHomeOfficeFallback(isHome);
    setIsLoading(false);
  };

  // 2b. Select authentic Dutch Nature Area (Zeist bossen, slot, heide, parken, etc.)
  const handleSelectNatureArea = async (area: DutchNatureArea) => {
    setSelectedNatureAreaId(area.id);
    setIsLoading(true);
    setApplied(false);

    const lat = area.coordinates.lat;
    const lon = area.coordinates.lon;
    const solar = calculateSolarCircadian(lat, lon);
    const liveWeather = await fetchLiveWeather(lat, lon);

    const finalWeather = liveWeather?.weather || solar.weatherState;
    const finalTemp = liveWeather?.temperatureC ?? (solar.sunElevation > 0 ? 19 : 14);

    let decibels = area.decibelBaseline;
    if (liveWeather) {
      if (liveWeather.weather === 'rain') decibels += 5;
      else if (liveWeather.windSpeedKmh > 35) decibels += 7;
    }

    const weatherAddon = liveWeather
      ? ` • Huidig lokaal weer: ${liveWeather.temperatureC}°C (${liveWeather.weatherDescription}), wind ${liveWeather.windSpeedKmh} km/u ${liveWeather.windDirectionText}.`
      : '';

    const recSoundscape: SoundscapeId =
      area.type === 'forest'
        ? 'wiggly_forest'
        : area.type === 'water'
        ? 'relax'
        : area.type === 'estate'
        ? 'focus_timer'
        : 'wiggly_forest';

    const biome: LocationAcousticBiome = {
      locationName: area.name,
      acousticBiome: `${area.name} • ${area.typeLabel}`,
      ambientNoiseLevel: decibels <= 38 ? 'laag' : decibels <= 52 ? 'gemiddeld' : 'hoog',
      decibelEst: decibels,
      noiseDescription: `${area.description} Akoestische eigenschappen: ${area.acousticFeatures.join(', ')}.${weatherAddon} Circadiaanse fase: ${solar.phaseName}.`,
      recommendedSoundscape: recSoundscape,
      recommendedTuning: {
        binauralHz: area.type === 'forest' ? 7.83 : area.type === 'water' ? 8.5 : 10.0,
        natureVolume: 0.85,
        noiseMaskingVolume: 0.20,
        harmonicDroneVolume: 0.45,
        sonyAncMode: 'ambient_normal',
      },
      calmingPointsOfInterest: area.acousticFeatures,
      soundscapeRecommendationNote: `Bio-akoestische resonantie op basis van ${area.name} (${area.typeLabel}) met ${area.decibelBaseline} dB basisruis. ${area.acousticFeatures.join(' • ')}.`,
      isHomeOfficeFallback: false,
      biomeCategory: 'nature',
      weather: finalWeather,
      temperatureC: finalTemp,
      feelsLikeC: liveWeather?.feelsLikeC ?? finalTemp,
      humidityPercent: liveWeather?.humidityPercent,
      windSpeedKmh: liveWeather?.windSpeedKmh,
      windDirectionText: liveWeather?.windDirectionText,
      precipitationMm: liveWeather?.precipitationMm,
      cloudCoverPercent: liveWeather?.cloudCoverPercent,
      weatherDescription: liveWeather?.weatherDescription || (solar.weatherState === 'sunny' ? 'Helder & Wolkenloos' : 'Rustig weer'),
      observationTime: liveWeather?.observationTime || `${solar.timeFormatted}`,
      localTimeFormatted: solar.timeFormatted,
      isVerifiedLiveWeather: Boolean(liveWeather?.isVerifiedLiveWeather),
      weatherProvider: liveWeather?.weatherProvider || 'Open-Meteo KNMI/WMO Live Netwerk',
      circadianPhaseName: solar.phaseName,
      daylightLux: solar.daylightLux,
      sunElevation: solar.sunElevation,
    };

    setBiomeData(biome);
    setSearchQuery(area.name);
    setIsLoading(false);
  };

  // 2c. Dedicated GPS Scan for Nature & City Biomes
  const handleScanNatureGps = () => {
    if (!navigator.geolocation) {
      setNatureGpsNotice('GPS niet beschikbaar in deze browser.');
      return;
    }
    setNatureGpsNotice('GPS-locatie peilen voor actuele natuur- & parkzones in jouw omgeving...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsCoords({ lat: latitude, lon: longitude });
        try {
          const geo = await workLocationDiscoveryService.reverseGeocode(latitude, longitude);
          const cityFound = geo.municipality || 'Zeist';
          setNatureSearchQuery(cityFound);
          await loadNatureAreas(cityFound, { lat: latitude, lon: longitude });
          setNatureGpsNotice(`GPS gevonden: ${cityFound} (${geo.neighborhood}). Natuur- en groengebieden geladen!`);
        } catch {
          await loadNatureAreas('Zeist', { lat: latitude, lon: longitude });
          setNatureGpsNotice('Natuurgebieden bijgewerkt op basis van actuele GPS-coördinaten.');
        }
      },
      () => {
        setNatureGpsNotice('GPS time-out of geen toestemming. Voer handmatig een zoekterm in.');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // 3. Intelligent GPS Scan (dynamically routes to TV or user's organization)
  const handleScanGps = () => {
    if (!navigator.geolocation) {
      setGpsStatusMessage('GPS is niet beschikbaar in deze browser.');
      return;
    }

    setIsLoading(true);
    setApplied(false);

    const scanLabel = isTvUser
      ? 'GPS-locatie bepalen en vergelijken met 19 Tussenvoorziening locaties...'
      : activeOrg
      ? `GPS-locatie bepalen en vergelijken met ${activeOrg.shortName || activeOrg.name} locaties...`
      : 'GPS-locatie bepalen voor jouw akoestische werkplek...';
    setGpsStatusMessage(scanLabel);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsCoords({ lat: latitude, lon: longitude });

        if (isTvUser) {
          const detection = detectTussenvoorzieningLocationFromGps(latitude, longitude, savedHomeCoords);

          try {
            const res = await fetch('/api/location-grounding', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                latitude,
                longitude,
                isTussenvoorzieningUser: true,
                savedHomeCoords,
              }),
            });
            const json = await res.json();
            if (json.success && json.data) {
              setBiomeData(json.data);
              setSelectedTvLocationId(detection.matchedLocation.id);
              setIsHomeOfficeFallback(detection.isHomeOfficeFallback);
              setGpsStatusMessage(detection.explanation);
              setIsLoading(false);
              return;
            }
          } catch {
            // Client fallback
          }

          const localBiome = await generateCaelixAcousticBiome({
            latitude,
            longitude,
            isTussenvoorzieningUser: true,
            savedHomeCoords,
          });
          setBiomeData(localBiome);
          setSelectedTvLocationId(detection.matchedLocation.id);
          setIsHomeOfficeFallback(detection.isHomeOfficeFallback);
          setGpsStatusMessage(detection.explanation);
          setIsLoading(false);
        } else {
          // Organization GPS Detection with Live Reverse-Geocoding
          try {
            const geo = await workLocationDiscoveryService.reverseGeocode(latitude, longitude);
            const dynamicGenerated = workLocationDiscoveryService.generateDynamicWorkZonesForLocation(
              geo.municipality,
              { lat: latitude, lon: longitude },
              activeOrg,
              activeProfile
            );

            setDiscoveredZones((prev) => {
              const next = [...prev];
              for (const dg of dynamicGenerated) {
                if (!next.some((n) => n.id === dg.id)) {
                  next.unshift(dg);
                }
              }
              return next;
            });

            const orgResult = detectOrganizationZoneFromGps(
              latitude,
              longitude,
              activeOrg,
              activeProfile,
              savedHomeCoords
            );

            const chosenZone = orgResult.isHomeOfficeFallback
              ? orgResult.matchedZone
              : dynamicGenerated[0] || orgResult.matchedZone;

            setSelectedOrgZoneId(chosenZone.id);
            setIsHomeOfficeFallback(orgResult.isHomeOfficeFallback);
            setGpsStatusMessage(
              `GPS Gelokaliseerd: ${geo.municipality} (${geo.neighborhood}). Actuele operationele werkplekken en ruisprofielen voor ${activeOrg ? activeOrg.name : 'jouw werkprofiel'} direct bijgewerkt!`
            );
            handleSelectOrgZone(chosenZone);
          } catch {
            const orgResult = detectOrganizationZoneFromGps(
              latitude,
              longitude,
              activeOrg,
              activeProfile,
              savedHomeCoords
            );
            setSelectedOrgZoneId(orgResult.matchedZone.id);
            setIsHomeOfficeFallback(orgResult.isHomeOfficeFallback);
            setGpsStatusMessage(orgResult.explanation);
            handleSelectOrgZone(orgResult.matchedZone);
          }
        }
      },
      () => {
        setGpsStatusMessage('GPS-toegang geweigerd of time-out. Kies handmatig een locatie uit de lijst.');
        setIsLoading(false);
      },
      { timeout: 9000, enableHighAccuracy: true }
    );
  };

  // Save selected work zone permanently to profile
  const handleSaveZoneToProfile = (zone: OrganizationWorkZone, e: React.MouseEvent) => {
    e.stopPropagation();
    workLocationDiscoveryService.saveCustomWorkZone(zone);
    setSavedZoneNotice(`Werkzone '${zone.name}' succesvol opgeslagen in jouw werkprofiel!`);
    setTimeout(() => setSavedZoneNotice(null), 3500);
  };

  // Save current GPS as Home Office
  const handleSaveCurrentGpsAsHome = () => {
    if (!gpsCoords) return;
    try {
      localStorage.setItem(SAVED_HOME_COORDS_KEY, JSON.stringify(gpsCoords));
      setSavedHomeCoords(gpsCoords);
      setGpsStatusMessage('Huidige GPS-coördinaten succesvol opgeslagen als jouw vaste Thuiswerkplek / Rustbasis!');
    } catch (e) {
      console.error(e);
    }
  };

  // 4. General Biome Preset Selector
  const handleLoadGeneralPreset = async (category: CaelixBiomeCategory, customLocation?: string) => {
    setSelectedCategory(category);
    setIsLoading(true);
    setApplied(false);
    setIsHomeOfficeFallback(false);

    // If workplace is selected and the user has a specialized organization (like Politie Eenheid Midden-Nederland)
    if (category === 'workplace' && !isTvUser && rawOrgZones.length > 0) {
      const targetZone = rawOrgZones[0];
      setSelectedOrgZoneId(targetZone.id);
      await handleSelectOrgZone(targetZone);
      return;
    }

    // If night is selected, generate a clean regenerative home bedroom night biome
    if (category === 'night') {
      const lat = gpsCoords?.lat ?? (activeProfile?.workRegion?.customGps?.lat ?? 52.09);
      const lon = gpsCoords?.lon ?? (activeProfile?.workRegion?.customGps?.lng ?? 5.12);
      const solar = calculateSolarCircadian(lat, lon);
      const liveWeather = await fetchLiveWeather(lat, lon);
      const isPolice = activeOrg?.sector === 'emergency_police';

      const weatherAddon = liveWeather
        ? ` • Buiten: ${liveWeather.temperatureC}°C (${liveWeather.weatherDescription}), wind ${liveWeather.windSpeedKmh} km/u.`
        : '';

      const nightBiome: LocationAcousticBiome = {
        locationName: 'Slaapkamer & Thuisbasis',
        acousticBiome: isPolice ? 'Herstellende Nachtrust na Onregelmatige Dienst' : 'Nacht & Rust • Regeneratieve Slaap',
        ambientNoiseLevel: 'laag',
        decibelEst: 26,
        noiseDescription: isPolice
          ? `Gedempte, verduisterde slaapkamer. Afbouw van alertheid en spanning na de dienst.${weatherAddon} Circadiaanse fase: ${solar.phaseName}.`
          : `Rustgevende slaapomgeving met minimale achtergrondprikkels ter bevordering van diepe regeneratieve nachtrust.${weatherAddon} Circadiaanse fase: ${solar.phaseName}.`,
        recommendedSoundscape: 'sleep',
        recommendedTuning: {
          binauralHz: 2.5,
          natureVolume: 0.35,
          noiseMaskingVolume: 0.20,
          harmonicDroneVolume: 0.35,
          sonyAncMode: 'off',
        },
        calmingPointsOfInterest: ['Verduisterde Slaapkamer', 'Rustruimte', 'Frisse Avondlucht'],
        soundscapeRecommendationNote:
          'Zachte 2.5 Hz deltagolven en harmonische drones verminderen overprikkeling en stimuleren fysiologisch herstel na de inzet.',
        isHomeOfficeFallback: false,
        biomeCategory: 'night',
        weather: liveWeather?.weather || solar.weatherState,
        temperatureC: liveWeather?.temperatureC ?? 16,
        feelsLikeC: liveWeather?.feelsLikeC ?? 16,
        humidityPercent: liveWeather?.humidityPercent,
        windSpeedKmh: liveWeather?.windSpeedKmh,
        windDirectionText: liveWeather?.windDirectionText,
        precipitationMm: liveWeather?.precipitationMm,
        cloudCoverPercent: liveWeather?.cloudCoverPercent,
        weatherDescription: liveWeather?.weatherDescription || 'Rustige nachtelijke atmosfeer',
        observationTime: liveWeather?.observationTime || `${solar.timeFormatted}`,
        localTimeFormatted: solar.timeFormatted,
        isVerifiedLiveWeather: Boolean(liveWeather?.isVerifiedLiveWeather),
        weatherProvider: liveWeather?.weatherProvider || 'Open-Meteo KNMI/WMO Live Netwerk',
        circadianPhaseName: solar.phaseName,
        daylightLux: solar.daylightLux,
        sunElevation: solar.sunElevation,
      };

      setBiomeData(nightBiome);
      setSearchQuery('Slaapkamer & Thuisbasis');
      setIsLoading(false);
      return;
    }

    const locName = customLocation || CAELIX_BIOME_PRESETS[category].defaultLocation;
    setSearchQuery(locName);

    try {
      const res = await fetch('/api/location-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: locName,
          biomePreset: category,
          isTussenvoorzieningUser: isTvUser,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setBiomeData(json.data);
        setIsLoading(false);
        return;
      }
    } catch {}

    const localBiome = await generateCaelixAcousticBiome({
      location: locName,
      biomePreset: category,
      isTussenvoorzieningUser: isTvUser,
    });
    setBiomeData(localBiome);
    setIsLoading(false);
  };

  // 5. General Search Submit (syncs both Biome and Nature discovery)
  const handleGeneralSearchSubmit = async (queryToUse?: string) => {
    const loc = queryToUse || searchQuery;
    if (!loc.trim()) return;

    setIsLoading(true);
    setApplied(false);
    setNatureSearchQuery(loc);
    loadNatureAreas(loc, gpsCoords || undefined);

    try {
      const res = await fetch('/api/location-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: loc }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setBiomeData(json.data);
        if (json.data.biomeCategory) setSelectedCategory(json.data.biomeCategory);
        setIsLoading(false);
        return;
      }
    } catch {}

    const localBiome = await generateCaelixAcousticBiome({ location: loc });
    setBiomeData(localBiome);
    if (localBiome.biomeCategory) setSelectedCategory(localBiome.biomeCategory);
    setIsLoading(false);
  };

  // 6. Refresh Live Telemetry (re-polls Open-Meteo & KNMI station)
  const handleRefreshLiveTelemetry = async () => {
    if (!biomeData) return;
    setIsRefreshingWeather(true);
    try {
      let lat = 52.09;
      let lon = 5.24;
      if (gpsCoords) {
        lat = gpsCoords.lat;
        lon = gpsCoords.lon;
      } else if (activeProfile?.workRegion?.customGps) {
        lat = activeProfile.workRegion.customGps.lat;
        lon = activeProfile.workRegion.customGps.lng;
      }

      const liveWeather = await fetchLiveWeather(lat, lon);
      const solar = calculateSolarCircadian(lat, lon);

      if (liveWeather) {
        setBiomeData((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            weather: liveWeather.weather,
            temperatureC: liveWeather.temperatureC,
            feelsLikeC: liveWeather.feelsLikeC,
            humidityPercent: liveWeather.humidityPercent,
            windSpeedKmh: liveWeather.windSpeedKmh,
            windDirectionText: liveWeather.windDirectionText,
            precipitationMm: liveWeather.precipitationMm,
            cloudCoverPercent: liveWeather.cloudCoverPercent,
            weatherDescription: liveWeather.weatherDescription,
            observationTime: liveWeather.observationTime,
            localTimeFormatted: solar.timeFormatted,
            isVerifiedLiveWeather: true,
            weatherProvider: liveWeather.weatherProvider,
            circadianPhaseName: solar.phaseName,
            daylightLux: solar.daylightLux,
            sunElevation: solar.sunElevation,
          };
        });
      }
    } catch (err) {
      console.warn('Refresh telemetry error:', err);
    } finally {
      setTimeout(() => setIsRefreshingWeather(false), 500);
    }
  };

  // Apply tuning directly to soundscape & headphones
  const handleApply = () => {
    if (!biomeData) return;
    onApplyLocationTuning(biomeData);
    setApplied(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // Weather icon helper
  const getWeatherIcon = (weather?: string) => {
    switch (weather) {
      case 'rain':
        return <CloudRain className="w-4 h-4 text-cyan-400" />;
      case 'windy':
        return <Wind className="w-4 h-4 text-teal-400" />;
      case 'cloudy':
        return <Cloud className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />;
      case 'night':
        return <Moon className="w-4 h-4 text-indigo-400" />;
      default:
        return <Sun className="w-4 h-4 text-amber-400" />;
    }
  };

  // Header Subtitle Dynamic String
  const headerSubtitle = useMemo(() => {
    if (isTvUser) {
      return 'Directe afstemming op Tussenvoorziening locaties, GPS-detectie en thuiswerkplekken';
    }
    if (activeOrg) {
      return `Directe akoestische afstemming op ${activeOrg.name}, omgevings-GPS en operationele werkplekken`;
    }
    return 'Directe akoestische afstemming op omgevingsakoestiek, werkplekken en live GPS';
  }, [isTvUser, activeOrg]);

  // Tab 1 Title
  const workplaceTabLabel = useMemo(() => {
    if (isTvUser) {
      return `Tussenvoorziening Locaties & Thuiswerk (${TUSSENVOORZIENING_LOCATIONS.length})`;
    }
    if (activeOrg) {
      return `${activeOrg.shortName || activeOrg.name} & Dienstzones (${rawOrgZones.length})`;
    }
    return `Mijn Werkplek & Dagritme (${rawOrgZones.length})`;
  }, [isTvUser, activeOrg, rawOrgZones]);

  // Quick Home & Transit Action Buttons
  const homeZone = useMemo(() => {
    if (isTvUser) return null;
    return rawOrgZones.find((z) => z.isSpecialMode && z.id.includes('thuis')) || rawOrgZones[0];
  }, [isTvUser, rawOrgZones]);

  const transitZone = useMemo(() => {
    if (isTvUser) return null;
    return rawOrgZones.find((z) => z.isSpecialMode && !z.id.includes('thuis')) || rawOrgZones[1];
  }, [isTvUser, rawOrgZones]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      <div
        className={`w-full max-w-3xl max-h-[92vh] rounded-3xl border flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 shadow-2xl ${
          isDarkTheme ? 'bg-zinc-950 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center border"
              style={{
                backgroundColor: activeOrg?.badgeColor ? `${activeOrg.badgeColor}20` : 'rgba(16, 185, 129, 0.1)',
                borderColor: activeOrg?.badgeColor ? `${activeOrg.badgeColor}40` : 'rgba(16, 185, 129, 0.2)',
                color: activeOrg?.badgeColor || '#10b981',
              }}
            >
              <Compass className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base tracking-tight">Akoestisch Bioom & Omgeving</h3>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded-full border flex items-center gap-1"
                  style={{
                    backgroundColor: activeOrg?.badgeColor ? `${activeOrg.badgeColor}15` : 'rgba(16, 185, 129, 0.15)',
                    color: activeOrg?.badgeColor || '#10b981',
                    borderColor: activeOrg?.badgeColor ? `${activeOrg.badgeColor}35` : 'rgba(16, 185, 129, 0.3)',
                  }}
                >
                  <ShieldCheck className="w-3 h-3" />
                  Caelix Acoustic Biome Engine
                </span>
              </div>
              <p className="text-xs opacity-60">{headerSubtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
            aria-label="Sluiten"
          >
            ✕
          </button>
        </div>

        {/* Top Mode Bar: Responsive to User's actual Organization & Profile */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-zinc-100 dark:from-zinc-900 via-zinc-100 dark:via-zinc-900/80 to-zinc-50 dark:to-zinc-950 border-b border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-xs truncate">
            {isTvUser ? (
              <>
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="font-semibold text-emerald-800 dark:text-emerald-300">Medewerker De Tussenvoorziening</span>
                <span className="text-[10px] opacity-60 hidden sm:inline">&bull; 19 Locaties + Thuiswerk Fallback</span>
              </>
            ) : activeOrg ? (
              <>
                <div
                  className="w-2 h-2 rounded-full animate-ping"
                  style={{ backgroundColor: activeOrg.badgeColor || '#3b82f6' }}
                />
                <span className="font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" style={{ color: activeOrg.badgeColor || '#3b82f6' }} />
                  <span>Werkprofiel: {activeOrg.name}</span>
                </span>
                <span className="text-[10px] opacity-60 hidden sm:inline">
                  &bull; {activeProfile?.name ? `${activeProfile.name} • ` : ''}
                  {activeOrg.city || 'Regio'}
                </span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-semibold text-cyan-800 dark:text-cyan-300">Zelfstandig / Particulier Gebruik</span>
                <span className="text-[10px] opacity-60 hidden sm:inline">
                  &bull; {activeProfile?.name || 'Persoonlijk Profiel'}
                </span>
              </>
            )}
          </div>

          {/* TV User toggle between TV mode and Standard mode */}
          {isTvUser && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsTvMode(!isTvMode);
                  if (!isTvMode) setActiveTab('workplace');
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition border ${
                  isTvMode
                    ? 'bg-emerald-600/30 border-emerald-500/50 text-emerald-800 dark:text-emerald-300'
                    : 'bg-zinc-200 dark:bg-zinc-800/60 border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{isTvMode ? 'Tussenvoorziening Modus Actief' : 'Standaard Modus'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="px-4 pt-2.5 pb-1 border-b border-zinc-200 dark:border-zinc-800/60 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('workplace')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === 'workplace'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            {isTvUser ? (
              <Building2 className="w-3.5 h-3.5" />
            ) : activeOrg ? (
              <Briefcase className="w-3.5 h-3.5" />
            ) : (
              <Home className="w-3.5 h-3.5" />
            )}
            <span>{workplaceTabLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
              activeTab === 'general'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Algemene Natuur- & Stadbiomen</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* TAB 1: WORKPLACE / ORGANISATIE / TV LOCATIES */}
          {activeTab === 'workplace' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* GPS Scan & Fallback Card */}
              <div
                className="p-4 rounded-2xl border space-y-3"
                style={{
                  borderColor: activeOrg?.badgeColor ? `${activeOrg.badgeColor}35` : 'rgba(16, 185, 129, 0.3)',
                  backgroundColor: activeOrg?.badgeColor
                    ? `${activeOrg.badgeColor}0d`
                    : 'rgba(6, 78, 59, 0.2)',
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span
                      className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                      style={{ color: activeOrg?.badgeColor || '#34d399' }}
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>GPS Locatie-Herkenning & Terugval</span>
                    </span>
                    <p className="text-xs opacity-75 mt-0.5 leading-relaxed">
                      {isTvUser
                        ? 'Berekent via live GPS direct bij welk Tussenvoorziening pand je bent. Buiten bereik? Dan schakelt de app automatisch naar Thuiswerkplek & Ambulante Begeleiding.'
                        : activeOrg
                        ? `Berekent via live GPS de afstand tot ${activeOrg.name} locaties (${activeOrg.city || 'werkgebied'}). Buiten bereik? Dan schakelt de app automatisch naar jouw Thuiswerkplek & Rustbasis.`
                        : 'Berekent via live GPS jouw lokale omgevingsakoestiek en stemt direct af op jouw huidige werklocatie of thuisbasis.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleScanGps}
                    disabled={isLoading}
                    className="px-4 py-2.5 rounded-xl text-zinc-950 dark:text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-md shrink-0 hover:opacity-90"
                    style={{ backgroundColor: activeOrg?.badgeColor || '#059669' }}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                    <span>Scan Live GPS</span>
                  </button>
                </div>

                {/* GPS Status / Detection Explanation */}
                {gpsStatusMessage && (
                  <div
                    className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                      isHomeOfficeFallback
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
                    }`}
                  >
                    {isHomeOfficeFallback ? (
                      <Home className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 space-y-1">
                      <p>{gpsStatusMessage}</p>
                      {gpsCoords && isHomeOfficeFallback && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={handleSaveCurrentGpsAsHome}
                            className="px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-[11px] font-medium text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 transition"
                          >
                            📌 Sla huidige GPS op als 'Mijn Thuiswerkplek'
                          </button>
                          {savedHomeCoords && (
                            <span className="text-[10px] text-zinc-600 dark:text-zinc-400">
                              (Thuislocatie geregistreerd)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Toggle between Home Worker & Transit */}
                {isTvUser ? (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSelectTvLocation('tv_thuiswerkplek')}
                      className={`flex-1 py-2 px-3 rounded-xl border text-left transition flex items-center justify-between ${
                        selectedTvLocationId === 'tv_thuiswerkplek'
                          ? 'border-emerald-500 bg-emerald-500/20 text-zinc-950 dark:text-white'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-emerald-400" />
                        <div>
                          <div className="text-xs font-bold leading-tight">Mijn Thuiswerkplek</div>
                          <div className="text-[10px] opacity-60">Focus, rapportage & spraakmaskering</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                        44 dB
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTvLocation('tv_ambulant_onderweg')}
                      className={`flex-1 py-2 px-3 rounded-xl border text-left transition flex items-center justify-between ${
                        selectedTvLocationId === 'tv_ambulant_onderweg'
                          ? 'border-emerald-500 bg-emerald-500/20 text-zinc-950 dark:text-white'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Car className="w-4 h-4 text-cyan-400" />
                        <div>
                          <div className="text-xs font-bold leading-tight">Ambulant / Onderweg</div>
                          <div className="text-[10px] opacity-60">Reistijd tussen cliënten & decompressie</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                        74 dB
                      </span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 pt-1">
                    {homeZone && (
                      <button
                        type="button"
                        onClick={() => handleSelectOrgZone(homeZone)}
                        className={`flex-1 py-2 px-3 rounded-xl border text-left transition flex items-center justify-between ${
                          selectedOrgZoneId === homeZone.id
                            ? 'border-emerald-500 bg-emerald-500/20 text-zinc-950 dark:text-white'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Home className="w-4 h-4 text-emerald-400" />
                          <div>
                            <div className="text-xs font-bold leading-tight">{homeZone.shortName}</div>
                            <div className="text-[10px] opacity-60">{homeZone.address}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                          {homeZone.decibelEst} dB
                        </span>
                      </button>
                    )}

                    {transitZone && (
                      <button
                        type="button"
                        onClick={() => handleSelectOrgZone(transitZone)}
                        className={`flex-1 py-2 px-3 rounded-xl border text-left transition flex items-center justify-between ${
                          selectedOrgZoneId === transitZone.id
                            ? 'border-emerald-500 bg-emerald-500/20 text-zinc-950 dark:text-white'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Car className="w-4 h-4 text-cyan-400" />
                          <div>
                            <div className="text-xs font-bold leading-tight">{transitZone.shortName}</div>
                            <div className="text-[10px] opacity-60">{transitZone.address}</div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300">
                          {transitZone.decibelEst} dB
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Search & Region Filter Bar for Workplace / Locations */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div
                    className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl border ${
                      isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    <Search className="w-4 h-4 opacity-50 shrink-0" />
                    <input
                      type="text"
                      value={workplaceSearchQuery}
                      onChange={(e) => setWorkplaceSearchQuery(e.target.value)}
                      placeholder={
                        isTvUser
                          ? 'Zoek Tussenvoorziening locatie of adres (bijv. Jansveld, Groeneweg, Bolksbeek)...'
                          : activeOrg
                          ? `Zoek ${activeOrg.shortName || activeOrg.name} werkzone (bijv. bureau, meldkamer, cooldown)...`
                          : 'Zoek werkzone of activiteit...'
                      }
                      className="w-full bg-transparent text-xs focus:outline-hidden"
                    />
                    {workplaceSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setWorkplaceSearchQuery('')}
                        className="text-xs opacity-50 hover:opacity-100"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Region Chips for TV users */}
                {isTvUser && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                    {[
                      { id: 'all', label: 'Alle Locaties (21)' },
                      { id: 'Thuis & Ambulant', label: '🏠 Thuis & Ambulant' },
                      { id: 'Utrecht Centrum & West', label: 'Centrum & West (7)' },
                      { id: 'Utrecht Zuid & Leidsche Rijn', label: 'Zuid & Leidsche Rijn (4)' },
                      { id: 'Utrecht Noord & Overvecht', label: 'Noord & Overvecht (4)' },
                      { id: 'Regio Lekstroom & Zeist', label: 'Lekstroom, Zeist & Woerden (3)' },
                      { id: 'Regio Amersfoort & Vecht', label: 'Amersfoort & Vecht (2)' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedTvRegion(r.id)}
                        className={`px-3 py-1 rounded-full text-[11px] shrink-0 transition border ${
                          selectedTvRegion === r.id
                            ? 'bg-emerald-600 border-emerald-500 text-white font-semibold'
                            : 'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-zinc-200'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* LIST / GRID: TV LOCATIONS OR TAILORED WORK ZONES */}
              {isTvUser ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-300">
                      Tussenvoorziening Locaties ({filteredTvLocations.length})
                    </span>
                    <span className="text-[10px] opacity-50 font-mono">
                      Bron: tussenvoorziening.nl/waar-werken-we
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[36vh] overflow-y-auto pr-1">
                    {filteredTvLocations.map((loc) => {
                      const isSelected = selectedTvLocationId === loc.id;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelectTvLocation(loc.id)}
                          className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/30'
                              : isDarkTheme
                              ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                              : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-1 mb-1">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700/80 text-emerald-800 dark:text-emerald-300 font-medium">
                                {loc.typeLabel}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {loc.currentDistanceMeters !== undefined && (
                                  <span
                                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                      loc.currentDistanceMeters <= 450
                                        ? 'bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-500/50'
                                        : 'bg-zinc-200 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400'
                                    }`}
                                  >
                                    {loc.currentDistanceMeters < 1000
                                      ? `${loc.currentDistanceMeters}m`
                                      : `${(loc.currentDistanceMeters / 1000).toFixed(1)}km`}
                                  </span>
                                )}
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300">
                                  {loc.decibelEst} dB
                                </span>
                              </div>
                            </div>

                            <div className="font-bold text-xs leading-snug text-zinc-100">{loc.name}</div>
                            <div className="text-[11px] opacity-60 truncate mt-0.5">{loc.address}</div>
                          </div>

                          <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/50 flex items-center justify-between text-[10px]">
                            <span className="text-emerald-400/90 font-medium truncate">
                              {loc.recommendedSoundscape.replace(/_/g, ' ')} &bull;{' '}
                              {loc.recommendedTuning.binauralHz} Hz
                            </span>
                            <span className="opacity-40 font-mono capitalize shrink-0 ml-1">
                              {loc.city}
                            </span>
                          </div>

                          {isSelected && (
                            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* ORGANIZATION WORK ZONES GRID (e.g. Politie Eenheid Midden-Nederland) */
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-300">
                      {activeOrg ? `${activeOrg.name} Werkzones` : 'Werkplek & Dagritme Zones'} (
                      {filteredOrgZones.length})
                    </span>
                    <span className="text-[10px] opacity-50 font-mono">
                      {activeOrg ? `Sector: ${activeOrg.sector.replace(/_/g, ' ')}` : 'Persoonlijk Profiel'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[36vh] overflow-y-auto pr-1">
                    {filteredOrgZones.map((zone) => {
                      const isSelected = selectedOrgZoneId === zone.id;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={() => handleSelectOrgZone(zone)}
                          className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                            isSelected
                              ? 'border-blue-500 bg-blue-500/15 shadow-md shadow-blue-500/5 ring-1 ring-blue-500/30'
                              : isDarkTheme
                              ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                              : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-1 mb-1">
                              <span
                                className="text-[10px] font-mono px-2 py-0.5 rounded-full border font-medium"
                                style={{
                                  backgroundColor: activeOrg?.badgeColor
                                    ? `${activeOrg.badgeColor}20`
                                    : 'rgba(59, 130, 246, 0.2)',
                                  borderColor: activeOrg?.badgeColor
                                    ? `${activeOrg.badgeColor}40`
                                    : 'rgba(59, 130, 246, 0.4)',
                                  color: activeOrg?.badgeColor || '#60a5fa',
                                }}
                              >
                                {zone.typeLabel}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {zone.currentDistanceMeters !== undefined && (
                                  <span
                                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                      zone.currentDistanceMeters <= 450
                                        ? 'bg-blue-500/30 text-blue-800 dark:text-blue-300 border border-blue-500/50'
                                        : 'bg-zinc-200 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400'
                                    }`}
                                  >
                                    {zone.currentDistanceMeters < 1000
                                      ? `${zone.currentDistanceMeters}m`
                                      : `${(zone.currentDistanceMeters / 1000).toFixed(1)}km`}
                                  </span>
                                )}
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300">
                                  {zone.decibelEst} dB
                                </span>
                              </div>
                            </div>

                            <div className="font-bold text-xs leading-snug text-zinc-100">{zone.name}</div>
                            <div className="text-[11px] opacity-60 truncate mt-0.5">{zone.description}</div>
                          </div>

                          <div className="mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/50 flex items-center justify-between text-[10px]">
                            <span className="text-blue-400/90 font-medium truncate">
                              {zone.recommendedSoundscape.replace(/_/g, ' ')} &bull;{' '}
                              {zone.recommendedTuning.binauralHz} Hz
                            </span>
                            <span className="opacity-40 font-mono capitalize shrink-0 ml-1">
                              {zone.city}
                            </span>
                          </div>

                          {isSelected && (
                            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ALGEMENE NATUUR- & STADBIOMEN (ECHTE WAARHEIDSINFORMATIE) */}
          {activeTab === 'general' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              {/* GPS Scan & Omgevingspeiling Banner */}
              <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Live GPS Omgevingsscan voor Natuur & Parken</span>
                    </span>
                    <p className="text-xs opacity-75 mt-0.5 leading-relaxed text-zinc-800 dark:text-zinc-300">
                      Peilt direct via actuele GPS-coördinaten en OpenStreetMap / Kadaster alle echte bossen, landgoederen,
                      stadsparken en watergebieden in jouw directe omgeving.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleScanNatureGps}
                    disabled={isSearchingNature}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-md shrink-0"
                  >
                    {isSearchingNature ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                    <span>Scan Natuur via GPS</span>
                  </button>
                </div>

                {natureGpsNotice && (
                  <div className="p-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/40 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{natureGpsNotice}</span>
                  </div>
                )}
              </div>

              {/* Zoekbalk & Plaatsenselector */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div
                    className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-2xl border ${
                      isDarkTheme ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-zinc-100 border-zinc-300 text-zinc-900'
                    }`}
                  >
                    <Search className="w-4 h-4 opacity-50 shrink-0" />
                    <input
                      type="text"
                      value={natureSearchQuery}
                      onChange={(e) => setNatureSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          loadNatureAreas(natureSearchQuery, gpsCoords || undefined);
                        }
                      }}
                      placeholder="Zoek natuurgebied, park of gemeente (bijv. 'Zeist', 'Het Zeisterbos', 'Amelisweerd', 'Vondelpark')..."
                      className="w-full bg-transparent text-xs focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => loadNatureAreas(natureSearchQuery, gpsCoords || undefined)}
                    disabled={isSearchingNature}
                    className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-xs shrink-0"
                  >
                    {isSearchingNature ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Zoek Gebieden</span>}
                  </button>
                </div>

                {/* Snelle Gemeenteknoppen */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                  <span className="text-[11px] opacity-50 shrink-0">Directe regio's:</span>
                  {[
                    { label: 'Zeist (8 natuurzones)', q: 'Zeist' },
                    { label: 'Utrechtse Heuvelrug', q: 'Doorn Amerongen' },
                    { label: 'De Bilt & Bilthoven', q: 'De Bilt' },
                    { label: 'Soest & Baarn', q: 'Soest' },
                    { label: 'Utrecht Binnenstad & Parken', q: 'Utrecht' },
                    { label: 'Amsterdam Bos & Vondelpark', q: 'Amsterdam' },
                    { label: 'Kust & Scheveningen', q: 'Den Haag Scheveningen' },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setNatureSearchQuery(p.q);
                        loadNatureAreas(p.q, gpsCoords || undefined);
                      }}
                      className="px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-[11px] text-zinc-800 dark:text-zinc-300 shrink-0 transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                {[
                  { id: 'all', label: `Alles (${discoveredNatureAreas.length})` },
                  { id: 'forest', label: '🌲 Bossen & Heuvelrug' },
                  { id: 'estate', label: '🏰 Buitenplaatsen & Landgoederen' },
                  { id: 'park', label: '🌿 Stadsparken & Groen' },
                  { id: 'water', label: '🌊 Water & Kust' },
                  { id: 'urban_garden', label: '🧘 Binnenstedelijke Luwtes' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedNatureTypeFilter(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition border shrink-0 ${
                      selectedNatureTypeFilter === cat.id
                        ? 'bg-emerald-600/30 border-emerald-500/60 text-emerald-800 dark:text-emerald-200'
                        : 'bg-zinc-50 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Discovered Real Nature Areas Grid */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <TreePine className="w-3.5 h-3.5" />
                    <span>Actueel Ontdekte Natuurgebieden ({filteredNatureAreas.length})</span>
                  </span>
                  <span className="text-[10px] opacity-60 font-mono">
                    {natureSearchQuery ? `Regio: ${natureSearchQuery}` : 'Geverifieerd Kadaster & OSM'}
                  </span>
                </div>

                {isSearchingNature ? (
                  <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center gap-2 text-zinc-600 dark:text-zinc-400">
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                    <span className="text-xs">Reële parken, bossen en stiltezones in {natureSearchQuery} scannen...</span>
                  </div>
                ) : filteredNatureAreas.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-600 dark:text-zinc-400 space-y-2">
                    <p>Geen specifieke natuurgebieden gevonden voor de zoekterm '{natureSearchQuery}'.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setNatureSearchQuery('Zeist');
                        loadNatureAreas('Zeist', gpsCoords || undefined);
                      }}
                      className="px-3 py-1 rounded-lg bg-emerald-600/30 border border-emerald-500/40 text-emerald-800 dark:text-emerald-300 font-medium"
                    >
                      Toon natuurgebieden in Zeist & Utrechtse Heuvelrug
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[38vh] overflow-y-auto pr-1">
                    {filteredNatureAreas.map((area) => {
                      const isSelected = selectedNatureAreaId === area.id || biomeData?.locationName === area.name;
                      return (
                        <div
                          key={area.id}
                          className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden flex flex-col justify-between ${
                            isSelected
                              ? 'border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-500/10 ring-1 ring-emerald-500/30'
                              : isDarkTheme
                              ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                              : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-1 mb-1">
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border font-medium bg-emerald-500/15 border-emerald-500/30 text-emerald-800 dark:text-emerald-300">
                                {area.typeLabel}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {area.distanceMeters !== undefined && (
                                  <span
                                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                                      area.distanceMeters <= 800
                                        ? 'bg-emerald-500/30 text-emerald-800 dark:text-emerald-300 border border-emerald-500/50'
                                        : 'bg-zinc-200 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400'
                                    }`}
                                  >
                                    {area.distanceMeters < 1000
                                      ? `${area.distanceMeters}m`
                                      : `${(area.distanceMeters / 1000).toFixed(1)}km`}
                                  </span>
                                )}
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300">
                                  {area.decibelBaseline} dB
                                </span>
                              </div>
                            </div>

                            <div className="font-bold text-xs leading-snug text-zinc-100 flex items-center justify-between">
                              <span>{area.name}</span>
                              <span className="text-[10px] text-zinc-600 dark:text-zinc-400 font-normal">({area.municipality})</span>
                            </div>
                            <div className="text-[11px] opacity-70 line-clamp-2 mt-0.5 leading-relaxed text-zinc-800 dark:text-zinc-300">
                              {area.description}
                            </div>

                            {/* Acoustic Features Tags */}
                            <div className="flex flex-wrap gap-1 mt-2">
                              {area.acousticFeatures.slice(0, 3).map((feat, idx) => (
                                <span
                                  key={idx}
                                  className="text-[9px] px-1.5 py-0.5 rounded-md bg-zinc-200 dark:bg-zinc-800/90 text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700/60"
                                >
                                  {feat}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800/60 flex items-center justify-between text-[11px]">
                            <span className="text-emerald-400/90 text-[10px] font-mono">
                              Basisruis: {area.decibelBaseline} dB
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSelectNatureArea(area)}
                              className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                                isSelected
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-zinc-200 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-zinc-950 dark:hover:text-white text-zinc-900 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700'
                              }`}
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>{isSelected ? 'Actief Bioom' : 'Stem hierop af'}</span>
                            </button>
                          </div>

                          {isSelected && (
                            <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 6 Core Archetypes (Foundational reference) */}
              <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span>Algemene Akoestische Archetypen (Caelix Algoritmen):</span>
                  </span>
                  <span className="text-[10px] opacity-50 font-mono">6 Hoofdcategorieën</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(CAELIX_BIOME_PRESETS) as CaelixBiomeCategory[]).map((cat) => {
                    const p = CAELIX_BIOME_PRESETS[cat];
                    const isSelected = selectedCategory === cat && !selectedNatureAreaId;
                    const isPolice = activeOrg?.sector === 'emergency_police';

                    const displayName =
                      cat === 'workplace'
                        ? isPolice
                          ? 'Politie & Dienst'
                          : activeOrg && !isTvUser
                          ? `${activeOrg.shortName || activeOrg.name}`
                          : p.name
                        : cat === 'night'
                        ? isPolice
                          ? 'Rust na Dienst'
                          : p.name
                        : p.name;

                    const displaySubtitle =
                      cat === 'workplace'
                        ? isPolice
                          ? 'Bureau, Noodhulp & Patrouille'
                          : activeOrg && !isTvUser
                          ? 'Operationele Werkplek'
                          : p.subtitle
                        : cat === 'night'
                        ? isPolice
                          ? 'Herstel na Onregelmatige Dienst'
                          : 'Slaapkamer & Rustbasis'
                        : p.subtitle;

                    const displayIcon = cat === 'workplace' && isPolice ? '🚔' : p.icon;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedNatureAreaId(null);
                          handleLoadGeneralPreset(cat);
                        }}
                        className={`p-3 rounded-2xl border text-left transition-all relative overflow-hidden ${
                          isSelected
                            ? 'border-emerald-500/60 bg-emerald-500/10 shadow-md shadow-emerald-500/5'
                            : isDarkTheme
                            ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-200 dark:hover:bg-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
                            : 'border-zinc-200 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-lg">{displayIcon}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-300">
                            {p.decibelEst} dB
                          </span>
                        </div>
                        <div className="font-bold text-xs leading-tight mb-0.5">{displayName}</div>
                        <div className="text-[10px] opacity-60 truncate">{displaySubtitle}</div>
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Live Environment & Decibel HUD */}
          {biomeData && (
            <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800/80 animate-in fade-in duration-300">
              {/* Environmental Telemetry Card */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900/70 space-y-3 shadow-lg">
                {/* Header with Title and Verified Live Internet Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800/80 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-zinc-100 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>{biomeData.locationName}</span>
                      </h4>
                      {biomeData.isHomeOfficeFallback && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-500/30">
                          Thuiswerk Modus
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-emerald-800 dark:text-emerald-300/90 font-medium block mt-0.5">
                      {biomeData.acousticBiome}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    {biomeData.decibelEst && (
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200">
                        {biomeData.decibelEst} dB
                      </span>
                    )}
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase border ${
                        biomeData.ambientNoiseLevel === 'laag'
                          ? 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30'
                          : biomeData.ambientNoiseLevel === 'gemiddeld'
                          ? 'bg-amber-500/20 text-amber-900 dark:text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/30'
                      }`}
                    >
                      Ruis: {biomeData.ambientNoiseLevel}
                    </span>
                    <button
                      type="button"
                      onClick={handleRefreshLiveTelemetry}
                      disabled={isRefreshingWeather}
                      className="p-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-200 dark:bg-zinc-800/80 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-300 text-xs flex items-center gap-1 transition"
                      title="Ververs actuele meetgegevens"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshingWeather ? 'animate-spin' : ''}`} />
                      <span className="text-[10px] hidden sm:inline">Ververs</span>
                    </button>
                  </div>
                </div>

                {/* Real-Time Truth & Weather Station Banner */}
                <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-200">
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300 shrink-0">Live Weerstation:</span>
                    <span className="opacity-90 truncate">{biomeData.weatherProvider || 'Open-Meteo KNMI/WMO Netwerk'}</span>
                  </div>
                  <span className="text-[10px] font-mono opacity-80 shrink-0 ml-2">
                    {biomeData.observationTime || 'Live'} &bull; {biomeData.localTimeFormatted || 'CET'}
                  </span>
                </div>

                {/* 6 Comprehensive Real-time Environment Metric Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {/* Metric 1: Temperatuur & Gevoel */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
                      <Thermometer className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Temperatuur</span>
                      <span className="font-bold text-zinc-100">
                        {biomeData.temperatureC !== undefined ? `${biomeData.temperatureC}°C` : '--'}
                        {biomeData.feelsLikeC !== undefined && (
                          <span className="text-[10px] opacity-70 font-normal ml-1">
                            (Gevoel: {biomeData.feelsLikeC}°C)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Metric 2: Weersconditie */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 shrink-0">
                      {getWeatherIcon(biomeData.weather)}
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Weersconditie</span>
                      <span className="font-bold text-zinc-100 truncate block capitalize">
                        {biomeData.weatherDescription || biomeData.weather || 'Helder'}
                      </span>
                    </div>
                  </div>

                  {/* Metric 3: Luchtvochtigheid & Neerslag */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 shrink-0">
                      <Droplets className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Luchtvochtigheid</span>
                      <span className="font-bold text-zinc-100">
                        {biomeData.humidityPercent ?? 75}% RV
                        {biomeData.precipitationMm !== undefined && biomeData.precipitationMm > 0 && (
                          <span className="text-[10px] text-cyan-400 ml-1">
                            ({biomeData.precipitationMm} mm/u)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Metric 4: Wind & Richting */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-400 shrink-0">
                      <Wind className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Wind & Richting</span>
                      <span className="font-bold text-zinc-100">
                        {biomeData.windSpeedKmh !== undefined ? `${biomeData.windSpeedKmh} km/u` : '10 km/u'}
                        {biomeData.windDirectionText && (
                          <span className="text-[10px] opacity-70 ml-1">
                            {biomeData.windDirectionText}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Metric 5: Zonstand & Circadiaans Daglicht */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Zonstand & Daglicht</span>
                      <span className="font-bold text-zinc-100">
                        {biomeData.sunElevation !== undefined ? `${biomeData.sunElevation}°` : '32°'} &bull;{' '}
                        {biomeData.daylightLux !== undefined ? `${biomeData.daylightLux.toLocaleString()} Lux` : '38.000 Lux'}
                      </span>
                    </div>
                  </div>

                  {/* Metric 6: Akoestisch Ruismasker */}
                  <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 flex items-center gap-2.5">
                    <div className="p-1.5 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shrink-0">
                      <Volume2 className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <span className="text-[10px] opacity-50 block">Akoestisch Masker</span>
                      <span className="font-bold text-indigo-800 dark:text-indigo-200 font-mono">
                        {Math.round((biomeData.recommendedTuning?.noiseMaskingVolume ?? 0.5) * 100)}% Roze Ruis
                      </span>
                    </div>
                  </div>
                </div>

                {/* Real-time Acoustic Analysis & Weather Impact */}
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800/80 text-xs leading-relaxed text-zinc-800 dark:text-zinc-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-[11px]">
                    <Info className="w-3.5 h-3.5" />
                    <span>Real-Time Akoestische Analyse & Weersinvloed:</span>
                  </div>
                  <p>{biomeData.noiseDescription}</p>
                </div>
              </div>

              {/* Section 4: Recommended Soundscape & Headphone Tuning */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30 space-y-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 block">
                  Aanbevolen Akoestische Tuning
                </span>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] opacity-60 block">Aanbevolen Soundscape</span>
                    <span className="font-bold text-zinc-100 capitalize">
                      {biomeData.recommendedSoundscape.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] opacity-60 block">Koptelefoon ANC & Transparantie</span>
                    <span className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1">
                      <Headphones className="w-3 h-3" />
                      {biomeData.recommendedTuning.sonyAncMode === 'cancelling'
                        ? 'Ruisonderdrukking (ANC Actief)'
                        : biomeData.recommendedTuning.sonyAncMode === 'off'
                        ? 'ANC Uitgeschakeld'
                        : 'Transparantiemodus (Spraakfocus)'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] opacity-60 block">Binaurale Frequentie</span>
                    <span className="font-bold text-emerald-800 dark:text-emerald-300 font-mono">
                      {biomeData.recommendedTuning.binauralHz} Hz
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <span className="text-[10px] opacity-60 block">Natuur & Droneresonantie</span>
                    <span className="font-bold text-amber-900 dark:text-amber-300 font-mono">
                      {Math.round(biomeData.recommendedTuning.natureVolume * 100)}% /{' '}
                      {Math.round(biomeData.recommendedTuning.harmonicDroneVolume * 100)}%
                    </span>
                  </div>
                </div>

                <p className="text-xs opacity-80 italic mt-1 leading-relaxed text-zinc-800 dark:text-zinc-300">
                  "{biomeData.soundscapeRecommendationNote}"
                </p>
              </div>

              {/* Section 5: Calming Points of Interest / Sanctuaries */}
              {biomeData.calmingPointsOfInterest && biomeData.calmingPointsOfInterest.length > 0 && (
                <div className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/30">
                  <span className="text-[11px] font-semibold text-emerald-400 block mb-2 flex items-center gap-1.5">
                    <TreePine className="w-3.5 h-3.5" />
                    <span>Aanbevolen Rust- & Herstelzones in de Omgeving</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {biomeData.calmingPointsOfInterest.map((poi, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300"
                      >
                        {poi}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Apply Button */}
              <button
                type="button"
                onClick={handleApply}
                disabled={applied}
                className={`w-full py-3.5 rounded-2xl font-semibold text-xs flex items-center justify-center gap-2 transition shadow-lg ${
                  applied ? 'bg-emerald-600 text-white' : 'bg-zinc-100 dark:bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:bg-zinc-200 dark:hover:bg-zinc-800 dark:hover:bg-zinc-200'
                }`}
              >
                {applied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Toegepast op Soundscape & Headset!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Pas Deze Akoestische Tuning Direct Toe</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Footer: Dynamic based on Organization / TV / General */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] opacity-60 flex items-center gap-1.5">
            <ShieldCheck
              className="w-3.5 h-3.5"
              style={{
                color: isTvUser ? '#10b981' : activeOrg?.badgeColor || '#06b6d4',
              }}
            />
            <span>
              {isTvUser
                ? 'De Tussenvoorziening & Caelix Biome Engine • Zero Quota'
                : activeOrg
                ? `${activeOrg.name} & Caelix Biome Engine • Zero Quota`
                : 'Caelix Acoustic Biome Engine • Zero Quota'}
            </span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition"
          >
            Sluiten
          </button>
        </div>
      </div>
    </div>
  );
};
