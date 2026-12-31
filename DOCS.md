# Caelix Resonance — Technische Documentatie & Gebruikershandleiding

Dit document bevat de gedetailleerde technische specificaties, architectuurbeschrijving, gegevensstructuren en instructies voor het beheer van **Caelix Resonance**.

---

## 🏗️ 1. Architectuuroverzicht

Caelix Resonance is gebouwd als een privacy-first, client-georiënteerde webapplicatie met volledige PWA-ondersteuning:

- **Frontend Framework:** React 19 + TypeScript + Vite.
- **Styling & Animaties:** Tailwind CSS v4 + Motion (`motion/react`).
- **Data Persistence:** Client-side geëncrypteerde `localStorage` en `sessionStorage` met zero-knowledge architectuur (geen ongeautoriseerde cloudtelemetrie).
- **Audio Engine:** Web Audio API met dynamische filters, binaural generators, noise synthesizers en media session metadata.
- **Hardware Integratie:** Web Bluetooth (BLE), WebAuthn (biometrie), Wake Lock API en Web Share API.

---

## 📦 2. Back-up, Export & Migratiespecificatie

### 2.1 Back-up Schema Structuur (`CaelixBackupPayload`)
```json
{
  "version": 2,
  "appVersion": "2.4.0",
  "exportedAt": "2026-09-18T13:17:56.000Z",
  "appName": "Caelix Resonance",
  "sourceDevice": {
    "brand": "Google",
    "model": "Pixel 8 Pro",
    "os": "Android 14",
    "screenResolution": "1344x2992",
    "hasBiometrics": true,
    "hasBluetooth": true
  },
  "profiles": [
    {
      "id": "profile_default",
      "name": "Pascal van Wijk",
      "organizationId": "tussenvoorziening",
      "location": "Utrecht",
      "jobRole": "Begeleider / Ervaringsdeskundige",
      "soundscapeGoal": "focus_calm",
      "isActive": true
    }
  ],
  "activeProfileId": "profile_default",
  "securityConfig": {
    "startupLockEnabled": true,
    "lockMethod": "password",
    "passwordHash": "sha256_hash_string...",
    "securityQuestion1": "Wat was de naam van je eerste huisdier?",
    "securityAnswer1Hash": "sha256_hash_string...",
    "securityQuestion2": "In welke stad ben je geboren?",
    "securityAnswer2Hash": "sha256_hash_string..."
  },
  "audioSettings": {
    "volume": 0.85,
    "masterMute": false,
    "circadianSyncEnabled": true,
    "binauralVolume": 0.6
  }
}
```

### 2.2 Cross-Device Fallback Logica (`backupMigrationService.ts`)
Bij het importeren controleert `backupMigrationService`:
1. **Schema Validatie:** Controleert of het aangeboden bestand voldoet aan het `CaelixBackupPayload` schema.
2. **Device Hardware Diffing:** Vergelijkt het `sourceDevice` met de hardware-eigenschappen van het doelapparaat.
3. **Sensor & Biometrie Fallbacks:** Indien het bronapparaat biometrische vingerafdruk gebruikte maar het doelapparaat dit niet ondersteunt, valt het systeem automatisch en veilig terug op de ingestelde pincode of het wachtwoord.
4. **Directe Integratie:** Overschrijft en herstelt alle relevante opslagkeys in `localStorage` en triggert een veilige herstart van de applicatie.

---

## 🔑 3. Beveiligings- & Herstelprotocol

### 3.1 Beveiligingsmethoden
1. **Wachtwoord:** Alfanumeriek, maximaal 16 tekens, gehasht opgeslagen.
2. **Pincode:** 4 tot 6 cijfers.
3. **Patroon:** 3x3 touch/mouse matrix.
4. **Swipe:** Richtingsgevoelige veegbeweging.

### 3.2 Herstelprocedures
- **Normaal Inloggen:** Via de geconfigureerde methode of biometrische scanner.
- **Wachtwoord Vergeten:** Twee herstelvragen moeten correct beantwoord worden om een nieuw wachtwoord te kunnen instellen.
- **Nood Fabrieksreset:** Wist alle gebruikersgegevens en herstelt de applicatie naar fabrieksstatus.

---

## 📱 4. PWA & Play Store Installatie

1. **PWA Installatie:**
   - Open de applicatie in Google Chrome, Brave of Microsoft Edge.
   - Klik op het installatie-icoon in de adresbalk of selecteer *Toevoegen aan startscherm*.
