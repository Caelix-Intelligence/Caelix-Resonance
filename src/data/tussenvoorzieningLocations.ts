import { SoundscapeId } from '../types';

export type CaelixBiomeCategory = 'urban' | 'nature' | 'coastal' | 'workplace' | 'transit' | 'night';

export type TussenvoorzieningLocationType =
  | 'hoofdkantoor'
  | '24uursopvang'
  | 'begeleid_wonen'
  | 'inloop_dagopvang'
  | 'activering'
  | 'prikkelarm'
  | 'noodopvang'
  | 'regiokantoor'
  | 'thuiswerk'
  | 'onderweg';

export type TussenvoorzieningRegion =
  | 'Utrecht Centrum & West'
  | 'Utrecht Noord & Overvecht'
  | 'Utrecht Zuid & Leidsche Rijn'
  | 'Regio Lekstroom & Zeist'
  | 'Regio Amersfoort & Vecht'
  | 'Thuis & Ambulant';

export interface TussenvoorzieningLocation {
  id: string;
  name: string;
  shortName: string;
  type: TussenvoorzieningLocationType;
  typeLabel: string;
  address: string;
  city: string;
  region: TussenvoorzieningRegion;
  coordinates: {
    lat: number;
    lon: number;
  };
  geofenceRadiusMeters: number; // radius to trigger "You are here"
  isSpecialMode?: boolean; // true for home worker or transit
  decibelEst: number;
  biomeCategory: CaelixBiomeCategory;
  acousticBiomeTitle: string;
  recommendedSoundscape: SoundscapeId;
  recommendedTuning: {
    binauralHz: number;
    natureVolume: number;
    noiseMaskingVolume: number;
    harmonicDroneVolume: number;
    sonyAncMode: 'cancelling' | 'ambient_voice' | 'ambient_normal';
  };
  noiseDescription: string;
  soundscapeRecommendationNote: string;
  calmingPointsOfInterest: string[];
}

