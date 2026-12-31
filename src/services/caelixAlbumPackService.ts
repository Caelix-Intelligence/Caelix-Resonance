/**
 * CaelixAlbumPackService
 * 
 * Manages Caelix's Modular Dynamic Sound Architecture & Generative Audio Packs.
 * Self-contained in-app acoustic stem mapping and Web Audio buffer decoding:
 * 1. Metadata and feature pack registry for all Caelix Resonance albums
 * 2. Manifest parser and multi-track stem mapping
 * 3. In-memory Web Audio buffer cache for high-fidelity audio banks
 * 4. Micro-tuned circadian soundscapes
 */

export interface CaelixAlbumPack {
  id: string;
  name: string;
  artist?: string;
  category: 'relax' | 'focus' | 'sleep' | 'activity' | 'ambient';
  description: string;
  sizeMB: number;
  hasManifest: boolean;
  hasOpusAudio: boolean;
  midiCount: number;
  modeLottieFile: string;
  modeLottieTapFile?: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface CaelixAssetEntry {
  id: string;
  kind: string;
  path: string;
  sha?: string;
  singleSounds?: Array<{
    id: string;
    path: string[];
  }>;
}

export interface CaelixManifest {
  modeName: string;
  buildDate?: string;
  bankBuildId?: string;
  dataCommit?: string;
  assets: CaelixAssetEntry[];
}

export const CAELIX_ALBUM_PACKS: CaelixAlbumPack[] = [
  {
    id: 'relax_basic_album',
    name: 'Caelix Relax Core',
    artist: 'Caelix Acoustic Intelligence Lab',
    category: 'relax',
    description: 'De toonaangevende ontspanningssoundscape met kalmerende alfa- en thetagolven, akoestische piano en zachte waterstems.',
    sizeMB: 80.8,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_relax.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#1B2E3D', secondary: '#254359', accent: '#386383' },
  },
  {
    id: 'focus_basic_album',
    name: 'Caelix Focus Dynamic',
    artist: 'Caelix Neuro Research Unit',
    category: 'focus',
    description: 'Neuro-akoestische bèta-golven en strakke ritmische percussie ontworpen om langdurige concentratie vast te houden.',
    sizeMB: 104.2,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_focus.json',
    modeLottieTapFile: '/caelix/lottie/mode_focus_tap.json',
    colorScheme: { primary: '#28241D', secondary: '#3F392F', accent: '#625949' },
  },
  {
    id: 'sleep_basic_album',
    name: 'Caelix Sleep Sanctuary',
    artist: 'Caelix Somnology Lab',
    category: 'sleep',
    description: 'Subsonische resonanties en trage deltagolven die een diepe, herstellende nachtrust initiëren.',
    sizeMB: 84.1,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_sleep.json',
    modeLottieTapFile: '/caelix/lottie/mode_sleep_tap.json',
    colorScheme: { primary: '#1A1829', secondary: '#26243D', accent: '#3F3B66' },
  },
  {
    id: 'activity_basic_album',
    name: 'Caelix Vitality & Flow',
    artist: 'Caelix Biometrics Studio',
    category: 'activity',
    description: 'Dynamisch aanpasbaar ritme dat synchroon loopt met je stappencadans en cardio-activiteit.',
    sizeMB: 62.4,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_activity.json',
    modeLottieTapFile: '/caelix/lottie/mode_activity_tap.json',
    colorScheme: { primary: '#2B1A1E', secondary: '#43292F', accent: '#693F49' },
  },
  {
    id: 'wind_down',
    name: 'Caelix Evening Wind Down',
    artist: 'Caelix Ambient Research',
    category: 'relax',
    description: 'Circadiane avondovergang: verlaagt geleidelijk de frequentie van bèta naar zachte alfagolven.',
    sizeMB: 7.9,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_relax.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#1F2A38', secondary: '#304257', accent: '#46607E' },
  },
  {
    id: 'asmr',
    name: 'Caelix True ASMR Scenarios',
    artist: 'Caelix Acoustic Studio',
    category: 'relax',
    description: 'Binaurale micro-texturen en fluisterzachte frictieklanken voor fysieke tintelingen en rust.',
    sizeMB: 20.1,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_relax.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#38222F', secondary: '#543346', accent: '#784763' },
  },
  {
    id: 'binaural',
    name: 'Caelix Pure Binaural Entrainment',
    artist: 'Caelix Neuro Lab',
    category: 'relax',
    description: 'Zuivere hersengolf-afstemming via wiskundig berekende faseverschuivingen tussen het linker- en rechteroor.',
    sizeMB: 3.0,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_calming_frequencies.json',
    modeLottieTapFile: '/caelix/lottie/mode_calming_frequencies_tap.json',
    colorScheme: { primary: '#16283B', secondary: '#233F5D', accent: '#37608B' },
  },
  {
    id: 'brain_massage',
    name: 'Caelix 8D Brain Massage',
    artist: 'Caelix Spatial Audio',
    category: 'relax',
    description: 'Ronddraaiende 8D-geluidslagen die zachtjes om het hoofd cirkelen om vastzittende cognitieve spanning te masseren.',
    sizeMB: 7.7,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_eightd_voice.json',
    modeLottieTapFile: '/caelix/lottie/mode_eightd_voice_tap.json',
    colorScheme: { primary: '#261C33', secondary: '#3E2E52', accent: '#5E447C' },
  },
  {
    id: 'creativity',
    name: 'Caelix Creativity Theta Flow',
    artist: 'Caelix Innovation Lab',
    category: 'focus',
    description: 'Speelse, open thetagolven die associatief denken stimuleren voor ontwerpers, schrijvers en conceptontwikkelaars.',
    sizeMB: 5.5,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/scenario_create.json',
    modeLottieTapFile: '/caelix/lottie/mode_focus_tap.json',
    colorScheme: { primary: '#33291F', secondary: '#4E3E2E', accent: '#725C44' },
  },
  {
    id: 'intimacy',
    name: 'Caelix Intimacy & Harmonie',
    artist: 'Caelix Wellness Team',
    category: 'relax',
    description: 'Warme organische akoestische frequenties die ontspanning bevorderen en een veilige omgeving scheppen.',
    sizeMB: 4.8,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/mode_relax.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#3B1E28', secondary: '#572E3C', accent: '#7F4558' },
  },
  {
    id: 'meditation',
    name: 'Caelix Zen Mindfulness',
    artist: 'Caelix Contemplation Lab',
    category: 'relax',
    description: 'Statische lage resonanties gecombineerd met wijdse harmonische boventonen voor diepe meditatiesessies.',
    sizeMB: 9.3,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/scenario_meditate.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#1B2E28', secondary: '#29453C', accent: '#3C6659' },
  },
  {
    id: 'nature_ambient',
    name: 'Caelix Forest & Rain Biosphere',
    artist: 'Caelix Bio-Acoustics',
    category: 'ambient',
    description: 'Natuurlijke biosfeerklanken, zachte neerslag en bladerruis ter ondersteuning van aarding en herstel.',
    sizeMB: 15.6,
    hasManifest: true,
    hasOpusAudio: true,
    midiCount: 0,
    modeLottieFile: '/caelix/lottie/scenario_commute.json',
    modeLottieTapFile: '/caelix/lottie/mode_relax_tap.json',
    colorScheme: { primary: '#1F291B', secondary: '#303E2B', accent: '#465B40' },
  },
];

export class CaelixAlbumPackService {
  private audioBufferCache: Map<string, AudioBuffer> = new Map();
  private manifestCache: Map<string, CaelixManifest> = new Map();
  private activeLoadings: Map<string, Promise<AudioBuffer | null>> = new Map();

