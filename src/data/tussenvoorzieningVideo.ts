/**
 * Pascal van Wijk - Caelix Intelligence
 * YouTube Channel & Video Configuration for De Tussenvoorziening Introduction Film
 */

export const PASCAL_YOUTUBE_CHANNEL = {
  name: 'Pascal van Wijk',
  organization: 'Caelix Intelligence',
  channelId: 'UC9T1ukYcmqyrr-OjtE4X0OQ',
  channelUrl: 'https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ',
  studioUrl: 'https://studio.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ',
  studioUploadUrl: 'https://studio.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ/videos/upload',
  uploadsPlaylistId: 'PLPf7GWrnH78M',
};

export const DEFAULT_WELCOME_VIDEO_ID = 'uqDRumPrid4';
export const DEFAULT_PLAYLIST_ID = 'PLPf7GWrnH78M';
export const DEFAULT_WELCOME_VIDEO_URL = 'https://youtube.com/shorts/uqDRumPrid4?feature=share';
export const DEFAULT_PLAYLIST_URL = 'https://www.youtube.com/playlist?list=PLPf7GWrnH78M';

export const LOCAL_STORAGE_KEY_YT_ID = 'caelix_tv_intro_yt_id';

/**
 * Parses user input (full youtube URL, short youtu.be, embed, or raw 11-char ID)
 */
export function extractYoutubeVideoId(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();

  // If already standard 11-char YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Regex pattern for youtu.be or youtube.com (including shorts)
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  if (match && match[1]) {
    return match[1];
  }

  return trimmed;
}

/**
 * Returns the clean embed URL for seamless fullscreen playback without
 * YouTube controls, layout bars, annotations, or external buttons.
 */
export function getCleanFullscreenYoutubeEmbedUrl(
  videoId: string = DEFAULT_WELCOME_VIDEO_ID,
  _lang: string = 'nl',
  mute: boolean = false
): string {
  const cleanId = extractYoutubeVideoId(videoId) || DEFAULT_WELCOME_VIDEO_ID;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const params = [
    'autoplay=1',
    'controls=0',
    'modestbranding=1',
    'rel=0',
    'showinfo=0',
    'iv_load_policy=3',
    'disablekb=1',
    'fs=0',
    'playsinline=1',
    'enablejsapi=1',
    'cc_load_policy=0', // Explicitly disable closed captions/subtitles
    'loop=0',
  ];
  if (mute) {
    params.push('mute=1');
  }
  if (origin) {
    params.push(`origin=${encodeURIComponent(origin)}`);
    params.push(`widget_referrer=${encodeURIComponent(origin)}`);
  }
  return `https://www.youtube-nocookie.com/embed/${cleanId}?${params.join('&')}`;
}

/**
 * Returns the embed URL for iframe player with subtitles disabled.
 * If a custom video ID is specified, it plays that video.
 * If not, it can stream the channel's uploads playlist or fallback.
 */
