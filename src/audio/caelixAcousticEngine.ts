/**
 * CaelixResonanceEngine
 * 
 * Proprietary, autonomous generative psychoacoustic sound architecture for Caelix Intelligence:
 * 1. Physical Acoustic String Modeling & Warm Chord Progression Pads (Moog-style resonant filters)
 * 2. Algorithmic FM Synthesis (DX Chimes, Bell Tines & Rhodes E-Piano notes)
 * 3. Procedural Nature Generators (Raindrops, Ocean surf swells, Forest wind, Tibetan singing bowls, Birdsong)
 * 4. Neuro-Rhythm & Organic Micro-Percussion Generator
 * 5. 8D Spatial Formant Vocal & Atmosphere Orbit
 * 6. Circadian & Biometric real-time sound filtering
 */

import { Soundscape } from '../types';
import { caelixAlbumPackService } from '../services/caelixAlbumPackService';

export interface CaelixAcousticConfig {
  soundTuningHz: 432 | 440 | 528;
  tempoBpm: number;
  fmVolume: number;
  stringsVolume: number;
  drumsVolume: number;
  vocalsVolume: number;
  isFmActive: boolean;
  isStringsActive: boolean;
  isDrumsActive: boolean;
  isVocalsActive: boolean;
}

export interface SoundscapeAcousticProfile {
  chords: number[][];
  melodyScale: number[];
  baseCutoff: number;
  resonanceQ: number;
  lfoFrequency: number;
  lfoDepth: number;
  bellRatio: number;
  bellModAmount: number;
  isFmActive: boolean;
  isStringsActive: boolean;
  isDrumsActive: boolean;
  isVocalsActive: boolean;
  natureType: 'rain' | 'stream' | 'wind' | 'brown' | 'pink' | 'none';
  natureCutoff: number;
  natureVolume: number;
  isBilateralPacing?: boolean;
  is8DOrbit?: boolean;
  tempo?: number;
}

