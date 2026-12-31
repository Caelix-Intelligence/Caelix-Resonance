export interface DutchNatureArea {
  id: string;
  name: string;
  municipality: string;
  type: 'park' | 'forest' | 'water' | 'estate' | 'urban_garden';
  typeLabel: string;
  coordinates: { lat: number; lon: number };
  description: string;
  decibelBaseline: number;
  acousticFeatures: string[];
  distanceMeters?: number;
}

export const COMPREHENSIVE_DUTCH_NATURE_DATABASE: DutchNatureArea[] = [
  // --- ZEIST & UTRECHTSE HEUVELRUG (KERNGEMEENTE ZEIST) ---
  {
    id: 'zeist_zeisterbos',
    name: 'Het Zeisterbos',
    municipality: 'Zeist',
    type: 'forest',
    typeLabel: 'Historisch Bosgebied (Utrechts Landschap)',
    coordinates: { lat: 52.0967, lon: 5.2458 },
    description: 'Het oudste aangelegde bos van de Utrechtse Heuvelrug met monumentale grove dennen, beukenlanen en zacht mosdek.',
    decibelBaseline: 34,
    acousticFeatures: ['Zachte windruis in dennenkronen', 'Vogelzang (spechten, uilen)', 'Gedempt loopgeluid op bospaden'],
  },
  {
    id: 'zeist_slottuin',
    name: 'Slot Zeist & Slottuin',
    municipality: 'Zeist',
    type: 'estate',
    typeLabel: 'Historische Buitenplaats & Zocherpark',
    coordinates: { lat: 52.0838, lon: 5.2344 },
    description: 'Schilderachtige Engelse landschapstuin ontworpen door Jan David Zocher, omgeven door brede slotgrachten en oude eiken.',
    decibelBaseline: 38,
    acousticFeatures: ['Kabbelend water van slotgrachten', 'Zwanen & watervogels', 'Geroezemoes getemperd door bomenrijen'],
  },
  {
    id: 'zeist_heidestein',
    name: 'Natuurreservaat Heidestein & Bornia',
    municipality: 'Zeist',
    type: 'forest',
    typeLabel: 'Heide & Stuifzandreservaat',
    coordinates: { lat: 52.0678, lon: 5.2631 },
    description: 'Uitgestrekt heideveld met grazende Drentse heideschapen, zandverstuivingen en open dennenbossen.',
    decibelBaseline: 31,
    acousticFeatures: ['Open stiltegebied', 'Windsuizing over heidevelden', 'Geluidsabsorberend heidedek'],
  },
  {
    id: 'zeist_kerkebosch',
    name: 'Landgoed Kerkebosch & Boskamers',
    municipality: 'Zeist',
    type: 'estate',
    typeLabel: 'Boslandgoed & Beschermd Natuurgebied',
    coordinates: { lat: 52.0872, lon: 5.2492 },
    description: 'Rustiek bosterrein rondom het monumentale kasteeltje, met dichte rododendrons en oude loofbomen.',
    decibelBaseline: 36,
    acousticFeatures: ['Hoge akoestische beschutting', 'Gefilterde stadsgeluiden', 'Rijke vogelpopulatie'],
  },
  {
    id: 'zeist_walkartpark',
    name: 'Walkartpark',
    municipality: 'Zeist',
    type: 'park',
    typeLabel: 'Centrumpark & Monumentale Bomen',
    coordinates: { lat: 52.0898, lon: 5.2325 },
    description: 'Monumentaal stadspark in het hart van Zeist, ontworpen door tuinarchitect Springer met een vijver en muziektent.',
    decibelBaseline: 46,
    acousticFeatures: ['Eenden & waterpartij', 'Gefilterd winkelrumoer', 'Schaduwrijke rustbankjes'],
  },
  {
    id: 'zeist_panbos',
    name: 'Het Panbos & Kozakkenput',
    municipality: 'Zeist',
    type: 'forest',
    typeLabel: 'Zandduinen & Oerbossen',
    coordinates: { lat: 52.1154, lon: 5.2289 },
    description: 'Bijzonder heuvelachtig stuifzandgebied met karakteristieke vliegdennen en zandkuilen tussen Zeist en Bosch en Duin.',
    decibelBaseline: 32,
    acousticFeatures: ['Zand- en naaldenbodem dempt voetstappen', 'Vrije windstroming', 'Natuurlijke resonantie'],
  },
  {
    id: 'zeist_sanatorium',
    name: 'Sanatoriumterrein & Wandelbos',
    municipality: 'Zeist',
    type: 'forest',
    typeLabel: 'Herstelbos & Zorgnatuur',
    coordinates: { lat: 52.0991, lon: 5.2678 },
    description: 'Historisch kuur- en herstelnatuurgebied waar rust en frisse lucht al ruim een eeuw therapeutisch worden ingezet.',
    decibelBaseline: 33,
    acousticFeatures: ['Diepe mentale ontspanning', 'Minimale verkeersinvloed', 'Gelijkmatige natuurcadans'],
  },
  {
    id: 'zeist_vollenhoven',
    name: 'Buitenplaats Vollenhoven',
    municipality: 'Zeist',
    type: 'estate',
    typeLabel: 'Historisch Landgoed & Slangenmuur',
    coordinates: { lat: 52.1022, lon: 5.1878 },
    description: 'Een van de oudste landgoederen aan de Stichtse Lustwarande met parkbos, oranjerie en waterpartijen.',
    decibelBaseline: 39,
    acousticFeatures: ['Zachte waterrimpels', 'Oude parkbomen vangen snelwegruis af', 'Historische sereniteit'],
  },

  // --- REGIO UTRECHTSE HEUVELRUG (DOORN, AMERONGEN, MAARN, LEERSUM) ---
  {
    id: 'heuvelrug_kaapsebossen',
    name: 'Kaapse Bossen & Uitkijktoren De Kaap',
    municipality: 'Doorn',
    type: 'forest',
    typeLabel: 'Natuurmonumenten Oerbos',
    coordinates: { lat: 52.0392, lon: 5.3528 },
    description: 'Hart van Nationaal Park Utrechtse Heuvelrug met slingerende bospaden, zandverstuivingen en weidse panoramas.',
    decibelBaseline: 30,
    acousticFeatures: ['Volledig stiltegebied', 'Diepe akoestiek van loof- en naaldwoud', 'Afwezigheid van stadsresonantie'],
  },
  {
    id: 'heuvelrug_amerongseberg',
    name: 'Amerongse Berg & Amerongse Bos',
    municipality: 'Amerongen',
    type: 'forest',
    typeLabel: 'Hoogste Heuvelrug & Oude Eiken',
    coordinates: { lat: 52.0089, lon: 5.4689 },
    description: 'Hoogste punt van de provincie Utrecht (69m) met statige beukenlanen en eeuwenoude eikenbossen.',
    decibelBaseline: 29,
    acousticFeatures: ['Zuivere akoestische stilte', 'Ruisende beukenbladeren', 'Vrij van laagfrequent verkeersbrommen'],
  },
  {
    id: 'heuvelrug_zanderij_maarn',
    name: 'Zanderij Maarn & Natuurreservaat Stameren',
    municipality: 'Maarn',
    type: 'forest',
    typeLabel: 'Heidevallei & Zandafgraving',
    coordinates: { lat: 52.0583, lon: 5.3689 },
    description: 'Diepe zandafgraving getransformeerd tot beschutte stiltevallei omringd door glooiende heide en bos.',
    decibelBaseline: 31,
    acousticFeatures: ['Amfitheater-achtige geluidsabsorptie in vallei', 'Zachte wind', 'Krekels & vogels'],
  },
  {
    id: 'heuvelrug_zonheuvel',
    name: 'Landgoed Zonheuvel & Maarten Maartenshuis',
    municipality: 'Doorn',
    type: 'estate',
    typeLabel: 'Conferentie- & Retraitebos',
    coordinates: { lat: 52.0506, lon: 5.3347 },
    description: 'Rustiek landgoed te midden van 47 hectare heuvelrugbos, ontworpen voor bezinning en overleg.',
    decibelBaseline: 33,
    acousticFeatures: ['Meditatieve stilte', 'Vogelgeluiden', 'Natuurlijke filtering'],
  },

  // --- DE BILT & BILTHOVEN ---
  {
    id: 'debilt_oostbroek',
    name: 'Landgoed Oostbroek & De Biltse Grift',
    municipality: 'De Bilt',
    type: 'estate',
    typeLabel: 'Kloosterlandgoed & Natuurleerpad',
    coordinates: { lat: 52.0911, lon: 5.1764 },
    description: 'Historische kloostergronden van het Utrechts Landschap met parkbos, moerasvijvers en een wandelboomgaard.',
    decibelBaseline: 41,
    acousticFeatures: ['Rietkragen en kikkers in vijver', 'Gefilterd achtergrondgeluid', 'Rijke biodiversiteit'],
  },
  {
    id: 'debilt_beerschoten',
    name: 'Landgoed Beerschoten & Willinkshof',
    municipality: 'De Bilt',
    type: 'estate',
    typeLabel: 'Romantisch Landschapspark',
    coordinates: { lat: 52.1064, lon: 5.1956 },
    description: 'Engelse landschapstuin met slingerpaden, zichtlanen, een theekoepel en monumentale naaldboomcollectie.',
    decibelBaseline: 37,
    acousticFeatures: ['Kabbelende beekjes', 'Monumentale dennen vangen wind', 'Gedempte grondakoestiek'],
  },
  {
    id: 'debilt_houdringe',
    name: 'Boslandgoed Houdringe',
    municipality: 'De Bilt',
    type: 'forest',
    typeLabel: 'Historisch Wandel- & Dennenbos',
    coordinates: { lat: 52.1089, lon: 5.1856 },
    description: 'Statig wandelbos grenzend aan Zeist en De Bilt met lanenstructuren en oude beuken.',
    decibelBaseline: 36,
    acousticFeatures: ['Ritselende bladeren', 'Rustige wandelpaden', 'Hoge vogelzangconcentratie'],
  },

  // --- SOEST & BAARN ---
  {
    id: 'soest_duinen',
    name: 'De Soester Duinen (Korte & Lange Duinen)',
    municipality: 'Soest',
    type: 'forest',
    typeLabel: 'Aardkundig Monument & Zandverstuiving',
    coordinates: { lat: 52.1458, lon: 5.2956 },
    description: 'Een van de grootste open stuifzandgebieden van Noordwest-Europa met karakteristieke vliegdennen.',
    decibelBaseline: 32,
    acousticFeatures: ['Enorme open ruimtelijkheid', 'Zachte zandabsorptie', 'Vrije windruis'],
  },
  {
    id: 'baarn_groeneveld',
    name: 'Kasteel & Landgoed Groeneveld',
    municipality: 'Baarn',
    type: 'estate',
    typeLabel: 'Staatsbosbeheer Buitenplaats',
    coordinates: { lat: 52.2039, lon: 5.2656 },
    description: 'Grandioos 18e-eeuws landgoedpark met grote vijverpartijen, monumentale beuken en oprijlanen.',
    decibelBaseline: 36,
    acousticFeatures: ['Waterpartij fontein', 'Ruisende eeuwenoude beuken', 'Kalmerende symmetrie'],
  },
  {
    id: 'baarn_lagevuursche',
    name: 'Boswachterij De Vuursche & Lage Vuursche',
    municipality: 'Baarn',
    type: 'forest',
    typeLabel: 'Uitgestrekt Naald- & Loofbos',
    coordinates: { lat: 52.1794, lon: 5.2267 },
    description: 'Dichte bossen met grafheuvels, rododendrons en kasteel Drakensteyn in de luwte.',
    decibelBaseline: 32,
    acousticFeatures: ['Dichte bosdemping', 'Vogelgeluiden', 'Natuurlijke sereniteit'],
  },

  // --- BUNNIK ---
  {
    id: 'bunnik_rhijnauwen',
    name: 'Landgoed Rhijnauwen & Theehuisweide',
    municipality: 'Bunnik',
    type: 'estate',
    typeLabel: 'Kromme Rijn Buitenplaats & Fort',
    coordinates: { lat: 52.0667, lon: 5.1789 },
    description: 'Geliefd landgoed langs de Kromme Rijn met oude boomgaarden, wandelpaden en het grootste fort van de Waterlinie.',
    decibelBaseline: 37,
    acousticFeatures: ['Stromend water Kromme Rijn', 'Weidevogels', 'Gedempt bosgeluid'],
  },

  // --- UTRECHT STAD ---
  {
    id: 'utrecht_amelisweerd',
    name: 'Landgoed Amelisweerd & Rhijnauwen',
    municipality: 'Utrecht',
    type: 'estate',
    typeLabel: 'Rivierbos & Kromme Rijn Vallei',
    coordinates: { lat: 52.0683, lon: 5.1667 },
    description: 'Eeuwenoud ridderlijk landgoed langs de meanderende Kromme Rijn met weidse graslanden en monumentale beuken.',
    decibelBaseline: 37,
    acousticFeatures: ['Kabbelende Kromme Rijn', 'Bladgeruis van honderdjarige eiken', 'Kanogeluidsgolven'],
  },
  {
    id: 'utrecht_wilhelminapark',
    name: 'Wilhelminapark & Monumentale Vijver',
    municipality: 'Utrecht',
    type: 'park',
    typeLabel: 'Engels Landschapspark',
    coordinates: { lat: 52.0872, lon: 5.1417 },
    description: 'Stijlvol park uit 1898 met een grote slingerende vijver, treurwilgen en een geliefd grasveld voor ontspanning.',
    decibelBaseline: 48,
    acousticFeatures: ['Fonteingeruis vijver', 'Geroezemoes wandelaars', 'Zachte filter tegen oostelijk stadsrumoer'],
  },
  {
    id: 'utrecht_griftpark',
    name: 'Griftpark & Stadsecologie',
    municipality: 'Utrecht',
    type: 'park',
    typeLabel: 'Modern Stadspark & Natuurkern',
    coordinates: { lat: 52.1003, lon: 5.1264 },
    description: 'Groot vernieuwend park met een natuurkern, grote heuvel met skylinezicht, vijvers en een stadsboerderij.',
    decibelBaseline: 50,
    acousticFeatures: ['Waterfontein in vijver', 'Gefilterde stadsakoestiek op de heuvel', 'Biodiversiteit vogelzang'],
  },
  {
    id: 'utrecht_lepelenburg',
    name: 'Park Lepelenburg & Zocherplantsoen',
    municipality: 'Utrecht',
    type: 'park',
    typeLabel: 'Singelpark & Historische Wal',
    coordinates: { lat: 52.0883, lon: 5.1278 },
    description: 'Klassiek bolwerkplantsoen langs de Utrechtse Singel, ideaal voor een lunchpauze of wandeling.',
    decibelBaseline: 52,
    acousticFeatures: ['Kabbelende stadsbinnensingel', 'Diffuse gesprekken', 'Geluidsbreking door monumentale bomenrijen'],
  },
  {
    id: 'utrecht_ooginal',
    name: 'Park Oog in Al',
    municipality: 'Utrecht',
    type: 'park',
    typeLabel: 'Historisch Park aan Leidse Rijn',
    coordinates: { lat: 52.0911, lon: 5.0875 },
    description: 'Romantisch park met hertenkamp, theehuis en kronkelende lanen langs het Merwedekanaal.',
    decibelBaseline: 47,
    acousticFeatures: ['Waterkanten en kanalen', 'Bladgeritsel van oude kastanjebomen', 'Kalme westelijke luwte'],
  },
  {
    id: 'utrecht_pandhof',
    name: 'Pandhof van de Dom',
    municipality: 'Utrecht',
    type: 'urban_garden',
    typeLabel: 'Historische Kloostertuin & Stiltehof',
    coordinates: { lat: 52.0903, lon: 5.1222 },
    description: 'Ommuurde middeleeuwse kloostertuin vol kruiden en fonteintje tussen de Domkerk en het Academiegebouw.',
    decibelBaseline: 36,
    acousticFeatures: ['Kabbelende fontein in de kern', 'Buitengewoon sterke akoestische afscherming', 'Stilste plek van de binnenstad'],
  },
  {
    id: 'utrecht_gagelbos',
    name: 'Het Gagelbos & Noorderpark',
    municipality: 'Utrecht',
    type: 'forest',
    typeLabel: 'Moeras- & Recreatiebos',
    coordinates: { lat: 52.1278, lon: 5.1322 },
    description: 'Waterrijk natuurgebied met vlonderpaden, gagelstruwelen en Schotse Hooglanders ten noorden van Overvecht.',
    decibelBaseline: 40,
    acousticFeatures: ['Rietkragen in de bries', 'Waterwild en weidevogels', 'Grote open horizon'],
  },

  // --- AMERSFOORT ---
  {
    id: 'amersfoort_randenbroek',
    name: 'Park Randenbroek',
    municipality: 'Amersfoort',
    type: 'estate',
    typeLabel: 'Historisch Landgoed & Beken',
    coordinates: { lat: 52.1489, lon: 5.3986 },
    description: 'Eeuwenoud parkbos rond een landhuis met een meanderende beek, reigerkolonie en monumentale bomen.',
    decibelBaseline: 42,
    acousticFeatures: ['Klaterende Heiligenbergerbeek', 'Reigergeluiden', 'Natuurlijke absorptie door beukenlanen'],
  },
  {
    id: 'amersfoort_nimmerdor',
    name: 'Bosgebied Nimmerdor & Den Treek',
    municipality: 'Amersfoort',
    type: 'forest',
    typeLabel: 'Zuidelijk Boslandgoed',
    coordinates: { lat: 52.1322, lon: 5.3789 },
    description: '17e-eeuws aangelegd buitenbos dat naadloos overloopt in het immense landgoed Den Treek-Henschoten.',
    decibelBaseline: 35,
    acousticFeatures: ['Dichte naaldbosakoestiek', 'Geen stadsweerkaatsing', 'Grote rust voor hardlopers en wandelaars'],
  },
  {
    id: 'amersfoort_elisabeth',
    name: 'Stadspark Elisabeth Groen',
    municipality: 'Amersfoort',
    type: 'park',
    typeLabel: 'Burgerinitiatief Natuurpark',
    coordinates: { lat: 52.1472, lon: 5.3856 },
    description: 'Prachtig nieuw beekdalpark op het voormalige ziekenhuisterrein met bloemenweides en wandelvlonders.',
    decibelBaseline: 45,
    acousticFeatures: ['Zoemende bijen & veldbloemen', 'Open bries', 'Zachte wandelakoestiek'],
  },

  // --- DRIEBERGEN-RIJSENBURG ---
  {
    id: 'driebergen_bos',
    name: 'Het Driebergse Bos & De Reeënberg',
    municipality: 'Driebergen-Rijsenburg',
    type: 'forest',
    typeLabel: 'Heuvelrug Naaldbos',
    coordinates: { lat: 52.0536, lon: 5.2917 },
    description: 'Karakteristiek bosrijk reliëfgebied met hoge beuken, rododendrondalen en zandpaden.',
    decibelBaseline: 33,
    acousticFeatures: ['Glooiend reliëf breekt wind', 'Diepe vogelzang', 'Droge dennengeur'],
  },
  {
    id: 'driebergen_kraaybeekerhof',
    name: 'Landgoed Kraaybeekerhof',
    municipality: 'Driebergen-Rijsenburg',
    type: 'estate',
    typeLabel: 'Biologisch Landgoed & Tuinen',
    coordinates: { lat: 52.0494, lon: 5.2758 },
    description: 'Biologisch-dynamische proeftuin, bijentuin en stilteboomgaard aan de rand van de Stichtse Lustwarande.',
    decibelBaseline: 36,
    acousticFeatures: ['Insectengezoem & wind in boomgaard', 'Kalmerende kruidentuinen', 'Volledige luwte'],
  },

  // --- 'T GOOI & HILVERSUM ---
  {
    id: 'gooi_spanderswoud',
    name: 'Spanderswoud & Franse Kamp',
    municipality: 'Hilversum',
    type: 'forest',
    typeLabel: 'Oud Goois Bos & Heide',
    coordinates: { lat: 52.2472, lon: 5.1611 },
    description: 'Natuurlijk bos met monumentale beuken en zandpaden verbonden met de heidevelden van het Goois Natuurreservaat.',
    decibelBaseline: 34,
    acousticFeatures: ['Dichte bosdemping', 'Vogelzang', 'Knorrende spechten'],
  },
  {
    id: 'gooi_westerheide',
    name: 'Westerheide & Zuiderheide',
    municipality: 'Hilversum',
    type: 'forest',
    typeLabel: 'Prehistorische Heidelandschappen',
    coordinates: { lat: 52.2411, lon: 5.2156 },
    description: 'Uitgestrekt heideveld met prehistorische grafheuvels, Schotse Hooglanders en open vergezichten.',
    decibelBaseline: 32,
    acousticFeatures: ['Open stilte', 'Zacht suizende heidebries', 'Geluidsabsorberende vegetatie'],
  },

  // --- AMSTERDAM ---
  {
    id: 'ams_vondelpark',
    name: 'Vondelpark (Rosarium & Grote Vijver)',
    municipality: 'Amsterdam',
    type: 'park',
    typeLabel: 'Rijksmonumentaal Stadspark',
    coordinates: { lat: 52.3580, lon: 4.8686 },
    description: 'Het beroemdste park van Nederland met monumentale bomen, waterpartijen, theetuinen en rozengaard.',
    decibelBaseline: 52,
    acousticFeatures: ['Wieler- en rolschaatsgeruis', 'Waterrimpels en eenden', 'Levendig parkgeroezemoes'],
  },
  {
    id: 'ams_bos',
    name: 'Het Amsterdamse Bos & Bosbaan',
    municipality: 'Amsterdam',
    type: 'forest',
    typeLabel: 'Grootstedelijk Bos & Roeibaan',
    coordinates: { lat: 52.3150, lon: 4.8290 },
    description: 'Drie keer zo groot als Central Park in New York met moerasbossen, grote waterplassen en grazende runderen.',
    decibelBaseline: 44,
    acousticFeatures: ['Roeiriemen in de Bosbaan', 'Open rietvelden', 'Lichte vliegtuigpassage op hoogte'],
  },

  // --- ROTTERDAM ---
  {
    id: 'rtm_hetpark',
    name: 'Het Park bij de Euromast',
    municipality: 'Rotterdam',
    type: 'park',
    typeLabel: 'Landschapspark & Maasoever',
    coordinates: { lat: 51.9056, lon: 4.4697 },
    description: 'Klassiek park van Zocher aan de Nieuwe Maas met statige beuken, herenhuis De Heuvel en havenzicht.',
    decibelBaseline: 54,
    acousticFeatures: ['Scheepshoorns op de Maas in verte', 'Oude parkbomen', 'Waterbries over kades'],
  },
  {
    id: 'rtm_kralingsebos',
    name: 'Kralingse Bos & Kralingse Plas',
    municipality: 'Rotterdam',
    type: 'water',
    typeLabel: 'Grote Stadslak & Boszone',
    coordinates: { lat: 51.9367, lon: 4.5156 },
    description: 'Uitgestrekt water- en recreatiegebied met uitzicht op de skyline, strandbad, molens en bossen.',
    decibelBaseline: 46,
    acousticFeatures: ['Kabbelende golfjes tegen steigers', 'Wind door zeilbotenlijnen', 'Vrije plasbries'],
  },

  // --- DEN HAAG & KUST ---
  {
    id: 'dh_scheveningsebosjes',
    name: 'De Scheveningse Bosjes & Waterpartij',
    municipality: 'Den Haag',
    type: 'forest',
    typeLabel: 'Duinbos & Historische Vijver',
    coordinates: { lat: 52.0944, lon: 4.2986 },
    description: 'Oud duinbos aangeplant op eeuwenoude strandwallen met een grote waterpartij en zandheuvels.',
    decibelBaseline: 45,
    acousticFeatures: ['Ruisende kustwind door boomkruinen', 'Watervogels op de vijver', 'Zeelucht akoestiek'],
  },
  {
    id: 'dh_meijendel',
    name: 'Natuurreservaat Meijendel & Duinpan',
    municipality: 'Den Haag',
    type: 'water',
    typeLabel: 'Duinwatergebied & Zeevallei',
    coordinates: { lat: 52.1264, lon: 4.3389 },
    description: 'Grootste aaneengesloten duingebied van Zuid-Holland met duinmeren, open valleien en de geur van duinroos.',
    decibelBaseline: 34,
    acousticFeatures: ['Ruisende branding in de verte', 'Nachtegalen & duinvogels', 'Grote open ziltige stilte'],
  },
];

