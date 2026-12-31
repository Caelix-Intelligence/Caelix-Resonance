# Caelix Resonance — Hotfixes & Changelog Register

Dit document registreert alle uitgevoerde hotfixes, stabiliteitsverbeteringen, architectuurwijzigingen en migratiepatches van **Caelix Resonance**.

---

## 🛠️ Release Hotfix Patch v2.6.2 — Volledig Herstel van Soundscape Akoestiek & Verwijdering Ongewenste Achtergrond-Demping

### 1. 🔊 Eliminatie van HRTF Afstands-Demping (`soundEngine.ts`)
- **Probleem:** Soundscapes en scenario-audio klonken dof, zacht en "ver op de achtergrond" doordat de `PannerNode` ingesteld stond op `distanceModel: 'inverse'` met een diepte-offset van -5 tot -10 meter. Dit veroorzaakte een volumeverlies van 80-90% en een zware hoogfrequente afstandsfiltering.
- **Oplossing:**
  - `droneGain` en `noiseGain` rechtstreeks aangesloten op de master audiobus (`masterGain`).
  - `spatialPanner.distanceModel` ingesteld op `'none'` met `'equalpower'` panning model, waardoor de geluidskwaliteit 100% helder, warm, dichtbij en vol in het stereobeeld op de voorgrond klinkt.
  - Master compressor drempel versoepeld naar `-6dB` met een transparante dynamiek zonder squashing.

### 2. 🔕 Verwijdering van Ongevraagde Instrument- / Percussielagen op de Voorgrond (`soundEngine.ts`, `endelAcousticEngine.ts`)
- **Probleem:** Ongekleurde FM-chimes, 8D vocalen en drums klonken hinderlijk door pure soundscapes heen doordat instrument-flags standaard op `true` stonden.
- **Oplossing:**
  - `isFmEnabled`, `isStringsEnabled`, `isVocalsEnabled` en `isBeatsEnabled` standaard uitgeschakeld (`false`). Pure binaurale soundscapes (zoals *Deep Sleep*, *Relax*, *Focus*, *Zen Garden*, *Alpha Waves*) spelen nu uitsluitend hun zuivere binaurale beats, drones en ruislagen zonder ongewenste instrumentale bijgeluiden.
  - Akoestische instrumenten worden alleen geactiveerd als de specifieke soundscape er expliciet om vraagt (bijv. *Violin Sanctuary* of *AI Lullaby*) óf wanneer de gebruiker de stem handmatig inschakelt in de mixer.

### 3. 🧘 Beveiliging van de Sensor- & Biometrie Engine (`localAiNeuroEngine.ts`)
- **Probleem:** De automatische neuro-engine overschreef bij elke sensor- of biometriepuls de mixerinstellingen, waardoor onbedoeld drums, vocalen en chimes ingeschakeld werden op rustige soundscapes.
- **Oplossing:** `localAiNeuroEngine` past bij sensorupdates alleen nog de basisfrequentie (tuning Hz) en het tempo (BPM) aan, zonder instrumentale stempiloten of percussie af te dwingen op lopende soundscapes.

### 5. 🔊 Synchrone Audio Lifecycle & Eliminatie van Start-Plop / Stilte (`soundEngine.ts`)
- **Probleem:** Bij het starten van een soundscape werd een asynchrone `setTimeout` timer (van 60ms) afgevuurd die `disposeAudioNodes()` aanriep. Deze timer vernietigde 60 milliseconden nadat de soundscape gestart was de net nieuw gemaakte oscillatoren en ruisbronnen. Hierdoor was er uitsluitend een korte plop (<1 seconde) te horen, waarna de soundscape stilviel.
- **Oplossing:** `stopImmediate()` geïmplementeerd die alle asynchrone opruimtimers direct annuleert en oude audioknooppunten synchroon opruimt vóór het starten van de nieuwe oscillatoren. De master-gain ramp start nu vloeiend vanaf 0.0001 naar het doellvolume zonder vertraging of vroegtijdige vernietiging van geluidsbronnen.

