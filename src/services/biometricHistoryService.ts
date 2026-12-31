export interface BiometricLogEntry {
  id: string;
  timestamp: number;
  timeLabel: string;
  heartRate: number; // BPM (e.g. 62 - 110)
  movementScore: number; // 0 - 100
  motionState: 'stationary' | 'sitting' | 'walking' | 'running';
  stepCadence: number; // steps/min
  soundscapeId: string;
  soundscapeName: string;
  soundscapeFrequencyHz: number;
  binauralType: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  shift: 'dagdienst' | 'avonddienst' | 'nachtdienst' | 'ambulant';
  contextNote: string;
  isCalmingSoundscape: boolean;
}

const STORAGE_KEY = 'caelix_biometric_soundscape_history_v2';

// 1. Politie & Handhaving Seed Data
export const POLICE_SEED_DATA: BiometricLogEntry[] = [
  {
    id: 'pol-log-1',
    timestamp: Date.now() - 7.5 * 3600 * 1000,
    timeLabel: '08:30',
    heartRate: 78,
    movementScore: 20,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'focus',
    soundscapeName: 'Focus / Ochtendbriefing',
    soundscapeFrequencyHz: 18,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Briefing noodhulp, incidentenoverzicht & taakverdeling',
    isCalmingSoundscape: false,
  },
  {
    id: 'pol-log-2',
    timestamp: Date.now() - 6.75 * 3600 * 1000,
    timeLabel: '09:15',
    heartRate: 88,
    movementScore: 55,
    motionState: 'walking',
    stepCadence: 78,
    soundscapeId: 'clear_wave',
    soundscapeName: 'Surveillance / Alertheid',
    soundscapeFrequencyHz: 14,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Surveillanceronde en gebiedscontrole centrum',
    isCalmingSoundscape: false,
  },
  {
    id: 'pol-log-3',
    timestamp: Date.now() - 6.0 * 3600 * 1000,
    timeLabel: '10:00',
    heartRate: 98,
    movementScore: 68,
    motionState: 'running',
    stepCadence: 130,
    soundscapeId: 'recovery',
    soundscapeName: 'Adrenaline Cooldown / P1 Melding',
    soundscapeFrequencyHz: 5.0,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Prioriteit 1 spoedmelding en aanhouding met fysiek verzet',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-4',
    timestamp: Date.now() - 5.5 * 3600 * 1000,
    timeLabel: '10:30',
    heartRate: 72,
    movementScore: 18,
    motionState: 'stationary',
    stepCadence: 0,
    soundscapeId: 'recovery',
    soundscapeName: 'Adrenaline Cooldown / P1 Melding',
    soundscapeFrequencyHz: 5.0,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Adrenaline-decompressie in dienstvoertuig; hartslag genormaliseerd (-26 BPM)',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-5',
    timestamp: Date.now() - 4.75 * 3600 * 1000,
    timeLabel: '11:15',
    heartRate: 74,
    movementScore: 12,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'focus',
    soundscapeName: 'Focus / Proces-Verbaal & Meos',
    soundscapeFrequencyHz: 18,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Juridische uitwerking van aanhouding en getuigenverhoor',
    isCalmingSoundscape: false,
  },
  {
    id: 'pol-log-6',
    timestamp: Date.now() - 3.75 * 3600 * 1000,
    timeLabel: '12:15',
    heartRate: 69,
    movementScore: 25,
    motionState: 'walking',
    stepCadence: 45,
    soundscapeId: 'rainy_walk',
    soundscapeName: 'Pauze & Akoestische Rust',
    soundscapeFrequencyHz: 8,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Wandeling en lunchpauze buiten het politiebureau',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-7',
    timestamp: Date.now() - 3.0 * 3600 * 1000,
    timeLabel: '13:00',
    heartRate: 75,
    movementScore: 40,
    motionState: 'walking',
    stepCadence: 60,
    soundscapeId: 'study',
    soundscapeName: 'Surveillance & Alertheid',
    soundscapeFrequencyHz: 40,
    binauralType: 'gamma',
    shift: 'dagdienst',
    contextNote: 'Verkeershandhaving en snelle visuele focus',
    isCalmingSoundscape: false,
  },
  {
    id: 'pol-log-8',
    timestamp: Date.now() - 2.0 * 3600 * 1000,
    timeLabel: '14:00',
    heartRate: 95,
    movementScore: 45,
    motionState: 'walking',
    stepCadence: 65,
    soundscapeId: 'breathing_pacer',
    soundscapeName: '5-Min Micro-Aarding / Pacer',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Acute spanning na heftig verkeersongeval met beknelling',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-9',
    timestamp: Date.now() - 1.5 * 3600 * 1000,
    timeLabel: '14:30',
    heartRate: 68,
    movementScore: 10,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'breathing_pacer',
    soundscapeName: '5-Min Micro-Aarding / Pacer',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: '4-7-8 adembegeleiding activeert parasympathicus (-27 BPM)',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-10',
    timestamp: Date.now() - 0.75 * 3600 * 1000,
    timeLabel: '15:15',
    heartRate: 70,
    movementScore: 15,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'relax',
    soundscapeName: 'Debriefing & Nabespreking',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Gestructureerde debriefing en collegiale ondersteuning met team',
    isCalmingSoundscape: true,
  },
  {
    id: 'pol-log-11',
    timestamp: Date.now() - 0.2 * 3600 * 1000,
    timeLabel: '15:50',
    heartRate: 64,
    movementScore: 12,
    motionState: 'stationary',
    stepCadence: 0,
    soundscapeId: 'hibernation',
    soundscapeName: 'Transitierit naar Huis',
    soundscapeFrequencyHz: 5.5,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Overdracht afgerond; mentale overgang van politiedienst naar privé',
    isCalmingSoundscape: true,
  },
];

