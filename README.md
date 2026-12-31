# Caelix Resonance — Adaptive Neuro-Soundscapes & Security Suite

**Caelix Resonance** is een geavanceerde, privacy-first webapplicatie en Progressive Web App (PWA) ontwikkeld door Caelix Intelligence (Pascal van Wijk). De app combineert adaptieve neuro-soundscapes, circadiane ritme-synchronisatie, biometrische sturing, hardware- en smartwatch-integratie en professionele welzijnsondersteuning voor o.a. medewerkers van *De Tussenvoorziening*.

---

## 💾 1. Back-up, Cloud Export & Cross-Device Herstel

Caelix Resonance beschikt over een complete **Back-up & Herstel Hub** waarmee alle gebruikersprofielen, instellingen, beveiligingsconfiguraties en audiovoorkeuren veilig bewaard en overgezet kunnen worden:

1. **Cloud & Lokale Opslagmogelijkheden:**
   - 📂 **Google Drive:** Direct exporteren of uploaden via het Google Cloud ecosysteem.
   - 📦 **Dropbox:** Bestanden opslaan of ophalen uit Dropbox opslag.
   - ☁️ **Microsoft OneDrive & Cloud Shares:** Delen via het Web Share API dialoogvenster of native cloud sync.
   - 💾 **Lokaal Bestand (`.caelixbackup` of `.json`):** Eenvoudig downloaden en bewaren op telefoon, tablet of computer.
   - 📋 **Klembord (Raw JSON):** Direct kopiëren en handmatig plakken van back-up payloads.

2. **Direct Herstel tijdens Installatie (Onboarding):**
   - Heb je al een back-up? Zowel op het juridische disclaimerscherm als bij Stap 1 van de installatiewizard is een directe importknop beschikbaar (*"Heb je al een Caelix Back-up?"*).
   - Na import worden alle eerdere instellingen, profielen en inloggegevens direct hersteld, waardoor de onboardingwizard en het opnieuw instellen van wachtwoorden automatisch worden overgeslagen.

3. **Cross-Device & Android Compatibiliteitscontrole (Fallback-Engine):**
   - Bij het importeren controleert het systeem de metadata van het bronapparaat (merk, Android/OS-versie, biometrische sensoren, audiokarakteristieken).
   - Indien de back-up afkomstig is van een ander merk of een oudere/nieuwere OS-versie, voert de `backupMigrationService` een automatische compatibiliteitsanalyse uit en worden veilige fallbacks toegepast zonder dataverlies.

4. **Profielbeheer & Opslaan van Wijzigingen:**
   - Volledige bewerkingsfunctionaliteit in het profielmenu met realtime opslag, visuele succesbevestigingen en synchronisatie tussen meerdere profielen.

---

## 🔐 2. Inlog- & Beveiligingsmodule (Startup Security)

De app bevat een complete, lokale beveiligingsmodule conform strenge privacyrichtlijnen (Zero-Cloud Leakage):

1. **Beveiliging bij Opstarten (Optioneel instelbaar bij installatie & in profiel):**
   - Schermvergrendeling bij het openen van de app.
   - Keuze uit **4 beveiligingsmethoden**:
     - 🔑 **Wachtwoord:** Maximaal 16 cijfers, letters of speciale tekens, met schakelaar tussen sterretjes (`••••`) en leesbare tekst.
     - 🔢 **Pincode:** 4 tot 6-cijferige numerieke pincode.
     - 🔲 **Patroon:** 3x3 matrix patroon ontgrendeling.
     - 👆 **Swipen:** Snelle veeg-ontgrendeling.

2. **2x Nood-Herstelvragen (Veiligheidsvragen):**
   - Bij het instellen van een wachtwoord worden 2 persoonlijke herstelvragen gekozen en beantwoord.
   - Indien het wachtwoord vergeten is, kan het wachtwoord veilig gereset worden via deze twee antwoorden.

3. **Nood Fabrieksreset (Gegevenswissing):**
   - Als ook de herstelvragen niet beantwoord kunnen worden, kan een **Fabrieksreset** worden uitgevoerd.
   - *Waarschuwing:* Dit wist direct alle persoonsgegevens, geluidsvoorkeuren en profielen uit het lokale geheugen (`localStorage`), waarna de app terugkeert naar de fabrieksinstellingen.

4. **Biometrie & Smart Unlock:**
   - 🖐️ **Vingerafdruk (Fingerprint):** Ontgrendeling via browser WebAuthn biometrie.
   - 👁️ **Gezichtsherkenning (Face ID):** Lokale camera/biometrische verificatie.
   - ⌚ **Smartwatch Smart Unlock:** Automatische ontgrendeling wanneer een gekoppelde, vertrouwde smartwatch binnen handbereik is.

---

## ⌚ 3. Smartwatch Companion Hub

Compatibel met alle toonaangevende smartwatch-platforms:
- **Apple Watch** (watchOS)
- **Samsung Galaxy Watch** (Wear OS / Tizen)
- **Google Pixel Watch & Wear OS**
- **Garmin Smartwatches** (Connect IQ)
- **Fitbit** (Sense / Versa)
- **Polar** & **Withings**
- **Zepp OS / Amazfit**

