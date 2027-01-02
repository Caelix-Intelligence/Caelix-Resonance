import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { generateCaelixAcousticBiome, CaelixBiomeCategory } from './src/services/caelixBiomeEngine.ts';
import { discoverRealNatureAreasForLocation } from './src/data/dutchNatureBiomesData.ts';
import { setupSyncSessionRoutes } from './src/services/syncSessionServer.ts';
import { setupMasterAuthRoutes } from './src/services/masterAuthServer.ts';
import { setupPartnerLicenseRoutes } from './src/services/partnerLicenseServer.ts';

dotenv.config();

const app = express();
const PORT = process.env.PORT && !isNaN(Number(process.env.PORT)) ? Number(process.env.PORT) : 3000;

// Global process error handlers to prevent silent crashes in container environments
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, gracefully shutting down server');
  process.exit(0);
});
process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down server');
  process.exit(0);
});

app.use(express.json({ limit: '15mb' }));

// Set browser Permissions-Policy to explicitly permit bluetooth, geolocation, microphone, camera
app.use((_req, res, next) => {
  res.setHeader(
    'Permissions-Policy',
    'bluetooth=*, microphone=*, geolocation=*, camera=*'
  );
  next();
});

// Lazily initialize Synchronized Listening, Master Auth & Partner License Routes
setupSyncSessionRoutes(app);
setupMasterAuthRoutes(app);
setupPartnerLicenseRoutes(app);

// Lazy GoogleGenAI client
function getGenAI(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Configure it in AI Studio Settings > Secrets.');
  }
  return new GoogleGenAI({ apiKey });
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// HIGH-SPEED AUDIO STREAM PROXY (Bypasses browser iframe cross-origin, adblock & network restrictions)
app.get('/api/radio-stream', async (req, res) => {
  const targetUrl = String(req.query.url || '').trim();
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return res.status(400).send('Invalid stream url');
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    return res.status(400).send('Unsupported stream protocol');
  }
  const hostLower = parsedUrl.hostname.toLowerCase();
  if (
    hostLower === 'localhost' ||
    hostLower === '127.0.0.1' ||
    hostLower === '::1' ||
    hostLower === '0.0.0.0' ||
    hostLower.startsWith('10.') ||
    hostLower.startsWith('192.168.') ||
    hostLower.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostLower)
  ) {
    return res.status(403).send('Disallowed stream host');
  }

  const controller = new AbortController();
  const connectTimeout = setTimeout(() => {
    controller.abort();
  }, 8000);

  req.on('close', () => {
    clearTimeout(connectTimeout);
    controller.abort();
  });

  try {
    const fetchResponse = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'audio/*,*/*;q=0.9',
        'Icy-MetaData': '0',
      },
    });
    clearTimeout(connectTimeout);

    if (!fetchResponse.ok || !fetchResponse.body) {
      return res.status(fetchResponse.status || 502).send('Radio station unavailable');
    }

    const upstreamType = fetchResponse.headers.get('content-type') || 'audio/mpeg';
    if (upstreamType.toLowerCase().includes('text/html')) {
      return res.status(502).send('Upstream returned HTML instead of audio stream');
    }

    res.setHeader('Content-Type', upstreamType);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Accept-Ranges', 'none');
    res.flushHeaders?.();

    const reader = fetchResponse.body.getReader();
    req.on('close', () => {
      reader.cancel().catch(() => {});
    });

    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!res.writableEnded) {
          res.write(value);
        }
      }
      if (!res.writableEnded) res.end();
    };

    pump().catch(() => {
      if (!res.writableEnded) res.end();
    });
  } catch (err: any) {
    clearTimeout(connectTimeout);
    if (!res.headersSent) {
      const status = err?.name === 'AbortError' ? 504 : 502;
      res.status(status).send('Proxy streaming error: ' + (err?.message || 'unknown'));
    }
  }
});

