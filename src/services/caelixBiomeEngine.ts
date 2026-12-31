import { LocationAcousticBiome, SoundscapeId } from '../types.ts';
import {
  TUSSENVOORZIENING_LOCATIONS,
  detectTussenvoorzieningLocationFromGps,
} from '../data/tussenvoorzieningLocations.ts';
import {
  COMPREHENSIVE_DUTCH_NATURE_DATABASE,
} from '../data/dutchNatureBiomesData.ts';

export type CaelixBiomeCategory = 'urban' | 'nature' | 'coastal' | 'workplace' | 'transit' | 'night';

export interface BiomePresetDefinition {
  category: CaelixBiomeCategory;
  name: string;
  subtitle: string;
  icon: string;
  defaultLocation: string;
  ambientNoiseLevel: 'laag' | 'gemiddeld' | 'hoog' | 'zeer hoog';
  decibelEst: number;
  noiseDescription: string;
  recommendedSoundscape: SoundscapeId;
  recommendedTuning: {
    binauralHz: number;
    natureVolume: number;
    noiseMaskingVolume: number;
    harmonicDroneVolume: number;
    sonyAncMode: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
    headphoneAncMode?: 'cancelling' | 'ambient_voice' | 'ambient_normal' | 'off';
  };
  calmingPointsOfInterest: string[];
  soundscapeRecommendationNote: string;
}