**Functies:**
- Realtime hartslagmeting & hartslag-gestuurde soundscape modulatie.
- Haptische biofeedback trillingen gesynchroniseerd met binaural beats en ademhalingsritmes.
- Pols-bewegingsbediening (Pols schudden / pols draaien om tussen soundscapes te wisselen).
- Web Bluetooth (BLE) draadloze sensor-koppeling.

---

## 👓 4. Mindroid & XR Meditatie Bril (Audio-Visual Entrainment)

Geïntegreerde hub voor meditatie- en smart glasses:
- **Happy Electronics Mindroid Glasses** (MicroUSB / USB-C lichtbril).
- **Apple Vision Pro**, **Ray-Ban Meta Smart Glasses**, **XREAL Air**, **Rokid Max**, **Meta Quest**.

**Functies:**
- **Audio-Visual Entrainment (AVE):** Stroboscopische LED-lichtflitsen (1 - 40 Hz) gesynchroniseerd met Caelix binaural frequenties (Alpha 10Hz, Theta 6Hz, Delta 2Hz, Gamma 40Hz).
- Instelbare kleurmodi (Mindroid Rood/Blauw, Warm Amber, Smaragdgroen, Solfeggio Violet, Helder Wit).
- Ingebouwde medische veiligheidswaarschuwing voor fotosensitiviteit en epilepsie.

---

## ⚖️ 5. Juridische Disclaimer & Derde-Partij Radiokanalen

Caelix Resonance bevat een strikte juridische disclaimer bij ingebruikname:
- **Verkeersveiligheid:** Het gebruik van hoofdtelefoons, actieve ruisonderdrukking (ANC) of handmatige schermbediening tijdens actieve deelname aan het verkeer is ten strengste afgeraden en voor eigen risico van de bestuurder.
- **Onafhankelijke Derde-Partij Radiokanalen:** Alle ter beschikking gestelde free-to-use internet radiostreams worden verzorgd door onafhankelijke externe streamingplatforms. Caelix, Caelix Intelligence en Pascal van Wijk zijn op geen enkele wijze verantwoordelijk voor uitzendrechten, beschikbaarheid, dataverbruik of inhoud van deze externe bronnen.
- **Geen Medisch Hulpmiddel:** Caelix Resonance is bedoeld voor auditief welzijn en vervangt geen medische diagnoses of behandelingen.

---

## 📱 6. Distributie & Installatie (Google Play Store & PWA)

- **Google Play Store:** Officiële en veilige installatie rechtstreeks via de Google Play Store met automatische updates en veilige app-sandboxing.
- **Progressive Web App (PWA):** Direct installeerbaar vanuit Chrome/Brave/Edge op elk apparaat via *Toevoegen aan startscherm*.
- **Achtergrondweergave:** Ondersteunt ononderbroken audio-weergave met vergrendeld scherm door in de Android app-instellingen *Batterij-optimalisatie* op *Onbeperkt* te zetten.

---

## 👥 7. Synchronized Listening (Samen Luisteren & Intervisie Hub)

Caelix Resonance beschikt over een volwaardige realtime gesynchroniseerde luistermodule (**Samen Luisteren**) waarmee 2 of meer gebruikers op verschillende locaties of via hetzelfde wifinetwerk synchroon naar exact dezelfde neuro-soundscape kunnen luisteren:

1. **Sessie Architectuur & Rollen:**
   - 👑 **Orchestrator (Teamleider / Coach / Vergaderingsleider):**
     - Bepaalt welke neuro-soundscape, frequentie of audiolaag wordt afgespeeld.
     - Kan het geluid starten, pauzeren en wisselen voor de gehele groep.
     - Kan de sessie afsluiten of sessie-parameters wijzigen.
   - 🎧 **Deelnemers (Luisteraars):**
     - Ontvangen sub-milliseconde realtime updates van geluidsinstellingen via Server-Sent Events (SSE).
     - Kunnen het geluid van de groep niet onderbreken, maar hebben volledige vrijheid over hun eigen *persoonlijke luistervolume*.
     - Kunnen te allen tijde zelfstandig de sessie verlaten ("Verlaat Luistergroep").
     - Kunnen realtime reacties en welzijnsstatussen (duimpje omhoog, ontspanning, focus, hartje) naar de groep sturen.

2. **Groepssessies & Intervisie (Coaching & Vergaderingen):**
   - Ondersteuning voor formele intervisiesessies, teamvergaderingen, groepstherapie of gezamenlijke pauzemomenten.
   - Toont realtime overzicht van alle aangesloten deelnemers, wie er live is en wie er uit de sessie is gestapt.
   - Eenvoudig uitnodigen via **6-cijferige Kamercodes**, directe **Deellinks**, **QR-codes** en **Kopieerbare Uitnodigingen**.