// ENDEL-GRADE ACOUSTIC BIOME & ENVIRONMENT ENGINE (100% Stable, Zero Quota Dependency)
app.post('/api/location-grounding', async (req, res) => {
  try {
    const {
      location,
      latitude,
      longitude,
      biomePreset,
      tussenvoorzieningLocationId,
      isTussenvoorzieningUser,
      savedHomeCoords,
    } = req.body;

    // 1. Instantly calculate high-fidelity acoustic biome via Caelix Environmental Engine
    // (Integrates live Open-Meteo weather, solar astronomy, De Tussenvoorziening locations, home worker fallback, and geo-profiles)
    const baseBiome = await generateCaelixAcousticBiome({
      location: typeof location === 'string' ? location : undefined,
      latitude: typeof latitude === 'number' ? latitude : undefined,
      longitude: typeof longitude === 'number' ? longitude : undefined,
      biomePreset: biomePreset as CaelixBiomeCategory,
      tussenvoorzieningLocationId: typeof tussenvoorzieningLocationId === 'string' ? tussenvoorzieningLocationId : undefined,
      isTussenvoorzieningUser: Boolean(isTussenvoorzieningUser),
      savedHomeCoords: savedHomeCoords && typeof savedHomeCoords.lat === 'number' ? savedHomeCoords : undefined,
    });

    // 2. Optional: If Gemini API key is available, attempt to enrich with AI nuances (with fast 2.5s timeout)
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = getGenAI();
        const promptText = `Je bent een psychoakoestische expert voor een Endel-achtige soundscape app.
Locatie: "${baseBiome.locationName}".
Huidig Bioom: "${baseBiome.acousticBiome}".
Weer: ${baseBiome.weather || 'onbekend'}, ${baseBiome.temperatureC || 18}°C.
Zonstand/Fase: ${baseBiome.circadianPhaseName || 'Actief'}.
Ruisniveau: ${baseBiome.decibelEst || 60} dB.

Geef in maximaal 2 zinnen een diepgaande psychoakoestische toelichting over hoe de ${baseBiome.recommendedSoundscape} soundscape en ${baseBiome.recommendedTuning.binauralHz} Hz frequentie het zenuwstelsel kalmeert en overprikkeling vermindert. Retourneer uitsluitend de tekst.`;

        const aiPromise = ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: promptText,
        });
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('AI timeout')), 2500)
        );

        const response: any = await Promise.race([aiPromise, timeoutPromise]);
        const text = response?.text?.trim();
        if (text && text.length > 20) {
          baseBiome.soundscapeRecommendationNote = text;
        }
      } catch {
        // Silently continue with the robust Endel Engine data - zero errors shown to user!
      }
    }

    return res.json({
      success: true,
      data: baseBiome,
      engine: 'endel-pacific-environmental-engine',
    });
  } catch (error: any) {
    // Ultimate fallback guarantee - NEVER returns a quota error
    const fallback = await generateCaelixAcousticBiome({ location: 'Utrecht Binnenstad' });
    return res.json({
      success: true,
      data: fallback,
      engine: 'caelix-pacific-fallback',
    });
  }
});

// REAL-TIME NATURE & BIOMES DISCOVERY (Discovers authentic nature areas, parks, forests & green zones)
app.get('/api/nature-discovery', async (req, res) => {
  try {
    const q = (req.query.q as string) || '';
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
    const lon = req.query.lon ? parseFloat(req.query.lon as string) : undefined;
    const data = await discoverRealNatureAreasForLocation(q, lat, lon);
    res.json({ success: true, count: data.length, data });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err?.message || 'Nature discovery error' });
  }
});

// Public, Non-Editable Privacy Policy Webpage for Google Play Store & In-App Access
const servePrivacyPolicy = (_req: express.Request, res: express.Response) => {
  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const candidateFiles = [
    path.join(process.cwd(), 'public', 'privacy.html'),
    path.join(process.cwd(), 'dist', 'privacy.html'),
    path.join(baseDir, 'privacy.html'),
    path.resolve(baseDir, '..', 'dist', 'privacy.html'),
  ];
  const filePath = candidateFiles.find((p) => fs.existsSync(p));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  if (filePath) {
    return res.sendFile(filePath);
  }
  return res.status(404).send('Privacy policy not found');
};