  public getAlbums(): CaelixAlbumPack[] {
    return CAELIX_ALBUM_PACKS;
  }

  public getAlbumById(id: string): CaelixAlbumPack | undefined {
    return CAELIX_ALBUM_PACKS.find((a) => a.id === id);
  }

  public async getManifest(albumId: string): Promise<CaelixManifest | null> {
    if (this.manifestCache.has(albumId)) {
      return this.manifestCache.get(albumId)!;
    }
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}caelix/albums/${albumId}/manifest.json`);
      if (!res.ok) return null;
      const data: CaelixManifest = await res.json();
      this.manifestCache.set(albumId, data);
      return data;
    } catch (e) {
      console.warn(`Could not load manifest for album ${albumId}:`, e);
      return null;
    }
  }

  public async loadAudioBuffer(albumId: string, ctx: AudioContext): Promise<AudioBuffer | null> {
    if (this.audioBufferCache.has(albumId)) {
      return this.audioBufferCache.get(albumId)!;
    }

    if (this.activeLoadings.has(albumId)) {
      return this.activeLoadings.get(albumId)!;
    }

    const loadPromise = (async () => {
      try {
        const url = `${import.meta.env.BASE_URL}caelix/albums/${albumId}/audio/assets2.opus`;
        const res = await fetch(url);
        if (!res.ok) {
          console.warn(`Stem file not found for ${albumId}`);
          return null;
        }

        const arrayBuffer = await res.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        this.audioBufferCache.set(albumId, audioBuffer);
        return audioBuffer;
      } catch (err) {
        console.warn(`Failed to decode audio buffer for album ${albumId}:`, err);
        return null;
      } finally {
        this.activeLoadings.delete(albumId);
      }
    })();

    this.activeLoadings.set(albumId, loadPromise);
    return loadPromise;
  }

  public getCachedBuffer(albumId: string): AudioBuffer | null {
    return this.audioBufferCache.get(albumId) || null;
  }
}

export const caelixAlbumPackService = new CaelixAlbumPackService();

// Aliases for transition
export const endelAlbumPackService = caelixAlbumPackService;
export const ENDEL_ALBUM_PACKS = CAELIX_ALBUM_PACKS;
export type EndelAlbumPack = CaelixAlbumPack;
export type EndelManifest = CaelixManifest;