// 6 Core Caelix Biome Archetypes (Zero-Quota, Instant, Reliable)
export const CAELIX_BIOME_PRESETS: Record<CaelixBiomeCategory, BiomePresetDefinition> = {
  urban: {
    category: 'urban',
    name: 'Stad & Verkeer',
    subtitle: 'Urban Core & Drukke Verkeersaders',
    icon: '🏙️',
    defaultLocation: 'Utrecht Binnenstad',
    ambientNoiseLevel: 'hoog',
    decibelEst: 72,
    noiseDescription: 'Continu laag-frequent verkeersgeruis, tramwielen, rolgeluiden van banden en diffuse menselijke stemmen (65 - 75 dB).',
    recommendedSoundscape: 'focus',
    recommendedTuning: {
      binauralHz: 14.0, // Beta wave for alertness & focus
      natureVolume: 0.40,
      noiseMaskingVolume: 0.65, // Strong pink noise masking to neutralize city rumble
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'cancelling',
      headphoneAncMode: 'cancelling',
    },
    calmingPointsOfInterest: ['Pandhof van de Dom', 'Lepelenburg Park', 'Kromme Nieuwegracht', 'Rustige Binnentuin'],
    soundscapeRecommendationNote: 'Intensieve roze ruis maskeert laag verkeersgerommel, terwijl 14 Hz bèta-golven cognitieve focus stabiliseren ondanks stedelijke prikkels.',
  },
  nature: {
    category: 'nature',
    name: 'Bos & Natuur',
    subtitle: 'Stadspark, Bosgebied & Groene Zone',
    icon: '🌲',
    defaultLocation: 'Het Zeisterbos & Heuvelrug',
    ambientNoiseLevel: 'laag',
    decibelEst: 38,
    noiseDescription: 'Bladergeritsel in de wind, diffuse vogelzang, kabbelend water van de Kromme Rijn en zachte aarde (32 - 42 dB).',
    recommendedSoundscape: 'wiggly_forest',
    recommendedTuning: {
      binauralHz: 7.83, // Schumann resonance theta
      natureVolume: 0.75,
      noiseMaskingVolume: 0.20,
      harmonicDroneVolume: 0.40,
      sonyAncMode: 'ambient_normal',
      headphoneAncMode: 'ambient_normal',
    },
    calmingPointsOfInterest: ['Kromme Rijn Oeverpad', 'Theehuis Rhijnauwen Weide', 'Het Zeisterbos Dennenlaan', 'Heidestein Schaapskooi'],
    soundscapeRecommendationNote: 'Hoge natuur-aanwezigheid gemengd met de 7.83 Hz Schumann resonantie om de natuurlijke herstellende werking van het bos te versterken.',
  },
  coastal: {
    category: 'coastal',
    name: 'Kust & Water',
    subtitle: 'Zeestrand, Duinen & Waterkanten',
    icon: '🌊',
    defaultLocation: 'Scheveningen Strand & Kust',
    ambientNoiseLevel: 'gemiddeld',
    decibelEst: 58,
    noiseDescription: 'Ritmische branding van golven, aanhoudende zeewind, schurende zandkorrels en verre meeuwen (52 - 64 dB).',
    recommendedSoundscape: 'relax',
    recommendedTuning: {
      binauralHz: 8.5, // Relaxed low alpha
      natureVolume: 0.80,
      noiseMaskingVolume: 0.35,
      harmonicDroneVolume: 0.50,
      sonyAncMode: 'ambient_normal',
      headphoneAncMode: 'ambient_normal',
    },
    calmingPointsOfInterest: ['Noorderstrand Scheveningen', 'Meijendel Duinpan', 'Wassenaarse Slag Duinen', 'Havenhoofd Uitkijkpunt'],
    soundscapeRecommendationNote: 'Ritmische oceaangolven gecombineerd met 8.5 Hz alfagolven brengen ademhaling en hartritme automatisch in een kalme cadans.',
  },
  workplace: {
    category: 'workplace',
    name: 'Werkplek & Focus',
    subtitle: 'Werkzone, Balie & Operationele Ruimtes',
    icon: '🏢',
    defaultLocation: 'Werkzone & Bureau',
    ambientNoiseLevel: 'gemiddeld',
    decibelEst: 54,
    noiseDescription: 'Kantoorgeluiden, geroezemoes van collega’s of bezoekers, toetsenbordaanslagen, voetstappen in gangen en binnendeuren (48 - 60 dB).',
    recommendedSoundscape: 'focus_timer',
    recommendedTuning: {
      binauralHz: 10.0, // Calming alpha for stress reduction & clear communication
      natureVolume: 0.50,
      noiseMaskingVolume: 0.55,
      harmonicDroneVolume: 0.60,
      sonyAncMode: 'ambient_voice',
      headphoneAncMode: 'ambient_voice',
    },
    calmingPointsOfInterest: ['Stilteruimte / Rustzone', 'Pauzehoek / Koffiecorner', 'Rustige Vergaderruimte', 'Buitenlucht / Omgeving'],
    soundscapeRecommendationNote: 'Transparantiemodus (Spraakfocus) houdt je aanspreekbaar voor collega’s en burgers, terwijl 10 Hz alfatonen stresshormonen temperen en mentale focus bevorderen.',
  },
  transit: {
    category: 'transit',
    name: 'OV & Onderweg',
    subtitle: 'Treinstation, Bushalte & Forensenroute',
    icon: '🚆',
    defaultLocation: 'Utrecht Centraal Station',
    ambientNoiseLevel: 'zeer hoog',
    decibelEst: 78,
    noiseDescription: 'Laagfrequente diesel- en elektromotoren, omroepberichten door luidsprekers, dichtslaande deuren en voetstappenmassa (72 - 84 dB).',
    recommendedSoundscape: 'focus',
    recommendedTuning: {
      binauralHz: 12.0, // Sensorische filter & focus
      natureVolume: 0.30,
      noiseMaskingVolume: 0.85, // Maximum noise masking
      harmonicDroneVolume: 0.75,
      sonyAncMode: 'cancelling',
      headphoneAncMode: 'cancelling',
    },
    calmingPointsOfInterest: ['Moreelsepark Hoog Catharijne uitloop', 'Singelbankjes bij Station', 'Wachtruimte 1e Klas / Stiltecoupé', 'TivoliVredenburg Promenade'],
    soundscapeRecommendationNote: 'Maximale actieve ruisonderdrukking (ANC) gecombineerd met diepe sub-bassen beschermt het gehoor en neutraliseert reisstress.',
  },
  night: {
    category: 'night',
    name: 'Nacht & Rust',
    subtitle: 'Slaapkamer, Thuisbasis & Herstel',
    icon: '🌙',
    defaultLocation: 'Slaapkamer & Thuisbasis',
    ambientNoiseLevel: 'laag',
    decibelEst: 28,
    noiseDescription: 'Minimale achtergrondgeluiden, verduisterde slaapkamer, gedempt nachtelijk omgevingsgeluid en rustig ademhalingsritme (22 - 32 dB).',
    recommendedSoundscape: 'sleep',
    recommendedTuning: {
      binauralHz: 2.5, // Delta wave for regenerative sleep
      natureVolume: 0.40,
      noiseMaskingVolume: 0.25,
      harmonicDroneVolume: 0.35,
      sonyAncMode: 'off',
      headphoneAncMode: 'off',
    },
    calmingPointsOfInterest: ['Verduisterde Slaapkamer', 'Rustruimte', 'Frisse Avondlucht', 'Gedimd Rustpunt'],
    soundscapeRecommendationNote: 'Zachte 2.5 Hz deltagolven en warme harmonische drones ondersteunen diepe mentale ontspanning en herstellende nachtrust na de dienst.',
  },
};