// 2. Algemene Organisatie & ZZP Seed Data
export const GENERAL_SEED_DATA: BiometricLogEntry[] = [
  {
    id: 'gen-log-1',
    timestamp: Date.now() - 7.5 * 3600 * 1000,
    timeLabel: '08:30',
    heartRate: 76,
    movementScore: 15,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'focus',
    soundscapeName: 'Focus / Dagplanning',
    soundscapeFrequencyHz: 16,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Dagstart, prioriteiten stellen en e-mail inbox clearing',
    isCalmingSoundscape: false,
  },
  {
    id: 'gen-log-2',
    timestamp: Date.now() - 6.0 * 3600 * 1000,
    timeLabel: '10:00',
    heartRate: 92,
    movementScore: 25,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'relax',
    soundscapeName: 'Acute Ontspanning / Decompressie',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Piekbelasting tijdens deadline-overleg geneutraliseerd',
    isCalmingSoundscape: true,
  },
  {
    id: 'gen-log-3',
    timestamp: Date.now() - 5.5 * 3600 * 1000,
    timeLabel: '10:30',
    heartRate: 70,
    movementScore: 10,
    motionState: 'stationary',
    stepCadence: 0,
    soundscapeId: 'relax',
    soundscapeName: 'Acute Ontspanning / Decompressie',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Mentale rust hersteld (-22 BPM)',
    isCalmingSoundscape: true,
  },
  {
    id: 'gen-log-4',
    timestamp: Date.now() - 4.0 * 3600 * 1000,
    timeLabel: '12:00',
    heartRate: 68,
    movementScore: 50,
    motionState: 'walking',
    stepCadence: 80,
    soundscapeId: 'recovery',
    soundscapeName: 'Pauze & Buiten Aarding',
    soundscapeFrequencyHz: 7.83,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Korte lunchwandeling met akoestische aarding',
    isCalmingSoundscape: true,
  },
  {
    id: 'gen-log-5',
    timestamp: Date.now() - 2.0 * 3600 * 1000,
    timeLabel: '14:00',
    heartRate: 85,
    movementScore: 18,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'clear_wave',
    soundscapeName: 'Middagdip Reset',
    soundscapeFrequencyHz: 14,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Cognitieve verfrissing en focus op complexe data',
    isCalmingSoundscape: false,
  },
  {
    id: 'gen-log-6',
    timestamp: Date.now() - 0.5 * 3600 * 1000,
    timeLabel: '15:30',
    heartRate: 66,
    movementScore: 12,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'hibernation',
    soundscapeName: 'Werk-Privé Decharge',
    soundscapeFrequencyHz: 5.5,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Werkdag afgerond en ontspanning ingezet',
    isCalmingSoundscape: true,
  },
];