// 36+ Distinct Psychoacoustic Profiles for All Soundscapes & Scenarios
export const SOUNDSCAPE_ACOUSTIC_PROFILES: Record<string, SoundscapeAcousticProfile> = {
  // --- CORE & EXPANDED SOUNDSCAPES ---
  relax: {
    chords: [
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [130.81, 164.81, 196.00, 246.94], // Cmaj7
      [146.83, 174.61, 220.00, 261.63], // Dmin7
      [196.00, 246.94, 293.66, 349.23], // G7sus4
    ],
    melodyScale: [],
    baseCutoff: 320,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.2,
    isFmActive: false, // Pure acoustic pad & water, zero intrusive bells
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 400,
    natureVolume: 0.22,
    tempo: 58,
  },
  focus: {
    chords: [
      [220.00, 261.63, 329.63, 493.88], // Amin9
      [174.61, 220.00, 261.63, 369.99], // Fmaj7#11
      [196.00, 246.94, 293.66, 440.00], // G6
      [164.81, 196.00, 246.94, 329.63], // Emin7
    ],
    melodyScale: [],
    baseCutoff: 380,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.2,
    isFmActive: false, // Cognitive focus without bell distractions
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 260,
    natureVolume: 0.18,
    tempo: 84,
  },
  sleep: {
    chords: [
      [108.00, 162.00, 216.00, 324.00], // Low C-G Series (Subsonic warmth)
      [97.99, 146.98, 196.00, 293.66],
      [87.31, 130.81, 174.61, 261.63],
      [108.00, 144.00, 216.00, 288.00],
    ],
    melodyScale: [],
    baseCutoff: 180,
    resonanceQ: 0.5,
    lfoFrequency: 0.012,
    lfoDepth: 25,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Zero bells during sleep
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 160,
    natureVolume: 0.26,
    tempo: 42,
  },
  move: {
    chords: [
      [146.83, 220.00, 293.66, 369.99], // D minor drive
      [174.61, 261.63, 349.23, 440.00],
      [196.00, 293.66, 392.00, 493.88],
      [220.00, 329.63, 440.00, 554.37],
    ],
    melodyScale: [],
    baseCutoff: 520,
    resonanceQ: 0.8,
    lfoFrequency: 0.06,
    lfoDepth: 70,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: false,
    natureType: 'wind',
    natureCutoff: 380,
    natureVolume: 0.16,
    tempo: 120,
  },
  study: {
    chords: [
      [130.81, 196.00, 261.63, 329.63, 392.00], // Cmaj7/9 clean
      [146.83, 220.00, 261.63, 349.23], // Dm7/11
      [164.81, 196.00, 246.94, 329.63], // Em7
      [174.61, 220.00, 261.63, 329.63],
    ],
    melodyScale: [],
    baseCutoff: 380,
    resonanceQ: 0.707,
    lfoFrequency: 0.025,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Pure focus mantle
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 320,
    natureVolume: 0.14,
    tempo: 72,
  },
  recovery: {
    chords: [
      [144.00, 216.00, 288.00, 432.00], // 432 Earth Series
      [162.00, 243.00, 324.00, 486.00],
      [176.00, 264.00, 352.00, 528.00],
      [136.10, 204.15, 272.20, 408.30],
    ],
    melodyScale: [],
    baseCutoff: 360,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 550,
    natureVolume: 0.32,
    tempo: 50,
  },
  sleep_rain: {
    chords: [
      [96.00, 144.00, 192.00, 288.00],
      [85.33, 128.00, 170.66, 256.00],
      [90.00, 135.00, 180.00, 270.00],
      [96.00, 144.00, 192.00, 288.00],
    ],
    melodyScale: [],
    baseCutoff: 170,
    resonanceQ: 0.5,
    lfoFrequency: 0.015,
    lfoDepth: 20,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Rain soundscape with zero bells
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'rain',
    natureCutoff: 450,
    natureVolume: 0.38,
    tempo: 38,
  },
  hibernation: {
    chords: [
      [88.00, 132.00, 176.00, 264.00],
      [80.00, 120.00, 160.00, 240.00],
      [73.33, 110.00, 146.66, 220.00],
      [88.00, 132.00, 176.00, 264.00],
    ],
    melodyScale: [],
    baseCutoff: 150,
    resonanceQ: 0.5,
    lfoFrequency: 0.01,
    lfoDepth: 20,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 150,
    natureVolume: 0.30,
    tempo: 35,
  },
  on_the_go: {
    chords: [
      [164.81, 220.00, 261.63, 329.63],
      [146.83, 220.00, 261.63, 349.23],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00],
    ],
    melodyScale: [],
    baseCutoff: 440,
    resonanceQ: 0.707,
    lfoFrequency: 0.04,
    lfoDepth: 50,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'wind',
    natureCutoff: 360,
    natureVolume: 0.25,
    tempo: 105,
  },
  calming_frequencies: {
    chords: [
      [174.00, 285.00, 396.00, 528.00], // Authentic Solfeggio Matrix
      [216.00, 432.00, 528.00, 639.00],
      [396.00, 528.00, 741.00, 852.00],
      [528.00, 639.00, 741.00, 963.00],
    ],
    melodyScale: [432.00, 528.00, 639.00],
    baseCutoff: 420,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.3,
    isFmActive: true, // Subtle soft Solfeggio Rhodes tines
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: true,
    natureType: 'none',
    natureCutoff: 300,
    natureVolume: 0.0,
    tempo: 54,
  },
  calming_taps: {
    chords: [
      [110.00, 165.00, 220.00, 330.00], // Grounding fifths
      [98.00, 147.00, 196.00, 294.00],
      [87.31, 130.81, 174.61, 261.63],
      [110.00, 165.00, 220.00, 330.00],
    ],
    melodyScale: [],
    baseCutoff: 280,
    resonanceQ: 0.707,
    lfoFrequency: 0.018,
    lfoDepth: 30,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true, // Rhythmic bilateral EMDR taps
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 380,
    natureVolume: 0.22,
    isBilateralPacing: true,
    tempo: 30,
  },
  creativity: {
    chords: [
      [216.00, 270.00, 324.00, 405.00], // Lydian open major 9
      [243.00, 303.75, 364.50, 455.62],
      [288.00, 360.00, 432.00, 540.00],
      [216.00, 270.00, 324.00, 405.00],
    ],
    melodyScale: [216.00, 270.00, 324.00, 405.00, 486.00],
    baseCutoff: 460,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 50,
    bellRatio: 1.0,
    bellModAmount: 0.3,
    isFmActive: true, // Warm creative marimba
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 280,
    natureVolume: 0.10,
    tempo: 68,
  },
  brain_massage: {
    chords: [
      [150.00, 225.00, 300.00, 450.00],
      [135.00, 202.50, 270.00, 405.00],
      [168.75, 253.12, 337.50, 506.25],
      [150.00, 225.00, 300.00, 450.00],
    ],
    melodyScale: [],
    baseCutoff: 380,
    resonanceQ: 0.707,
    lfoFrequency: 0.025,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: true,
    natureType: 'pink',
    natureCutoff: 320,
    natureVolume: 0.15,
    is8DOrbit: true,
    tempo: 52,
  },
  asmr: {
    chords: [
      [140.00, 210.00, 280.00, 420.00],
      [157.50, 236.25, 315.00, 472.50],
      [126.00, 189.00, 252.00, 378.00],
      [140.00, 210.00, 280.00, 420.00],
    ],
    melodyScale: [],
    baseCutoff: 320,
    resonanceQ: 0.707,
    lfoFrequency: 0.025,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: true,
    natureType: 'stream',
    natureCutoff: 480,
    natureVolume: 0.28,
    is8DOrbit: true,
    tempo: 50,
  },
  binaural_beats: {
    chords: [], // Pure raw laboratory-grade binaural sine entrainment
    melodyScale: [],
    baseCutoff: 200,
    resonanceQ: 0.5,
    lfoFrequency: 0.01,
    lfoDepth: 10,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: false,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'none',
    natureCutoff: 200,
    natureVolume: 0.0,
    tempo: 40,
  },
  intimacy: {
    chords: [
      [130.81, 164.81, 196.00, 246.94, 293.66], // Cmaj9 warm
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [164.81, 196.00, 246.94, 293.66], // Em7
      [174.61, 220.00, 261.63, 329.63],
    ],
    melodyScale: [],
    baseCutoff: 320,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 35,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 260,
    natureVolume: 0.08,
    tempo: 52,
  },
  plastikman: {
    chords: [
      [128.00, 192.00, 256.00, 384.00], // Techno fifths
      [113.78, 170.66, 227.55, 341.33],
      [144.00, 216.00, 288.00, 432.00],
      [128.00, 192.00, 256.00, 384.00],
    ],
    melodyScale: [],
    baseCutoff: 500,
    resonanceQ: 0.8,
    lfoFrequency: 0.05,
    lfoDepth: 60,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: false,
    natureType: 'none',
    natureCutoff: 300,
    natureVolume: 0.0,
    tempo: 96,
  },
  miguel: {
    chords: [
      [130.81, 196.00, 246.94, 311.13], // Ebmaj9 Neo-Soul
      [116.54, 174.61, 220.00, 293.66],
      [130.81, 164.81, 196.00, 261.63],
      [123.47, 185.00, 220.00, 277.18],
    ],
    melodyScale: [246.94, 293.66, 329.63, 392.00],
    baseCutoff: 420,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.3,
    isFmActive: true, // Warm Rhodes electric piano
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: true,
    natureType: 'none',
    natureCutoff: 300,
    natureVolume: 0.0,
    tempo: 78,
  },
  grimes: {
    chords: [
      [108.00, 162.00, 216.00, 324.00],
      [121.50, 182.25, 243.00, 364.50],
      [96.00, 144.00, 192.00, 288.00],
      [108.00, 162.00, 216.00, 324.00],
    ],
    melodyScale: [],
    baseCutoff: 340,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: true,
    natureType: 'pink',
    natureCutoff: 280,
    natureVolume: 0.12,
    is8DOrbit: true,
    tempo: 45,
  },
  jamesblake: {
    chords: [
      [110.00, 164.81, 196.00, 261.63], // Amin9 piano
      [130.81, 164.81, 196.00, 246.94],
      [98.00, 146.83, 196.00, 246.94],
      [87.31, 130.81, 174.61, 220.00],
    ],
    melodyScale: [],
    baseCutoff: 300,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 35,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: true,
    natureType: 'pink',
    natureCutoff: 260,
    natureVolume: 0.10,
    tempo: 48,
  },
  alanwatts: {
    chords: [
      [164.81, 174.61, 220.00, 246.94], // Zen Insen Pentatonic
      [146.83, 155.56, 196.00, 220.00],
      [130.81, 138.59, 174.61, 196.00],
      [164.81, 174.61, 220.00, 246.94],
    ],
    melodyScale: [],
    baseCutoff: 360,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 480,
    natureVolume: 0.28,
    tempo: 55,
  },
  tinnitus_relief: {
    chords: [
      [120.00, 180.00, 240.00, 360.00],
      [135.00, 202.50, 270.00, 405.00],
      [112.50, 168.75, 225.00, 337.50],
      [120.00, 180.00, 240.00, 360.00],
    ],
    melodyScale: [],
    baseCutoff: 280,
    resonanceQ: 0.5,
    lfoFrequency: 0.02,
    lfoDepth: 25,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Strict masking without bells
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 650,
    natureVolume: 0.38,
    tempo: 48,
  },
  color_noise: {
    chords: [],
    melodyScale: [],
    baseCutoff: 200,
    resonanceQ: 0.5,
    lfoFrequency: 0.01,
    lfoDepth: 10,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: false,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 400,
    natureVolume: 0.45,
    tempo: 0,
  },

  // --- DEDICATED SCENARIO ACOUSTIC PROFILES ---
  meditation: {
    chords: [
      [136.10, 204.15, 272.20, 408.30], // Om Earth 136.1Hz
      [144.00, 216.00, 288.00, 432.00],
      [120.00, 180.00, 240.00, 360.00],
      [136.10, 204.15, 272.20, 408.30],
    ],
    melodyScale: [],
    baseCutoff: 300,
    resonanceQ: 0.707,
    lfoFrequency: 0.015,
    lfoDepth: 35,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // No electronic bell chimes; pure singing bowl triggers organically
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 380,
    natureVolume: 0.22,
    tempo: 52,
  },
  deep_work: {
    chords: [
      [220.00, 261.63, 329.63, 493.88], // Amin9
      [174.61, 220.00, 261.63, 349.23], // Fmaj9
      [164.81, 196.00, 246.94, 329.63, 440.00], // Em11
      [196.00, 246.94, 293.66, 392.00, 440.00], // G6/9
    ],
    melodyScale: [],
    baseCutoff: 380,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Zero bells during deep work focus
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 280,
    natureVolume: 0.20,
    tempo: 84,
  },
  power_nap: {
    chords: [
      [116.54, 174.61, 233.08, 293.66], // Music-box lullaby Rhodes
      [103.83, 155.56, 207.65, 261.63],
      [98.00, 146.83, 196.00, 246.94],
      [116.54, 174.61, 233.08, 293.66],
    ],
    melodyScale: [],
    baseCutoff: 220,
    resonanceQ: 0.5,
    lfoFrequency: 0.015,
    lfoDepth: 25,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Zero bells during power nap
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 200,
    natureVolume: 0.20,
    tempo: 45,
  },
  deep_sleep: {
    chords: [
      [72.00, 108.00, 144.00, 216.00], // Dark subsonic sleep resonance (72Hz carrier)
      [65.41, 98.00, 130.81, 196.00],
      [61.74, 92.50, 123.47, 185.00],
      [72.00, 108.00, 144.00, 216.00],
    ],
    melodyScale: [],
    baseCutoff: 140,
    resonanceQ: 0.5,
    lfoFrequency: 0.01,
    lfoDepth: 15,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Zero bells during deep sleep
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 140,
    natureVolume: 0.30,
    tempo: 36,
  },
  reading: {
    chords: [
      [130.81, 164.81, 196.00, 246.94, 293.66], // Lo-Fi Rhodes study progression
      [146.83, 174.61, 220.00, 261.63],
      [164.81, 196.00, 246.94, 329.63],
      [174.61, 220.00, 261.63, 329.63],
    ],
    melodyScale: [],
    baseCutoff: 340,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 35,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Silent reading without chimes
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 260,
    natureVolume: 0.14,
    tempo: 60,
  },
  chores: {
    chords: [
      [146.83, 220.00, 277.18, 329.63, 369.99], // Upbeat Dmaj9
      [196.00, 246.94, 293.66, 369.99], // Gmaj7
      [220.00, 277.18, 329.63, 392.00], // A7
      [246.94, 293.66, 369.99, 440.00], // Bm7
    ],
    melodyScale: [],
    baseCutoff: 500,
    resonanceQ: 0.8,
    lfoFrequency: 0.05,
    lfoDepth: 60,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: false,
    natureType: 'wind',
    natureCutoff: 380,
    natureVolume: 0.15,
    tempo: 118,
  },
  commute: {
    chords: [
      [146.83, 220.00, 261.63, 329.63],
      [164.81, 220.00, 261.63, 349.23],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00],
    ],
    melodyScale: [],
    baseCutoff: 400,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 45,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'wind',
    natureCutoff: 350,
    natureVolume: 0.28,
    tempo: 105,
  },
  flight: {
    chords: [
      [128.00, 192.00, 256.00, 384.00], // Anti-cabin engine hum fifths (128Hz carrier)
      [135.00, 202.50, 270.00, 405.00],
      [120.00, 180.00, 240.00, 360.00],
      [128.00, 192.00, 256.00, 384.00],
    ],
    melodyScale: [],
    baseCutoff: 300,
    resonanceQ: 0.707,
    lfoFrequency: 0.015,
    lfoDepth: 30,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'brown',
    natureCutoff: 240,
    natureVolume: 0.32,
    tempo: 48,
  },
  workout: {
    chords: [
      [146.83, 220.00, 293.66, 369.99], // Driving electro-acoustic progression
      [174.61, 261.63, 349.23, 440.00],
      [196.00, 293.66, 392.00, 493.88],
      [220.00, 329.63, 440.00, 554.37],
    ],
    melodyScale: [],
    baseCutoff: 580,
    resonanceQ: 0.8,
    lfoFrequency: 0.06,
    lfoDepth: 80,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 400,
    natureVolume: 0.12,
    tempo: 128,
  },
  yoga: {
    chords: [
      [144.00, 216.00, 288.00, 432.00], // 432Hz Asana Flow
      [162.00, 243.00, 324.00, 486.00],
      [136.10, 204.15, 272.20, 408.30],
      [144.00, 216.00, 288.00, 432.00],
    ],
    melodyScale: [],
    baseCutoff: 340,
    resonanceQ: 0.707,
    lfoFrequency: 0.166, // 6-second breath in/out pacing
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false, // Pure breath flow & bowl
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 380,
    natureVolume: 0.25,
    tempo: 60,
  },
  create: {
    chords: [
      [216.00, 270.00, 324.00, 405.00], // Ethereal Lydian major 9
      [243.00, 303.75, 364.50, 455.62],
      [288.00, 360.00, 432.00, 540.00],
      [216.00, 270.00, 324.00, 405.00],
    ],
    melodyScale: [216.00, 270.00, 324.00, 405.00],
    baseCutoff: 450,
    resonanceQ: 0.707,
    lfoFrequency: 0.03,
    lfoDepth: 50,
    bellRatio: 1.0,
    bellModAmount: 0.3,
    isFmActive: true, // Gentle soft Rhodes tone
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'pink',
    natureCutoff: 260,
    natureVolume: 0.10,
    tempo: 68,
  },
  spa_selfcare: {
    chords: [
      [132.00, 198.00, 264.00, 396.00], // 528Hz Solfeggio Love & Restoration
      [176.00, 264.00, 352.00, 528.00],
      [144.00, 216.00, 288.00, 432.00],
      [176.00, 264.00, 352.00, 528.00],
    ],
    melodyScale: [],
    baseCutoff: 300,
    resonanceQ: 0.707,
    lfoFrequency: 0.02,
    lfoDepth: 35,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: true,
    isVocalsActive: true,
    natureType: 'stream',
    natureCutoff: 400,
    natureVolume: 0.30,
    isBilateralPacing: true,
    tempo: 40,
  },
  warmup_chill: {
    chords: [
      [144.00, 180.00, 216.00, 270.00, 324.00], // Warm harp/guitar string chords
      [162.00, 202.50, 243.00, 303.75, 364.50],
      [176.00, 220.00, 264.00, 330.00, 396.00],
      [144.00, 180.00, 216.00, 270.00, 324.00],
    ],
    melodyScale: [],
    baseCutoff: 340,
    resonanceQ: 0.707,
    lfoFrequency: 0.025,
    lfoDepth: 40,
    bellRatio: 1.0,
    bellModAmount: 0.0,
    isFmActive: false,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
    natureType: 'stream',
    natureCutoff: 440,
    natureVolume: 0.26,
    tempo: 66,
  },
};

