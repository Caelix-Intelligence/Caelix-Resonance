import { soundEngine } from '../audio/soundEngine';
import { getRecommendedRadioChannelForTime } from '../data/radioChannels';
import { BiometricInputs, CircadianState, RadioChannel } from '../types';

export interface NeuroEngineAcousticState {
  targetBrainwave: 'Delta' | 'Theta' | 'Alpha' | 'Beta' | 'Gamma';
  targetFrequencyHz: number;
  carrierTuningHz: 432 | 440 | 528;
  maskingNoiseType: 'pink' | 'brown' | 'rain' | 'sub_bass';
  maskingCutoffHz: number;
  acousticEnergyPercent: number;
  recommendedRadioChannel: RadioChannel;
  circadianAdviceSummary: string;
  isAiActive: boolean;
  algorithmVersion: string;
}

type NeuroEngineSubscriber = (state: NeuroEngineAcousticState) => void;

class LocalAiNeuroEngine {
  private static instance: LocalAiNeuroEngine;
  private subscribers: Set<NeuroEngineSubscriber> = new Set();
  private isAiActive: boolean = true;
  private updateInterval: number | null = null;

  private latestCircadian: CircadianState = {
    currentPhase: 'Ochtendfocus',
    phaseCode: 'energy_rise',
    energyLevel: 0.65,
    solarPosition: 45,
    sunriseTime: '06:45',
    sunsetTime: '19:50',
    ultradianPhase: 'upward',
    cycleTimeRemainingMin: 45,
  };

  private latestBiometrics: BiometricInputs = {
    heartRate: 72,
    isHeartRateLive: false,
    weather: 'sunny',
    temperatureC: 20,
    daylightLux: 650,
    motionState: 'sitting',
    stepCadence: 0,
    locationName: 'Utrecht',
  };

  private currentState: NeuroEngineAcousticState = {
    targetBrainwave: 'Alpha',
    targetFrequencyHz: 10,
    carrierTuningHz: 432,
    maskingNoiseType: 'pink',
    maskingCutoffHz: 450,
    acousticEnergyPercent: 65,
    recommendedRadioChannel: getRecommendedRadioChannelForTime(new Date().getHours()),
    circadianAdviceSummary: 'Alpha-golven voor kalme productiviteit & focus.',
    isAiActive: true,
    algorithmVersion: 'Caelix-NeuroBio v2026.4',
  };

  private constructor() {
    this.startAdaptiveLoop();
  }

  public static getInstance(): LocalAiNeuroEngine {
    if (!LocalAiNeuroEngine.instance) {
      LocalAiNeuroEngine.instance = new LocalAiNeuroEngine();
    }
    return LocalAiNeuroEngine.instance;
  }

  public setAiActive(active: boolean) {
    this.isAiActive = active;
    this.currentState.isAiActive = active;
    this.notifySubscribers();
  }

  public updateInputs(circadian: CircadianState, biometrics: BiometricInputs) {
    this.latestCircadian = circadian;
    this.latestBiometrics = biometrics;
    this.computeAdaptiveState();
  }

  private startAdaptiveLoop() {
    if (this.updateInterval) clearInterval(this.updateInterval);
    this.computeAdaptiveState();

    // Re-evaluate every 15 seconds
    this.updateInterval = window.setInterval(() => {
      this.computeAdaptiveState();
    }, 15000);
  }