3. **Gepersonaliseerde Avatars & Live Camera Selfie:**
   - Elke deelnemer kiest of fotografeert een eigen avatar:
     - 🎨 Diverse professionele Caelix avatar-presets (Zen, Nature, Focus, Brainwave, Soundscape, Intervisie).
     - 📸 **Live Camera Selfie / Profielfoto:** Maak direct een veilige selfie via de smartphone camera of upload een eigen foto vanaf het apparaat.

4. **100% Privacy & Zero-Knowledge:**
   - Geen persoonlijke privégegevens, notities of medische dossiers worden gedeeld; uitsluitend de tijdelijke sessiestream voor audio-parameters.

---

## 🎧 8. Audio Engine & UWB Ononderbroken Playback

1. **Wederzijdse Uitsluiting (Radio Streams vs. Soundscapes):**
   - Bij het starten van een procedurele soundscape stopt de actieve live radiostream onmiddellijk op de achtergrond.
   - Bij het kiezen van een radiokanaal in de *Live Radio Deck* worden alle procedurele soundscape-oscillatoren en de Caelix multi-instrument engine direct gestopt en vrijgegeven.
   - Hierdoor speelt er altijd maximaal één audiostream tegelijkertijd, zonder storende overlappingen.

2. **Continue Audio Playback bij UWB Werkplek Dock & Houdingswijzigingen:**
   - De geselecteerde audio blijft continu en ononderbroken doorspelen wanneer de UWB werkplek dock status, afstand of houding van het apparaat wijzigt.
   - Sensorherkenning actualiseert realtime de adviezen in de interface en Sony ANC-profielen zonder dat het lopende geluidsspoor wordt herstart of gestopt.

3. **Audio Anti-Pop, Anti-Click & Soft-Clipper DSP Bescherming:**
   - **50ms Micro-Fade Loop Windowing**: Achtergrondruis-buffers worden naadloos afgerond op de 5s lusgrenzen, wat hoorbare plops bij herhalingen uitsluit.
   - **Micro-Attack Enveloppen**: Percussie (kick, shaker, woodblock) en FM-chimes maken gebruik van 3-5ms micro-attacks om fase-kliks bij aanslaan te elimineren.
   - **Master Soft-Clipper & Compressor**: Een 4x oversampled `WaveShaperNode` met `tanh`-curve voorkomt vervorming en clipping op Android DAC hardware bij opgestapelde frequentielagen.
   - **Onhoorbare In- en Uitfades**: Bij stoppen of veranderen van geluidsspoor worden alle frequentielagen via 50ms ramps ruisvrij uitgefaded.

4. **Continue Marquee Titels (Rechts naar Links Scrollen):**
   - FM Radiokanalen en soundscape-titels die te lang zijn voor de weergave op het hoofdscherm scrolen automatisch en continu van rechts naar links met zachte fader-randen.

---

## 📡 9. Sensordetectie Hysterese & Subtiele Pictogram Badge

1. **Vertraagde Sensor Stabilisatie (18s Hysterese Filter & Accubesparing):**
   - Om valse meldingen en accubelasting te minimaliseren, bevat de `activityRecognitionService` een **18-seconden vertragingsfilter** met verhoogde stappenpulse-windowing (`15.5 m/s²`, min. 5 pulsen in 5.0s).
   - Een gedetecteerde activiteit moet ten minste 18 seconden ononderbroken aanhouden voordat de live status omklapt. Sensor-events worden gedempt tot 250ms en GPS-gebruik is geoptimaliseerd voor minimale accu-impact (< 0.5% / uur).

2. **Subtiele Geminimaliseerde Pictogram Badge:**
   - De sensordetectie verschijnt op het hoofdscherm als een compacte, niet-hinderlijke pictogram-badge (🛋️ *Zittend*, 🚗 *In de auto*, 🚴 *Op de fiets*, 🚶 *Wandelen*).
   - Met één tik op het pictogram kan het adviesvenster worden uitgeklapt en direct weer worden geminimaliseerd.

3. **Dynamisch Verticaal Scrollen & Floating Mini Pijltje Badge:**
   - De app past zijn hoogte en lengte automatisch dynamisch aan in de browser.
   - Rechtsonder op het scherm bevindt zich een geanimeerde mini pijltje badge (`ChevronDown` / `ChevronUp`) die de gebruiker helpt direct naar de scenario-dock of weer terug naar boven te navigeren.

4. **Zacht Antraciet Grijze Ballistische VU Meter naast Bedieningsknoppen:**
   - De dubbele L/R VU-meter is herplaatst naar de vertrouwde plek aan de linkerkant van de start/pauze- en stopknoppen.
   - De volumebalkjes zijn uitgevoerd in zachte antraciet grijze tinten.
   - **Ballistische dB Stabilisatie**: Voorzien van een analoog-geïnspireerd filter (attack: 0.35, release: 0.08) op de RMS-audiodata voor vloeiende, continue naaldrespons zonder springerige pieken.

---

## 🚀 10. Lokale Ontwikkeling & Build

```bash
# Afhankelijkheden installeren
npm install

# Ontwikkelserver starten op poort 3000
npm run dev

# Productie build genereren
npm run build
```