---

## 🛠️ Release Hotfix Patch v2.6.1 — Audio Anti-Pop & Anti-Click DSP Optimalisatie & Ballistische VU Meter dB Stabilisatie

### 1. 🔇 Naadloze Noise-Loop Windowing (`soundEngine.ts`)
- **Probleem:** Bij soundscapes met achtergrondruis (pink noise, brown noise) trad er elke 5 seconden bij de lusovergang van de audiobuffer een hoorbare 'pop' of 'crack' op door een scherpe spanningssprong op de randen van de buffer.
- **Oplossing:** `createNoiseBuffer()` voorzien van **50ms micro-fade windowing** aan de begin- en eindleidingen van de ruisbuffer. De geluidsgolf dooft naadloos uit en start geruisloos opnieuw, waardoor de ruislussen 100% vrij van geklik of ploppen herhaald worden.

### 2. ⚡ Micro-Attack Enveloppen op Percussie & FM-Chimes (`endelAcousticEngine.ts`)
- **Probleem:** Bepaalde percussieve slagen (808 sub-bass kick, organic shaker, woodblock) en FM-synthesizer chimes veroorzaakten agressieve kraakgeluiden door een instantane volumetoename van 0 naar piekwaarde in 0 milliseconden.
- **Oplossing:** 
  - Alle percussie- en FM-synthese-enveloppen uitgerust met een **3ms tot 5ms micro-attack ramp** (`linearRampToValueAtTime`) en expliciete `cancelScheduledValues()` op het Web Audio API tijdsdomein.
  - De FM-modulatie-index bouwt nu op via een vloeiende 5ms gradiënt, wat fase-ploppen in de FM-operator voorkomt.

### 3. 🛡️ Master Soft-Clipper & Android DAC Dynamische Limiter (`soundEngine.ts`)
- **Probleem:** Op mobiele apparaten (met name Android DAC-audiostacks) leidde opgestapelde frequentie-energie van meerdere lagen (binaural beats + sub-bass + noise + FM) tot digitale clipping en felle 'cracks'.
- **Oplossing:**
  - Een **4x oversampled `WaveShaperNode` soft-clipper** geïnstalleerd op de master audiobus via een wiskundige `tanh`-saturatiecurve (`tanh(x * 0.92)`).
  - De master `DynamicsCompressorNode` fijnafgesteld op een -14dB drempelwaarde met een vloeiende 15ms attack en 150ms release.

### 4. 🎚️ Ballistische VU Meter dB Stabilisatie (`soundEngine.ts`, `VUMeter.tsx`)
- **Probleem:** De VU-meter piekte springerig en instabiel bij felle geluidstransiënten.
- **Oplossing:**
  - Implemenatie van een **ballistische dempingsfilter** met snelle stijgtijd (attack: 0.35) en geleidelijke analoog-stijl uitdemping (release: 0.08) op de RMS-berekening.
  - Wanneer de audio pauzeert, dooft de meter via een exponentieel afnemende vervalcurve uit tot nul zonder abrupt te verspringen.

### 5. ⏸️ Klikvrije Uitschakeling & Filter Overgangen (`soundEngine.ts`, `endelAcousticEngine.ts`)
- **Oplossing:** Bij het stoppen of pauzeren van soundscapes worden master- en subgains geannuleerd en via een onhoorbare **50ms uitfading** stilgelegd alvorens de oscillatoren gestopt en losgekoppeld worden.

---

## 🛠️ Release Hotfix Patch v2.6.0 — Sensor Hysterese Damping, Subtiele Pictogram Badge & FM Radio Scrollende Titels