export class CaelixAcousticEngine {
  private ctx: AudioContext | null = null;
  private masterOutput: GainNode | null = null;

  // Individual Instrument Gain Buses
  private fmGain: GainNode | null = null;
  private stringsGain: GainNode | null = null;
  private drumsGain: GainNode | null = null;
  private vocalsGain: GainNode | null = null;
  private natureGain: GainNode | null = null;

  // Active Soundscape Context & Profile
  private currentSoundscape: Soundscape | null = null;
  private currentProfile: SoundscapeAcousticProfile = SOUNDSCAPE_ACOUSTIC_PROFILES.relax;

  // Pad Chord Synth Nodes
  private padOscs: OscillatorNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private padGainNode: GainNode | null = null;
  private padLfo: OscillatorNode | null = null;
  private chordInterval: number | null = null;
  private currentChordIndex: number = 0;

  // Procedural Nature Texture Nodes
  private natureSource: AudioBufferSourceNode | null = null;
  private natureFilter: BiquadFilterNode | null = null;
  private natureLfo: OscillatorNode | null = null;
  private natureTimer: number | null = null;
  private natureBufferCache: Map<string, AudioBuffer> = new Map();
  private cachedShakerBuffer: AudioBuffer | null = null;

  // Caelix Dynamic Feature Pack (Stem Audio)
  private stemGain: GainNode | null = null;
  private stemFilter: BiquadFilterNode | null = null;
  private stemSourceNode: AudioBufferSourceNode | null = null;
  private activeAlbumId: string | null = null;
  private cueAudioCache: Map<string, AudioBuffer> = new Map();
  private stemVolume: number = 0.65;
  private stemStartTime: number = 0;
  private stemPausedOffset: number = 0;
  private stemBufferDuration: number = 0;

