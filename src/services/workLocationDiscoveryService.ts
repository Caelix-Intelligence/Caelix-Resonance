import { OrganizationInfo, UserProfile } from '../types';
import { OrganizationWorkZone } from '../data/organizationWorkZones';
import { calculateDistanceMeters } from '../data/tussenvoorzieningLocations';

const CUSTOM_WORKZONES_KEY = 'caelix_custom_workzones_v1';
const GEO_CACHE_KEY = 'caelix_geocoding_cache_v1';

export interface DutchMunicipalityLocation {
  name: string;
  aliases: string[];
  province: string;
  securityRegion: string;
  policeDistrict: string;
  coordinates: { lat: number; lon: number };
  defaultAddress: string;
  calmingPointsOfInterest: string[];
}

export const DUTCH_MUNICIPALITIES_DATABASE: DutchMunicipalityLocation[] = [
  {
    name: 'Zeist',
    aliases: ['zeist', 'driebergen', 'kerkebosch', 'slot zeist', 'den dolder', 'austrelitz', 'bosch en duin', 'huis ter heide'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Utrecht (Team Heuvelrug / Utrecht Oost)',
    coordinates: { lat: 52.0893, lon: 5.2276 },
    defaultAddress: 'Het Rond 1 / Kerkebosch, 3701 HS Zeist',
    calmingPointsOfInterest: ['Slot Zeist Slottuin', 'Zeisterbos Wandelpaden', 'Walkartpark', 'Kerkebosch Landgoed'],
  },
  {
    name: 'Utrecht',
    aliases: ['utrecht', 'overvecht', 'kanaleneiland', 'leidsche rijn', 'binnenstad utrecht', 'lunetten', 'wittevrouwen'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Utrecht (Stad)',
    coordinates: { lat: 52.0907, lon: 5.1214 },
    defaultAddress: 'Kroonstraat 25 / Paardenveld, 3511 RC Utrecht',
    calmingPointsOfInterest: ['Pandhof van de Dom', 'Lepelenburg Park', 'Kromme Rijn Pad', 'Zocherpark Singel'],
  },
  {
    name: 'Amersfoort',
    aliases: ['amersfoort', 'vathorst', 'nieuwland', 'hoogland', 'soesterkwartier'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Oost-Utrecht (Amersfoort)',
    coordinates: { lat: 52.1561, lon: 5.3878 },
    defaultAddress: 'Stadsring / Smallepad, 3811 HN Amersfoort',
    calmingPointsOfInterest: ['Park Randenbroek', 'Binnenstad Grachten', 'Bosgebied Nimmerdor'],
  },
  {
    name: 'Nieuwegein',
    aliases: ['nieuwegein', 'vreeswijk', 'jutphaas', 'cityplaza'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Lekstroom',
    coordinates: { lat: 52.0304, lon: 5.0886 },
    defaultAddress: 'Schakelstede / Markt, 3431 HG Nieuwegein',
    calmingPointsOfInterest: ['Park Oudegein', 'Vreeswijk Sluizen', 'Rijnhuizen Landgoed'],
  },
  {
    name: 'Driebergen-Rijsenburg',
    aliases: ['driebergen', 'rijsenburg', 'heuvelrug'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Utrecht (Team Heuvelrug)',
    coordinates: { lat: 52.0536, lon: 5.2814 },
    defaultAddress: 'Hoofdstraat, 3971 LA Driebergen-Rijsenburg',
    calmingPointsOfInterest: ['Landgoed Kraaybeekerhof', 'Driebergse Bos', 'Reeënberg'],
  },
  {
    name: 'De Bilt / Bilthoven',
    aliases: ['de bilt', 'bilthoven', 'groenekan', 'maartensdijk'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Utrecht Oost',
    coordinates: { lat: 52.11, lon: 5.18 },
    defaultAddress: 'Soestdijkseweg Zuid, 3732 HD De Bilt',
    calmingPointsOfInterest: ['Panbos Bilthoven', 'Landgoed Oostbroek', 'Beeldenpark'],
  },
  {
    name: 'Houten',
    aliases: ['houten', 'schalkwijk', 't goy'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Lekstroom',
    coordinates: { lat: 52.0289, lon: 5.1667 },
    defaultAddress: 'Onderdoor / Het Rond, 3995 DX Houten',
    calmingPointsOfInterest: ['Imkerspark', 'Rietplas Wandelpromenade', 'Nieuw Wulven Bos'],
  },
  {
    name: 'Woerden',
    aliases: ['woerden', 'harmelen', 'kamerik'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District West-Utrecht',
    coordinates: { lat: 52.0864, lon: 4.8833 },
    defaultAddress: 'Blekerij / Meulmansweg, 3441 AT Woerden',
    calmingPointsOfInterest: ['Westdampark', 'Kasteel Woerden Singel', 'Brediuspark'],
  },
  {
    name: 'Veenendaal',
    aliases: ['veenendaal', 'veenendaal-oost', 'veenendaal-west'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Oost-Utrecht',
    coordinates: { lat: 52.0278, lon: 5.5564 },
    defaultAddress: 'Boompjesgoed / Raadhuisplein, 3901 TA Veenendaal',
    calmingPointsOfInterest: ['Stadspark Veenendaal', 'Prattenburgse Bosseiland', 'De Groene Grens'],
  },
  {
    name: 'Soest',
    aliases: ['soest', 'soesterberg', 'soestdijk'],
    province: 'Utrecht',
    securityRegion: 'Veiligheidsregio Utrecht (VRU)',
    policeDistrict: 'District Oost-Utrecht',
    coordinates: { lat: 52.1742, lon: 5.2917 },
    defaultAddress: 'Dalweg / Steenhoffstraat, 3764 CH Soest',
    calmingPointsOfInterest: ['Soester Duinen (Korte en Lange Duinen)', 'Landgoed Pijnenburg'],
  },
  {
    name: 'Hilversum',
    aliases: ['hilversum', 'mediapark', 'gooi', 'bussum', 'naarden'],
    province: 'Noord-Holland',
    securityRegion: 'Veiligheidsregio Gooi en Vechtstreek',
    policeDistrict: 'District Gooi en Vechtstreek',
    coordinates: { lat: 52.2292, lon: 5.1669 },
    defaultAddress: 'Groest / Kerkbrink, 1211 EB Hilversum',
    calmingPointsOfInterest: ['Hoorneboegse Heide', 'Corversbos', 'Spanderswoud'],
  },
  {
    name: 'Almere',
    aliases: ['almere', 'almere stad', 'almere poort', 'almere buiten'],
    province: 'Flevoland',
    securityRegion: 'Veiligheidsregio Flevoland',
    policeDistrict: 'District Flevoland',
    coordinates: { lat: 52.3702, lon: 5.2144 },
    defaultAddress: 'Baljuwstraat / Stadhuisplein, 1315 HR Almere',
    calmingPointsOfInterest: ['Kromslootpark', 'Weerwater Promenade', 'Vroege Vogelbos'],
  },
  {
    name: 'Amsterdam',
    aliases: ['amsterdam', 'amsterdam-centrum', 'zuid', 'west', 'noord', 'oost'],
    province: 'Noord-Holland',
    securityRegion: 'Veiligheidsregio Amsterdam-Amstelland',
    policeDistrict: 'Eenheid Amsterdam',
    coordinates: { lat: 52.3676, lon: 4.9041 },
    defaultAddress: 'Elandsgracht 117 / Nieuwe Achtergracht, 1016 TT Amsterdam',
    calmingPointsOfInterest: ['Vondelpark Rozentuin', 'Westerpark Bomenwal', 'Sarphatipark Vijver'],
  },
  {
    name: 'Rotterdam',
    aliases: ['rotterdam', 'kralingen', 'feijenoord', 'delfshaven', 'charlois'],
    province: 'Zuid-Holland',
    securityRegion: 'Veiligheidsregio Rotterdam-Rijnmond (VRR)',
    policeDistrict: 'Eenheid Rotterdam',
    coordinates: { lat: 51.9244, lon: 4.4777 },
    defaultAddress: 'Doelwater 5 / Boompjes, 3011 HV Rotterdam',
    calmingPointsOfInterest: ['Het Park Euromast', 'Kralingse Bos Oever', 'Veerhaven Kade'],
  },
  {
    name: 'Den Haag',
    aliases: ['den haag', 'scheveningen', 'haaglanden', 'loosduinen'],
    province: 'Zuid-Holland',
    securityRegion: 'Veiligheidsregio Haaglanden (VRH)',
    policeDistrict: 'Eenheid Den Haag',
    coordinates: { lat: 52.0786, lon: 4.3164 },
    defaultAddress: 'Burgemeester Patijnlaan 35, 2585 BG Den Haag',
    calmingPointsOfInterest: ['Scheveningse Bosjes', 'Meijendel Duinvallei', 'Haagse Bos'],
  },
];

export class WorkLocationDiscoveryService {
  private static instance: WorkLocationDiscoveryService;
  private geoCache: Map<string, { lat: number; lon: number; displayName: string; city: string; province: string }> = new Map();

  private constructor() {
    this.loadCache();
  }

  public static getInstance(): WorkLocationDiscoveryService {
    if (!WorkLocationDiscoveryService.instance) {
      WorkLocationDiscoveryService.instance = new WorkLocationDiscoveryService();
    }
    return WorkLocationDiscoveryService.instance;
  }

  private loadCache() {
    try {
      const stored = localStorage.getItem(GEO_CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.geoCache = new Map(Object.entries(parsed));
      }
    } catch {
      this.geoCache = new Map();
    }
  }

  private saveCache() {
    try {
      const obj = Object.fromEntries(this.geoCache.entries());
      localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(obj));
    } catch {
      // quota or private browsing
    }
  }

  /**
   * Finds known municipality data or queries OpenStreetMap Nominatim for any Dutch location
   */
  public async geocodePlace(
    query: string
  ): Promise<{ lat: number; lon: number; displayName: string; city: string; province: string } | null> {
    const qClean = query.trim().toLowerCase();
    if (!qClean) return null;

    // 1. Check local pre-compiled database
    const localMatch = DUTCH_MUNICIPALITIES_DATABASE.find(
      (m) =>
        m.name.toLowerCase() === qClean ||
        m.aliases.some((a) => qClean.includes(a) || a.includes(qClean))
    );
    if (localMatch) {
      return {
        lat: localMatch.coordinates.lat,
        lon: localMatch.coordinates.lon,
        displayName: `${localMatch.name}, ${localMatch.province}, Nederland`,
        city: localMatch.name,
        province: localMatch.province,
      };
    }

    // 2. Check local memory cache
    if (this.geoCache.has(qClean)) {
      return this.geoCache.get(qClean)!;
    }

    // 3. Online Geocoding via Nominatim
    try {
      const searchUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )},Netherlands&format=json&limit=1`;
      const res = await fetch(searchUrl, {
        headers: { 'User-Agent': 'CaelixResonance-WorkLocationService/1.0' },
        signal: AbortSignal.timeout(3500),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const item = data[0];
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          const disp = item.display_name || query;
          const parts = disp.split(',').map((s: string) => s.trim());
          const city = parts[0] || query;
          const province = parts.length > 2 ? parts[parts.length - 2] : 'Utrecht';

          const resolved = { lat, lon, displayName: disp, city, province };
          this.geoCache.set(qClean, resolved);
          this.saveCache();
          return resolved;
        }
      }
    } catch (e) {
      console.warn('Geocoding network error, using fallback:', e);
    }

    // 4. Default fallback
    return {
      lat: 52.0907,
      lon: 5.1214,
      displayName: `${query}, Nederland`,
      city: query,
      province: 'Utrecht',
    };
  }

  /**
   * Reverse Geocodes coordinates to city/neighborhood name
   */
  public async reverseGeocode(
    lat: number,
    lon: number
  ): Promise<{ municipality: string; neighborhood: string; fullAddress: string }> {
    // 1. Check proximity to local municipalities database
    for (const m of DUTCH_MUNICIPALITIES_DATABASE) {
      const dist = calculateDistanceMeters(lat, lon, m.coordinates.lat, m.coordinates.lon);
      if (dist <= 3000) {
        return {
          municipality: m.name,
          neighborhood: dist < 1200 ? `${m.name} Centrum` : `${m.name} Omgeving`,
          fullAddress: `${m.name}, ${m.province}`,
        };
      }
    }

    // 2. Online Reverse Geocoding
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat.toFixed(5)}&lon=${lon.toFixed(
        5
      )}&format=json`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'CaelixResonance-WorkLocationService/1.0' },
        signal: AbortSignal.timeout(3500),
      });
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const town =
          addr.town || addr.city || addr.municipality || addr.village || addr.suburb || 'Utrecht';
        const district = addr.city_district || addr.suburb || addr.neighbourhood || addr.road || town;
        return {
          municipality: town,
          neighborhood: district,
          fullAddress: data.display_name || `${town}, Nederland`,
        };
      }
    } catch {
      // offline / timeout
    }

    return {
      municipality: 'Regio Utrecht',
      neighborhood: 'Lokale Omgeving',
      fullAddress: `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`,
    };
  }

  /**
   * Dynamically constructs complete workplace zones for ANY searched or detected location,
   * fully tailored to the user's active work profile / sector!
   */
  public generateDynamicWorkZonesForLocation(
    locationName: string,
    coords: { lat: number; lon: number },
    activeOrg: OrganizationInfo | null,
    profile?: UserProfile
  ): OrganizationWorkZone[] {
    const cityName = locationName.split(',')[0].trim();
    const orgLabel = activeOrg ? activeOrg.shortName || activeOrg.name : 'Werk';
    const sector = activeOrg?.sector || 'independent_general';
    const slug = cityName.toLowerCase().replace(/[^a-z0-9]/g, '_');

    // Check if known municipality has specific default address / POIs
    const knownMun = DUTCH_MUNICIPALITIES_DATABASE.find(
      (m) =>
        m.name.toLowerCase() === cityName.toLowerCase() ||
        m.aliases.some((a) => a.toLowerCase() === cityName.toLowerCase())
    );
    const primaryAddress = knownMun?.defaultAddress || `${cityName} Centrum, Nederland`;
    const defaultPois = knownMun?.calmingPointsOfInterest || [`Park & groenzone ${cityName}`, `Binnentuin`, `Wandelpad`];

    // 1. POLITIE & HANDHAVING (e.g. Tom at Politie Eenheid Midden-Nederland searching for "Zeist")
    if (sector === 'emergency_police') {
      return [
        {
          id: `dyn_police_${slug}_bureau`,
          name: `Politiebureau & Wijkpost ${cityName}`,
          shortName: `Bureau ${cityName}`,
          typeLabel: 'Bureau / Post',
          address: primaryAddress ? `${primaryAddress} (${orgLabel})` : `Politiebureau & Wijkteam ${cityName} (${orgLabel})`,
          city: cityName,
          decibelEst: 50,
          recommendedSoundscape: 'focus_timer',
          recommendedTuning: {
            binauralHz: 10.0,
            natureVolume: 0.5,
            noiseMaskingVolume: 0.55,
            harmonicDroneVolume: 0.6,
            sonyAncMode: 'ambient_voice',
          },
          coordinates: coords,
          acousticBiomeTitle: `${orgLabel} • Wijkbureau ${cityName}`,
          description: `Operationele uitvalsbasis, briefing, aangiftes en rapportage voor ${cityName} en omliggende sectoren.`,
          calmingPointsOfInterest: defaultPois,
        },
        {
          id: `dyn_police_${slug}_noodhulp`,
          name: `Noodhulp Sector ${cityName} & Dienstvoertuig`,
          shortName: `Noodhulp ${cityName}`,
          typeLabel: 'Dienstvoertuig',
          address: `Surveillancegebied & Noodhulpsector ${cityName}`,
          city: cityName,
          decibelEst: 68,
          recommendedSoundscape: 'focus',
          recommendedTuning: {
            binauralHz: 12.0,
            natureVolume: 0.35,
            noiseMaskingVolume: 0.75,
            harmonicDroneVolume: 0.7,
            sonyAncMode: 'cancelling',
          },
          coordinates: { lat: coords.lat + 0.003, lon: coords.lon - 0.003 },
          acousticBiomeTitle: `${orgLabel} • Noodhulp Sector ${cityName}`,
          description: `Hoge alertheid en actieve ruisonderdrukking in het patrouillevoertuig tijdens surveillance in ${cityName}.`,
          calmingPointsOfInterest: [`Aanrijroute ${cityName}`, `Rustige wachtplek`],
        },
        {
          id: `dyn_police_${slug}_cooldown`,
          name: `Adrenaline Cooldown & Debriefing ${cityName}`,
          shortName: `Cooldown ${cityName}`,
          typeLabel: 'Herstel na Inzet',
          address: `Debriefing- en ontspanningsruimte ${cityName}`,
          city: cityName,
          decibelEst: 34,
          recommendedSoundscape: 'recovery',
          recommendedTuning: {
            binauralHz: 5.0,
            natureVolume: 0.75,
            noiseMaskingVolume: 0.25,
            harmonicDroneVolume: 0.5,
            sonyAncMode: 'ambient_normal',
          },
          isSpecialMode: true,
          acousticBiomeTitle: `${orgLabel} • Post-Melding Cooldown ${cityName}`,
          description: `Snelle hartslag- en cortisolafbouw na incidenten of spoedinzetten in ${cityName}.`,
          calmingPointsOfInterest: [`Rustruimte`, `Frisse luchtplaats`],
        },
        {
          id: `dyn_police_${slug}_thuis`,
          name: `Mijn Thuiswerkplek & Rustbasis (${cityName})`,
          shortName: `Thuiswerk ${cityName}`,
          typeLabel: 'Thuisbasis',
          address: `Eigen woning ${cityName} (Administratie & Dienstherstel)`,
          city: cityName,
          decibelEst: 38,
          recommendedSoundscape: 'focus_timer',
          recommendedTuning: {
            binauralHz: 9.0,
            natureVolume: 0.65,
            noiseMaskingVolume: 0.35,
            harmonicDroneVolume: 0.5,
            sonyAncMode: 'ambient_voice',
          },
          isSpecialMode: true,
          acousticBiomeTitle: `Thuiswerkplek & Herstel ${cityName}`,
          description: `Zachte achtergrond en spraakmaskering voor administratie, dossieropbouw en slaapherstel in ${cityName}.`,
          calmingPointsOfInterest: [`Woonkamer rusthoek`, `Wandelzone ${cityName}`],
        },
      ];
    }

    // 2. SOCIALE OPVANG & GGZ (care_social, care_mental, e.g. Tussenvoorziening, Leger des Heils, Altrecht)
    if (sector === 'care_social' || sector === 'care_mental') {
      return [
        {
          id: `dyn_care_${slug}_locatie`,
          name: `Zorg- & Begeleidingslocatie ${cityName} (${orgLabel})`,
          shortName: `Zorglocatie ${cityName}`,
          typeLabel: 'Opvang & Wonen',
          address: primaryAddress ? `${primaryAddress} (${orgLabel})` : `Vestiging & Begeleiding ${cityName}`,
          city: cityName,
          decibelEst: 52,
          recommendedSoundscape: 'relax',
          recommendedTuning: {
            binauralHz: 8.5,
            natureVolume: 0.65,
            noiseMaskingVolume: 0.45,
            harmonicDroneVolume: 0.55,
            sonyAncMode: 'ambient_voice',
          },
          coordinates: coords,
          acousticBiomeTitle: `${orgLabel} • Begeleiding ${cityName}`,
          description: `Empathische rust, zintuiglijke ontlasting en de-escalatie op de zorglocatie in ${cityName}.`,
          calmingPointsOfInterest: defaultPois,
        },
        {
          id: `dyn_care_${slug}_ambulant`,
          name: `Ambulant Huisbezoek & Onderweg ${cityName}`,
          shortName: `Ambulant ${cityName}`,
          typeLabel: 'Ambulant',
          address: `Ambulante routes & cliëntbezoeken regio ${cityName}`,
          city: cityName,
          decibelEst: 68,
          recommendedSoundscape: 'focus',
          recommendedTuning: {
            binauralHz: 10.0,
            natureVolume: 0.4,
            noiseMaskingVolume: 0.75,
            harmonicDroneVolume: 0.65,
            sonyAncMode: 'cancelling',
          },
          coordinates: { lat: coords.lat + 0.002, lon: coords.lon - 0.002 },
          acousticBiomeTitle: `${orgLabel} • Ambulant ${cityName}`,
          description: `Sensorische filter en rustgevende decompressie tijdens reistijd tussen cliënten in ${cityName}.`,
          calmingPointsOfInterest: [`Wijkpark ${cityName}`, `Singelbankje`],
        },
        {
          id: `dyn_care_${slug}_thuis`,
          name: `Mijn Thuiswerkplek & Rapportage (${cityName})`,
          shortName: `Thuiswerk ${cityName}`,
          typeLabel: 'Thuisbasis',
          address: `Eigen woning ${cityName}`,
          city: cityName,
          decibelEst: 40,
          recommendedSoundscape: 'focus_timer',
          recommendedTuning: {
            binauralHz: 9.5,
            natureVolume: 0.6,
            noiseMaskingVolume: 0.35,
            harmonicDroneVolume: 0.5,
            sonyAncMode: 'ambient_voice',
          },
          isSpecialMode: true,
          acousticBiomeTitle: `Thuiswerk & Rapportage ${cityName}`,
          description: `Diepe focus bij het opstellen van ondersteuningsplannen en administratie thuis in ${cityName}.`,
          calmingPointsOfInterest: [`Woonkamer`, `Balkon`],
        },
      ];
    }

    // 3. AMBULANCE & SPOEDZORG
    if (sector === 'emergency_ambulance') {
      return [
        {
          id: `dyn_amb_${slug}_post`,
          name: `Ambulancepost & Standplaats ${cityName} (${orgLabel})`,
          shortName: `Post ${cityName}`,
          typeLabel: 'Standplaats',
          address: `Standplaats ${cityName}`,
          city: cityName,
          decibelEst: 48,
          recommendedSoundscape: 'focus_timer',
          recommendedTuning: {
            binauralHz: 10.0,
            natureVolume: 0.55,
            noiseMaskingVolume: 0.5,
            harmonicDroneVolume: 0.55,
            sonyAncMode: 'ambient_voice',
          },
          coordinates: coords,
          acousticBiomeTitle: `${orgLabel} • Standplaats ${cityName}`,
          description: `Gefocuste stand-by paraatheid en rust tussen uitrukken in ${cityName}.`,
          calmingPointsOfInterest: [`Kantine rusthoek`, `Buitenzit`],
        },
        {
          id: `dyn_amb_${slug}_rit`,
          name: `Ambulancevoertuig Regio ${cityName}`,
          shortName: `A1/A2 ${cityName}`,
          typeLabel: 'Voertuig',
          address: `Spoedvervoer regio ${cityName}`,
          city: cityName,
          decibelEst: 76,
          recommendedSoundscape: 'focus',
          recommendedTuning: {
            binauralHz: 12.0,
            natureVolume: 0.3,
            noiseMaskingVolume: 0.8,
            harmonicDroneVolume: 0.7,
            sonyAncMode: 'cancelling',
          },
          coordinates: { lat: coords.lat + 0.002, lon: coords.lon - 0.002 },
          acousticBiomeTitle: `${orgLabel} • Spoedrit ${cityName}`,
          description: `Gehoorbescherming en focus tegen sirene- en verkeersrumoer.`,
          calmingPointsOfInterest: [`Aanrijroute ${cityName}`],
        },
      ];
    }

    // 4. ZIEKENHUIS & MEDISCH
    if (sector === 'hospital_umc' || sector === 'hospital_general') {
      return [
        {
          id: `dyn_hosp_${slug}_kliniek`,
          name: `Kliniek- & Ziekenhuislocatie ${cityName} (${orgLabel})`,
          shortName: `Kliniek ${cityName}`,
          typeLabel: 'Kliniek',
          address: `Ziekenhuisvestiging ${cityName}`,
          city: cityName,
          decibelEst: 56,
          recommendedSoundscape: 'focus',
          recommendedTuning: {
            binauralHz: 12.0,
            natureVolume: 0.45,
            noiseMaskingVolume: 0.65,
            harmonicDroneVolume: 0.6,
            sonyAncMode: 'ambient_voice',
          },
          coordinates: coords,
          acousticBiomeTitle: `${orgLabel} • Zorg ${cityName}`,
          description: `Spraakmaskering en filtering van monitoringpiekjes voor zorgpersoneel in ${cityName}.`,
          calmingPointsOfInterest: [`Binnentuin kliniek`, `Personeelsrustruimte`],
        },
      ];
    }

    // 5. ALLROUND / ZELFSTANDIG / OVERIG
    return [
      {
        id: `dyn_gen_${slug}_werkplek`,
        name: `Werkplek & Kantoor ${cityName}`,
        shortName: `Werkplek ${cityName}`,
        typeLabel: 'Werkzone',
        address: `Werkzone ${cityName}`,
        city: cityName,
        decibelEst: 50,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.55,
          noiseMaskingVolume: 0.5,
          harmonicDroneVolume: 0.55,
          sonyAncMode: 'ambient_voice',
        },
        coordinates: coords,
        acousticBiomeTitle: `Werkruimte ${cityName}`,
        description: `Gefocuste kantoor- en werkomgeving met zachte spraakmaskering in ${cityName}.`,
        calmingPointsOfInterest: [`Park in de buurt`, `Koffieruimte`],
      },
      {
        id: `dyn_gen_${slug}_thuis`,
        name: `Mijn Vaste Thuiswerkplek (${cityName})`,
        shortName: `Thuiswerk ${cityName}`,
        typeLabel: 'Thuisbasis',
        address: `Eigen woning ${cityName}`,
        city: cityName,
        decibelEst: 38,
        recommendedSoundscape: 'focus_timer',
        recommendedTuning: {
          binauralHz: 9.0,
          natureVolume: 0.65,
          noiseMaskingVolume: 0.35,
          harmonicDroneVolume: 0.5,
          sonyAncMode: 'ambient_voice',
        },
        isSpecialMode: true,
        acousticBiomeTitle: `Thuiswerkplek ${cityName}`,
        description: `Rustige thuisomgeving voor geconcentreerd werken en ontspannen in ${cityName}.`,
        calmingPointsOfInterest: [`Woonkamer`, `Lokale wandelzone`],
      },
    ];
  }

  /**
   * Persisted custom work zones
   */
  public getSavedCustomWorkZones(): OrganizationWorkZone[] {
    try {
      const stored = localStorage.getItem(CUSTOM_WORKZONES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }

  public saveCustomWorkZone(zone: OrganizationWorkZone) {
    try {
      const existing = this.getSavedCustomWorkZones();
      const filtered = existing.filter((z) => z.id !== zone.id);
      const next = [zone, ...filtered];
      localStorage.setItem(CUSTOM_WORKZONES_KEY, JSON.stringify(next));
    } catch {}
  }

  public removeCustomWorkZone(id: string) {
    try {
      const existing = this.getSavedCustomWorkZones();
      const next = existing.filter((z) => z.id !== id);
      localStorage.setItem(CUSTOM_WORKZONES_KEY, JSON.stringify(next));
    } catch {}
  }

  /**
   * Universal dynamic search for Dutch work zones, municipalities and addresses.
   * If user searches e.g. "Zeist" or "Slot Zeist", returns all relevant work zones
   * tailored to the active organization (e.g. Politiebureau Zeist, Noodhulp Zeist, etc.)
   * with live distances if currentCoords is provided.
   */
  public async searchWorkZones(
    query: string,
    activeOrg: OrganizationInfo | null,
    profile?: UserProfile,
    currentCoords?: { lat: number; lon: number }
  ): Promise<OrganizationWorkZone[]> {
    const qClean = query.trim().toLowerCase();
    const result: OrganizationWorkZone[] = [];
    const seenIds = new Set<string>();

    const addZone = (z: OrganizationWorkZone) => {
      if (seenIds.has(z.id)) return;
      seenIds.add(z.id);
      const zoneCopy = { ...z };
      if (currentCoords && zoneCopy.coordinates && !zoneCopy.isSpecialMode) {
        zoneCopy.currentDistanceMeters = Math.round(
          calculateDistanceMeters(
            currentCoords.lat,
            currentCoords.lon,
            zoneCopy.coordinates.lat,
            zoneCopy.coordinates.lon
          )
        );
      }
      result.push(zoneCopy);
    };

    // 1. Saved custom/relocated zones matching query
    const savedCustom = this.getSavedCustomWorkZones();
    for (const cz of savedCustom) {
      if (
        !qClean ||
        cz.name.toLowerCase().includes(qClean) ||
        cz.city.toLowerCase().includes(qClean) ||
        cz.address.toLowerCase().includes(qClean)
      ) {
        addZone(cz);
      }
    }

    // 2. Check Dutch Municipalities Database (e.g. Zeist, Utrecht, Amersfoort, etc.)
    const matchedMuns = DUTCH_MUNICIPALITIES_DATABASE.filter(
      (m) =>
        m.name.toLowerCase().includes(qClean) ||
        m.aliases.some((a) => a.toLowerCase().includes(qClean) || qClean.includes(a.toLowerCase()))
    );

    for (const mun of matchedMuns) {
      const generated = this.generateDynamicWorkZonesForLocation(
        mun.name,
        mun.coordinates,
        activeOrg,
        profile
      );
      for (const g of generated) {
        addZone(g);
      }
    }

    // 3. If query has >= 3 chars and nothing was matched in DB or user searched specific street/address
    if (result.length === 0 && qClean.length >= 3) {
      const geo = await this.geocodePlace(query);
      if (geo) {
        const generated = this.generateDynamicWorkZonesForLocation(
          geo.city,
          { lat: geo.lat, lon: geo.lon },
          activeOrg,
          profile
        );
        for (const g of generated) {
          addZone(g);
        }
      }
    }

    return result;
  }

  /**
   * Relocates / updates an existing workplace zone (e.g. when an office moves or address updates)
   */
  public relocateWorkZone(
    zoneId: string,
    newAddress: string,
    newCoords: { lat: number; lon: number },
    customName?: string
  ): OrganizationWorkZone {
    const existing = this.getSavedCustomWorkZones();
    const target = existing.find((z) => z.id === zoneId);

    const updated: OrganizationWorkZone = target
      ? {
          ...target,
          address: newAddress,
          coordinates: newCoords,
          name: customName || target.name,
        }
      : {
          id: zoneId,
          name: customName || `Werkplek ${newAddress.split(',')[0]}`,
          shortName: customName ? customName.split(' ')[0] : 'Werklocatie',
          typeLabel: 'Aangepaste Werkplek',
          address: newAddress,
          city: newAddress.split(',').pop()?.trim() || 'Nederland',
          decibelEst: 48,
          recommendedSoundscape: 'focus_timer',
          recommendedTuning: {
            binauralHz: 10.0,
            natureVolume: 0.55,
            noiseMaskingVolume: 0.5,
            harmonicDroneVolume: 0.55,
            sonyAncMode: 'ambient_voice',
          },
          coordinates: newCoords,
          acousticBiomeTitle: `Verhuisde Werklocatie • ${newAddress}`,
          description: `Dynamisch bijgewerkte werklocatie op adres: ${newAddress}`,
        };

    this.saveCustomWorkZone(updated);
    return updated;
  }
}

export const workLocationDiscoveryService = WorkLocationDiscoveryService.getInstance();