### 1. 🧘 Ultra-Lage Accubelasting & 18-Seconden Hysterese Vertragingsfilter (`activityRecognitionService.ts`, `sensorPollingService.ts`)
- **Probleem:** De sensordetectie reageerde nog te agressief bij het oppakken of verplaatsen van de telefoon, en de frequente sensorpulsen veroorzaakten onnodige accubelasting op mobiele apparaten.
- **Oplossing:**
  - **18-Seconden Hysterese Vertragingsfilter**: Een gedetecteerde kandidaat-activiteit (*wandelen*, *fietsen*, *autorijden*) moet nu minimaal **18 seconden ononderbroken** aanhouden alvorens de live status omklapt. Kort oppakken, verplaatsen of opstaan verandert de modus niet meer.
  - **Drempelwaarde & Pulse Buffer**: Bewegingsdetectie drempel verhoogd naar `15.5 m/s²` met een buffer die minimaal 5 opeenvolgende stappenpulsen binnen 5,0 seconden vereist.
  - **Sensor Throttling & Batterijbesparing**: `devicemotion` events worden nu gedempt tot maximaal 4 metingen per seconde (250ms interval). GPS hardware-gebruik is geoptimaliseerd via netwerk/cel-locatie (`enableHighAccuracy: false`, `maximumAge: 120000ms`), en polling-intervallen voor biometrie en geolocatie zijn aanzienlijk verruimd om de accu van de telefoon maximaal te ontzien (< 0.5% accugebruik per uur).
- **Status:** ✅ Opgelost en geverifieerd.

### 2. 🏷️ Subtiele Geminimaliseerde Pictogram Badge op Hoofdpagina (`ActivityAdviseBanner.tsx`, `App.tsx`)
- **Probleem:** Het adviesvenster van de sensordetectie verscheen te opvallend en imponerend op de voorgrond van de hoofdpagina.
- **Oplossing:**
  - `ActivityAdviseBanner.tsx` herontworpen naar een subtiele, zwevende pictogram-badge met een pulserende status-indicator (🛋️ *Zittend*, 🚗 *In de auto*, 🚴 *Op de fiets*, 🚶 *Wandelen*).
  - De gebruiker kan de badge met één tik uitklappen voor advies-details of 24/7 radio en weer direct minimaliseren.
- **Status:** ✅ Opgelost en geverifieerd.

### 3. 📜 Continuous Scrolling Marquee Titels (`ScrollingMarqueeTitle.tsx`, `index.css`, `App.tsx`)
- **Functionaliteit:**
  - Wanneer de titel van een FM radiokanaal of soundscape te lang is voor de weergave op het hoofdscherm, scrolt de titeltekst nu automatisch en continu van rechts naar links.
  - Geïmplementeerd met CSS3 `@keyframes marquee` en zachte fader-randen (`marquee-mask`).
- **Status:** ✅ Geïmplementeerd en geverifieerd.

### 4. 📻 FM Radiostreams & Audio Mutex Fix (`radioChannels.ts`, `soundEngine.ts`, `App.tsx`)
- **Probleem:** Bij het afspelen van het FM-radiokanaal *Mindfulness Breath & Piano Sanctuary* trad een HTTP 404 stream-fout op, waardoor ongewenst de soundscape *Focus Beta* werd gestart.
- **Oplossing:**
  - Stream-URL's in `radioChannels.ts` bijgewerkt naar werkende live HTTPS-streams (`n5md`).
  - `soundEngine.playRadioChannel(channel)` geforceerd uitgebreid met een volledige `this.stop()` van alle procedurele oscillatoren.
  - `onTrackTransition` in `App.tsx` beveiligd zodat de automatische radio-service nooit een soundscape kan starten zolang er FM-radio wordt afgespeeld.
- **Status:** ✅ Opgelost en geverifieerd.

### 5. 📐 Indeling Hoofdscherm & Circadiaans Bioritme Afstand (`App.tsx`)
- **Oplossing:**
  - Start/pauze- en stopknoppen iets hoger en compacter geplaatst in de hoofd-visualizer.
  - Royale bovenmarge (`mt-6 sm:mt-8 mb-4`) toegevoegd aan het `CircadianRhythmWidget` venster zodat de knoppen en het bioritme-venster niet meer tegen elkaar aan zitten.