export const ENDEL_BIOME_PRESETS = CAELIX_BIOME_PRESETS;
export type EndelBiomeCategory = CaelixBiomeCategory;

export interface KnownLocation {
  keywords: string[];
  name: string;
  biome: CaelixBiomeCategory;
  lat: number;
  lon: number;
  customPois?: string[];
}

export const KNOWN_LOCATIONS: KnownLocation[] = [
  {
    keywords: ['utrecht centraal', 'cs utrecht', 'station utrecht'],
    name: 'Utrecht Centraal Station',
    biome: 'transit',
    lat: 52.0894,
    lon: 5.1103,
    customPois: ['Moreelsepark Rustzijde', 'Catharijnesingel Promenade', 'Stiltehoek Stationshal'],
  },
  {
    keywords: ['utrecht binnenstad', 'domtoren', 'neude', 'oudegracht', 'vredenburg', 'utrecht'],
    name: 'Utrecht Binnenstad',
    biome: 'urban',
    lat: 52.0907,
    lon: 5.1214,
    customPois: ['Pandhof van de Dom', 'Lepelenburg Park', 'Kromme Nieuwegracht', 'Zocherpark Singel'],
  },
  {
    keywords: ['amelisweerd', 'rhijnauwen', 'bunnik', 'bos', 'park'],
    name: 'Amelisweerd & Rhijnauwen',
    biome: 'nature',
    lat: 52.0683,
    lon: 5.1667,
    customPois: ['Kromme Rijn Oeverpad', 'Theehuis Rhijnauwen Weide', 'Oud Amelisweerd Eikenlaan'],
  },
  {
    keywords: ['amsterdam centraal', 'dam amsterdam', 'amsterdam'],
    name: 'Amsterdam Centrum & Grachten',
    biome: 'urban',
    lat: 52.3676,
    lon: 4.9041,
    customPois: ['Vondelpark Rozentuin', 'Begijnhof Stilteplek', 'Westerpark Bomenweide'],
  },
  {
    keywords: ['vondelpark'],
    name: 'Vondelpark Amsterdam',
    biome: 'nature',
    lat: 52.3580,
    lon: 4.8686,
    customPois: ['Rosarium Vondelpark', 'Grote Vijver Eiland', 'Picasso Beeldenweide', 'Sarphatipark'],
  },
  {
    keywords: ['scheveningen', 'den haag strand', 'strand', 'duinen', 'zandvoort', 'kust', 'zee'],
    name: 'Scheveningen Zeekust & Duinen',
    biome: 'coastal',
    lat: 52.1130,
    lon: 4.2750,
    customPois: ['Stille Noorderstrand', 'Meijendel Duinvallei', 'Zuiderstrand Rustpunt', 'Zwarte Pad Duinen'],
  },
  {
    keywords: ['rotterdam', 'coolsingel', 'erasmusbrug', 'blaak'],
    name: 'Rotterdam Maas & Centrum',
    biome: 'urban',
    lat: 51.9244,
    lon: 4.4777,
    customPois: ['Het Park bij de Euromast', 'Kralingse Bos', 'Veerhaven', 'Oude Haven Kade'],
  },
  {
    keywords: ['schiphol', 'airport', 'luchthaven'],
    name: 'Luchthaven Schiphol',
    biome: 'transit',
    lat: 52.3105,
    lon: 4.7683,
    customPois: ['Amsterdamse Bos Noord', 'Stiltecentrum Schiphol', 'Panorama Terras Rusthoek'],
  },
];