// 3. De Tussenvoorziening Seed Data
export const TV_SEED_DATA: BiometricLogEntry[] = [
  {
    id: 'tv-log-1',
    timestamp: Date.now() - 7.5 * 3600 * 1000,
    timeLabel: '08:30',
    heartRate: 78,
    movementScore: 22,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'focus',
    soundscapeName: 'Focus / Ochtendoverdracht',
    soundscapeFrequencyHz: 18,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Overdracht nacht naar dagdienst & taakverdeling',
    isCalmingSoundscape: false,
  },
  {
    id: 'tv-log-2',
    timestamp: Date.now() - 6.75 * 3600 * 1000,
    timeLabel: '09:15',
    heartRate: 88,
    movementScore: 52,
    motionState: 'walking',
    stepCadence: 74,
    soundscapeId: 'relax',
    soundscapeName: 'Acute De-escalatie / Relax',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Inloop huiskamer open; onrust bij koffiecorner',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-3',
    timestamp: Date.now() - 6.0 * 3600 * 1000,
    timeLabel: '10:00',
    heartRate: 98,
    movementScore: 40,
    motionState: 'walking',
    stepCadence: 65,
    soundscapeId: 'relax',
    soundscapeName: 'Acute De-escalatie / Relax',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Spanningsopbouw balie opgelost met kalme presentie',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-4',
    timestamp: Date.now() - 5.5 * 3600 * 1000,
    timeLabel: '10:30',
    heartRate: 74,
    movementScore: 25,
    motionState: 'stationary',
    stepCadence: 0,
    soundscapeId: 'relax',
    soundscapeName: 'Acute De-escalatie / Relax',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Sfeer hersteld in huiskamer; rust keert terug (-24 BPM)',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-5',
    timestamp: Date.now() - 4.75 * 3600 * 1000,
    timeLabel: '11:15',
    heartRate: 104,
    movementScore: 82,
    motionState: 'walking',
    stepCadence: 108,
    soundscapeId: 'move',
    soundscapeName: 'Move / Cadence Walk',
    soundscapeFrequencyHz: 14,
    binauralType: 'beta',
    shift: 'ambulant',
    contextNote: 'Ambulante ronde op de fiets/benenwagen Utrecht centrum',
    isCalmingSoundscape: false,
  },
  {
    id: 'tv-log-6',
    timestamp: Date.now() - 3.75 * 3600 * 1000,
    timeLabel: '12:15',
    heartRate: 72,
    movementScore: 14,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'rainy_walk',
    soundscapeName: 'Rustig Keukentafelgesprek',
    soundscapeFrequencyHz: 8,
    binauralType: 'alpha',
    shift: 'ambulant',
    contextNote: '1-op-1 huisbezoek; cliënt gespannen over post, sfeer zacht gehouden',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-7',
    timestamp: Date.now() - 3.0 * 3600 * 1000,
    timeLabel: '13:00',
    heartRate: 68,
    movementScore: 10,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'focus',
    soundscapeName: 'Focus / ECD Rapportage',
    soundscapeFrequencyHz: 16,
    binauralType: 'beta',
    shift: 'dagdienst',
    contextNote: 'Dossier bijwerken en actiepunten afvinken op kantoor',
    isCalmingSoundscape: false,
  },
  {
    id: 'tv-log-8',
    timestamp: Date.now() - 2.0 * 3600 * 1000,
    timeLabel: '14:00',
    heartRate: 94,
    movementScore: 35,
    motionState: 'walking',
    stepCadence: 58,
    soundscapeId: 'breathing_pacer',
    soundscapeName: '5-Min Micro-Aarding / Pacer',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Acute stress na intensief telefoongesprek met ketenpartner',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-9',
    timestamp: Date.now() - 1.5 * 3600 * 1000,
    timeLabel: '14:30',
    heartRate: 67,
    movementScore: 12,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'breathing_pacer',
    soundscapeName: '5-Min Micro-Aarding / Pacer',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Parasympathische ontspanning bereikt via 4-7-8 ritme (-27 BPM)',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-10',
    timestamp: Date.now() - 0.75 * 3600 * 1000,
    timeLabel: '15:15',
    heartRate: 70,
    movementScore: 18,
    motionState: 'sitting',
    stepCadence: 0,
    soundscapeId: 'recovery',
    soundscapeName: 'Recovery / Herstel',
    soundscapeFrequencyHz: 6,
    binauralType: 'theta',
    shift: 'dagdienst',
    contextNote: 'Middag overdracht & reflectie met collega',
    isCalmingSoundscape: true,
  },
  {
    id: 'tv-log-11',
    timestamp: Date.now() - 0.2 * 3600 * 1000,
    timeLabel: '15:50',
    heartRate: 65,
    movementScore: 15,
    motionState: 'stationary',
    stepCadence: 0,
    soundscapeId: 'relax',
    soundscapeName: 'Relax / Decompressie',
    soundscapeFrequencyHz: 10,
    binauralType: 'alpha',
    shift: 'dagdienst',
    contextNote: 'Dienst afronding in harmonie',
    isCalmingSoundscape: true,
  },
];