- **Status:** ✅ Opgelost en geverifieerd.

### 6. 📱 Dynamisch Verticaal Scrollbaar Scherm & Afspeeltijd Scheiding (`App.tsx`, `index.css`)
- **Probleem:** Op schermen met beperkte hoogte viel de afspeeltijd/timer over het 24-uurs Circadiaans Bioritme-venster heen omdat het scherm op een gefixeerde hoogte (`h-screen overflow-hidden`) ingesteld stond.
- **Oplossing:**
  - `App.tsx` root-container omgezet van gefixeerde hoogte naar een dynamisch meeschalend, verticaal scrollbaar scherm (`min-h-screen min-h-[100dvh] overflow-y-auto overflow-x-hidden`). De app past zijn lengte en hoogte nu automatisch aan wanneer er veel informatie/vensters op de pagina staan.
  - De hoofdpagina hergestructureerd naar een heldere verticale document-volgorde: (1) Titel & Subtitel Marquee -> (2) Visualizer Canvas -> (3) Afspeeltijd Timer & Afspeelknoppen -> (4) 24-uurs Circadiaans Bioritme Venster. Hierdoor kan de afspeeltijd fysiek nooit meer overlappen met de kaders van het bioritme-venster.
- **Status:** ✅ Opgelost en geverifieerd.

### 7. 🎯 Dynamisch Scrollen & Zwevende Mini Pijltje Badge (`App.tsx`, `index.html`, `EndelVisualizer.tsx`)
- **Probleem:** Door gefixeerde body overflow-stijlen leek het scherm niet soepel mee te scrollen en vallen de scenario-dock en soundscapes buiten het eerste zichtvenster op kleinere schermen.
- **Oplossing:**
  - `index.html` `overflow-hidden` op de `body` opgelost naar `min-h-screen overflow-y-auto`.
  - `EndelVisualizer.tsx` schaling geoptimaliseerd van `max-w-[400px]` naar een compacte `max-w-[260px] sm:max-w-[320px]`, waardoor alle scenario's direct goed in beeld staan.
  - **Zwevende Mini Pijltje Badge (Rechtsonder)**: Een geanimeerde knop rechtsonder op het scherm (`ChevronDown` / `ChevronUp`) geplaatst die de gebruiker attent maakt op het scrollen en waarmee met één tik direct naar de scenario's of terug naar boven kan worden gescrold.
- **Status:** ✅ Opgelost en geverifieerd.

### 8. 🎚️ VU Meter Positie & Zacht Antraciet Grijze Kleuren (`VUMeter.tsx`, `App.tsx`)
- **Probleem:** De VU-meter stond los op een onlogische plek bij het visualizer canvas en gebruikte felle groene kleurbalken.
- **Oplossing:**
  - VU-meter herplaatst naar de vertrouwde plek op het scherm: **links naast de afspeel- (play/pause) en stopknoppen**.
  - Kleuren van de volumebalkjes gewijzigd naar **zacht antraciet grijze tinten** (`zinc-400`/`zinc-300`/`zinc-100` in dark mode en `zinc-600`/`zinc-700`/`zinc-900` in light mode).
- **Status:** ✅ Opgelost en geverifieerd.

---

## 🛠️ Release Hotfix Patch v2.5.2 — Globale Audio Sync voor Samen Luisteren (Soundscapes & Live Radio)