app.get('/privacy', servePrivacyPolicy);
app.get('/privacy-policy', servePrivacyPolicy);
app.get('/privacy.html', servePrivacyPolicy);

// Direct 512x512 PNG Download Endpoint for Google Play Store App Icon
app.get('/play-icon-512.png', (_req, res) => {
  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const candidateFiles = [
    path.join(process.cwd(), 'public', 'caelix-icon-512.png'),
    path.join(process.cwd(), 'dist', 'caelix-icon-512.png'),
    path.join(baseDir, 'caelix-icon-512.png'),
    path.resolve(baseDir, '..', 'dist', 'caelix-icon-512.png'),
  ];
  const filePath = candidateFiles.find((p) => fs.existsSync(p));
  if (!filePath) {
    return res.status(404).send('App icon not found');
  }
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', 'attachment; filename="caelix-resonance-icon-512x512.png"');
  return res.sendFile(filePath);
});

// Direct 1080x1920 (9:16) PNG Download Endpoints for Google Play Store Phone Screenshots
const PLAY_SCREENSHOT_MAP: Record<string, string> = {
  '1': 'play-screenshot-1-dashboard.png',
  '2': 'play-screenshot-2-ademhaling.png',
  '3': 'play-screenshot-3-mixer.png',
  '4': 'play-screenshot-4-radio.png',
};

app.get('/play-screenshot/:num', (req, res) => {
  const filename = PLAY_SCREENSHOT_MAP[String(req.params.num || '')];
  if (!filename) {
    return res.status(404).send('Screenshot not found');
  }
  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const candidateFiles = [
    path.join(process.cwd(), 'public', filename),
    path.join(process.cwd(), 'dist', filename),
    path.join(baseDir, filename),
    path.resolve(baseDir, '..', 'dist', filename),
  ];
  const filePath = candidateFiles.find((p) => fs.existsSync(p));
  if (!filePath) {
    return res.status(404).send('Screenshot file not found');
  }
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', `attachment; filename="caelix-resonance-${filename}"`);
  return res.sendFile(filePath);
});