2. **Achtergrondweergave op Android:**
   - Navigeer naar *Android Instellingen -> Apps -> Caelix Resonance*.
   - Stel *Batterijgebruik* in op *Onbeperkt* om ervoor te zorgen dat audio niet wordt onderbroken wanneer het scherm uitschakelt.

---

## 📡 5. Sensordetectie Hysterese & UI-Badge Specificatie

### 5.1 Hysterese Filter & Accubesparing (`activityRecognitionService.ts`, `sensorPollingService.ts`)
- **Stappenpulse Buffer**: Versnellingsmeterpieken worden geëvalueerd via een 5.0-seconden tijdsvenster-buffer. Pas bij ten minste 5 stappenpulsen boven `15.5 m/s²` wordt een bewegingskandidaat opgebouwd.
- **18-Seconden Vertragingsfilter**: Een gedetecteerde activiteitskandidaat moet minimaal 18000ms (18s) ononderbroken aanhouden alvorens de live status omklapt.
- **Batterijbesparingsprotocol**: Motion listeners zijn gedempt tot max 4 metingen/sec (250ms), GPS maakt gebruik van energiezuinige cel-locaties (`enableHighAccuracy: false`, `maximumAge: 120000ms`), en polling-intervallen voor biometrie en geolocatie zijn ruimer ingesteld.

### 5.2 Geminimaliseerde Pictogram UI (`ActivityAdviseBanner.tsx`)
- **Badge Standby Modus**: De sensordetectie wordt op het hoofdscherm weergegeven als een compacte, zwevende badge met een dynamisch pictogram (`Armchair`, `Car`, `Bike`, `Footprints`).
- **Interactie**: De gebruiker kan de badge tikken om het volledige advies met 24/7 autonoom radio te tonen en weer met één knop te minimaliseren.

### 5.3 Dynamisch Scrollen & Scroll Indicator Badge (`App.tsx`, `index.html`)
- **Verticale Layout Adjuster**: Het hoofdscherm past de hoogte en lengte dynamisch aan met `min-h-screen overflow-y-auto`.
- **Floating Mini Arrow**: Rechtsonder staat een zwevende geanimeerde knop (`ChevronDown` / `ChevronUp`). Klikken op de knop voert een vloeiende scroll uit naar de scenario-dock (`#caelix-scenario-selector`) or terug naar het top-niveau van de applicatie.

---

## 🎛️ 6. Audio DSP Anti-Pop/Click Architectuur & VU Meter Specificatie

### 6.1 Anti-Crack & Anti-Pop DSP Filterketen (`soundEngine.ts`, `endelAcousticEngine.ts`)
- **Naadloze Noise-Loop Windowing**: Achtergrondruis-buffers worden voorzien van 50ms micro-fade in- en uitfades aan de randen. Lusovergangen van 5s ruisbuffers verlopen daardoor 100% sprong- en klikvrij.
- **Micro-Attack Enveloppen op Percussie & FM-Chimes**: Alle percussieve en FM-soundscape elementen maken gebruik van een 3ms tot 5ms micro-attack gradiënt (`linearRampToValueAtTime`). Schakelingen op het Web Audio tijdsdomein annuleren verouderde waardes (`cancelScheduledValues`) om fase-kliks te voorkomen.
- **Master WaveShaper Soft-Clipper**: Een 4x oversampled `WaveShaperNode` met een wiskundige `tanh`-saturatiecurve vult de master `DynamicsCompressorNode` aan. Opgestapelde audio-frequenties clippen niet op mobiele DAC-chips (Android audio-hardware).
- **Smooth Release Fading**: Bij het pauzeren of wisselen van een audiospoor worden alle kanaalgains in 50ms uitgefaded voordat oscillatoren gestopt worden.

### 6.2 Ballistische VU Meter dB-Stabilisatie (`soundEngine.ts`, `VUMeter.tsx`)
- **RMS Spectrale Berekening**: De analyser berekent de kwadratische gemiddelde spanning (RMS) van het hele frequentiespectrum in plaats van een ruwe piekwaarde.
- **Ballistische Demper Filter**: Een attack van 0.35 en een release van 0.08 zorgen voor een natuurlijke, analoog-geïnspireerde naaldverplaatsing op de L/R volumebalkjes zonder springerige trillingen.