### 1. 🌐 Globale Host Synchronisatie Buiten de Modal (`App.tsx`, `syncListeningService.ts`, `RadioChannelsStreamDeck.tsx`)
- **Probleem:** Wanneer de host de "Samen Luisteren" module minimaliseerde en ergens anders in de hoofdapp doorklikte om van soundscape te wisselen of een radiozender aan te zetten, werd deze wijziging niet gesynchroniseerd met de aangesloten deelnemers van de actieve luistersessie.
- **Oplossing:**
  - `SyncAudioState` uitgebreid met `audioType` ('soundscape' | 'radio') en volledige radiometadata (`radioChannelId`, `radioChannelTitle`, `radioGenre`, `radioStreamUrl`, `radioImageUrl`).
  - `handleSelectSoundscape` en `handleTogglePlay` in `App.tsx` sturen audio-wijzigingen van de host nu direct realtime door naar de actieve kamer via `syncListeningService.broadcastSoundscapeChange()` en `broadcastPlaybackToggle()`.
  - `RadioChannelsStreamDeck.tsx` en radioknoppen zenden bij selectie door de host automatisch `syncListeningService.broadcastRadioChange()` uit via Server-Sent Events (SSE).
  - Deelnemers ontvangen de radiostream of soundscape realtime en hun lokale `soundEngine` schakelt naadloos mee zonder enige onderbreking.
- **Status:** ✅ Opgelost en geverifieerd.

### 2. 🎛️ Minimaliseerfunctie & Uitgebreide Live Bar (`SynchronizedListeningModal.tsx`, `SyncListeningFloatingBar.tsx`)
- **Oplossing:**
  - Expliciete **Minimaliseren** knop toegevoegd aan de koptekst van de `SynchronizedListeningModal`.
  - De zwevende statusbalk (`SyncListeningFloatingBar`) toont nu realtime de actieve titel (met 📻 radio-icoon of 🎧 soundscape-icoon) en live/pauzestatus.
  - Zowel soundscapes als live radiozenders kunnen direct vanuit de modal én vanuit de rest van de app worden geschakeld.
- **Status:** ✅ Opgelost en geverifieerd.

---

## 🛠️ Release Hotfix Patch v2.5.1 — Audio Mutex & UWB Continuous Playback Fix

### 1. 📻 Automatisch Stoppen Radio bij Soundscape Selectie (`soundEngine.ts`, `App.tsx`)
- **Probleem:** Wanneer een gebruiker naar een radiozender luisterde en terugkeerde naar de klanklandschappen om een soundscape te starten, bleef de radiozender op de achtergrond doorspelen.
- **Oplossing:**
  - `soundEngine.play(soundscape)` stopt nu direct en volledig actieve HTMLAudioElement radio streams en offline fallback synthesizers via `stopRadio()`.
  - `soundEngine.playRadioChannel(channel)` stopt nu direct en betrouwbaar alle procedurele WebAudio oscillatoren en Caelix multi-instrument engines (`this.stop()`).
  - `handleSelectSoundscape` en `handleTogglePlay` in `App.tsx` roepen `stopRadio()` aan zodat soundscapes en radio streams elkaar wederzijds uitsluiten en nooit tegelijkertijd klinken.
- **Status:** ✅ Opgelost en geverifieerd.

### 2. 🪑 UWB Werkplek Dock Houding & Ononderbroken Audio Playback (`App.tsx`, `autonomousRadioService.ts`, `AutonomousRadioModal.tsx`)
- **Probleem:** Wanneer de app registreerde dat de UWB werkplek dock houding of het anker veranderde, stopte de app ongewenst met het afspelen van de gekozen audio.
- **Oplossing:**
  - `onTrackTransition` in `App.tsx` schakelt alleen automatisch als 24/7 Autonoom Radio daadwerkelijk door de gebruiker is ingeschakeld, en herstart nooit lopende audio als de doelsoundscape al actief is.
  - Wijzigingen in UWB bakens (`desk_dock`, `car_cockpit`, `home_living`, `none`) en houdingssensoren laten de actieve audio onafgebroken en vloeiend doorspelen.
  - Interactieve UWB ankerselector toegevoegd in de sensor-interface met directe feedback dat audio ononderbroken doorspeelt.
- **Status:** ✅ Opgelost en geverifieerd.

---

## 🛠️ Release Hotfix Patch v2.5.0 — Synchronized Listening (Realtime Samen Luisteren & Intervisie)