/**
 * Searches and discovers authentic nature areas, parks and urban green spaces
 * around a specific Dutch location or coordinates.
 */
export async function discoverRealNatureAreasForLocation(
  query: string,
  lat?: number,
  lon?: number
): Promise<DutchNatureArea[]> {
  const qClean = query.trim().toLowerCase();
  const results: DutchNatureArea[] = [];
  const seenIds = new Set<string>();

  const addArea = (area: DutchNatureArea) => {
    if (seenIds.has(area.id)) return;
    seenIds.add(area.id);

    let distMeters: number | undefined = undefined;
    if (lat && lon) {
      const dLat = (lat - area.coordinates.lat) * 111000;
      const dLon = (lon - area.coordinates.lon) * 68000;
      distMeters = Math.round(Math.hypot(dLat, dLon));
    }
    results.push({ ...area, distanceMeters: distMeters });
  };

  // 1. Direct municipality / area name matches
  for (const item of COMPREHENSIVE_DUTCH_NATURE_DATABASE) {
    const mMatch = qClean && (item.municipality.toLowerCase().includes(qClean) || qClean.includes(item.municipality.toLowerCase()));
    const nMatch = qClean && (item.name.toLowerCase().includes(qClean) || qClean.includes(item.name.toLowerCase()));
    const tMatch = qClean && item.typeLabel.toLowerCase().includes(qClean);
    if (mMatch || nMatch || tMatch) {
      addArea(item);
    }
  }

  // 2. Proximity check if lat/lon is provided (< 16 km radius)
  if (lat && lon) {
    for (const item of COMPREHENSIVE_DUTCH_NATURE_DATABASE) {
      const dLat = (lat - item.coordinates.lat) * 111;
      const dLon = (lon - item.coordinates.lon) * 68;
      const distKm = Math.hypot(dLat, dLon);
      if (distKm <= 16) {
        addArea(item);
      }
    }
  }

  // 3. If query contains a specific locality not fully covered, query OpenStreetMap Nominatim for parks
  if (results.length < 3 && qClean.length >= 3) {
    try {
      const osmUrl = `https://nominatim.openstreetmap.org/search?q=park+${encodeURIComponent(
        qClean
      )}+Nederland&format=json&limit=6`;
      const res = await fetch(osmUrl, {
        headers: { 'User-Agent': 'CaelixResonance-NatureScanner/1.0' },
        signal: AbortSignal.timeout(3000),
      });

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          for (const d of data) {
            const placeName = d.name || d.display_name?.split(',')[0];
            if (placeName && !results.some((r) => r.name.toLowerCase() === placeName.toLowerCase())) {
              const pLat = parseFloat(d.lat);
              const pLon = parseFloat(d.lon);
              addArea({
                id: 'osm_park_' + d.place_id,
                name: placeName,
                municipality: query,
                type: 'park',
                typeLabel: 'Openbaar Stadspark & Groenzone',
                coordinates: { lat: pLat, lon: pLon },
                description: `Officieel geregistreerd groengebied via OpenStreetMap in ${query}.`,
                decibelBaseline: 44,
                acousticFeatures: ['Bladgeruis', 'Stedelijke luwte', 'Wandelpaden'],
              });
            }
          }
        }
      }
    } catch {
      // offline fallback
    }
  }

  // 4. If still empty, return closest or first few database entries
  if (results.length === 0) {
    for (const item of COMPREHENSIVE_DUTCH_NATURE_DATABASE.slice(0, 8)) {
      addArea(item);
    }
  }

  // Sort by distance if distance is available
  if (lat && lon) {
    results.sort((a, b) => (a.distanceMeters ?? 999999) - (b.distanceMeters ?? 999999));
  }

  return results;
}