export function getYoutubeEmbedUrl(videoId?: string, _lang: string = 'nl'): string {
  const cleanId = videoId ? extractYoutubeVideoId(videoId) : '';
  const langParam = `cc_load_policy=0`;
  if (cleanId && cleanId !== 'channel_feed') {
    return `https://www.youtube-nocookie.com/embed/${cleanId}?rel=0&modestbranding=1&autoplay=1&enablejsapi=1&${langParam}`;
  }
  // Default channel playlist embed
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${DEFAULT_PLAYLIST_ID}&rel=0&modestbranding=1&enablejsapi=1&${langParam}`;
}

/**
 * Pre-formatted text for Pascal to copy-paste when uploading to his YouTube Studio
 */
export const YOUTUBE_VIDEO_METADATA = {
  title: 'Caelix Resonance — Introductie & Welkom De Tussenvoorziening | Pascal van Wijk (Caelix Intelligence)',
  category: 'People & Blogs / Nonprofits & Activism',
  tags: 'De Tussenvoorziening, Pascal van Wijk, Caelix Intelligence, Caelix Resonance, Akoestisch Welzijn, Geluidstherapie, Utrecht, Zorgverleners, Maatschappelijke Opvang',
  description: `Caelix Resonance — Introductie voor medewerkers en zorgverleners van De Tussenvoorziening
Door Pascal van Wijk, oprichter van Caelix Intelligence.

Welkom bij Caelix Resonance. Deze applicatie is speciaal afgestemd op de dagelijkse praktijk van medewerkers, begeleiders en nachtdienstmedewerkers binnen De Tussenvoorziening (Utrecht en regio).

In deze introductievideo:
1. Wie ben ik: Pascal van Wijk (Caelix Intelligence) en de missie achter deze akoestische welzijnstool.
2. Waarom voor De Tussenvoorziening: Gerichte ondersteuning bij overprikkeling, wisselende diensten (dag, avond, nacht) en de-escalatie.
3. Akoestische soundscapes: Wetenschappelijk onderbouwde frequenties (binaural beats, pink noise, 432 Hz, circadiaanse ritmes) voor focus, ontspanning en herstel.

🔒 100% LOKALE PRIVACY & DATA-VEILIGHEID:
• Geen accounts vereist en geen tracking.
• GEEN ENKELE data wordt over het internet of naar een server/cloud verzonden.
• Alle instellingen en logs blijven strikt lokaal op uw eigen mobiele toestel bewaard.
• Wanneer de applicatie wordt verwijderd, worden alle gegevens per direct permanent gewist.

Website & App: Caelix Resonance
Ontwikkelaar: Pascal van Wijk (Caelix Intelligence)
Kanaal: https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ`,
};

/**
 * Complete, pre-formatted Dossier & Prompt for Google NotebookLM (https://notebooklm.google.com)
 * Pascal can provide this to NotebookLM via URL, File Upload, or Copied Text.
 */
export const NOTEBOOK_LM_PROMPT_PACKAGE = {
  url: 'https://notebooklm.google.com',
  publicDossierPath: '/notebooklm',
  instructions:
    'Kies een van de 3 methoden in NotebookLM:\n1. Website URL: Voeg de link toe via "Bron toevoegen" -> "Website".\n2. Bestand uploaden: Download het dossier als .md bestand en upload het in NotebookLM.\n3. Tekst plakken: Klik op "Kopieer Volledig Bronbestand" en plak het in "Gekopieerde tekst".',
  fullSourceText: `# BRONDOCUMENT VOOR GOOGLE NOTEBOOKLM: INTRODUCTIEFILM DE TUSSENVOORZIENING & CAELIX RESONANCE

## 1. PROJECTGEGEVENS & MAKER
- Applicatienaam: Caelix Resonance (Akoestisch Welzijn & Circadiaanse Soundscapes)
- Oprichter & Maker: Pascal van Wijk, oprichter van Caelix Intelligence
- Doelgroep: Medewerkers, woonbegeleiders, nachtdienst, veldwerkers en zorgprofessionals van stichting "De Tussenvoorziening" (Utrecht en omstreken)
- YouTube Kanaal Pascal van Wijk: https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ
- Gewenste Toon & Stem: Rustige, warme, ervaren, oudere mannelijke Nederlandse stem met een geruststellende, deskundige en empathische klank.

---

## 2. CRUCIALE PRIVACYGARANTIE & GEGEVENSVEILIGHEID (ABSOLUUT VERPLICHT)
In de introductievideo en audio-overzicht moet met grote nadruk worden vermeld:
1. NIETS van persoonlijke gegevens, notities, reflecties of instellingen wordt over het internet of via een externe cloud gedeeld.
2. ALLES wordt 100% lokaal op de eigen telefoon van de medewerker bewaard (in een lokale browseropslag / IndexedDB).
3. Geen tracking, geen externe servers, geen centrale databases.
4. Wanneer de gebruiker de applicatie van de telefoon verwijdert, worden alle gegevens van de app definitief en per direct niet langer bewaard op het toestel. Er blijft nergens een kopie achter.

---

## 3. DOEL EN WERKING VAN DE APPLICATIE
- Waarom gemaakt: Medewerkers in de maatschappelijke opvang van De Tussenvoorziening staan dagelijks bloot aan hoge cognitieve belasting, lawaai, wisselende diensten (dagdienst, avonddienst, zware nachtdiensten) en overprikkeling.
- Wat de app doet: Caelix Resonance biedt gerichte akoestische interventies op basis van neurowetenschappelijk onderzoek:
  * Bètaspike-onderdrukking bij acute spanning na incidenten of escalaties
  * Circadiaanse klankkleuren afgestemd op de 24-uurs cyclus van de dienst (dag, avond, nacht)
  * Roze ruis (pink noise), theta/delta-binaural beats en 432 Hz harmonische rustfrequenties
  * Resonance Breathwork (4-7-8 ademhalingsondersteuning met akoestische klankgids)
  * Lokale registratie van piekmomenten en akoestische de-escalatie

---

## 4. GEDETAILLEERDE SCHERM-VOOR-SCHERM ANALYSE & SCREENSHOT BESCHRIJVINGEN
Gebruik deze visuele omschrijvingen voor de animaties en beelden in de video:

### Scherm 1: Welkomst- en Installatiewizard (Onboarding)
- Visuele weergave: Een moderne, donkere interface met diep antraciet (#09090b) en verfijnde smaragdgroene (#10b981) en indigo accenten.
- Elementen in beeld:
  * Stap 1: Persoonlijke voorkeuren en taalinstelling (Nederlands).
  * Stap 2: Specifieke selectie voor "De Tussenvoorziening" met functies (Woonbegeleider, Begeleid Wonen, Nachtdienst, Veldwerk, Management) en dienstenkiezer (Dagdienst, Avonddienst, Nachtdienst).
  * Stap 3: De videopresentatie van Pascal van Wijk met keuze tussen de officiële YouTube-film vanaf zijn kanaal en de interactieve animatie met rustige stem.
  * Stap 4: Akoestische microfoon- en audiotest ter kalibratie van omgevingsgeluid.

### Scherm 2: Circadiaans Hoofddashboard (24-Uurs Tijdlijn)
- Visuele weergave: Een levendige 24-uurs tijdlijn met een dynamische sonische golfvorm die meebeweegt met het ritme van de dienst.
- Elementen in beeld:
  * Circadiaanse fase-indicator: Toont ochtend-focus, middag-stabilisatie, avond-ontprikkeling of nachtdienst-waakzaamheid.
  * Quick-play soundscape knoppen: Snelle presets voor "Focus", "Kalmte", "De-escalatie" en "Herstel".
  * Realtime decibel- en omgevingsindicator die waarschuwt bij langdurige overprikkeling.

### Scherm 3: Neurowetenschappelijke Soundscape Synthesizer
- Visuele weergave: Interactieve audiosynthesizer met frequentiemixer en zwevende klankgolven.
- Elementen in beeld:
  * Roze ruis generator: Voor het zachtjes wegfilteren van storende omgevingsgeluiden en piekgeluiden op opvanglocaties.
  * Binaural Beats selector: Alpha-golven (10 Hz) voor concentratie, Theta-golven (6 Hz) voor ontspanning na een incident, en Delta-golven (2 Hz) voor diepe celregeneratie na de nachtdienst.
  * 432 Hz harmonische Solfeggio grondtoon die zorgt voor een warm, kalmerend gevoel.

### Scherm 4: Acute De-escalatie & Bètaspike-onderdrukking
- Visuele weergave: Een minimalistische, contrastrijke nood-rustmodule die direct bereikbaar is.
- Elementen in beeld:
  * Grote, rustgevende knop "Activeer De-escalatie".
  * Directe overgang naar zachte, diepe frequenties die de hartslag verlagen en het zenuwstelsel helpen herstellen na een verbale agressie of hectische situatie op de werkvloer.

### Scherm 5: Resonance 4-7-8 Ademhalingsgids
- Visuele weergave: Een organisch ademhalingslichaam (cirkel) dat vloeiend opzwelt en krimpt, begeleid door stijgende en dalende klanken.
- Elementen in beeld:
  * 4 seconden inademen (expanderende cirkel en stijgende harmonische toon).
  * 7 seconden vasthouden (zachte stabiele klank die rust stimuleert).
  * 8 seconden uitademen (langzaam leeglopende cirkel met diepe ontspannende brom).

### Scherm 6: Zelfreflectie & Dienstnotities (100% Lokaal)
- Visuele weergave: Een persoonlijke kalender en logboek.
- Elementen in beeld:
  * Registratie van energiepeil en stressniveau per dienst.
  * Duidelijk gemarkeerd met het groene kluisicoon: "Alle notities worden uitsluitend lokaal op dit apparaat bewaard".

### Scherm 7: Instellingen & YouTube Videocenter
- Visuele weergave: Instellingenmenu met directe integratie naar het kanaal van Pascal van Wijk.
- Elementen in beeld:
  * Directe koppeling naar YouTube-kanaal UC9T1ukYcmqyrr-OjtE4X0OQ.
  * Mogelijkheid om de introductiefilm altijd opnieuw te bekijken of te updaten.

---

## 5. STORYBOARD & VOLLEDIG GESPROKEN SCRIPT VOOR DE VIDEO
Toon: Rustige, warme, ervaren oudere mannelijke stem (Nederlands).

### Scène 1: Welkom & Wie is de Maker?
- Visueel: Logo van Caelix Resonance vloeit over in de welkomstpagina met de vermelding van Pascal van Wijk en Caelix Intelligence.
- Voice-over:
  "Welkom bij Caelix Resonance. Mijn naam is Pascal van Wijk, oprichter van Caelix Intelligence. Als maker heet ik je van harte welkom bij deze applicatie. Deze app is met grote zorg en toewijding ontwikkeld om jou als medewerker van De Tussenvoorziening dagelijks tot steun te zijn."

### Scène 2: Waarom gemaakt voor De Tussenvoorziening?
- Visueel: Screenshots van de locaties, dienstenkiezer (dag, avond, nacht) en de 24-uurs tijdlijn.
- Voice-over:
  "Jouw werk bij De Tussenvoorziening is van onschatbare waarde voor de stad en haar bewoners. Maar het vraagt ook ontzettend veel van je energie, aandacht en alertheid. Wisselende diensten, hectiek en overprikkeling horen er vaak bij. Deze app is ontworpen als jouw persoonlijke akoestische schuilplaats — een rustpunt op zak, precies wanneer jij het nodig hebt."

### Scène 3: Hoe werkt de app in jouw praktijk?
- Visueel: Screenshots van de roze ruis generator, binaural beats en de 4-7-8 ademhalingscirkel.
- Voice-over:
  "Met wetenschappelijk onderbouwde klanken, circadiaanse soundscapes en ademhalingsoefeningen helpt Caelix Resonance je te focussen tijdens je werk, spanning los te laten na een incident, en diep te ontspannen voor of na je dienst."

### Scène 4: 100% Privacy & Lokale Gegevensopslag (Cruciaal)
- Visueel: Geanimeerd groen kluisschild, offline-icoon, smartphone zonder externe datalijnen.
- Voice-over:
  "Een essentieel fundament van deze app is jouw absolute privacy. Niets van jouw persoonlijke gegevens, notities of voorkeuren wordt ooit gedeeld op internet of via een externe cloud. Alles wordt honderd procent lokaal op jouw eigen telefoon bewaard. En wanneer je de app van je telefoon verwijdert, verdwijnen per direct al je gegevens definitief van je toestel."

### Scène 5: Afronding & Aan de slag
- Visueel: Overgang naar het hoofddashboard van de app met de startknoppen.
- Voice-over:
  "De installatie gaat nu verder. Je kunt deze introductie later altijd rustig terugvinden in de instellingen. We wensen je veel rust, veerkracht en focus toe in jouw waardevolle werk bij De Tussenvoorziening."
`,
};