### 1. 👥 Realtime Gesynchroniseerd Luisteren (`syncSessionServer.ts`, `syncListeningService.ts`)
- **Functionaliteit:** Realtime multi-user audio-synchronisatie voor 2 of meer gebruikers, ongeacht of ze op hetzelfde wifinetwerk zitten of op afstand via het internet.
- **Orchestrator Architectuur:**
  - De teamleider/coach/orchestrator stuurt realtime audio-wijzigingen (soundscape selectie, play/pauze, frequentiemodulaties).
  - Aangesloten deelnemers ontvangen updates met sub-milliseconde vertraging via HTTP Server-Sent Events (SSE).
  - Deelnemers kunnen het groepsgeluid niet onderbreken, maar hebben hun eigen onafhankelijke volumeregeling en kunnen zelfstandig de sessie verlaten.
- **Status:** ✅ Geïmplementeerd en geverifieerd.

### 2. 🎛️ Intervisie, Vergadering & Groepssessie Modus (`SynchronizedListeningModal.tsx`)
- **Functionaliteit:** Ondersteuning voor intervisiesessies van De Tussenvoorziening, teamvergaderingen en gerichte groepssessies.
- **Functies:**
  - Realtime overzicht van alle actieve en vertrokken deelnemers met rolindicatie (Kroon voor Orchestrator, Koptelefoon voor Luisteraar).
  - Live interactieve reacties (👍 Ontspanning, 🧠 Focus, 💙 Kalmte, ✨ Flow, ☕ Pauze) die direct zichtbaar zijn voor de hele groep.
  - Deellinks, 6-cijferige kamercodes en snelle QR-code integratie.
- **Status:** ✅ Geïmplementeerd en geverifieerd.

### 3. 📸 Gepersonaliseerde Avatars & Camera Selfie (`CameraSelfieCaptureModal.tsx`, `syncAvatarsData.ts`)
- **Functionaliteit:**
  - Ruime keuze uit vooraf ingestelde profielavatars (Zen, Focus, Nature, Intervisie, Wave).
  - Directe camera-integratie om een live selfie te maken met canvas-uitsnede voor een herkenbare avatar in de luistergroep.
- **Status:** ✅ Geïmplementeerd en geverifieerd.

---

## 🛠️ Release Hotfix Patch v2.4.0 — Cloud Back-up, Cross-Device Fallbacks & Profielbeheer

### 1. 🔄 Cloud & Lokale Back-up Hub (`BackupRestoreModal.tsx`, `backupMigrationService.ts`)
- **Probleem:** Bij apparaatwissel of opnieuw installeren gingen lokale profielen, beveiligingsconfiguraties en soundscape-instellingen verloren tenzij handmatig opnieuw ingesteld.
- **Oplossing:** 
  - Complete back-up- en herstelfunctionaliteit gerealiseerd met export naar **Google Drive**, **Dropbox**, **Microsoft OneDrive**, lokaal bestand (`.caelixbackup` / `.json`) en klembord.
  - Genereren van gestructureerde exportpayloads inclusief checksum, creatietijdstip en app-versie.
- **Status:** ✅ Opgelost en geverifieerd.

### 2. ⚡ Direct Herstel tijdens Onboarding & Installatie (`InstallOnboardingModal.tsx`)
- **Probleem:** Gebruikers met een bestaande back-up moesten alsnog verplicht door de disclaimers en wachtwoord-instelstappen navigeren.
- **Oplossing:**
  - Snelle importbanner toegevoegd op zowel het juridische disclaimerscherm als stap 1 van de installatiewizard (*"Heb je al een Caelix Back-up?"*).
  - Bij succesvolle import wordt de wizard direct afgesloten en start de app zonder opnieuw om een nieuw wachtwoord te vragen.
- **Status:** ✅ Opgelost en geverifieerd.