export const TUSSENVOORZIENING_LOCATIONS: TussenvoorzieningLocation[] = [
  // --- SPECIAL: THUISWERKPLEK & AMBULANT (FALLBACK FOR REMOTE / TRANSIT) ---
  {
    id: 'tv_thuiswerkplek',
    name: 'Mijn Thuiswerkplek (Thuiswerker)',
    shortName: 'Thuiswerkplek',
    type: 'thuiswerk',
    typeLabel: 'Thuiswerken & Administratie',
    address: 'Eigen Thuislocatie (Ambulant / Kantoor aan Huis)',
    city: 'Thuis',
    region: 'Thuis & Ambulant',
    coordinates: { lat: 52.0907, lon: 5.1214 }, // Default fallback anchor
    geofenceRadiusMeters: 0,
    isSpecialMode: true,
    decibelEst: 44,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Thuiswerkplek (Prikkelarm & Hoge Focus)',
    recommendedSoundscape: 'deep_work',
    recommendedTuning: {
      binauralHz: 12.0, // SMR wave for executive focus
      natureVolume: 0.55,
      noiseMaskingVolume: 0.40, // Gentle masking for domestic sounds
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'ambient_voice', // Keep voice/doorbell audible while working
    },
    noiseDescription: 'Huishoudelijke achtergrondgeluiden, typen, straatgeluid en incidentele stemmen (40 - 48 dB).',
    soundscapeRecommendationNote: 'Zachte roze ruis filtert huishoudelijke afleidingen (deurbel, buren, apparaten) weg, terwijl 12 Hz SMR-golven cognitieve focus stabiliseren tijdens rapportages.',
    calmingPointsOfInterest: ['Pauzewandeling in de Buurt', 'Balkon of Tuin Rustpunt', 'Rustige Keukenpauze'],
  },
  {
    id: 'tv_ambulant_onderweg',
    name: 'Onderweg / Ambulant (Reizen naar Cliënten)',
    shortName: 'Ambulant Onderweg',
    type: 'onderweg',
    typeLabel: 'Ambulante Reistijd',
    address: 'Onderweg tussen cliëntbezoeken (Fiets, Auto, OV)',
    city: 'Onderweg',
    region: 'Thuis & Ambulant',
    coordinates: { lat: 52.0907, lon: 5.1214 },
    geofenceRadiusMeters: 0,
    isSpecialMode: true,
    decibelEst: 74,
    biomeCategory: 'transit',
    acousticBiomeTitle: 'Ambulante Reistijd & Mobiliteit',
    recommendedSoundscape: 'commute',
    recommendedTuning: {
      binauralHz: 14.0,
      natureVolume: 0.35,
      noiseMaskingVolume: 0.70,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Verkeersrumoer, bandenrolgeluid, wind en omgevingslawaai tussen afspraken (68 - 78 dB).',
    soundscapeRecommendationNote: 'Intensieve frequentie-neutralisatie beschermt het zenuwstelsel tegen auditieve overbelasting tijdens reistijd tussen cliënten.',
    calmingPointsOfInterest: ['Parkbankje onderweg', 'Rustig plantsoen', 'Groene singelstrook'],
  },

  // --- UTRECHT CENTRUM & WEST ---
  {
    id: 'tv_groeneweg',
    name: 'Centraal Bureau / Hoofdkantoor Groeneweg',
    shortName: 'Groeneweg (Centraal Bureau)',
    type: 'hoofdkantoor',
    typeLabel: 'Centraal Bureau & Staf',
    address: 'Groeneweg 2, 3531 VE Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0945, lon: 5.0970 },
    geofenceRadiusMeters: 300,
    decibelEst: 52,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Kantoor & Staf (Prikkelarme Administratie)',
    recommendedSoundscape: 'focus',
    recommendedTuning: {
      binauralHz: 14.0,
      natureVolume: 0.50,
      noiseMaskingVolume: 0.55,
      harmonicDroneVolume: 0.60,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Kantoorgeluiden, toetsenborden, printgeluiden, vergaderkamers en looplijnen (48 - 56 dB).',
    soundscapeRecommendationNote: 'Gerichte spraakmaskering absorbeert storende conversaties uit open kantoorruimtes voor diepe concentratie.',
    calmingPointsOfInterest: ['Molen De Ster Park', 'Kade van de Leidse Rijn', 'Muntkade Rustpunt', 'Binnentuin Groeneweg'],
  },
  {
    id: 'tv_jansveld',
    name: 'Het Jansveld (24-uursopvang & Woonbegeleiding)',
    shortName: 'Het Jansveld',
    type: '24uursopvang',
    typeLabel: '24-uursopvang & Begeleiding',
    address: 'Jansveld 51, 3512 BE Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0950, lon: 5.1189 },
    geofenceRadiusMeters: 300,
    decibelEst: 64,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Huiskamer 24-uursopvang & De-escalatie',
    recommendedSoundscape: 'anxiety_relief',
    recommendedTuning: {
      binauralHz: 10.0, // Alpha wave for calm alertness & grounding
      natureVolume: 0.60,
      noiseMaskingVolume: 0.65, // Strong masking for heavy emotional ambiance
      harmonicDroneVolume: 0.75,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Dynamisch in- en uitloopverkeer, stemmen, huiskamer hectiek, deurbellen en incidentele emotionele piekbelasting (60 - 70 dB).',
    soundscapeRecommendationNote: '10 Hz alfa-golven helpen je zenuwstelsel te ontladen na intensieve cliëntcontacten en voorkomen compassiemoeheid.',
    calmingPointsOfInterest: ['Pandhof Sinte Marie', 'Lucasbolwerk Park', 'Stille Drift Kade', 'Kloostertuin'],
  },
  {
    id: 'tv_weerdsingel',
    name: 'Weerdsingel (24-uursopvang Ongedocumenteerden)',
    shortName: 'Weerdsingel',
    type: '24uursopvang',
    typeLabel: '24-uursopvang Ongedocumenteerden',
    address: 'Weerdsingel Oostzijde 34, 3514 AC Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0998, lon: 5.1172 },
    geofenceRadiusMeters: 300,
    decibelEst: 56,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Rustige Opvang & Herstelbegeleiding',
    recommendedSoundscape: 'relax',
    recommendedTuning: {
      binauralHz: 7.83,
      natureVolume: 0.70,
      noiseMaskingVolume: 0.40,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Huiselijke geluiden, keukengeluiden, zachte gesprekken en passerend singelverkeer (52 - 60 dB).',
    soundscapeRecommendationNote: 'Schumann-resonantie van 7.83 Hz creëert een veilige, stressverlagende atmosfeer voor zowel cliënten als begeleiders.',
    calmingPointsOfInterest: ['Weerdsluis Waterkant', 'Griftpark Vijver', 'Noorderkade Bomenrij', 'Zocherpark Kade'],
  },
  {
    id: 'tv_de_stek',
    name: 'De Stek (Inloop & Dagopvang Daklozen)',
    shortName: 'De Stek',
    type: 'inloop_dagopvang',
    typeLabel: 'Inloop & Dagopvang',
    address: 'Van Sijpesteijnkade 42, 3521 AK Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0911, lon: 5.1070 },
    geofenceRadiusMeters: 300,
    decibelEst: 68,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Inloop Akoestiek & Hectiek Neutralisatie',
    recommendedSoundscape: 'dynamic_focus',
    recommendedTuning: {
      binauralHz: 13.0,
      natureVolume: 0.40,
      noiseMaskingVolume: 0.75, // Heavy noise masking
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Hoge geluidsdruk, drukke inloop, treingeluiden Utrecht CS, luide gesprekken en telefoons (64 - 74 dB).',
    soundscapeRecommendationNote: 'Maximale roze ruis dempt de akoestische piekbelasting van de inloopruimte en beschermt tegen mentale uitputting.',
    calmingPointsOfInterest: ['Moreelsepark Singel', 'Singelpromenade', 'Vredenburg Binnentuin', 'Stilteruimte Kantoor'],
  },
  {
    id: 'tv_noiz',
    name: 'NoiZ (Sociaal Pension & Begeleid Wonen)',
    shortName: 'NoiZ',
    type: 'begeleid_wonen',
    typeLabel: 'Sociaal Pension & Begeleid Wonen',
    address: 'Keulsekade 37, 3534 AG Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0971, lon: 5.0886 },
    geofenceRadiusMeters: 300,
    decibelEst: 54,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Sociaal Pension Rustzone & De-escalatie',
    recommendedSoundscape: 'calming_taps',
    recommendedTuning: {
      binauralHz: 9.0,
      natureVolume: 0.65,
      noiseMaskingVolume: 0.50,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Ganggeluiden, woonkamer, deuren, kanaalgeluiden en passerende scheepvaart Merwedekanaal (48 - 58 dB).',
    soundscapeRecommendationNote: 'Ritmische akoestische patronen kalmeren het autonome zenuwstelsel bij chronische waakzaamheid.',
    calmingPointsOfInterest: ['Merwedekanaal Oever', 'Majellapark', 'Park Oog in Al', 'Kanaalzicht Bankje'],
  },
  {
    id: 'tv_cremerplein',
    name: 'Corporatiehotel Cremerplein',
    shortName: 'Cremerplein',
    type: 'begeleid_wonen',
    typeLabel: 'Tijdelijke Woonopvang',
    address: 'J.J. Cremerplein 2, 3532 TT Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.0924, lon: 5.0931 },
    geofenceRadiusMeters: 300,
    decibelEst: 53,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Wijkopvang & Begeleid Wonen',
    recommendedSoundscape: 'study',
    recommendedTuning: {
      binauralHz: 12.0,
      natureVolume: 0.60,
      noiseMaskingVolume: 0.45,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Woonwijkrumoer, spelende kinderen, binnentuin en residentieel geluid (48 - 56 dB).',
    soundscapeRecommendationNote: 'Ondersteunt evenwichtige concentratie en decompressie bij administratie en intakegesprekken.',
    calmingPointsOfInterest: ['Cremerparkje', 'Leidseweg Singelpad', 'Muntkade'],
  },
  {
    id: 'tv_cartesius_okinawa',
    name: 'Cartesius / Okinawa (Gezonde Leefstijl)',
    shortName: 'Cartesius Okinawa',
    type: 'begeleid_wonen',
    typeLabel: 'Gezond Wonen & Begeleiding',
    address: 'Cartesiusweg 12, 3534 BC Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Centrum & West',
    coordinates: { lat: 52.1020, lon: 5.0870 },
    geofenceRadiusMeters: 300,
    decibelEst: 51,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Blue Zone Vitaliteit & Woonbegeleiding',
    recommendedSoundscape: 'clear_wave',
    recommendedTuning: {
      binauralHz: 10.0,
      natureVolume: 0.70,
      noiseMaskingVolume: 0.40,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_normal',
    },
    noiseDescription: 'Moderne circulaire wijk, treinen spoorzijde, voetgangers en open groene binnentuinen (46 - 54 dB).',
    soundscapeRecommendationNote: 'Harmonische theta/alfa golven stimuleren lichamelijk herstel en versterken het gevoel van welzijn.',
    calmingPointsOfInterest: ['Cartesius Park', 'Werkspoorhaven Waterkant', 'CAB-Rondgang'],
  },

  // --- UTRECHT ZUID & LEIDSCHE RIJN ---
  {
    id: 'tv_bolksbeek',
    name: 'Bolksbeek (Woon- en Begeleidingslocatie)',
    shortName: 'Bolksbeek',
    type: 'begeleid_wonen',
    typeLabel: 'Woon- & Begeleidingslocatie',
    address: 'Croeselaan 391 A, 3521 CA Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Zuid & Leidsche Rijn',
    coordinates: { lat: 52.0792, lon: 5.1115 },
    geofenceRadiusMeters: 300,
    decibelEst: 55,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Begeleid Wonen & Sensorimotorische Rust',
    recommendedSoundscape: 'deep_work',
    recommendedTuning: {
      binauralHz: 12.0,
      natureVolume: 0.55,
      noiseMaskingVolume: 0.50,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Croeselaan stadsverkeer, gangen, flatgeluiden en spreekkamers (50 - 60 dB).',
    soundscapeRecommendationNote: '12 Hz frequentie ondersteunt sensorimotorisch evenwicht en mentale helderheid tijdens overdrachten.',
    calmingPointsOfInterest: ['Park Transwijk', 'Merwedekanaal Wandelpad', 'Dichterswijk Kade', 'Stille Binnentuin'],
  },
  {
    id: 'tv_groene_sticht',
    name: "'t Groene Sticht (De Houtstee & Emmaus)",
    shortName: "'t Groene Sticht",
    type: 'activering',
    typeLabel: 'Wonen, Activering & Horeca',
    address: 'Ab Harrewijnstraat 46, 3544 AL Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Zuid & Leidsche Rijn',
    coordinates: { lat: 52.0988, lon: 5.0435 },
    geofenceRadiusMeters: 350,
    decibelEst: 47,
    biomeCategory: 'nature',
    acousticBiomeTitle: 'Groene Sociale Oase & Activering',
    recommendedSoundscape: 'wiggly_forest',
    recommendedTuning: {
      binauralHz: 7.83,
      natureVolume: 0.85,
      noiseMaskingVolume: 0.25,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Vogelgezang, ritselende bomen, zacht restaurantrumoer De Houtstee en fietsers (42 - 52 dB).',
    soundscapeRecommendationNote: 'Natuurlijke akoestiek en Schumann-resonantie sluiten naadloos aan op de ecologische setting van het Groene Sticht.',
    calmingPointsOfInterest: ['Park Groot Zandveld', 'Vlinderhof Máximapark', 'Romeinse Wachttoren', 'Kasteeltuin Vleuten'],
  },
  {
    id: 'tv_stadsbrug',
    name: 'Stadsbrug (Begeleid Wonen Jongvolwassenen)',
    shortName: 'Stadsbrug',
    type: 'begeleid_wonen',
    typeLabel: 'Begeleid Wonen & Doorstroom',
    address: 'Koningin Wilhelminalaan 6, 3527 LA Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Zuid & Leidsche Rijn',
    coordinates: { lat: 52.0760, lon: 5.1028 },
    geofenceRadiusMeters: 300,
    decibelEst: 58,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Stedelijke Doorstroom & Focus',
    recommendedSoundscape: 'focus',
    recommendedTuning: {
      binauralHz: 14.0,
      natureVolume: 0.45,
      noiseMaskingVolume: 0.60,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Kruispuntverkeer Wilhelminalaan, tram, bewonersgesprekken en looplijnen (54 - 62 dB).',
    soundscapeRecommendationNote: 'Effectieve laagfrequente verkeersdemping met actieve ANC voor rust bij complexe begeleidingstrajecten.',
    calmingPointsOfInterest: ['Park Transwijk Bomenweide', 'Merwedekanaal Kade', 'Kanaleneiland Park'],
  },
  {
    id: 'tv_skaeve_huse',
    name: 'Skaeve Huse (Prikkelarme Woonvorm)',
    shortName: 'Skaeve Huse',
    type: 'prikkelarm',
    typeLabel: 'Prikkelarm Begeleid Wonen',
    address: 'Kanaalzichthof 2, 3528 BG Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Zuid & Leidsche Rijn',
    coordinates: { lat: 52.0678, lon: 5.0894 },
    geofenceRadiusMeters: 350,
    decibelEst: 40,
    biomeCategory: 'nature',
    acousticBiomeTitle: 'Prikkelarme Stiltezone & Diepe Rust',
    recommendedSoundscape: 'instant_calm',
    recommendedTuning: {
      binauralHz: 6.0, // Theta for deep nervous system decompression
      natureVolume: 0.80,
      noiseMaskingVolume: 0.20,
      harmonicDroneVolume: 0.80,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Fluisterstille open buitenruimte, zachte wind over kanaal en vogels (36 - 44 dB).',
    soundscapeRecommendationNote: 'Minimale prikkelbelasting gecombineerd met 432 Hz Solfeggio harmonischen voor diepe de-escalatie.',
    calmingPointsOfInterest: ['Strijkviertelplas Strand', 'Papendorp Groene Zone', 'Kanaaloevers'],
  },

  // --- UTRECHT NOORD & OVERVECHT ---
  {
    id: 'tv_parana_kort_verblijf',
    name: 'Parana Kort Verblijf (Overvecht Opvang)',
    shortName: 'Parana Kort Verblijf',
    type: '24uursopvang',
    typeLabel: 'Kortdurend Verblijf',
    address: 'Paranadreef 353, 3563 CH Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Noord & Overvecht',
    coordinates: { lat: 52.1228, lon: 5.1132 },
    geofenceRadiusMeters: 300,
    decibelEst: 59,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Kortdurend Verblijf & Alertheidsbalans',
    recommendedSoundscape: 'dynamic_focus',
    recommendedTuning: {
      binauralHz: 13.5,
      natureVolume: 0.50,
      noiseMaskingVolume: 0.60,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Paranadreef verkeer, gangrumoer, in- en uitchecken bewoners en kantoorgeluiden (54 - 64 dB).',
    soundscapeRecommendationNote: 'Beschermt tegen cognitieve vermoeidheid bij continue instroom van nieuwe cliënten.',
    calmingPointsOfInterest: ['Park de Watertoren', 'Vechtzoom Natuurpad', 'Gagelplas Oever', 'Noorderpark'],
  },
  {
    id: 'tv_parana_beschermd_wonen',
    name: 'Parana Beschermd Wonen (Overvecht)',
    shortName: 'Parana Beschermd Wonen',
    type: 'begeleid_wonen',
    typeLabel: 'Beschermd Wonen',
    address: 'Paranadreef 353-B, 3563 CH Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Noord & Overvecht',
    coordinates: { lat: 52.1229, lon: 5.1135 },
    geofenceRadiusMeters: 300,
    decibelEst: 51,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Gestructureerde Woonrust & Begeleiding',
    recommendedSoundscape: 'deep_work',
    recommendedTuning: {
      binauralHz: 11.5,
      natureVolume: 0.60,
      noiseMaskingVolume: 0.45,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Gezamenlijke huiskamer, keuken, telefoongesprekken en lokaal dreefverkeer (46 - 56 dB).',
    soundscapeRecommendationNote: 'Ondersteunt geconcentreerd rapporteren en vermindert prikkelaccumulatie aan het eind van de dienst.',
    calmingPointsOfInterest: ['Park de Watertoren', 'Gagelbos Wandeling', 'Vechtzoom Oever'],
  },
  {
    id: 'tv_zandpad_activering',
    name: 'Activering & Werk Zandpad',
    shortName: 'Zandpad Activering',
    type: 'activering',
    typeLabel: 'Dagbesteding & Houtwerkplaats',
    address: 'Zandpad 135, 3561 AN Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Noord & Overvecht',
    coordinates: { lat: 52.1122, lon: 5.1054 },
    geofenceRadiusMeters: 350,
    decibelEst: 66,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Werkplaats & Activering Akoestiek',
    recommendedSoundscape: 'focus_boost',
    recommendedTuning: {
      binauralHz: 15.0,
      natureVolume: 0.40,
      noiseMaskingVolume: 0.70,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Gereedschappen, houtbewerkingsmachines, radio in werkplaats en kabbelend water van de Vecht (60 - 72 dB).',
    soundscapeRecommendationNote: 'Hoogfrequente machineruis wordt geabsorbeerd terwijl 15 Hz bèta-golven de werkveiligheid en motorische precisie waarborgen.',
    calmingPointsOfInterest: ['Vechtoever Wandelpad', 'Oud-Zuilen Kasteeltuin', 'Slot Zuylen Park'],
  },
  {
    id: 'tv_savannahweg_koudweer',
    name: 'Noodopvang Savannahweg (Lage Weide)',
    shortName: 'Savannahweg Noodopvang',
    type: 'noodopvang',
    typeLabel: 'Koudweer- & Noodopvang',
    address: 'Savannahweg 35, 3542 AW Utrecht',
    city: 'Utrecht',
    region: 'Utrecht Noord & Overvecht',
    coordinates: { lat: 52.1245, lon: 5.0645 },
    geofenceRadiusMeters: 350,
    decibelEst: 59,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Noodopvang Akoestiek & Nachtstabilisatie',
    recommendedSoundscape: 'anxiety_relief',
    recommendedTuning: {
      binauralHz: 8.5,
      natureVolume: 0.60,
      noiseMaskingVolume: 0.60,
      harmonicDroneVolume: 0.75,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Industrieterrein Lage Weide, vrachtwagens, grote slaapzaal en loopbewegingen (54 - 64 dB).',
    soundscapeRecommendationNote: 'Stabiliseert de nervus vagus tijdens veeleisende noodopvang- en nachtdiensten.',
    calmingPointsOfInterest: ['Haarrijnseplas Natuurgebied', 'Lage Weide Groenstrook', 'Thematuin Vleuten'],
  },

  // --- REGIO'S (LEKSTROOM, AMERSFOORT, ZEIST, STICHTSE VECHT, WOERDEN) ---
  {
    id: 'tv_lekstroom_nieuwegein',
    name: 'Regiolocatie Lekstroom (Nieuwegein / IJsselstein / Houten)',
    shortName: 'Regio Lekstroom',
    type: 'regiokantoor',
    typeLabel: 'Ambulant & Woonbegeleiding Lekstroom',
    address: 'Sluyterslaan 305, 3431 BZ Nieuwegein',
    city: 'Nieuwegein',
    region: 'Regio Lekstroom & Zeist',
    coordinates: { lat: 52.0298, lon: 5.0833 },
    geofenceRadiusMeters: 400,
    decibelEst: 54,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Regiokantoor Lekstroom & Ambulante Zorg',
    recommendedSoundscape: 'deep_work',
    recommendedTuning: {
      binauralHz: 12.0,
      natureVolume: 0.55,
      noiseMaskingVolume: 0.50,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Spreekkamers, telefooncontacten cliënten, wijkverkeer Nieuwegein en ambulante overleggen (48 - 58 dB).',
    soundscapeRecommendationNote: 'Ideale balans tussen de-escalatie na huisbezoeken en focus voor ambulante rapportage.',
    calmingPointsOfInterest: ['Park Oudegein Bomenrij', 'Merwedekanaal Nieuwegein', 'Fort Vreeswijk Rustpunt'],
  },
  {
    id: 'tv_amersfoort',
    name: 'Regiolocatie Amersfoort (Woonbegeleiding & Opvang)',
    shortName: 'Regio Amersfoort',
    type: 'regiokantoor',
    typeLabel: 'Woonbegeleiding & Opvang Amersfoort',
    address: 'Stadsring 115, 3811 HP Amersfoort',
    city: 'Amersfoort',
    region: 'Regio Amersfoort & Vecht',
    coordinates: { lat: 52.1525, lon: 5.3878 },
    geofenceRadiusMeters: 400,
    decibelEst: 58,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Regio Amersfoort Begeleiding & Focus',
    recommendedSoundscape: 'focus',
    recommendedTuning: {
      binauralHz: 13.0,
      natureVolume: 0.50,
      noiseMaskingVolume: 0.60,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Stadsring verkeer Amersfoort, kantoorruimtes, spreekkamers en wisselende intakes (52 - 62 dB).',
    soundscapeRecommendationNote: 'Effectieve ruismaskering dempt het constante verkeer op de Stadsring Amersfoort.',
    calmingPointsOfInterest: ['Plantsoen Amersfoort Singel', 'Koppelpoort Waterkant', 'Park Randenbroek'],
  },
  {
    id: 'tv_zeist',
    name: 'Regiolocatie Zeist (Woonbegeleiding & Activering)',
    shortName: 'Regio Zeist',
    type: 'regiokantoor',
    typeLabel: 'Woonbegeleiding Zeist',
    address: 'Steynlaan 24, 3701 EG Zeist',
    city: 'Zeist',
    region: 'Regio Lekstroom & Zeist',
    coordinates: { lat: 52.0900, lon: 5.2360 },
    geofenceRadiusMeters: 400,
    decibelEst: 49,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Regio Zeist Woonrust & Herstel',
    recommendedSoundscape: 'relax',
    recommendedTuning: {
      binauralHz: 9.0,
      natureVolume: 0.70,
      noiseMaskingVolume: 0.40,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Winkelstraat Steynlaan, fietsers, bomenruis uit het Zeisterbos en lokaal buurtverkeer (44 - 54 dB).',
    soundscapeRecommendationNote: 'Bosrijke zachte natuurgeluiden sluiten aan op de omgeving van Zeist voor rustige spreekuren.',
    calmingPointsOfInterest: ['Slot Zeist Slottuin', 'Zeisterbos Wandelpaden', 'Walkartpark'],
  },
  {
    id: 'tv_stichtse_vecht',
    name: 'Regiolocatie Stichtse Vecht (Maarssen / Breukelen)',
    shortName: 'Regio Stichtse Vecht',
    type: 'regiokantoor',
    typeLabel: 'Ambulante Zorg Stichtse Vecht',
    address: 'Bisonspoor 3002, 3605 LW Maarssen',
    city: 'Maarssen',
    region: 'Regio Amersfoort & Vecht',
    coordinates: { lat: 52.1380, lon: 5.0340 },
    geofenceRadiusMeters: 400,
    decibelEst: 53,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Stichtse Vecht Ambulant & Spreekkamers',
    recommendedSoundscape: 'deep_work',
    recommendedTuning: {
      binauralHz: 12.0,
      natureVolume: 0.55,
      noiseMaskingVolume: 0.50,
      harmonicDroneVolume: 0.65,
      sonyAncMode: 'cancelling',
    },
    noiseDescription: 'Bisonspoor winkel- en kantoorgeluiden, trein nabij station Maarssen en spreekkamers (48 - 58 dB).',
    soundscapeRecommendationNote: 'Ondersteunt focus bij complexe casuïstiek en overleg met gemeentelijke wijkteams.',
    calmingPointsOfInterest: ['Vechtoever Maarssen-Dorp', 'Park Boom en Bosch', 'Maarsseveense Plassen'],
  },
  {
    id: 'tv_woerden',
    name: 'Regiolocatie Woerden (Woonbegeleiding & Steun)',
    shortName: 'Regio Woerden',
    type: 'regiokantoor',
    typeLabel: 'Woonbegeleiding Woerden',
    address: 'Havenstraat 15, 3441 AS Woerden',
    city: 'Woerden',
    region: 'Regio Lekstroom & Zeist',
    coordinates: { lat: 52.0860, lon: 4.8830 },
    geofenceRadiusMeters: 400,
    decibelEst: 50,
    biomeCategory: 'workplace',
    acousticBiomeTitle: 'Woerden Haven & Begeleidingsrust',
    recommendedSoundscape: 'study',
    recommendedTuning: {
      binauralHz: 11.0,
      natureVolume: 0.60,
      noiseMaskingVolume: 0.45,
      harmonicDroneVolume: 0.70,
      sonyAncMode: 'ambient_voice',
    },
    noiseDescription: 'Havenstraat, waterkabbelen Oude Rijn, lokaal winkelend publiek en spreekkamers (46 - 54 dB).',
    soundscapeRecommendationNote: 'Kalme alfa-frequenties voor een ontspannen, open sfeer tijdens cliëntbegeleiding in Woerden.',
    calmingPointsOfInterest: ['Kasteel Woerden Tuinen', 'Singelpark Kade', 'Westdampark'],
  },
];

/**
 * Calculates distance in meters between two GPS coordinates using the Haversine formula
 */
export function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in metres
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export interface TussenvoorzieningGpsDetectionResult {
  isMatch: boolean;
  matchedLocation: TussenvoorzieningLocation;
  distanceMeters: number;
  isHomeOfficeFallback: boolean;
  explanation: string;
}

/**
 * Evaluates GPS coordinates against all De Tussenvoorziening physical facilities.
 * If user is within geofence of a site (e.g. <= 450m), returns that site.
 * If outside all physical facilities (> 450m), gracefully falls back to Thuiswerkplek (Home Worker) or Ambulant.
 */
export function detectTussenvoorzieningLocationFromGps(
  lat: number,
  lon: number,
  savedHomeCoords?: { lat: number; lon: number } | null
): TussenvoorzieningGpsDetectionResult {
  // Exclude special modes (thuiswerk & ambulant) from physical site distance checks
  const physicalSites = TUSSENVOORZIENING_LOCATIONS.filter((loc) => !loc.isSpecialMode);

  let closestSite: TussenvoorzieningLocation = physicalSites[0];
  let minDistance = Infinity;

  for (const site of physicalSites) {
    const d = calculateDistanceMeters(lat, lon, site.coordinates.lat, site.coordinates.lon);
    if (d < minDistance) {
      minDistance = d;
      closestSite = site;
    }
  }

  // 1. Is user within geofence of a physical Tussenvoorziening location?
  const geofence = closestSite.geofenceRadiusMeters || 450;
  if (minDistance <= geofence) {
    return {
      isMatch: true,
      matchedLocation: closestSite,
      distanceMeters: minDistance,
      isHomeHomeFallback: false,
      isHomeOfficeFallback: false,
      explanation: `Je bevindt je direct op De Tussenvoorziening werklocatie: ${closestSite.name} (ongeveer ${minDistance} meter afstand). Akoestiek en actieve ruisonderdrukking zijn automatisch geoptimaliseerd voor deze werkplek.`,
    } as any;
  }

  // 2. Check if user is at their registered Home Office
  if (savedHomeCoords) {
    const distToHome = calculateDistanceMeters(lat, lon, savedHomeCoords.lat, savedHomeCoords.lon);
    if (distToHome <= 300) {
      const homeSite = TUSSENVOORZIENING_LOCATIONS.find((l) => l.id === 'tv_thuiswerkplek')!;
      return {
        isMatch: true,
        matchedLocation: homeSite,
        distanceMeters: distToHome,
        isHomeOfficeFallback: true,
        explanation: `Je bent op je opgeslagen Thuiswerkplek (${distToHome} m afstand). Akoestisch afgestemd op thuiswerken, administratie en lichte spraakmaskering.`,
      };
    }
  }

  // 3. Graceful Fallback for Home Workers / Mobile Ambulant Staff (> 450m from any site)
  const homeSite = TUSSENVOORZIENING_LOCATIONS.find((l) => l.id === 'tv_thuiswerkplek')!;
  const distKm = (minDistance / 1000).toFixed(1);

  return {
    isMatch: false,
    matchedLocation: homeSite,
    distanceMeters: minDistance,
    isHomeOfficeFallback: true,
    explanation: `Geen fysiek Tussenvoorziening pand binnen 450 meter gedetecteerd (dichtstbijzijnde is ${closestSite.shortName} op ${distKm} km). Automatisch teruggevallen op de Thuiswerkplek & Ambulante Begeleidingsmodus (diepe focus & spraakmaskering voor thuis).`,
  };
}