function getWindDirectionText(degrees: number): string {
  const directions = ['N', 'NNO', 'NO', 'ONO', 'O', 'OZO', 'ZO', 'ZZO', 'Z', 'ZZW', 'ZW', 'WZW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(((degrees %= 360) < 0 ? degrees + 360 : degrees) / 22.5) % 16;
  return `${directions[index]} (${Math.round(degrees)}°)`;
}

/**
 * Solar Elevation & Circadian Phase Calculation (Pure Astronomy & True Dutch Timezone)
 */
export function calculateSolarCircadian(lat: number = 52.09, lon: number = 5.12, customDate?: Date) {
  // Use actual Dutch timezone (Europe/Amsterdam) to avoid server UTC offset errors
  const now = customDate || new Date();
  const amsterdamTimeStr = now.toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' });
  const date = new Date(amsterdamTimeStr);

  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const hour = date.getHours() + date.getMinutes() / 60;
  const timeFormatted = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')} CET`;

  const declination = 23.45 * Math.sin(((360 / 365) * (dayOfYear - 81) * Math.PI) / 180) * (Math.PI / 180);
  const solarTime = hour + (4 * (lon - 15 * 1)) / 60;
  const hourAngle = (solarTime - 12) * 15 * (Math.PI / 180);

  const latRad = lat * (Math.PI / 180);
  const sinElevation = Math.sin(latRad) * Math.sin(declination) + Math.cos(latRad) * Math.cos(declination) * Math.cos(hourAngle);
  const elevationDeg = Math.asin(Math.max(-1, Math.min(1, sinElevation))) * (180 / Math.PI);

  let phaseName = 'Overdag Actief • Productiviteit';
  let daylightLux = 38000;
  let weatherState: 'sunny' | 'cloudy' | 'rain' | 'night' | 'windy' = 'sunny';

  if (elevationDeg < -12) {
    phaseName = 'Diepe Nacht • Melatonine Piek';
    daylightLux = 0;
    weatherState = 'night';
  } else if (elevationDeg < -0.83) {
    phaseName = 'Avondschemering • Wind Down';
    daylightLux = 250;
    weatherState = 'night';
  } else if (elevationDeg < 12) {
    phaseName = 'Ochtendgloren • Energie Opbouw';
    daylightLux = 4500;
    weatherState = 'cloudy';
  } else if (elevationDeg < 35) {
    phaseName = 'Overdag Actief • Focus';
    daylightLux = 38000;
    weatherState = 'sunny';
  } else {
    phaseName = 'Middag Zon • Maximale Alertheid';
    daylightLux = 65000;
    weatherState = 'sunny';
  }

  return {
    sunElevation: Math.round(elevationDeg * 10) / 10,
    phaseName,
    daylightLux,
    weatherState,
    timeFormatted,
  };
}

export async function fetchLiveWeather(lat: number, lon: number): Promise<{
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  weather: 'sunny' | 'cloudy' | 'rain' | 'night' | 'windy';
  windSpeedKmh: number;
  windDirectionText: string;
  precipitationMm: number;
  cloudCoverPercent: number;
  weatherDescription: string;
  observationTime: string;
  isVerifiedLiveWeather: boolean;
  weatherProvider: string;
} | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,apparent_temperature&timezone=Europe%2FAmsterdam`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'CaelixResonance-WeatherClient/2.0' },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;

    const data = await res.json();
    const curr = data.current;
    if (!curr) return null;

    const temp = Math.round(curr.temperature_2m * 10) / 10;
    const feelsLike = Math.round((curr.apparent_temperature ?? curr.temperature_2m) * 10) / 10;
    const humidity = Math.round(curr.relative_humidity_2m || 75);
    const wind = Math.round(curr.wind_speed_10m || 10);
    const windDirDeg = curr.wind_direction_10m || 0;
    const precip = Math.round((curr.precipitation || 0) * 10) / 10;
    const cloudCover = Math.round(curr.cloud_cover || 50);
    const code = curr.weather_code || 0;

    let weather: 'sunny' | 'cloudy' | 'rain' | 'night' | 'windy' = 'sunny';
    let weatherDescription = 'Helder & Wolkenloos';

    if (precip > 0.1 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
      weather = 'rain';
      weatherDescription = code >= 80 ? `Hevige regenbui (${precip} mm/u)` : `Regenval (${precip} mm/u)`;
    } else if (wind > 35) {
      weather = 'windy';
      weatherDescription = `Krachtige wind (${wind} km/u, ${getWindDirectionText(windDirDeg)})`;
    } else if (code >= 1 && code <= 2) {
      weather = 'cloudy';
      weatherDescription = `Licht tot matig bewolkt (${cloudCover}%)`;
    } else if (code === 3) {
      weather = 'cloudy';
      weatherDescription = `Geheel bewolkt / Betrokken (${cloudCover}%)`;
    } else if (code >= 45 && code <= 48) {
      weather = 'cloudy';
      weatherDescription = 'Mist of nevelig zicht';
    } else if (code >= 95) {
      weather = 'rain';
      weatherDescription = 'Onweersbui & neerslag';
    }

    // Format observation time in Dutch CET
    let obsTime = 'Zojuist (Live)';
    if (curr.time) {
      const parts = curr.time.split('T');
      if (parts[1]) {
        obsTime = `${parts[1]} CET`;
      }
    }

    return {
      temperatureC: temp,
      feelsLikeC: feelsLike,
      humidityPercent: humidity,
      weather,
      windSpeedKmh: wind,
      windDirectionText: getWindDirectionText(windDirDeg),
      precipitationMm: precip,
      cloudCoverPercent: cloudCover,
      weatherDescription,
      observationTime: obsTime,
      isVerifiedLiveWeather: true,
      weatherProvider: 'Open-Meteo Live API (KNMI/DWD WMO Model)',
    };
  } catch (err) {
    console.warn('Live weather fetch warning:', err);
    return null;
  }
}

export function detectLocationNameFromCoords(lat: number, lon: number): { name: string; biome?: CaelixBiomeCategory } {
  let closest: KnownLocation | null = null;
  let minDistance = Infinity;

  for (const loc of KNOWN_LOCATIONS) {
    const d = Math.hypot((lat - loc.lat) * 111, (lon - loc.lon) * 68);
    if (d < minDistance) {
      minDistance = d;
      closest = loc;
    }
  }

  if (closest && minDistance < 12) {
    return { name: closest.name, biome: closest.biome };
  }

  const regions = [
    { name: 'Regio Utrecht (Midden-Nederland)', lat: 52.09, lon: 5.12 },
    { name: 'Regio Amersfoort / Eemland', lat: 52.15, lon: 5.38 },
    { name: 'Regio Amsterdam & Amstel', lat: 52.37, lon: 4.89 },
    { name: 'Regio Rotterdam / Rijnmond', lat: 51.92, lon: 4.48 },
    { name: 'Regio Den Haag / Haaglanden', lat: 52.07, lon: 4.30 },
    { name: 'Regio Hilversum / Gooi', lat: 52.22, lon: 5.17 },
    { name: 'Regio Arnhem / Gelderland', lat: 51.98, lon: 5.91 },
    { name: 'Regio Eindhoven / Brabant', lat: 51.44, lon: 5.47 },
  ];

  let closestRegion = regions[0];
  let minRegionDist = Infinity;
  for (const r of regions) {
    const d = Math.hypot((lat - r.lat) * 111, (lon - r.lon) * 68);
    if (d < minRegionDist) {
      minRegionDist = d;
      closestRegion = r;
    }
  }

  if (minRegionDist < 35) {
    return { name: closestRegion.name, biome: 'urban' };
  }

  return { name: `Locatie (${lat.toFixed(2)}°, ${lon.toFixed(2)}°)`, biome: 'urban' };
}

export function classifyBiomeFromQuery(query: string): CaelixBiomeCategory {
  const q = query.toLowerCase();

  for (const loc of KNOWN_LOCATIONS) {
    if (loc.keywords.some((k) => q.includes(k))) {
      return loc.biome;
    }
  }

  if (/(park|bos|forest|wood|tuin|plantsoen|nature|berg|heide|weide|bomen)/i.test(q)) {
    return 'nature';
  }
  if (/(zee|kust|strand|beach|water|rivier|river|singel|gracht|meer|lake|haven|canal)/i.test(q)) {
    return 'coastal';
  }
  if (/(opvang|tussenvoorziening|zorg|ziekenhuis|kliniek|kantoor|office|werkplek|school|bibliotheek)/i.test(q)) {
    return 'workplace';
  }
  if (/(station|centraal|metro|bus|trein|tram|spoor|airport|luchthaven|snelweg|highway)/i.test(q)) {
    return 'transit';
  }
  if (/(nacht|rust|slaap|stilte|bed|sleep)/i.test(q)) {
    return 'night';
  }

  return 'urban';
}

/**
 * Master Caelix Acoustic Biome Generator (100% Reliable, Zero Quota)
 */
export async function generateCaelixAcousticBiome(params: {
  location?: string;
  latitude?: number;
  longitude?: number;
  biomePreset?: CaelixBiomeCategory;
  tussenvoorzieningLocationId?: string;
  isTussenvoorzieningUser?: boolean;
  savedHomeCoords?: { lat: number; lon: number };
}): Promise<LocationAcousticBiome> {
  const {
    location = '',
    latitude,
    longitude,
    biomePreset,
    tussenvoorzieningLocationId,
    isTussenvoorzieningUser,
    savedHomeCoords,
  } = params;

  // 1. Direct explicit Tussenvoorziening location selection
  if (tussenvoorzieningLocationId) {
    const tvLoc = TUSSENVOORZIENING_LOCATIONS.find((l) => l.id === tussenvoorzieningLocationId);
    if (tvLoc) {
      const lat = tvLoc.coordinates.lat;
      const lon = tvLoc.coordinates.lon;
      const solar = calculateSolarCircadian(lat, lon);
      const liveWeather = await fetchLiveWeather(lat, lon);
      const finalWeather = liveWeather?.weather || solar.weatherState;
      const finalTemp = liveWeather?.temperatureC ?? (solar.sunElevation > 0 ? 19 : 14);

      const weatherAddon = liveWeather
        ? ` • Huidig lokaal weer: ${liveWeather.temperatureC}°C, ${liveWeather.weatherDescription}.`
        : '';

      return {
        locationName: tvLoc.name,
        acousticBiome: tvLoc.acousticBiomeTitle || `De Tussenvoorziening • ${tvLoc.typeLabel}`,
        ambientNoiseLevel: 'gemiddeld',
        noiseDescription: `Werk- & leefomgeving (${tvLoc.address}). Rustgevende akoestiek ter bevordering van stabiliteit en concentratie.${weatherAddon} Circadiaanse fase: ${solar.phaseName}.`,
        recommendedSoundscape: tvLoc.recommendedSoundscape || 'focus',
        recommendedTuning: {
          binauralHz: 10.0,
          natureVolume: 0.55,
          noiseMaskingVolume: 0.50,
          harmonicDroneVolume: 0.60,
          sonyAncMode: 'ambient_voice',
          headphoneAncMode: 'ambient_voice',
        },
        calmingPointsOfInterest: [
          'Stille Binnentuin',
          'Huiskamer Rusthoek',
          'Spreekkamer',
          'Wandelpad aan buitenzijde',
        ],
        soundscapeRecommendationNote:
          'Zachte 10 Hz alfagolven verminderen overprikkeling bij cliënten en medewerkers, terwijl spraakfocus stemmen helder doorlaat.',
        weather: finalWeather,
        temperatureC: finalTemp,
        daylightLux: solar.daylightLux,
        decibelEst: 52,
        biomeCategory: 'workplace',
        circadianPhaseName: solar.phaseName,
        sunElevation: solar.sunElevation,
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
      };
    }
  }

  // 2. Resolve Coordinates and Biome Category
  let lat = latitude ?? 52.0907;
  let lon = longitude ?? 5.1214;
  let detectedLocationName = location || 'Utrecht Binnenstad';
  let category: CaelixBiomeCategory = biomePreset || 'urban';

  if (!biomePreset && location) {
    // Check if location matches a registered Dutch nature reserve or park
    const matchedNature = COMPREHENSIVE_DUTCH_NATURE_DATABASE.find(
      (n) =>
        n.name.toLowerCase().includes(location.toLowerCase()) ||
        location.toLowerCase().includes(n.name.toLowerCase())
    );

    if (matchedNature) {
      lat = matchedNature.coordinates.lat;
      lon = matchedNature.coordinates.lon;
      detectedLocationName = matchedNature.name;
      category =
        matchedNature.type === 'forest' ||
        matchedNature.type === 'estate' ||
        matchedNature.type === 'park'
          ? 'nature'
          : matchedNature.type === 'water'
          ? 'coastal'
          : 'nature';
    } else {
      category = classifyBiomeFromQuery(location);
      const matched = KNOWN_LOCATIONS.find((l) =>
        l.keywords.some((k) => location.toLowerCase().includes(k))
      );
      if (matched) {
        lat = matched.lat;
        lon = matched.lon;
        detectedLocationName = matched.name;
      }
    }
  } else if (!biomePreset && latitude && longitude) {
    if (isTussenvoorzieningUser) {
      const tvDetect = detectTussenvoorzieningLocationFromGps(latitude, longitude, savedHomeCoords);
      if (tvDetect.isMatch && tvDetect.matchedLocation) {
        return generateCaelixAcousticBiome({
          tussenvoorzieningLocationId: tvDetect.matchedLocation.id,
        });
      }
    }

    // Check if close to savedHomeCoords
    if (savedHomeCoords) {
      const dHome = Math.hypot((lat - savedHomeCoords.lat) * 111000, (lon - savedHomeCoords.lon) * 68000);
      if (dHome < 350) {
        category = 'workplace';
        detectedLocationName = 'Vaste Thuiswerkplek';
      }
    }

    if (!detectedLocationName || detectedLocationName.startsWith('GPS')) {
      const geoResult = detectLocationNameFromCoords(lat, lon);
      detectedLocationName = geoResult.name;
      if (!category) category = geoResult.biome || 'urban';
    }
  } else if (biomePreset) {
    category = biomePreset;
    detectedLocationName = CAELIX_BIOME_PRESETS[category].defaultLocation;
  }

  // 3. Astronomy and live weather
  const solar = calculateSolarCircadian(lat, lon);
  const liveWeather = await fetchLiveWeather(lat, lon);

  const finalWeather = liveWeather?.weather || solar.weatherState;
  const finalTemp = liveWeather?.temperatureC ?? (solar.sunElevation > 0 ? 20 : 13);

  // 4. Biome preset base
  const preset = CAELIX_BIOME_PRESETS[category];

  // 5. Dynamic bio-acoustic adjustments
  let binauralHz = preset.recommendedTuning.binauralHz;
  let natureVol = preset.recommendedTuning.natureVolume;
  let noiseMask = preset.recommendedTuning.noiseMaskingVolume;
  let droneVol = preset.recommendedTuning.harmonicDroneVolume;
  let sonyAnc = preset.recommendedTuning.sonyAncMode;
  let soundscape = preset.recommendedSoundscape;
  let decibels = preset.decibelEst;

  if (solar.sunElevation < -12) {
    binauralHz = 2.5;
    soundscape = 'sleep';
    sonyAnc = 'off';
    noiseMask = 0.25;
    decibels = Math.max(25, decibels - 25);
  } else if (solar.sunElevation < 0) {
    binauralHz = Math.min(binauralHz, 8.0);
    if (soundscape === 'focus') soundscape = 'relax';
    decibels = Math.max(35, decibels - 12);
  }

  if (liveWeather) {
    if (liveWeather.weather === 'rain') {
      noiseMask = Math.min(1.0, noiseMask + 0.15);
      natureVol = Math.min(1.0, natureVol + 0.20);
      decibels += 8;
    } else if (liveWeather.windSpeedKmh > 40) {
      noiseMask = Math.min(1.0, noiseMask + 0.25);
      sonyAnc = 'cancelling';
      decibels += 10;
    }
  }

  let ambientNoiseLevel: 'laag' | 'gemiddeld' | 'hoog' | 'zeer hoog' = preset.ambientNoiseLevel;
  if (decibels < 45) ambientNoiseLevel = 'laag';
  else if (decibels < 62) ambientNoiseLevel = 'gemiddeld';
  else if (decibels < 76) ambientNoiseLevel = 'hoog';
  else ambientNoiseLevel = 'zeer hoog';

  const weatherAddon = liveWeather
    ? ` • Huidig lokaal weer: ${liveWeather.temperatureC}°C, ${liveWeather.weatherDescription}.`
    : '';

  const noiseDescription = `${preset.noiseDescription} ${weatherAddon} Circadiaanse fase: ${solar.phaseName} (Zonstand: ${solar.sunElevation}°).`;

  let pois = preset.calmingPointsOfInterest;
  const matchedKnown = KNOWN_LOCATIONS.find((l) =>
    l.keywords.some((k) => detectedLocationName.toLowerCase().includes(k))
  );
  if (matchedKnown?.customPois) {
    pois = matchedKnown.customPois;
  }

  return {
    locationName: detectedLocationName,
    acousticBiome: `${preset.name} (${preset.subtitle})`,
    ambientNoiseLevel,
    noiseDescription,
    recommendedSoundscape: soundscape,
    recommendedTuning: {
      binauralHz,
      natureVolume: natureVol,
      noiseMaskingVolume: noiseMask,
      harmonicDroneVolume: droneVol,
      sonyAncMode: sonyAnc,
      headphoneAncMode: sonyAnc,
    },
    calmingPointsOfInterest: pois,
    soundscapeRecommendationNote: preset.soundscapeRecommendationNote,
    weather: finalWeather,
    temperatureC: finalTemp,
    daylightLux: solar.daylightLux,
    decibelEst: decibels,
    biomeCategory: category,
    circadianPhaseName: solar.phaseName,
    sunElevation: solar.sunElevation,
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
  };
}

export const generateEndelAcousticBiome = generateCaelixAcousticBiome;