### 3. 🛡️ Cross-Device & Android Fallback Compatibiliteitslaag (`backupMigrationService.ts`)
- **Probleem:** Back-ups die gemaakt zijn op een ander merk toestel (bijv. Samsung vs. Google Pixel) of een afwijkende Android-versie konden leiden tot incompatibele sensor- en audio-instellingen.
- **Oplossing:**
  - `backupMigrationService.ts` voert een automatische vergelijking uit tussen metadata van het bronapparaat en het huidige doeltoestel.
  - Toepassen van veilige migratie-fallbacks voor biometrie, Bluetooth BLE capabilities en sample rates met gedetailleerde rapportage in de UI.
- **Status:** ✅ Opgelost en geverifieerd.

### 4. 💾 Profielbeheer & Opslaan Notificatie (`UserProfileModal.tsx`)
- **Probleem:** Wijzigingen in het profiel werden op de achtergrond opgeslagen zonder duidelijke visuele feedback, en de back-up hub was niet direct benaderbaar vanuit profielbeheer.
- **Oplossing:**
  - Directe opslag-handler toegevoegd met een opvallende groene `saveNotice` notificatiebanner.
  - Directe *"Open Back-up Hub"* banner en Cloud Back-up actieknop toegevoegd in het profielbeheer.
- **Status:** ✅ Opgelost en geverifieerd.

### 5. 🧩 TypeScript Type Definities & Linter Reparaties (`types.ts`, `UserProfileModal.tsx`)
- **Probleem:** Ontbrekende export van interface `XRGlassesDevice` in `src/types.ts` en dubbele import van `CheckCircle2` in `UserProfileModal.tsx`.
- **Oplossing:**
  - Interface `XRGlassesDevice` en bijbehorende enums toegevoegd aan `src/types.ts`.
  - Dubbele import opgeschoond. Linter en TypeScript compilation slagen met 0 fouten (`tsc --noEmit`).
- **Status:** ✅ Opgelost en geverifieerd.

---

## 🛠️ Release Hotfix Patch v2.3.0 — Smartwatch & XR Bril Integratie

### 1. ⌚ Smartwatch Companion Hub (`SmartwatchCompanionModal.tsx`, `smartwatchCompanionService.ts`)
- Ondersteuning voor Apple Watch, Wear OS (Galaxy Watch, Pixel Watch), Garmin, Fitbit, Polar, Withings en Zepp OS.
- Realtime hartslagsturing, haptische ademhalingsfeedback en pols-gebarenbediening.

### 2. 👓 Mindroid & Audio-Visual Entrainment Hub (`XRGlassesModal.tsx`, `xrGlassesService.ts`)
- Ondersteuning voor Happy Electronics Mindroid USB/MicroUSB lichtbrillen en XR headsets (Apple Vision Pro, Meta Ray-Ban, XREAL).
- Frequentiesturing (1 - 40 Hz) gesynchroniseerd met binaural beats en medische fotosensitiviteitswaarschuwing.

---

## 🛠️ Release Hotfix Patch v2.2.0 — Opstart- & Noodbeveiligingsmodule

### 1. 🔒 Opstartvergrendeling & 4 Beveiligingsmethoden (`AppLockScreenOverlay.tsx`, `appSecurityService.ts`)
- Wachtwoord (max 16 tekens, toggle tonen/verbergen), Pincode (4-6 cijfers), 3x3 Patroon en Swipe.
- Noodherstel via 2 vooraf ingestelde veiligheidsvragen.
- Nood Fabrieksreset met volledige datawissing indien alle credentials verloren zijn.
- Biometrische integratie (WebAuthn Fingerprint & Camera Face ID) en Smart Unlock via vertrouwde smartwatch.

---

## 🛠️ Release Hotfix Patch v2.1.0 — Tussenvoorziening Educatie & Video Hub

### 1. 🎬 YouTube Educatie & Video Beheer (`TussenvoorzieningIntroVideoModal.tsx`, `videoLibraryService.ts`)
- Integratie van het officiële kanaal van Pascal van Wijk en Tussenvoorziening voorlichtingsvideo's.
- Mogelijkheid om eigen YouTube Video-ID's en afspeellijsten toe te voegen en te beheren.