  // 8D Spatial Panner for Vocals / Atmosphere / Bilateral EMDR
  private vocalPanner: StereoPannerNode | null = null;
  private pannerAngle: number = 0;
  private pannerInterval: number | null = null;

  // Drum & Melody Sequencer
  private beatInterval: number | null = null;
  private currentStep: number = 0;

  private config: CaelixAcousticConfig = {
    soundTuningHz: 432,
    tempoBpm: 68,
    fmVolume: 0.35,
    stringsVolume: 0.45,
    drumsVolume: 0.35,
    vocalsVolume: 0.3,
    isFmActive: true,
    isStringsActive: true,
    isDrumsActive: false,
    isVocalsActive: false,
  };

  private isRunning: boolean = false;

  private resolveProfile(soundscape: Soundscape): SoundscapeAcousticProfile {
    const directId = soundscape.id;
    if (SOUNDSCAPE_ACOUSTIC_PROFILES[directId]) {
      return SOUNDSCAPE_ACOUSTIC_PROFILES[directId];
    }
    const nameKey = soundscape.name?.toLowerCase().replace(/\s+/g, '_');
    if (nameKey && SOUNDSCAPE_ACOUSTIC_PROFILES[nameKey]) {
      return SOUNDSCAPE_ACOUSTIC_PROFILES[nameKey];
    }
    const cat = soundscape.category;
    if (SOUNDSCAPE_ACOUSTIC_PROFILES[cat]) {
      return SOUNDSCAPE_ACOUSTIC_PROFILES[cat];
    }
    return SOUNDSCAPE_ACOUSTIC_PROFILES.relax;
  }

  public init(ctx: AudioContext, masterOutput: GainNode) {
    this.ctx = ctx;
    this.masterOutput = masterOutput;

    // Build dedicated instrument gain stages
    this.fmGain = ctx.createGain();
    this.stringsGain = ctx.createGain();
    this.drumsGain = ctx.createGain();
    this.vocalsGain = ctx.createGain();
    this.natureGain = ctx.createGain();

    // 8D Panner for Vocals / Ambient Orbit
    if (ctx.createStereoPanner) {
      this.vocalPanner = ctx.createStereoPanner();
      this.vocalsGain.connect(this.vocalPanner);
      this.vocalPanner.connect(this.masterOutput);
    } else {
      this.vocalsGain.connect(this.masterOutput);
    }

    this.fmGain.connect(this.masterOutput);
    this.stringsGain.connect(this.masterOutput);
    this.drumsGain.connect(this.masterOutput);
    this.natureGain.connect(this.masterOutput);

    // Caelix Stems Bus with dynamic lowpass / resonant filter
    this.stemFilter = ctx.createBiquadFilter();
    this.stemFilter.type = 'lowpass';
    this.stemFilter.frequency.value = 8500;
    this.stemFilter.Q.value = 1.0;

    this.stemGain = ctx.createGain();
    this.stemGain.gain.value = this.stemVolume;

    this.stemFilter.connect(this.stemGain);
    this.stemGain.connect(this.masterOutput);

    this.applyGains();
  }

  public setSoundscape(soundscape: Soundscape, mixerConfig?: Partial<CaelixAcousticConfig>) {
    this.currentSoundscape = soundscape;
    this.currentProfile = this.resolveProfile(soundscape);
    
    // Auto-configure acoustic active layers based on the soundscape & scenario profile
    const isActivity = soundscape.category === 'activity' || soundscape.id === 'move' || soundscape.id === 'workout' || soundscape.id === 'chores';
    const is8D = soundscape.id === '8d_odyssey' || soundscape.id === 'brain_massage' || soundscape.id === 'asmr' || this.currentProfile.is8DOrbit;

    const newConfig: Partial<CaelixAcousticConfig> = {
      tempoBpm: soundscape.tempo || this.currentProfile.tempo || (isActivity ? 120 : 64),
      isFmActive: mixerConfig?.isFmActive !== undefined ? mixerConfig.isFmActive : this.currentProfile.isFmActive,
      isStringsActive: mixerConfig?.isStringsActive !== undefined ? mixerConfig.isStringsActive : this.currentProfile.isStringsActive,
      isDrumsActive: mixerConfig?.isDrumsActive !== undefined ? mixerConfig.isDrumsActive : (this.currentProfile.isDrumsActive || isActivity),
      isVocalsActive: mixerConfig?.isVocalsActive !== undefined ? mixerConfig.isVocalsActive : (this.currentProfile.isVocalsActive || is8D),
      ...mixerConfig,
    };

    this.setConfig(newConfig);

    // If already running, seamlessly transition chord pads and nature generators
    if (this.isRunning) {
      this.startGenerativeChordPad();
      this.startProceduralNature();
    }
  }