export function getSeedDataForSector(sector?: string, isTvUser?: boolean): BiometricLogEntry[] {
  if (sector === 'emergency_police') {
    return POLICE_SEED_DATA;
  }
  if (isTvUser || sector === 'care_social') {
    return TV_SEED_DATA;
  }
  return GENERAL_SEED_DATA;
}

type BiometricHistoryListener = (entries: BiometricLogEntry[]) => void;

class BiometricHistoryService {
  private listeners: Set<BiometricHistoryListener> = new Set();
  private cache: BiometricLogEntry[] | null = null;

  private load(sector?: string, isTvUser?: boolean): BiometricLogEntry[] {
    if (this.cache) return this.cache;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.cache = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    this.cache = [...getSeedDataForSector(sector, isTvUser)];
    this.save(this.cache);
    return this.cache;
  }

  private save(entries: BiometricLogEntry[]) {
    this.cache = entries;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
    this.notify();
  }

  private notify() {
    const data = this.load();
    this.listeners.forEach((l) => l(data));
  }

  public getHistory(sector?: string, isTvUser?: boolean): BiometricLogEntry[] {
    return this.load(sector, isTvUser);
  }

  public addSnapshot(
    heartRate: number,
    motionState: 'stationary' | 'sitting' | 'walking' | 'running',
    stepCadence: number,
    soundscapeId: string,
    soundscapeName: string,
    soundscapeFrequencyHz: number,
    binauralType: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma',
    shift: 'dagdienst' | 'avonddienst' | 'nachtdienst' | 'ambulant' = 'dagdienst',
    note?: string
  ): BiometricLogEntry {
    const history = this.load();
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Calculate movement score (0 - 100)
    let movementScore = 15;
    if (motionState === 'running') movementScore = 90;
    else if (motionState === 'walking') movementScore = Math.min(85, Math.max(35, stepCadence));
    else if (motionState === 'sitting') movementScore = 10;
    else movementScore = 5;

    const isCalming = ['relax', 'breathing_pacer', 'recovery', 'rainy_walk', 'sleep', 'power_nap'].includes(
      soundscapeId
    );

    const newEntry: BiometricLogEntry = {
      id: `bio-log-${Date.now()}`,
      timestamp: Date.now(),
      timeLabel,
      heartRate: Math.round(heartRate),
      movementScore: Math.round(movementScore),
      motionState,
      stepCadence,
      soundscapeId,
      soundscapeName,
      soundscapeFrequencyHz,
      binauralType,
      shift,
      contextNote: note || (isCalming ? 'Akoestische interventie actief' : 'Regulier dagritme'),
      isCalmingSoundscape: isCalming,
    };

    // Keep last 60 entries max
    const updated = [...history, newEntry].slice(-60);
    this.save(updated);
    return newEntry;
  }

  public resetToDefault(sector?: string, isTvUser?: boolean) {
    this.save([...getSeedDataForSector(sector, isTvUser)]);
  }

  public clearHistory() {
    this.save([]);
  }

  public subscribe(listener: BiometricHistoryListener): () => void {
    this.listeners.add(listener);
    listener(this.load());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStats() {
    const data = this.load();
    if (data.length === 0) {
      return {
        avgHrCalming: 0,
        avgHrActive: 0,
        bpmReduction: 0,
        totalEntries: 0,
        peakBpm: 0,
        lowestBpm: 0,
      };
    }

    const calmingEntries = data.filter((d) => d.isCalmingSoundscape);
    const nonCalmingEntries = data.filter((d) => !d.isCalmingSoundscape);

    const avgHrCalming =
      calmingEntries.length > 0
        ? Math.round(calmingEntries.reduce((acc, c) => acc + c.heartRate, 0) / calmingEntries.length)
        : 70;

    const avgHrActive =
      nonCalmingEntries.length > 0
        ? Math.round(nonCalmingEntries.reduce((acc, c) => acc + c.heartRate, 0) / nonCalmingEntries.length)
        : 86;

    const allHr = data.map((d) => d.heartRate);
    const peakBpm = Math.max(...allHr);
    const lowestBpm = Math.min(...allHr);
    const bpmReduction = Math.max(0, avgHrActive - avgHrCalming);

    return {
      avgHrCalming,
      avgHrActive,
      bpmReduction,
      totalEntries: data.length,
      peakBpm,
      lowestBpm,
    };
  }
}

export const biometricHistoryService = new BiometricHistoryService();