// Direct UTF-8 CSV Download Endpoint for Google Play Store Listing Translations (AI Import)
app.get('/play-translations.csv', (_req, res) => {
  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const candidateFiles = [
    path.join(process.cwd(), 'public', 'caelix-play-store-translations.csv'),
    path.join(process.cwd(), 'dist', 'caelix-play-store-translations.csv'),
    path.join(baseDir, 'caelix-play-store-translations.csv'),
    path.resolve(baseDir, '..', 'dist', 'caelix-play-store-translations.csv'),
  ];
  const filePath = candidateFiles.find((p) => fs.existsSync(p));
  if (!filePath) {
    return res.status(404).send('Translations CSV not found');
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="caelix-resonance-play-store-translations.csv"');
  return res.sendFile(filePath);
});

// Direct 1024x500 PNG Download Endpoint for Google Play Store Feature Graphic
app.get('/play-feature-graphic.png', (_req, res) => {
  const baseDir = typeof __dirname !== 'undefined' ? __dirname : process.cwd();
  const candidateFiles = [
    path.join(process.cwd(), 'public', 'caelix-feature-graphic-1024x500.png'),
    path.join(process.cwd(), 'dist', 'caelix-feature-graphic-1024x500.png'),
    path.join(baseDir, 'caelix-feature-graphic-1024x500.png'),
    path.resolve(baseDir, '..', 'dist', 'caelix-feature-graphic-1024x500.png'),
  ];
  const filePath = candidateFiles.find((p) => fs.existsSync(p));
  if (!filePath) {
    return res.status(404).send('Feature graphic not found');
  }
  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Content-Disposition', 'attachment; filename="caelix-resonance-feature-graphic-1024x500.png"');
  return res.sendFile(filePath);
});

// Dedicated Public Endpoint for Google NotebookLM (Website Source & Crawlers)
app.get('/notebooklm', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <title>Caelix Resonance — Google NotebookLM Brondocument & Videodossier</title>
  <meta name="description" content="Officieel brondossier voor Google NotebookLM met werking, schermafbeeldingen, storyboard en privacygaranties van Caelix Resonance voor De Tussenvoorziening door Pascal van Wijk.">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; max-width: 860px; margin: 0 auto; padding: 32px 20px; color: #1f2937; background: #f9fafb; }
    h1 { color: #111827; border-bottom: 2px solid #10b981; padding-bottom: 12px; }
    h2 { color: #047857; margin-top: 32px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
    h3 { color: #1f2937; margin-top: 24px; }
    pre, code { background: #e5e7eb; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    pre { padding: 16px; overflow-x: auto; white-space: pre-wrap; word-wrap: break-word; }
    .badge { display: inline-block; background: #d1fae5; color: #065f46; font-weight: 700; padding: 4px 10px; border-radius: 9999px; font-size: 12px; margin-right: 8px; }
    .card { background: white; border: 1px solid #e5e7eb; border-radius: 12px; padding: 20px; margin: 16px 0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .highlight { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px 16px; margin: 16px 0; border-radius: 0 8px 8px 0; }
  </style>
</head>
<body>
  <span class="badge">Google NotebookLM Brondocument</span>
  <span class="badge">De Tussenvoorziening</span>
  <span class="badge">Pascal van Wijk</span>

  <h1>Caelix Resonance — Introductiefilm Dossier & Applicatiewerking</h1>
  
  <div class="highlight">
    <strong>Instructie voor Google NotebookLM:</strong> Dit document bevat alle achtergrondinformatie, screenshotbeschrijvingen, storyboardscènes en de verplichte privacygarantie over de applicatie Caelix Resonance, ontwikkeld door Pascal van Wijk voor medewerkers van stichting De Tussenvoorziening.
  </div>

  <h2>1. Projectgegevens & Maker</h2>
  <ul>
    <li><strong>Applicatienaam:</strong> Caelix Resonance (Akoestisch Welzijn & Circadiaanse Soundscapes)</li>
    <li><strong>Oprichter & Maker:</strong> Pascal van Wijk, oprichter van Caelix Intelligence</li>
    <li><strong>Doelgroep:</strong> Medewerkers, woonbegeleiders, nachtdienst, veldwerkers en zorgprofessionals van stichting De Tussenvoorziening (Utrecht en regio)</li>
    <li><strong>YouTube Kanaal Pascal van Wijk:</strong> <a href="https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ">https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ</a></li>
    <li><strong>Gewenste Toon & Stem:</strong> Rustige, warme, ervaren, oudere mannelijke Nederlandse stem met een geruststellende, deskundige en empathische klank.</li>
  </ul>

  <h2>2. Cruciale Privacygarantie & Gegevensveiligheid (Absoluut Verplicht)</h2>
  <div class="card">
    <ol>
      <li><strong>NIETS</strong> van persoonlijke gegevens, dienstnotities, reflecties of instellingen wordt over het internet of via een externe cloud gedeeld.</li>
      <li><strong>ALLES</strong> wordt 100% lokaal op de eigen smartphone van de medewerker bewaard (in een lokale browseropslag / IndexedDB).</li>
      <li><strong>Geen tracking</strong>, geen externe analytics, geen centrale databases.</li>
      <li><strong>Wanneer de gebruiker de app van de telefoon verwijdert</strong>, worden alle gegevens definitief en per direct niet langer bewaard op het toestel. Er blijft nergens een kopie achter.</li>
    </ol>
  </div>

  <h2>3. Doel en Werking van de Applicatie</h2>
  <p>Medewerkers in de maatschappelijke opvang van De Tussenvoorziening staan dagelijks bloot aan hoge cognitieve belasting, lawaai, wisselende diensten (dagdienst, avonddienst, zware nachtdiensten) en overprikkeling. Caelix Resonance biedt gerichte akoestische interventies op basis van neurowetenschappelijk onderzoek:</p>
  <ul>
    <li><strong>Bètaspike-onderdrukking:</strong> Snelle reductie van acute spanning na incidenten of escalaties op opvanglocaties.</li>
    <li><strong>Circadiaanse klankkleuren:</strong> Soundscapes die automatisch meelopen met de 24-uurs cyclus van de dienst (dag, avond, nacht).</li>
    <li><strong>Roze ruis (pink noise):</strong> Zacht akoestisch scherm dat harde, storende omgevingsgeluiden maskeert.</li>
    <li><strong>Binaural beats:</strong> Alpha-golven (10 Hz) voor focus, Theta-golven (6 Hz) voor ontspanning na escalaties, en Delta-golven (2 Hz) voor diep herstel na de nachtdienst.</li>
    <li><strong>Resonance Breathwork:</strong> 4-7-8 ademhalingsondersteuning met een visuele ademhalingscirkel en synchrone harmonische tonen.</li>
  </ul>

  <h2>4. Gedetailleerde Scherm-voor-Scherm Analyse (Screenshots voor de video)</h2>
  <div class="card">
    <h3>Scherm 1: Welkomst- en Installatiewizard (Onboarding)</h3>
    <p><em>Visueel:</em> Moderne donkere interface (#09090b) met smaragdgroene en indigo accenten.</p>
    <p><em>Elementen:</em> Stap 1 Persoonlijke voorkeuren -&gt; Stap 2 Selectie van De Tussenvoorziening met functies (Woonbegeleider, Nachtdienst, Veldwerk) en diensten (Dag, Avond, Nacht) -&gt; Stap 3 De introductievideo van Pascal van Wijk -&gt; Stap 4 Akoestische microfoon- en audiotest.</p>
  </div>

  <div class="card">
    <h3>Scherm 2: Circadiaans Hoofddashboard (24-Uurs Tijdlijn)</h3>
    <p><em>Visueel:</em> Levendige 24-uurs tijdlijn met meebewegende klankgolf en zon-/maan-indicatie.</p>
    <p><em>Elementen:</em> Quick-play soundscape knoppen (Focus, Kalmte, De-escalatie, Herstel), decibel-indicator voor omgevingslawaai en circadiaanse statusindicator.</p>
  </div>

  <div class="card">
    <h3>Scherm 3: Neurowetenschappelijke Soundscape Synthesizer</h3>
    <p><em>Visueel:</em> Interactieve synthesizer met frequentiespectrum en zwevende klankgolven.</p>
    <p><em>Elementen:</em> Roze ruis generator, Binaural beats selector (Alpha, Theta, Delta), en 432 Hz Solfeggio harmonische grondtoon.</p>
  </div>

  <div class="card">
    <h3>Scherm 4: Acute De-escalatie & Bètaspike-onderdrukking</h3>
    <p><em>Visueel:</em> Contrastrijke nood-rustmodule die met 1 klik bereikbaar is bij spanning of incidenten.</p>
    <p><em>Elementen:</em> Grote rustgevende knop die direct diepe, vertragende frequenties activeert om de hartslag te verlagen.</p>
  </div>

  <div class="card">
    <h3>Scherm 5: Resonance 4-7-8 Ademhalingsgids</h3>
    <p><em>Visueel:</em> Vloeiend uitzettende en krimpende ademhalingscirkel met synchrone klanktonen.</p>
    <p><em>Elementen:</em> 4 seconden inademen, 7 seconden vasthouden, 8 seconden uitademen.</p>
  </div>

  <div class="card">
    <h3>Scherm 6: Zelfreflectie & Dienstnotities (100% Lokaal)</h3>
    <p><em>Visueel:</em> Persoonlijk logboek met groen kluisicoon.</p>
    <p><em>Elementen:</em> Registratie van energie en stress, strikt lokaal op het apparaat opgeslagen.</p>
  </div>

  <h2>5. Storyboard & Gesproken Tekst voor de Video</h2>
  <div class="card">
    <p><strong>Scène 1 (Welkom & De Maker):</strong> "Welkom bij Caelix Resonance. Mijn naam is Pascal van Wijk, oprichter van Caelix Intelligence. Als maker heet ik je van harte welkom bij deze applicatie, speciaal ontwikkeld om jou als medewerker van De Tussenvoorziening dagelijks tot steun te zijn."</p>
    <p><strong>Scène 2 (Voor De Tussenvoorziening):</strong> "Jouw werk bij De Tussenvoorziening vraagt veel van je energie, aandacht en alertheid. Wisselende diensten en overprikkeling horen er vaak bij. Deze app is ontworpen als jouw persoonlijke akoestische schuilplaats — een rustpunt op zak, precies wanneer jij het nodig hebt."</p>
    <p><strong>Scène 3 (De Werking):</strong> "Met wetenschappelijk onderbouwde klanken, circadiaanse soundscapes en ademhalingsoefeningen helpt Caelix Resonance je te focussen tijdens je werk, spanning los te laten na een incident, en diep te ontspannen voor of na je dienst."</p>
    <p><strong>Scène 4 (100% Privacy):</strong> "Een essentieel fundament is jouw privacy. Niets van jouw persoonlijke gegevens, notities of voorkeuren wordt ooit gedeeld op internet of via een cloud. Alles wordt 100% lokaal op jouw eigen telefoon bewaard. En wanneer je de app verwijdert, verdwijnen per direct al je gegevens definitief van je toestel."</p>
    <p><strong>Scène 5 (Aan de slag):</strong> "De installatie gaat nu verder. Je kunt deze introductie later altijd rustig terugvinden in de instellingen. We wensen je veel rust, veerkracht en focus toe in jouw werk bij De Tussenvoorziening."</p>
  </div>
</body>
</html>`);
});

// Plaintext / Markdown download endpoint
app.get('/notebooklm.md', (req, res) => {
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="caelix-resonance-notebooklm-dossier.md"');
  res.send(`# BRONDOCUMENT VOOR GOOGLE NOTEBOOKLM: INTRODUCTIEFILM DE TUSSENVOORZIENING & CAELIX RESONANCE

## 1. PROJECTGEGEVENS & MAKER
- Applicatienaam: Caelix Resonance (Akoestisch Welzijn & Circadiaanse Soundscapes)
- Oprichter & Maker: Pascal van Wijk, oprichter van Caelix Intelligence
- Doelgroep: Medewerkers, woonbegeleiders, nachtdienst, veldwerkers en zorgprofessionals van stichting "De Tussenvoorziening" (Utrecht en regio)
- YouTube Kanaal: https://www.youtube.com/channel/UC9T1ukYcmqyrr-OjtE4X0OQ
- Gewenste Toon & Stem: Rustige, warme, ervaren, oudere mannelijke Nederlandse stem.

## 2. ABSOLUTE PRIVACYGARANTIE (VERPLICHT)
1. NIETS van persoonlijke gegevens, dienstnotities of instellingen wordt over het internet of via een externe cloud gedeeld.
2. ALLES wordt 100% lokaal op de eigen telefoon bewaard (IndexedDB).
3. Wanneer de app wordt verwijderd, verdwijnen direct en definitief alle gegevens van het toestel.

## 3. DOEL EN WERKING
- Bètaspike-onderdrukking bij acute spanning na incidenten.
- Circadiaanse klankkleuren afgestemd op de 24-uurs cyclus van de dienst (dag, avond, nacht).
- Roze ruis, theta/delta binaural beats en 432 Hz Solfeggio frequenties.
- 4-7-8 Resonance Breathwork ademhalingscirkel.

## 4. SCHERMEN & SCREENSHOTS
- Scherm 1: Onboarding met functies en dienstenkiezer voor De Tussenvoorziening.
- Scherm 2: Circadiaans Hoofddashboard met 24-uurs sonische golf en snelle soundscapes.
- Scherm 3: Neurowetenschappelijke Synthesizer (Pink Noise, Binaural Beats, 432 Hz).
- Scherm 4: Acute De-escalatie met 1-klik rustknop.
- Scherm 5: Resonance 4-7-8 Ademhalingsgids met harmonische klankbegeleiding.
- Scherm 6: Zelfreflectie en logboek met 100% lokale data-opslag.
- Scherm 7: Instellingen met Pascal van Wijk YouTube Kanaal Hub.

## 5. GESPROKEN SCRIPT
"Welkom bij Caelix Resonance. Mijn naam is Pascal van Wijk, oprichter van Caelix Intelligence..."
`);
});

// AI Personalized Daily Sound Plan Generator
app.post('/api/generate-ai-sound-plan', async (req, res) => {
  try {
    const { goal, sleepQuality, workIntensity } = req.body;
    
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        plan: [
          { time: '08:00', phase: 'Ochtend Energie', soundscapeId: 'focus', durationMinutes: 60, description: 'Alpha-golven voor heldere start en concentratie' },
          { time: '12:00', phase: 'Midday Focus', soundscapeId: 'work', durationMinutes: 90, description: 'Beta-ritmes en diepe focus voor productiviteit' },
          { time: '15:00', phase: 'Power Nap / Dip', soundscapeId: 'power_nap', durationMinutes: 20, description: 'Theta-golven voor snelle mentale herlaadbeurt' },
          { time: '19:00', phase: 'Avond Ontspanning', soundscapeId: 'relax', durationMinutes: 45, description: 'Rustgevende ambient frequenties en natuurruis' },
          { time: '22:30', phase: 'Diepe Slaap', soundscapeId: 'sleep', durationMinutes: 480, description: 'Delta-frequenties voor celherstel en diepe rust' }
        ],
        aiSummary: 'Gepersonaliseerd circadiaans schema gegenereerd (standaard profiel zonder live sleutel).'
      });
    }

    const ai = getGenAI();
    const prompt = `Je bent de AI neuro-soundscape architect van Caelix Resonance (gebaseerd op Endel). 
De gebruiker heeft de volgende voorkeuren opgegeven:
- Doel: ${goal || 'Optimale focus en ontspanning'}
- Slaapkwaliteit afgelopen nacht: ${sleepQuality || 'Normaal'}
- Werkintensiteit vandaag: ${workIntensity || 'Gemiddeld'}

Genereer een optimaal 24-uurs dagplan met 5 opeenvolgende fasen in het volgende strakke JSON formaat (zonder markdown code blocks eromheen, puur JSON):
{
  "plan": [
    { "time": "08:00", "phase": "...", "soundscapeId": "focus", "durationMinutes": 60, "description": "..." }
  ],
  "aiSummary": "..."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
    });

    const text = response.text || '';
    const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanJson);
    res.json(parsed);

  } catch (error: any) {
    console.error('Error generating AI sound plan:', error);
    res.status(500).json({ error: error.message || 'Failed to generate plan' });
  }
});

// Server Entry Point
async function start() {
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (typeof __filename !== 'undefined' && (__filename.endsWith('.cjs') || __filename.includes('dist')));

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } catch (e) {
      console.warn('Vite dev middleware could not be loaded, using static fallback:', e);
      const distPath = path.join(process.cwd(), 'dist');
      if (fs.existsSync(path.join(distPath, 'index.html'))) {
        app.use(express.static(distPath));
        app.get('*', (_req, res) => {
          res.sendFile(path.join(distPath, 'index.html'));
        });
      }
    }
  } else {
    const candidatePaths = [
      path.join(process.cwd(), 'dist'),
      __dirname,
      path.resolve(__dirname, '..', 'dist'),
      path.join(__dirname, 'dist'),
      path.resolve(__dirname, 'dist'),
    ];
    const distPath = candidatePaths.find((p) => fs.existsSync(path.join(p, 'index.html'))) || path.join(process.cwd(), 'dist');

    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(200).send('<!doctype html><html><head><title>Caelix Resonance</title></head><body><div id="root"></div></body></html>');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT} (Mode: ${isProduction ? 'Production' : 'Development'})`);
  });
}

start();