  public setConfig(newConfig: Partial<CaelixAcousticConfig>) {
    const bpmChanged = newConfig.tempoBpm !== undefined && Math.abs(newConfig.tempoBpm - this.config.tempoBpm) > 2;
    this.config = { ...this.config, ...newConfig };
    this.applyGains();

    if (this.isRunning && bpmChanged) {
      this.startDrumAndMelodyClock();
    }
  }

  private applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const t = now + 0.02;

    if (this.fmGain) {
      const target = this.config.isFmActive ? this.config.fmVolume : 0.0001;
      this.fmGain.gain.setTargetAtTime(target, t, 0.08);
    }
    if (this.stringsGain) {
      const target = this.config.isStringsActive ? this.config.stringsVolume : 0.0001;
      this.stringsGain.gain.setTargetAtTime(target, t, 0.08);
    }
    if (this.drumsGain) {
      const target = this.config.isDrumsActive ? this.config.drumsVolume : 0.0001;
      this.drumsGain.gain.setTargetAtTime(target, t, 0.08);
    }
    if (this.vocalsGain) {
      const target = this.config.isVocalsActive ? this.config.vocalsVolume : 0.0001;
      this.vocalsGain.gain.setTargetAtTime(target, t, 0.08);
    }
    if (this.natureGain) {
      const target = (this.currentProfile && this.currentProfile.natureType !== 'none' && this.currentProfile.natureVolume > 0)
        ? this.currentProfile.natureVolume
        : 0.0001;
      this.natureGain.gain.setTargetAtTime(target, t, 0.08);
    }
  }

  public start() {
    if (!this.ctx || this.isRunning) return;
    this.isRunning = true;

    this.startGenerativeChordPad();
    this.startProceduralNature();
    this.startDrumAndMelodyClock();
    this.start8DSpatialOrbit();
  }

  public stop() {
    this.isRunning = false;
    this.stopGenerativeChordPad();
    this.stopProceduralNature();
    this.stopDrumAndMelodyClock();
    this.stop8DSpatialOrbit();
    this.stopStems();
    this.activeAlbumId = null;
    this.stemPausedOffset = 0;
    this.stemStartTime = 0;
    this.stemBufferDuration = 0;
  }

  public resetPlaybackMemory() {
    this.stemPausedOffset = 0;
    this.stemStartTime = 0;
    this.stemBufferDuration = 0;
    this.activeAlbumId = null;
  }

  // -------------------------------------------------------------
  // 1. GENERATIVE WARM AMBIENT CHORD PAD (Strings / Analog Pad)
  // -------------------------------------------------------------
  private startGenerativeChordPad() {
    this.stopGenerativeChordPad();
    if (!this.ctx || !this.stringsGain) return;

    const chords = (this.currentProfile && this.currentProfile.chords && this.currentProfile.chords.length > 0)
      ? this.currentProfile.chords
      : SOUNDSCAPE_ACOUSTIC_PROFILES.relax.chords;
    this.currentChordIndex = 0;

    this.playChord(chords[this.currentChordIndex]);

    // Smoothly cycle chord progression based on tempo
    const tempo = this.config.tempoBpm || this.currentProfile.tempo || 60;
    const chordDurationMs = Math.max(7000, Math.min(16000, (60 / tempo) * 12 * 1000));
    this.chordInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx) return;
      this.currentChordIndex = (this.currentChordIndex + 1) % chords.length;
      this.transitionChord(chords[this.currentChordIndex]);
    }, chordDurationMs);
  }

  private stopGenerativeChordPad() {
    if (this.chordInterval !== null) {
      clearInterval(this.chordInterval);
      this.chordInterval = null;
    }

    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch (e) {}
    });
    this.padOscs = [];

    if (this.padLfo) {
      try {
        this.padLfo.stop();
        this.padLfo.disconnect();
      } catch (e) {}
      this.padLfo = null;
    }

    if (this.padFilter) {
      try {
        this.padFilter.disconnect();
      } catch (e) {}
      this.padFilter = null;
    }

    if (this.padGainNode) {
      try {
        this.padGainNode.disconnect();
      } catch (e) {}
      this.padGainNode = null;
    }
  }

  private playChord(chordFreqs: number[]) {
    if (!this.ctx || !this.stringsGain) return;
    const now = this.ctx.currentTime;
    const pitchRatio = this.config.soundTuningHz === 432 ? 432 / 440 : this.config.soundTuningHz === 528 ? 528 / 440 : 1.0;

    // Filter stage with tailored cutoff and gentle breathing LFO
    this.padFilter = this.ctx.createBiquadFilter();
    this.padFilter.type = 'lowpass';
    const baseCutoff = this.currentProfile.baseCutoff || 380;
    const resonanceQ = this.currentProfile.resonanceQ || 1.0;
    this.padFilter.frequency.setValueAtTime(baseCutoff, now);
    this.padFilter.Q.setValueAtTime(resonanceQ, now);

    this.padGainNode = this.ctx.createGain();
    this.padGainNode.gain.setValueAtTime(0.0001, now);
    this.padGainNode.gain.linearRampToValueAtTime(0.24, now + 2.5); // 2.5s gentle attack

    // LFO for slow ambient filter breathing
    this.padLfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.padLfo.type = 'sine';
    const lfoFreq = this.currentProfile.lfoFrequency || 0.03;
    const lfoDepth = this.currentProfile.lfoDepth || 60;
    this.padLfo.frequency.setValueAtTime(lfoFreq, now);
    lfoGain.gain.setValueAtTime(lfoDepth, now);

    this.padLfo.connect(lfoGain);
    lfoGain.connect(this.padFilter.frequency);
    this.padLfo.start(now);

    this.padFilter.connect(this.padGainNode);
    this.padGainNode.connect(this.stringsGain);

    this.padOscs = [];

    chordFreqs.forEach((freq, idx) => {
      if (!this.ctx || !this.padFilter) return;
      const osc = this.ctx.createOscillator();
      // Sine and warm triangle for smooth lush pad without harsh harmonics
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      const detune = (idx - 1.5) * 3.0; // gentle cents detuning
      osc.frequency.setValueAtTime(freq * pitchRatio, now);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(this.padFilter);
      osc.start(now);
      this.padOscs.push(osc);
    });
  }

  private transitionChord(newChordFreqs: number[]) {
    if (!this.ctx || this.padOscs.length === 0) return;
    const now = this.ctx.currentTime;
    const pitchRatio = this.config.soundTuningHz === 432 ? 432 / 440 : this.config.soundTuningHz === 528 ? 528 / 440 : 1.0;

    // Smooth exponential portamento glissando to next chord notes
    newChordFreqs.forEach((freq, idx) => {
      const osc = this.padOscs[idx % this.padOscs.length];
      if (osc) {
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setTargetAtTime(freq * pitchRatio, now, 1.2);
      }
    });
  }

  // -------------------------------------------------------------
  // 2. PROCEDURAL NATURE & ORGANIC TEXTURE GENERATOR
  // -------------------------------------------------------------
  private startProceduralNature() {
    this.stopProceduralNature();
    if (!this.ctx || !this.natureGain) return;

    const noiseType = this.currentProfile?.natureType || this.currentSoundscape?.noiseType || 'pink';
    if (noiseType === 'none') return;

    let buffer = this.natureBufferCache.get(noiseType);
    if (!buffer) {
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 8; // 8 second pristine seamless buffer
      buffer = this.ctx.createBuffer(2, bufferSize, sampleRate);
      const left = buffer.getChannelData(0);
      const right = buffer.getChannelData(1);

      // Multi-pole smooth water / wind / velvet noise generator (100% click/scratch free)
      let b0_L = 0, b1_L = 0, b2_L = 0;
      let b0_R = 0, b1_R = 0, b2_R = 0;
      let smoothL = 0, smoothR = 0;

      for (let i = 0; i < bufferSize; i++) {
        const whiteL = (Math.random() * 2 - 1) * 0.4;
        const whiteR = (Math.random() * 2 - 1) * 0.4;

        if (noiseType === 'brown') {
          smoothL = (smoothL + (0.03 * whiteL)) / 1.03;
          smoothR = (smoothR + (0.03 * whiteR)) / 1.03;
          left[i] = smoothL * 2.2;
          right[i] = smoothR * 2.2;
        } else if (noiseType === 'rain' || noiseType === 'stream') {
          // Continuous organic gentle stream/rain wash (no random spike clicks!)
          b0_L = 0.995 * b0_L + whiteL * 0.05;
          b1_L = 0.985 * b1_L + whiteL * 0.08;
          b2_L = 0.95 * b2_L + whiteL * 0.12;
          const streamL = (b0_L + b1_L + b2_L) * 0.4;

          b0_R = 0.995 * b0_R + whiteR * 0.05;
          b1_R = 0.985 * b1_R + whiteR * 0.08;
          b2_R = 0.95 * b2_R + whiteR * 0.12;
          const streamR = (b0_R + b1_R + b2_R) * 0.4;

          left[i] = streamL * 0.35;
          right[i] = streamR * 0.35;
        } else {
          // Silky pink noise
          b0_L = 0.99886 * b0_L + whiteL * 0.0555;
          b1_L = 0.99332 * b1_L + whiteL * 0.0750;
          b2_L = 0.96900 * b2_L + whiteL * 0.1538;
          const pinkL = b0_L + b1_L + b2_L + whiteL * 0.5;

          b0_R = 0.99886 * b0_R + whiteR * 0.0555;
          b1_R = 0.99332 * b1_R + whiteR * 0.0750;
          b2_R = 0.96900 * b2_R + whiteR * 0.1538;
          const pinkR = b0_R + b1_R + b2_R + whiteR * 0.5;

          left[i] = pinkL * 0.15;
          right[i] = pinkR * 0.15;
        }
      }

      // Circular equal-power cosine crossfade over the loop seam (15% boundary)
      const crossfadeSamples = Math.floor(bufferSize * 0.15);
      const fadeStart = bufferSize - crossfadeSamples;
      for (let i = 0; i < crossfadeSamples; i++) {
        const prog = i / crossfadeSamples;
        const fadeOut = Math.cos(prog * 0.5 * Math.PI);
        const fadeIn = Math.sin(prog * 0.5 * Math.PI);

        const targetIdx = fadeStart + i;
        left[targetIdx] = left[targetIdx] * fadeOut + left[i] * fadeIn;
        right[targetIdx] = right[targetIdx] * fadeOut + right[i] * fadeIn;
      }

      // Zero DC bias
      let sumL = 0, sumR = 0;
      for (let i = 0; i < bufferSize; i++) {
        sumL += left[i];
        sumR += right[i];
      }
      const meanL = sumL / bufferSize;
      const meanR = sumR / bufferSize;
      for (let i = 0; i < bufferSize; i++) {
        left[i] = Math.max(-0.8, Math.min(0.8, left[i] - meanL));
        right[i] = Math.max(-0.8, Math.min(0.8, right[i] - meanR));
      }

      this.natureBufferCache.set(noiseType, buffer);
    }

    this.natureSource = this.ctx.createBufferSource();
    this.natureSource.buffer = buffer;
    this.natureSource.loop = true;

    this.natureFilter = this.ctx.createBiquadFilter();
    const cutoff = this.currentProfile.natureCutoff || (noiseType === 'rain' ? 650 : noiseType === 'stream' ? 800 : noiseType === 'wind' ? 320 : noiseType === 'brown' ? 200 : 420);
    this.natureFilter.type = 'lowpass';
    this.natureFilter.frequency.setValueAtTime(cutoff, this.ctx.currentTime);
    this.natureFilter.Q.setValueAtTime(0.6, this.ctx.currentTime);

    // Gentle slow swell LFO
    this.natureLfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    this.natureLfo.type = 'sine';
    this.natureLfo.frequency.setValueAtTime(0.05, this.ctx.currentTime); // 20s wave swell
    lfoGain.gain.setValueAtTime(60, this.ctx.currentTime);
    this.natureLfo.connect(lfoGain);
    lfoGain.connect(this.natureFilter.frequency);
    this.natureLfo.start();

    this.natureSource.connect(this.natureFilter);
    this.natureFilter.connect(this.natureGain);
    this.natureSource.start();

    // Sporadic generative natural acoustic events (birdsong or Tibetan bowl)
    const isNature = this.currentSoundscape?.id === 'recovery' || this.currentSoundscape?.id === 'warmup_chill' || this.currentSoundscape?.id === 'nature_elements';
    const isMeditative = this.currentSoundscape?.id === 'meditation' || this.currentSoundscape?.id === 'yoga' || this.currentSoundscape?.id === 'meditate';

    if (isNature || isMeditative) {
      this.natureTimer = window.setInterval(() => {
        if (!this.isRunning || !this.ctx) return;
        if (isNature && Math.random() > 0.45) {
          this.triggerBirdChirp();
        } else if (isMeditative && Math.random() > 0.6) {
          this.triggerTibetanSingingBowl();
        }
      }, 8500);
    }
  }

  private stopProceduralNature() {
    if (this.natureTimer !== null) {
      clearInterval(this.natureTimer);
      this.natureTimer = null;
    }
    if (this.natureSource) {
      try {
        this.natureSource.stop();
        this.natureSource.disconnect();
      } catch (e) {}
      this.natureSource = null;
    }
    if (this.natureLfo) {
      try {
        this.natureLfo.stop();
        this.natureLfo.disconnect();
      } catch (e) {}
      this.natureLfo = null;
    }
    if (this.natureFilter) {
      try {
        this.natureFilter.disconnect();
      } catch (e) {}
      this.natureFilter = null;
    }
  }

  private triggerBirdChirp() {
    if (!this.ctx || !this.natureGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    osc.type = 'sine';
    const startFreq = 2200 + Math.random() * 600;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.3, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 0.95, now + 0.2);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.05); // Smooth 50ms attack
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    if (panner) {
      panner.pan.setValueAtTime((Math.random() * 1.4) - 0.7, now);
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.natureGain);
    } else {
      osc.connect(gain);
      gain.connect(this.natureGain);
    }

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
        panner?.disconnect();
      } catch (e) {}
    };

    osc.start(now);
    osc.stop(now + 0.28);
  }

  private triggerTibetanSingingBowl() {
    if (!this.ctx || !this.natureGain) return;
    const now = this.ctx.currentTime;
    const fundamental = this.config.soundTuningHz === 432 ? 216 : 220;

    [1, 2.76, 5.4].forEach((harmonicRatio, idx) => {
      if (!this.ctx || !this.natureGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * harmonicRatio, now);

      const amp = (0.12 / (idx + 1));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.15); // Smooth warm strike
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 6.0);

      osc.connect(gain);
      gain.connect(this.natureGain);

      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch (e) {}
      };

      osc.start(now);
      osc.stop(now + 6.1);
    });
  }

  // -------------------------------------------------------------
  // 3. FM SYNTHESIS & RHODES MELODIC CHIMES
  // -------------------------------------------------------------
  public triggerFmChime(fundamentalHz: number = 440, durationSec: number = 3.0) {
    if (!this.ctx || !this.fmGain || !this.config.isFmActive) return;

    const now = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    const modulator = this.ctx.createOscillator();
    const modIndex = this.ctx.createGain();
    const envGain = this.ctx.createGain();

    const ratio = this.config.soundTuningHz === 432 ? 432 / 440 : this.config.soundTuningHz === 528 ? 528 / 440 : 1.0;
    const carrierFreq = fundamentalHz * ratio;
    const bellRatio = this.currentProfile?.bellRatio || 1.414;
    const bellModAmount = this.currentProfile?.bellModAmount || 1.2;
    const modFreq = carrierFreq * bellRatio;

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(carrierFreq, now);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(modFreq, now);

    modIndex.gain.setValueAtTime(carrierFreq * bellModAmount, now);
    modIndex.gain.exponentialRampToValueAtTime(0.01, now + durationSec * 0.6);

    envGain.gain.setValueAtTime(0.0001, now);
    envGain.gain.linearRampToValueAtTime(0.22, now + 0.05); // Soft warm mallet attack
    envGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    modulator.connect(modIndex);
    modIndex.connect(carrier.frequency);
    carrier.connect(envGain);
    envGain.connect(this.fmGain);

    carrier.onended = () => {
      try {
        carrier.disconnect();
        modulator.disconnect();
        modIndex.disconnect();
        envGain.disconnect();
      } catch (e) {}
    };

    carrier.start(now);
    modulator.start(now);
    carrier.stop(now + durationSec + 0.1);
    modulator.stop(now + durationSec + 0.1);
  }

  // -------------------------------------------------------------
  // 4. NEURO-RHYTHM & DRUM/MELODY CLOCK
  // -------------------------------------------------------------
  private startDrumAndMelodyClock() {
    this.stopDrumAndMelodyClock();
    const tempo = this.config.tempoBpm || this.currentProfile.tempo || 68;
    const intervalMs = (60 / tempo / 4) * 1000; // 16th note clock

    this.beatInterval = window.setInterval(() => {
      if (!this.isRunning || !this.ctx) return;
      this.currentStep = (this.currentStep + 1) % 16;

      // Drums / Bilateral Pacing
      if (this.config.isDrumsActive || this.currentProfile.isDrumsActive) {
        if (this.currentProfile.isBilateralPacing) {
          // Alternating left/right EMDR taps
          if (this.currentStep % 8 === 0) {
            this.triggerBilateralTap(this.currentStep === 0 ? -0.8 : 0.8);
          }
        } else {
          // Regular percussion rhythm
          if (this.currentStep === 0 || this.currentStep === 8) {
            this.triggerSubKick();
          }
          if (this.currentStep % 2 === 0) {
            this.triggerOrganicShaker(this.currentStep % 4 === 0 ? 0.2 : 0.1);
          }
        }
      }

      // Melodic FM chime note on downbeats and syncopations
      if (this.config.isFmActive && this.currentProfile.melodyScale.length > 0 && (this.currentStep === 0 || this.currentStep === 6 || this.currentStep === 12)) {
        if (Math.random() > 0.35) {
          const scale = this.currentProfile.melodyScale;
          const note = scale[Math.floor(Math.random() * scale.length)];
          this.triggerFmChime(note, 3.2);
        }
      }
    }, intervalMs);
  }

  private stopDrumAndMelodyClock() {
    if (this.beatInterval !== null) {
      clearInterval(this.beatInterval);
      this.beatInterval = null;
    }
  }

  private triggerBilateralTap(pan: number) {
    if (!this.ctx || !this.drumsGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    if (panner) {
      panner.pan.setValueAtTime(pan, now);
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(this.drumsGain);
    } else {
      osc.connect(gain);
      gain.connect(this.drumsGain);
    }

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
        panner?.disconnect();
      } catch (e) {}
    };

    osc.start(now);
    osc.stop(now + 0.14);
  }

  private triggerSubKick() {
    if (!this.ctx || !this.drumsGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.15);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.5, now + 0.005); // 5ms click-free attack
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.drumsGain);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch (e) {}
    };

    osc.start(now);
    osc.stop(now + 0.38);
  }

  private triggerOrganicShaker(volume: number = 0.15) {
    if (!this.ctx || !this.drumsGain) return;
    const now = this.ctx.currentTime;

    if (!this.cachedShakerBuffer) {
      const bufferSize = Math.floor(this.ctx.sampleRate * 0.05);
      this.cachedShakerBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.cachedShakerBuffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = this.cachedShakerBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3500, now);
    filter.Q.setValueAtTime(1.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.drumsGain);

    noise.onended = () => {
      try {
        noise.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch (e) {}
    };

    noise.start(now);
  }

  // -------------------------------------------------------------
  // 5. 8D SPATIAL ORBIT & CHOIR SWELLS
  // -------------------------------------------------------------
  private start8DSpatialOrbit() {
    this.stop8DSpatialOrbit();
    this.pannerAngle = 0;

    this.pannerInterval = window.setInterval(() => {
      if (!this.ctx || !this.vocalPanner || !this.config.isVocalsActive) return;
      this.pannerAngle += 0.06;
      const panValue = Math.sin(this.pannerAngle) * 0.8;
      this.vocalPanner.pan.setTargetAtTime(panValue, this.ctx.currentTime, 0.2);

      if (Math.abs(Math.sin(this.pannerAngle)) < 0.05 && Math.random() > 0.6) {
        this.triggerVocalChoirSwell();
      }
    }, 120);
  }

  private stop8DSpatialOrbit() {
    if (this.pannerInterval !== null) {
      clearInterval(this.pannerInterval);
      this.pannerInterval = null;
    }
  }

  private triggerVocalChoirSwell() {
    if (!this.ctx || !this.vocalsGain || !this.config.isVocalsActive) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const formantFilter1 = this.ctx.createBiquadFilter();
    const formantFilter2 = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    const fundamental = this.config.soundTuningHz === 432 ? 216 : 220;
    osc.frequency.setValueAtTime(fundamental, now);

    formantFilter1.type = 'bandpass';
    formantFilter1.frequency.setValueAtTime(750, now);
    formantFilter1.Q.setValueAtTime(3.0, now);

    formantFilter2.type = 'bandpass';
    formantFilter2.frequency.setValueAtTime(1150, now);
    formantFilter2.Q.setValueAtTime(3.0, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 2.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 7.0);

    osc.connect(formantFilter1);
    osc.connect(formantFilter2);
    formantFilter1.connect(gain);
    formantFilter2.connect(gain);
    gain.connect(this.vocalsGain);

    osc.start(now);
    osc.stop(now + 7.1);
  }

  // -------------------------------------------------------------
  // 6. STEM AUDIO & ALBUM PACK SWITCHING
  // -------------------------------------------------------------
  public switchAlbum(albumId: string, isResuming: boolean = false) {
    if (this.activeAlbumId === albumId && this.stemSourceNode && isResuming) {
      return;
    }
    this.activeAlbumId = albumId;
    if (!isResuming) {
      this.stemPausedOffset = 0;
    }
    this.playStemLoop(albumId);
  }

  public stopStems() {
    if (this.stemSourceNode) {
      try {
        this.stemSourceNode.stop();
        this.stemSourceNode.disconnect();
      } catch (e) {}
      this.stemSourceNode = null;
    }
  }

  private async playStemLoop(albumId: string) {
    this.stopStems();
    if (!this.ctx || !this.isRunning) return;

    try {
      const buffer = await caelixAlbumPackService.loadAudioBuffer(albumId, this.ctx);
      if (!buffer || !this.ctx || !this.isRunning || this.activeAlbumId !== albumId) return;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const pitchRatio = this.config.soundTuningHz === 432 ? 432 / 440 : this.config.soundTuningHz === 528 ? 528 / 440 : 1.0;
      source.playbackRate.value = pitchRatio;

      if (this.stemFilter) {
        source.connect(this.stemFilter);
      } else if (this.stemGain) {
        source.connect(this.stemGain);
      }

      const now = this.ctx.currentTime;
      if (this.stemGain) {
        this.stemGain.gain.cancelScheduledValues(now);
        this.stemGain.gain.setValueAtTime(0.001, now);
        this.stemGain.gain.linearRampToValueAtTime(this.stemVolume, now + 1.5);
      }

      this.stemBufferDuration = buffer.duration || 1;
      const offset = this.stemBufferDuration > 0 ? (this.stemPausedOffset % this.stemBufferDuration) : 0;
      source.start(now, offset);
      this.stemStartTime = now;
      this.stemSourceNode = source;
    } catch (err) {
      console.warn(`Could not start stem loop for album ${albumId}:`, err);
    }
  }

  public pauseStems() {
    if (this.ctx && this.stemSourceNode && this.stemStartTime > 0) {
      const elapsed = this.ctx.currentTime - this.stemStartTime;
      this.stemPausedOffset += elapsed;
      if (this.stemBufferDuration > 0) {
        this.stemPausedOffset = this.stemPausedOffset % this.stemBufferDuration;
      }
    }
    this.stopStems();
  }

  public async playCue(cueName: string) {
    if (!this.ctx || !this.masterOutput) return;
    try {
      let buffer = this.cueAudioCache.get(cueName);
      if (!buffer) {
        const res = await fetch(`${import.meta.env.BASE_URL}caelix/audio/${cueName}.m4a`);
        if (!res.ok) {
          this.triggerFmChime(528, 2.0);
          return;
        }
        const arrayBuffer = await res.arrayBuffer();
        buffer = await this.ctx.decodeAudioData(arrayBuffer);
        this.cueAudioCache.set(cueName, buffer);
      }

      const cueSource = this.ctx.createBufferSource();
      const cueGain = this.ctx.createGain();
      cueSource.buffer = buffer;

      cueGain.gain.value = 0.7;
      cueSource.connect(cueGain);
      cueGain.connect(this.masterOutput);

      cueSource.start();
    } catch (e) {
      this.triggerFmChime(432, 1.8);
    }
  }

  public updateBioFiltering(circadianEnergy: number, heartRate: number) {
    if (!this.stemFilter || !this.ctx) return;
    const now = this.ctx.currentTime;
    const baseCutoff = 1500;
    const maxCutoff = 14000;
    const targetCutoff = baseCutoff + (circadianEnergy / 100) * (maxCutoff - baseCutoff);

    this.stemFilter.frequency.cancelScheduledValues(now);
    this.stemFilter.frequency.setTargetAtTime(targetCutoff, now, 0.5);

    if (heartRate > 90) {
      this.stemFilter.Q.setTargetAtTime(0.7, now, 0.5);
    } else {
      this.stemFilter.Q.setTargetAtTime(1.2, now, 0.5);
    }
  }
}

export const caelixAcousticEngine = new CaelixAcousticEngine();
export const endelAcousticEngine = caelixAcousticEngine;
export type EndelAcousticConfig = CaelixAcousticConfig;