  private computeAdaptiveState() {
    const hour = new Date().getHours();
    const energy = this.latestCircadian.energyLevel;
    const hr = this.latestBiometrics.heartRate;
    const motion = this.latestBiometrics.motionState;
    const lux = this.latestBiometrics.daylightLux;

    let targetBrainwave: 'Delta' | 'Theta' | 'Alpha' | 'Beta' | 'Gamma' = 'Alpha';
    let targetFrequencyHz = 10;
    let carrierTuningHz: 432 | 440 | 528 = 432;
    let maskingNoiseType: 'pink' | 'brown' | 'rain' | 'sub_bass' = 'pink';
    let advice = '';

    // 1. Motion and physical state
    if (motion === 'running' || motion === 'walking') {
      targetBrainwave = 'Beta';
      targetFrequencyHz = 16;
      carrierTuningHz = 528;
      maskingNoiseType = 'pink';
      advice = 'Dynamische ritmische resonantie ter ondersteuning van beweging en uithoudingsvermogen.';
    }
    // 2. Night / Sleep hours or low energy & low light
    else if (hour >= 22 || hour < 6 || (energy < 0.25 && lux < 50)) {
      targetBrainwave = 'Delta';
      targetFrequencyHz = 2.5;
      carrierTuningHz = 432;
      maskingNoiseType = 'brown';
      advice = 'Diepe delta-slaapgolven (2.5 Hz) en 432 Hz sub-bassen voor celherstel en diepe rust.';
    }
    // 3. Post-lunch metabolic dip (12:30 - 14:30)
    else if (hour >= 12.5 && hour < 14.5) {
      targetBrainwave = 'Theta';
      targetFrequencyHz = 6.0;
      carrierTuningHz = 528;
      maskingNoiseType = 'rain';
      advice = 'Theta-golven (6 Hz) en 528 Hz voor zenuwstelselherstel tijdens de middagdip.';
    }
    // 4. Evening wind-down (19:30 - 22:00)
    else if (hour >= 19.5 && hour < 22) {
      targetBrainwave = 'Theta';
      targetFrequencyHz = 7.83; // Schumann resonance
      carrierTuningHz = 432;
      maskingNoiseType = 'pink';
      advice = 'Schumann-resonantie (7.83 Hz) ter voorbereiding op natuurlijke melatonine-aanmaak.';
    }
    // 5. Peak energy & morning focus (08:30 - 12:00)
    else if (energy >= 0.7) {
      targetBrainwave = 'Beta';
      targetFrequencyHz = 14.0;
      carrierTuningHz = 432;
      maskingNoiseType = 'pink';
      advice = 'SMR Bètagolven (14 Hz) voor diepe cognitieve concentratie en focus.';
    }
    // 6. Default calm flow
    else {
      targetBrainwave = 'Alpha';
      targetFrequencyHz = 10.0;
      carrierTuningHz = 432;
      maskingNoiseType = 'pink';
      advice = 'Alfagolven (10 Hz) voor ontspannen productiviteit en innerlijke sereniteit.';
    }

    // Dynamic noise cutoff frequency based on daylight lux & HR
    const baseCutoff = 320;
    const dynamicOffset = Math.min(300, (hr - 60) * 4);
    const maskingCutoffHz = Math.max(200, Math.min(900, baseCutoff + dynamicOffset));

    const recommendedRadio = getRecommendedRadioChannelForTime(hour);

    this.currentState = {
      targetBrainwave,
      targetFrequencyHz,
      carrierTuningHz,
      maskingNoiseType,
      maskingCutoffHz,
      acousticEnergyPercent: Math.round(energy * 100),
      recommendedRadioChannel: recommendedRadio,
      circadianAdviceSummary: advice,
      isAiActive: this.isAiActive,
      algorithmVersion: 'Caelix-NeuroBio v2026.4',
    };

    // Apply adjustments to soundEngine if active
    if (this.isAiActive) {
      soundEngine.adaptToEnvironment(energy * 100, this.latestBiometrics.weather === 'rain');
      if (this.latestBiometrics.heartRate > 0) {
        soundEngine.adaptToHeartRate(this.latestBiometrics.heartRate);
      }

      // Dynamically adapt tuning frequency and tempo based on biometrics & target brainwave state
      const currentMixer = soundEngine.getMixer();
      let stemUpdates: Partial<typeof currentMixer> = {
        soundTuningHz: carrierTuningHz,
      };

      if (targetBrainwave === 'Delta') {
        stemUpdates.beatsBpm = 50;
      } else if (targetBrainwave === 'Theta') {
        stemUpdates.beatsBpm = 60;
      } else if (targetBrainwave === 'Beta') {
        const targetBpm = hr > 80 ? Math.min(128, hr) : (motion === 'running' ? 120 : (motion === 'walking' ? 96 : 78));
        stemUpdates.beatsBpm = targetBpm;
      } else {
        stemUpdates.beatsBpm = 68;
      }

      if (currentMixer.soundTuningHz !== stemUpdates.soundTuningHz || currentMixer.beatsBpm !== stemUpdates.beatsBpm) {
        soundEngine.setMixer(stemUpdates);
      }
    }

    this.notifySubscribers();
  }

  public getState(): NeuroEngineAcousticState {
    return { ...this.currentState };
  }

  public subscribe(cb: NeuroEngineSubscriber): () => void {
    this.subscribers.add(cb);
    cb(this.getState());
    return () => this.subscribers.delete(cb);
  }

  private notifySubscribers() {
    const state = this.getState();
    this.subscribers.forEach((cb) => {
      try {
        cb(state);
      } catch (e) {}
    });
  }
}

export const localAiNeuroEngine = LocalAiNeuroEngine.getInstance();
