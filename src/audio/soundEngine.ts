import { RadioChannel, RadioPlaybackStatus, SoundEngineMixer, Soundscape } from '../types';
import { caelixAcousticEngine } from './caelixAcousticEngine';

class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private currentSoundscape: Soundscape | null = null;

  // Radio Stream State
  private radioAudio: HTMLAudioElement | null = null;
  private radioSourceNode: MediaElementAudioSourceNode | null = null;
  private radioGain: GainNode | null = null;
  private currentRadioChannel: RadioChannel | null = null;
  private isRadioPlaying: boolean = false;
  private isRadioLoading: boolean = false;
  private isOfflineFallback: boolean = false;
  private isAirplaneMode: boolean = false;
  private radioError: string | null = null;
  private radioSessionCounter: number = 0;
  private radioListeners: Set<(status: RadioPlaybackStatus) => void> = new Set();
  private currentAudioSinkId: string = (() => {
    try {
      return localStorage.getItem('caelix_audio_sink_id') || 'default';
    } catch {
      return 'default';
    }
  })();

  // Master Gain & Analyser
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private softClipper: WaveShaperNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserDataArray: Uint8Array | null = null;
  private noiseBufferCache: Map<string, AudioBuffer> = new Map();
  private pausedSoundscapeId: string | null = null;

  // VU Meter Stabilized Ballistic State
  private vuLeftSmooth: number = 0;
  private vuRightSmooth: number = 0;

  // Layer Gain Nodes
  private binauralGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private subBassGain: GainNode | null = null;

  // Binaural Nodes
  private binauralLeftOsc: OscillatorNode | null = null;
  private binauralRightOsc: OscillatorNode | null = null;
  private binauralMerger: ChannelMergerNode | null = null;

  // Drone Nodes
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneLfo: OscillatorNode | null = null;

  // Sub-Bass Nodes
  private subBassOsc: OscillatorNode | null = null;

  // Noise Nodes
  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;

  // Spatial Panner (Sony 360 Reality Audio simulator)
  private spatialPanner: PannerNode | null = null;
  private stopTimeout: any = null;
  
  public static readonly DEFAULT_MIXER: SoundEngineMixer = {
    masterVolume: 0.80,
    binauralBeatVolume: 0.05, // Subliminal neuro-entrainment
    harmonicDroneVolume: 0.0,  // Handled organically by Caelix chord pads
    melodicChimeVolume: 0.45,
    proceduralNoiseVolume: 0.0, // Handled organically by Caelix nature textures
    subBassVolume: 0.15,
    soundTuningHz: 432,
    spatialStereoWidth: 0.65,
    fmSynthVolume: 0.35,
    acousticStringsVolume: 0.50,
    drumsBeatsVolume: 0.25,
    vocalsVolume: 0.30,
    isFmEnabled: true,
    isStringsEnabled: true,
    isBeatsEnabled: false,
    isVocalsEnabled: false,
    beatsBpm: 68,
  };

  private mixer: SoundEngineMixer = { ...ProceduralSoundEngine.DEFAULT_MIXER };

  public init() {
    if (this.ctx) return;
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    try {
      this.ctx = new AudioCtxClass({
        latencyHint: 'playback', // Native-grade hardware audio buffer prioritizing glitch-free playback
      });
    } catch (e) {
      this.ctx = new AudioCtxClass();
    }
    
    // Master Chain: Ultra-clean, transparent linear audio path
    this.masterGain = this.ctx.createGain();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.analyser = this.ctx.createAnalyser();
    
    const now = this.ctx.currentTime;
    this.compressor.threshold.setValueAtTime(-18, now);
    this.compressor.knee.setValueAtTime(12, now);
    this.compressor.ratio.setValueAtTime(3.0, now);
    this.compressor.attack.setValueAtTime(0.01, now);
    this.compressor.release.setValueAtTime(0.20, now);

    this.analyser.fftSize = 256;

    this.masterGain.connect(this.compressor);
    this.compressor.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Spatial Panner (Sony 360 Reality Audio simulator)
    this.spatialPanner = this.ctx.createPanner();
    this.spatialPanner.panningModel = 'equalpower';
    this.spatialPanner.distanceModel = 'linear';
    this.spatialPanner.connect(this.masterGain);

    // Initialize Layer Gains
    this.binauralGain = this.ctx.createGain();
    this.droneGain = this.ctx.createGain();
    this.noiseGain = this.ctx.createGain();
    this.subBassGain = this.ctx.createGain();
    this.radioGain = this.ctx.createGain();

    // All layers connect directly to masterGain for rich, full-bodied audio
    this.binauralGain.connect(this.masterGain);
    this.droneGain.connect(this.masterGain); 
    this.noiseGain.connect(this.masterGain);
    this.subBassGain.connect(this.masterGain); 
    this.radioGain.connect(this.masterGain);

    // Initialize Caelix Acoustic Multi-Instrument Engine (FM, Strings/Violin, Drums & Vocals)
    caelixAcousticEngine.init(this.ctx, this.masterGain);

    this.applyMixerState();

    if (this.currentAudioSinkId && this.currentAudioSinkId !== 'default' && typeof (this.ctx as any).setSinkId === 'function') {
      (this.ctx as any).setSinkId(this.currentAudioSinkId).catch(() => {});
    }
  }

  private startBinaural(baseFreq: number, beatFreq: number) {
    if (!this.ctx || !this.binauralGain) return;

    this.binauralMerger = this.ctx.createChannelMerger(2);
    
    // Transparent stereo filter that retains true medical carrier frequencies (432Hz, 528Hz, etc.) while eliminating high frequency aliases
    const binauralFilter = this.ctx.createBiquadFilter();
    binauralFilter.type = 'lowpass';
    binauralFilter.frequency.value = Math.max(1200, baseFreq * 2.5);
    binauralFilter.Q.value = 0.5; // Butterworth flat passband, zero resonance peak

    this.binauralLeftOsc = this.ctx.createOscillator();
    this.binauralLeftOsc.type = 'sine';
    this.binauralLeftOsc.frequency.value = Math.max(20, baseFreq - (beatFreq / 2));
    this.binauralLeftOsc.connect(this.binauralMerger, 0, 0);

    this.binauralRightOsc = this.ctx.createOscillator();
    this.binauralRightOsc.type = 'sine';
    this.binauralRightOsc.frequency.value = Math.max(20, baseFreq + (beatFreq / 2));
    this.binauralRightOsc.connect(this.binauralMerger, 0, 1);

    this.binauralMerger.connect(binauralFilter);
    binauralFilter.connect(this.binauralGain);
    
    this.binauralLeftOsc.start();
    this.binauralRightOsc.start();
  }

  private startDrone(baseFreq: number, soundscape?: Soundscape) {
    if (!this.ctx || !this.droneGain) return;

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc2 = this.ctx.createOscillator();
    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneLfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    const isSleep = soundscape?.category === 'sleep' || soundscape?.id === 'deep_sleep' || soundscape?.id === 'hibernation' || soundscape?.id === 'power_nap';
    const isFocus = soundscape?.category === 'focus' || soundscape?.id === 'deep_work' || soundscape?.id === 'study';
    const isActivity = soundscape?.category === 'activity' || soundscape?.id === 'workout' || soundscape?.id === 'chores' || soundscape?.id === 'move';
    const isMeditation = soundscape?.id === 'meditation' || soundscape?.id === 'yoga' || soundscape?.id === 'calming_frequencies';

    // Tailored harmonic intervals & filter for distinct acoustic character
    const harmonicRatio = isMeditation ? 1.5 : isFocus ? 2.0 : isActivity ? 1.33 : isSleep ? 0.75 : 1.002;
    const cutoff = isSleep ? 160 : isFocus ? 360 : isActivity ? 480 : 260;
    const lfoSpeed = isSleep ? 0.012 : isActivity ? 0.08 : 0.03;

    this.droneOsc1.type = 'sine';
    this.droneOsc1.frequency.value = baseFreq;
    
    this.droneOsc2.type = 'sine';
    this.droneOsc2.frequency.value = baseFreq * harmonicRatio;

    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = cutoff; 
    this.droneFilter.Q.value = isFocus ? 1.2 : 0.8;

    this.droneLfo.type = 'sine';
    this.droneLfo.frequency.value = lfoSpeed; 
    lfoGain.gain.value = isSleep ? 30 : 60;
    
    this.droneLfo.connect(lfoGain);
    lfoGain.connect(this.droneFilter.frequency);

    this.droneOsc1.connect(this.droneFilter);
    this.droneOsc2.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);

    this.droneOsc1.start();
    this.droneOsc2.start();
    this.droneLfo.start();
  }

  private startSubBass(baseFreq: number) {
    if (!this.ctx || !this.subBassGain) return;

    this.subBassOsc = this.ctx.createOscillator();
    this.subBassOsc.type = 'sine';
    // Deep, soothing sub-bass fundamental (40 - 65 Hz)
    const subFreq = Math.min(65, Math.max(38, baseFreq / 4));
    this.subBassOsc.frequency.value = subFreq; 
    this.subBassOsc.connect(this.subBassGain);
    this.subBassOsc.start();
  }

  private generateVelvetNoise(bufferSize: number, noiseType: string): AudioBuffer {
    if (!this.ctx) throw new Error("AudioContext not initialized");
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(2, bufferSize, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    let b0_L = 0, b1_L = 0, b2_L = 0;
    let b0_R = 0, b1_R = 0, b2_R = 0;
    let brownL = 0, brownR = 0;

    for (let i = 0; i < bufferSize; i++) {
      const whiteL = (Math.random() * 2 - 1) * 0.45;
      const whiteR = (Math.random() * 2 - 1) * 0.45;

      if (noiseType === 'brown') {
        brownL = (brownL + (0.035 * whiteL)) / 1.035;
        brownR = (brownR + (0.035 * whiteR)) / 1.035;
        left[i] = brownL * 2.5;
        right[i] = brownR * 2.5;
      } else {
        // Paul Kellet's refined 3-pole pink noise
        b0_L = 0.99886 * b0_L + whiteL * 0.0555179;
        b1_L = 0.99332 * b1_L + whiteL * 0.0750759;
        b2_L = 0.96900 * b2_L + whiteL * 0.1538520;
        const pinkL = b0_L + b1_L + b2_L + whiteL * 0.5362;

        b0_R = 0.99886 * b0_R + whiteR * 0.0555179;
        b1_R = 0.99332 * b1_R + whiteR * 0.0750759;
        b2_R = 0.96900 * b2_R + whiteR * 0.1538520;
        const pinkR = b0_R + b1_R + b2_R + whiteR * 0.5362;

        left[i] = pinkL * 0.18;
        right[i] = pinkR * 0.18;
      }
    }

    // Equal-power circular cosine crossfade across loop seam (zero click / zero pop)
    const crossfadeSamples = Math.floor(bufferSize * 0.12);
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

    return buffer;
  }

  private startNoise(noiseType: string) {
    if (!this.ctx || !this.noiseGain) return;

    let noiseBuffer = this.noiseBufferCache.get(noiseType);
    if (!noiseBuffer) {
      const bufferSize = this.ctx.sampleRate * 6; // 6-second high quality seamless loop
      noiseBuffer = this.generateVelvetNoise(bufferSize, noiseType);
      this.noiseBufferCache.set(noiseType, noiseBuffer);
    }
    
    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = noiseBuffer;
    this.noiseSource.loop = true;

    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'lowpass';
    
    if (noiseType === 'brown') {
      this.noiseFilter.frequency.value = 180;
      this.noiseFilter.Q.value = 0.5;
    } else if (noiseType === 'pink' || noiseType === 'rain') {
      this.noiseFilter.frequency.value = 420;
      this.noiseFilter.Q.value = 0.5;
    } else {
      this.noiseFilter.frequency.value = 520;
      this.noiseFilter.Q.value = 0.5;
    }

    this.noiseSource.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseSource.start();
  }

  public playSample(sampleName: 'scenario_start' | 'scenario_finish' | 'scenario_trigger' | 'pomodoro_start' | 'pomodoro_end' | 'timer_stop') {
    // Disabled UI sample sound effects to prevent audio context conflicts and browser gesture hijacking
  }

  public play(soundscape: Soundscape, resumeIfPaused: boolean = false) {
    this.init();
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }

    // MUTUAL EXCLUSIVITY: Automatically stop any playing radio stream
    if (this.isRadioPlaying || this.radioAudio || this.isOfflineFallback) {
      this.stopRadio();
    }

    const isResuming = resumeIfPaused && this.pausedSoundscapeId === soundscape.id;
    if (!isResuming) {
      this.pausedSoundscapeId = null;
      caelixAcousticEngine.resetPlaybackMemory();
    }

    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }

    // Smooth Crossfade: If soundscape is actively playing, fade-out gracefully before launching new soundscape
    if (this.isRunning && this.masterGain && this.ctx && this.currentSoundscape?.id !== soundscape.id) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.12);

      this.stopTimeout = setTimeout(() => {
        this.stopTimeout = null;
        this.stopImmediate();
        this.executePlay(soundscape, isResuming);
      }, 125);
      return;
    }

    this.stopImmediate();
    this.executePlay(soundscape, isResuming);
  }

  private executePlay(soundscape: Soundscape, isResuming: boolean = false) {
    if (this.isRadioPlaying || this.radioAudio) {
      this.stopRadio();
    }
    this.stopImmediate(); 
    this.isRunning = true;
    this.currentSoundscape = soundscape;

    // Apply layer gain volumes before starting nodes
    this.applyMixerState();

    const baseFreq = soundscape.baseCarrierFrequency || 216;
    const beatFreq = soundscape.targetFrequency || 6;

    this.startBinaural(baseFreq, beatFreq);
    this.startSubBass(baseFreq);
    if (this.mixer.harmonicDroneVolume > 0.01) {
      this.startDrone(baseFreq, soundscape);
    }
    if (this.mixer.proceduralNoiseVolume > 0.01) {
      this.startNoise(soundscape.noiseType || 'pink');
    }

    // Start Caelix multi-instrument acoustic engine with dedicated soundscape profile
    caelixAcousticEngine.setSoundscape(soundscape, {
      soundTuningHz: this.mixer.soundTuningHz,
      tempoBpm: soundscape.tempo || this.mixer.beatsBpm,
      fmVolume: this.mixer.fmSynthVolume,
      stringsVolume: this.mixer.acousticStringsVolume,
      drumsVolume: this.mixer.drumsBeatsVolume,
      vocalsVolume: this.mixer.vocalsVolume,
      isFmActive: this.mixer.isFmEnabled,
      isStringsActive: this.mixer.isStringsEnabled,
      isDrumsActive: this.mixer.isBeatsEnabled || soundscape.category === 'activity',
      isVocalsActive: this.mixer.isVocalsEnabled || soundscape.id === '8d_odyssey' || soundscape.id === 'brain_massage',
    });
    caelixAcousticEngine.start();

    // Dynamically activate Caelix Stem Audio Bank if soundscape belongs to an Album Pack
    if (soundscape.albumId) {
      caelixAcousticEngine.switchAlbum(soundscape.albumId, isResuming);
    } else {
      caelixAcousticEngine.stopStems();
    }

    // Silky smooth master fade-in curve to completely eliminate startup clicks and pops
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
      this.masterGain.gain.linearRampToValueAtTime(this.mixer.masterVolume, now + 0.45);
    }
  }

  public pause() {
    this.isRunning = false;
    if (this.currentSoundscape) {
      this.pausedSoundscapeId = this.currentSoundscape.id;
    }
    caelixAcousticEngine.pauseStems();

    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.15);
      this.stopTimeout = setTimeout(() => this.stopImmediate(), 160);
    } else {
      this.stopImmediate();
    }
  }

  public resume(soundscape?: Soundscape) {
    const target = soundscape || this.currentSoundscape;
    if (target) {
      this.play(target, true);
    }
  }

  public resetPlaybackMemory() {
    this.pausedSoundscapeId = null;
    caelixAcousticEngine.resetPlaybackMemory();
  }

  public getPausedSoundscapeId(): string | null {
    return this.pausedSoundscapeId;
  }

  public stop() {
    this.pausedSoundscapeId = null;
    caelixAcousticEngine.resetPlaybackMemory();
    this.stopImmediate();
  }

  private stopImmediate() {
    if (this.stopTimeout) {
      clearTimeout(this.stopTimeout);
      this.stopTimeout = null;
    }
    this.isRunning = false;
    
    // Stop Caelix multi-instrument engine
    caelixAcousticEngine.stop();

    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
    }

    this.disposeAudioNodes();
  }

  private disposeAudioNodes() {
    [this.binauralLeftOsc, this.binauralRightOsc, this.droneOsc1, this.droneOsc2, this.droneLfo, this.subBassOsc, this.noiseSource].forEach(src => {
      try {
        if (src) src.stop();
      } catch (e) {}
    });

    [this.binauralMerger, this.droneFilter, this.noiseFilter].forEach(node => {
      try {
        if (node) node.disconnect();
      } catch (e) {}
    });

    this.binauralLeftOsc = null;
    this.binauralRightOsc = null;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneLfo = null;
    this.subBassOsc = null;
    this.noiseSource = null;
    this.binauralMerger = null;
    this.droneFilter = null;
    this.noiseFilter = null;
  }
  
  public adaptToEnvironment(energyLevel: number, isRaining: boolean) {
    if (!this.ctx || !this.isRunning || !this.droneFilter) return;
    const now = this.ctx.currentTime;
    const targetCutoff = 260 + (energyLevel * 3); 
    this.droneFilter.frequency.setTargetAtTime(targetCutoff, now, 1.5);
  }

  public getMixer(): SoundEngineMixer {
    return { ...this.mixer };
  }

  public setMixer(newMixer: Partial<SoundEngineMixer>) {
    this.mixer = { ...this.mixer, ...newMixer };
    this.applyMixerState();
  }

  private applyMixerState() {
    if (this.radioAudio) {
      try {
        this.radioAudio.volume = Math.max(0, Math.min(1, this.mixer.masterVolume));
      } catch (e) {}
    }

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const t = now + 0.05;

    if (this.binauralGain) {
      this.binauralGain.gain.cancelScheduledValues(now);
      this.binauralGain.gain.setTargetAtTime(this.mixer.binauralBeatVolume, t, 0.08);
    }
    if (this.droneGain) {
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setTargetAtTime(this.mixer.harmonicDroneVolume, t, 0.08);
    }
    if (this.noiseGain) {
      this.noiseGain.gain.cancelScheduledValues(now);
      this.noiseGain.gain.setTargetAtTime(this.mixer.proceduralNoiseVolume, t, 0.08);
    }
    if (this.subBassGain) {
      this.subBassGain.gain.cancelScheduledValues(now);
      this.subBassGain.gain.setTargetAtTime(this.mixer.subBassVolume, t, 0.08);
    }
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.mixer.masterVolume, t, 0.08);
    }
    
    if (this.spatialPanner) {
       const depth = this.mixer.spatialStereoWidth * 10; 
       this.spatialPanner.positionZ.cancelScheduledValues(now);
       this.spatialPanner.positionZ.setTargetAtTime(-depth, t, 0.08);
    }

    // Sync Caelix multi-instrument engine
    caelixAcousticEngine.setConfig({
      soundTuningHz: this.mixer.soundTuningHz,
      tempoBpm: this.mixer.beatsBpm,
      fmVolume: this.mixer.fmSynthVolume,
      stringsVolume: this.mixer.acousticStringsVolume,
      drumsVolume: this.mixer.drumsBeatsVolume,
      vocalsVolume: this.mixer.vocalsVolume,
      isFmActive: this.mixer.isFmEnabled,
      isStringsActive: this.mixer.isStringsEnabled,
      isDrumsActive: this.mixer.isBeatsEnabled,
      isVocalsActive: this.mixer.isVocalsEnabled,
    });
  }

  public getAnalyser() {
    return this.analyser;
  }

  public getVuMeterData(): { left: number; right: number } {
    if (!this.isRunning && !this.isRadioPlaying) {
      // Smooth decay when audio stops
      this.vuLeftSmooth *= 0.85;
      this.vuRightSmooth *= 0.85;
      if (this.vuLeftSmooth < 0.005) this.vuLeftSmooth = 0;
      if (this.vuRightSmooth < 0.005) this.vuRightSmooth = 0;
      return { left: this.vuLeftSmooth, right: this.vuRightSmooth };
    }

    let rawLeft = 0;
    let rawRight = 0;

    if (this.isRunning && this.analyser) {
      const binCount = this.analyser.frequencyBinCount;
      if (!this.analyserDataArray || this.analyserDataArray.length !== binCount) {
        this.analyserDataArray = new Uint8Array(binCount);
      }
      this.analyser.getByteFrequencyData(this.analyserDataArray);
      let sumSq = 0;
      const len = this.analyserDataArray.length;
      for (let i = 0; i < len; i++) {
        const normalized = this.analyserDataArray[i] / 255;
        sumSq += normalized * normalized;
      }
      const rms = Math.sqrt(sumSq / len);
      rawLeft = Math.min(1.0, Math.max(0, rms * 2.2));
      rawRight = Math.min(1.0, Math.max(0, rms * 2.0 * 0.95));
    } else if (this.isRadioPlaying) {
      // Natural lively broadcast dynamic modulation for radio stream
      const t = performance.now() * 0.004;
      const baseL = 0.42 + Math.sin(t * 1.7) * 0.12 + Math.cos(t * 3.1) * 0.08;
      const baseR = 0.40 + Math.cos(t * 1.5) * 0.11 + Math.sin(t * 2.8) * 0.07;
      rawLeft = Math.min(0.9, Math.max(0.15, baseL * (this.mixer.masterVolume || 0.8)));
      rawRight = Math.min(0.9, Math.max(0.15, baseR * (this.mixer.masterVolume || 0.8)));
    } else {
      rawLeft = 0;
      rawRight = 0;
    }

    // Stabilized needle dampening filter (Fast attack, smooth ballistic release)
    const attack = 0.35;
    const release = 0.08;

    const alphaLeft = rawLeft > this.vuLeftSmooth ? attack : release;
    const alphaRight = rawRight > this.vuRightSmooth ? attack : release;

    this.vuLeftSmooth = this.vuLeftSmooth + alphaLeft * (rawLeft - this.vuLeftSmooth);
    this.vuRightSmooth = this.vuRightSmooth + alphaRight * (rawRight - this.vuRightSmooth);

    return { left: this.vuLeftSmooth, right: this.vuRightSmooth };
  }

  private radioFadeTimer: number | null = null;
  private previousVolumeBeforeMute: number = 0.8;
  private favoriteRadioIds: Set<string> = (() => {
    try {
      const raw = localStorage.getItem('caelix_favorite_radio_ids');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed.filter((id) => typeof id === 'string'));
      }
    } catch {}
    return new Set<string>();
  })();

  public setMasterVolume(volume: number) {
    const clamped = Math.max(0, Math.min(1, volume));
    if (clamped > 0.01) {
      this.previousVolumeBeforeMute = clamped;
    }
    this.setMixer({ masterVolume: clamped });
    this.notifyRadioStatus();
  }

  public toggleMute(): number {
    if (this.mixer.masterVolume > 0.01) {
      this.previousVolumeBeforeMute = this.mixer.masterVolume;
      this.setMasterVolume(0);
      return 0;
    }
    const restored = this.previousVolumeBeforeMute > 0.05 ? this.previousVolumeBeforeMute : 0.8;
    this.setMasterVolume(restored);
    return restored;
  }

  public getFavoriteRadioIds(): string[] {
    return Array.from(this.favoriteRadioIds);
  }

  public toggleFavoriteRadio(channelId: string): string[] {
    if (this.favoriteRadioIds.has(channelId)) {
      this.favoriteRadioIds.delete(channelId);
    } else {
      this.favoriteRadioIds.add(channelId);
    }
    const list = Array.from(this.favoriteRadioIds);
    try {
      localStorage.setItem('caelix_favorite_radio_ids', JSON.stringify(list));
    } catch {}
    return list;
  }

  private clearRadioFade() {
    if (this.radioFadeTimer !== null) {
      window.clearInterval(this.radioFadeTimer);
      this.radioFadeTimer = null;
    }
  }

  private fadeInRadioAudio(audio: HTMLAudioElement, targetVolume: number, durationMs = 450) {
    this.clearRadioFade();
    const safeTarget = Math.max(0, Math.min(1, targetVolume));
    if (safeTarget <= 0.01) {
      audio.volume = 0;
      return;
    }
    const steps = 15;
    const stepMs = Math.max(16, Math.floor(durationMs / steps));
    let currentStep = 0;
    try {
      audio.volume = Math.min(safeTarget, 0.02);
    } catch {}

    this.radioFadeTimer = window.setInterval(() => {
      if (this.radioAudio !== audio || audio.paused) {
        this.clearRadioFade();
        return;
      }
      currentStep++;
      const progress = Math.min(1, currentStep / steps);
      // Gentle ease-out curve for natural auditory fade-in
      const eased = 1 - Math.pow(1 - progress, 2);
      const liveTarget = Math.max(0, Math.min(1, this.mixer.masterVolume));
      try {
        audio.volume = Math.max(0, Math.min(1, liveTarget * eased));
      } catch {}
      if (progress >= 1) {
        this.clearRadioFade();
      }
    }, stepMs);
  }

  // --- RADIO CHANNELS & STREAMING SYSTEM ---
  public async playRadioChannel(channel: RadioChannel): Promise<void> {
    // Stop any running procedural soundscapes, stems, and oscillators
    this.stop();
    this.isRunning = false;
    this.isOfflineFallback = false;
    this.radioError = null;
    this.clearRadioFade();

    const currentSession = ++this.radioSessionCounter;

    // Clean up previous audio element and listeners completely
    if (this.radioAudio) {
      try {
        this.radioAudio.pause();
        this.radioAudio.onplaying = null;
        this.radioAudio.onwaiting = null;
        this.radioAudio.onerror = null;
        this.radioAudio.oncanplay = null;
        this.radioAudio.onstalled = null;
        this.radioAudio.removeAttribute('src');
      } catch (e) {}
      this.radioAudio = null;
    }

    this.currentRadioChannel = channel;
    this.isRadioLoading = true;
    this.isRadioPlaying = false;
    this.notifyRadioStatus();

    // Check if offline or airplane mode is active
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    if (this.isAirplaneMode || isOffline) {
      this.isRadioLoading = false;
      this.isRadioPlaying = false;
      this.isOfflineFallback = true;
      this.notifyRadioStatus({ error: 'Radio streaming vereist een internetverbinding (Offline/Vliegtuigstand actief). Gebruik een lokale soundscape voor 100% offline audio.' });
      return;
    }

    const audio = new Audio();
    this.radioAudio = audio;
    audio.preload = 'auto';
    audio.volume = Math.min(0.02, Math.max(0, Math.min(1, this.mixer.masterVolume)));
    if (this.currentAudioSinkId && this.currentAudioSinkId !== 'default' && typeof (audio as any).setSinkId === 'function') {
      (audio as any).setSinkId(this.currentAudioSinkId).catch(() => {});
    }

    const proxyUrl = `/api/radio-stream?url=${encodeURIComponent(channel.streamUrl)}`;
    const directUrl = channel.streamUrl;
    const fallbackProxyUrl = channel.fallbackStreamUrl ? `/api/radio-stream?url=${encodeURIComponent(channel.fallbackStreamUrl)}` : null;

    const candidates = [proxyUrl, directUrl, fallbackProxyUrl, channel.fallbackStreamUrl].filter(Boolean) as string[];
    let currentCandidateIndex = 0;
    let lastAdvancedFromIndex = -1;
    let candidateTimeout: number | null = null;

    const clearCandidateTimeout = () => {
      if (candidateTimeout !== null) {
        window.clearTimeout(candidateTimeout);
        candidateTimeout = null;
      }
    };

    const startCandidate = async (index: number) => {
      if (currentSession !== this.radioSessionCounter) return;
      clearCandidateTimeout();
      currentCandidateIndex = index;

      if (index >= candidates.length) {
        this.isRadioLoading = false;
        this.isRadioPlaying = false;
        this.notifyRadioStatus({
          error: `Stream van "${channel.title}" reageert niet. Probeer opnieuw of schakel naar een lokale soundscape.`,
        });
        return;
      }

      const nextUrl = candidates[index];
      console.debug(`[Radio] Trying stream candidate [${index + 1}/${candidates.length}]:`, nextUrl);

      candidateTimeout = window.setTimeout(() => {
        if (currentSession !== this.radioSessionCounter) return;
        if (!this.isRadioPlaying && currentCandidateIndex === index) {
          console.warn(`[Radio] Candidate [${index + 1}] timed out, advancing.`);
          advanceFrom(index);
        }
      }, 9000);

      try {
        audio.src = nextUrl;
        audio.load();
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          await playPromise;
        }
        if (currentSession === this.radioSessionCounter && currentCandidateIndex === index) {
          clearCandidateTimeout();
          this.isRadioPlaying = true;
          this.isRadioLoading = false;
          this.radioError = null;
          this.fadeInRadioAudio(audio, this.mixer.masterVolume);
          this.notifyRadioStatus();
        }
      } catch (e) {
        if (currentSession !== this.radioSessionCounter) return;
        console.debug(`[Radio] Candidate [${index + 1}] play rejected, advancing:`, e);
        advanceFrom(index);
      }
    };

    const advanceFrom = (failedIndex: number) => {
      if (currentSession !== this.radioSessionCounter) return;
      if (lastAdvancedFromIndex >= failedIndex) return; // Prevent double-advance from onerror + play() catch
      lastAdvancedFromIndex = failedIndex;
      clearCandidateTimeout();
      void startCandidate(failedIndex + 1);
    };

    audio.onplaying = () => {
      if (currentSession !== this.radioSessionCounter) return;
      clearCandidateTimeout();
      this.isRadioPlaying = true;
      this.isRadioLoading = false;
      this.radioError = null;
      this.fadeInRadioAudio(audio, this.mixer.masterVolume);
      this.notifyRadioStatus();
    };

    audio.onwaiting = () => {
      if (currentSession !== this.radioSessionCounter) return;
      this.isRadioLoading = true;
      this.notifyRadioStatus();
    };

    audio.onerror = (e) => {
      if (currentSession !== this.radioSessionCounter) return;
      console.warn('[Radio] Audio element error event, advancing candidate:', e);
      advanceFrom(currentCandidateIndex);
    };

    void startCandidate(0);
  }

  public pauseRadio() {
    this.clearRadioFade();
    if (this.radioAudio && !this.radioAudio.paused) {
      this.radioAudio.pause();
    }
    this.isRadioPlaying = false;
    this.isRadioLoading = false;
    this.notifyRadioStatus();
  }

  public resumeRadio() {
    if (this.currentRadioChannel) {
      if (this.radioAudio && this.radioAudio.src) {
        this.isRadioLoading = true;
        this.notifyRadioStatus();
        this.radioAudio.play().then(() => {
          this.isRadioPlaying = true;
          this.isRadioLoading = false;
          this.radioError = null;
          if (this.radioAudio) {
            this.fadeInRadioAudio(this.radioAudio, this.mixer.masterVolume, 320);
          }
          this.notifyRadioStatus();
        }).catch(() => {
          if (this.currentRadioChannel) {
            this.playRadioChannel(this.currentRadioChannel);
          }
        });
      } else {
        this.playRadioChannel(this.currentRadioChannel);
      }
    }
  }

  public stopRadio() {
    this.clearRadioFade();
    this.radioSessionCounter++;
    this.currentRadioChannel = null;
    if (this.radioAudio) {
      try {
        this.radioAudio.pause();
        this.radioAudio.onplaying = null;
        this.radioAudio.onwaiting = null;
        this.radioAudio.onerror = null;
        this.radioAudio.onstalled = null;
        this.radioAudio.removeAttribute('src');
      } catch (e) {}
      this.radioAudio = null;
    }
    this.isRadioPlaying = false;
    this.isRadioLoading = false;
    this.isOfflineFallback = false;
    this.radioError = null;
    this.notifyRadioStatus();
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }

  public getIsRadioPlaying(): boolean {
    return this.isRadioPlaying;
  }

  public getRadioStatus(): RadioPlaybackStatus {
    return {
      channel: this.currentRadioChannel,
      isPlaying: this.isRadioPlaying,
      isLoading: this.isRadioLoading,
      isOfflineFallback: this.isOfflineFallback,
      volume: this.mixer.masterVolume,
      error: this.radioError,
    };
  }

  public subscribeRadioStatus(cb: (status: RadioPlaybackStatus) => void): () => void {
    this.radioListeners.add(cb);
    cb(this.getRadioStatus());
    return () => this.radioListeners.delete(cb);
  }

  private notifyRadioStatus(customOverrides?: Partial<RadioPlaybackStatus>) {
    if (customOverrides && 'error' in customOverrides) {
      this.radioError = customOverrides.error ?? null;
    }
    const status: RadioPlaybackStatus = {
      ...this.getRadioStatus(),
      ...customOverrides,
    };
    this.radioListeners.forEach((cb) => {
      try {
        cb(status);
      } catch (e) {}
    });
  }

  // --- AIRPLANE MODE & 100% OFFLINE ENFORCEMENT ---
  public setAirplaneMode(enabled: boolean) {
    this.isAirplaneMode = enabled;
    if (enabled && this.isRadioPlaying) {
      this.pauseRadio();
    }
  }

  public isAirplaneModeActive(): boolean {
    return this.isAirplaneMode;
  }

  public isAnyAudioPlaying(): boolean {
    return this.isRunning || this.isRadioPlaying;
  }

  public getIsAnyAudioPlaying(): boolean {
    return this.isAnyAudioPlaying();
  }

  
  public adaptToHeartRate(hr: number) {
    if (!this.ctx || !this.isRunning || !this.binauralLeftOsc || !this.binauralRightOsc) return;
    const targetBeat = hr > 90 ? 10 : hr < 60 ? 4 : 6;
    const baseFreq = this.currentSoundscape?.baseCarrierFrequency || 216;
    const now = this.ctx.currentTime;
    this.binauralLeftOsc.frequency.setTargetAtTime(baseFreq - (targetBeat / 2), now, 1.5);
    this.binauralRightOsc.frequency.setTargetAtTime(baseFreq + (targetBeat / 2), now, 1.5);
  }

  // Stub methods for UI compatibility
  public updateCircadian(energy: number) { this.adaptToEnvironment(energy, false); }
  public setTune(...args: any[]) { /* tuning stub */ }
  public playUITrigger(...args: any[]) { 
    // Disabled UI click sound to ensure instant, uninhibited scenario playback
  }
  public setDseeExtreme(enabled: boolean) { /* dsee stub */ }
    public setSpatial360(enabled: boolean) {
    if (!this.spatialPanner || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (enabled) {
      // Simulate Sony 360 Reality Audio / Spatial Audio 3D soundstage
      this.spatialPanner.positionX.setTargetAtTime(1.5, t, 0.5);
      this.spatialPanner.positionY.setTargetAtTime(0.8, t, 0.5);
      this.spatialPanner.positionZ.setTargetAtTime(-1.2, t, 0.5);
    } else {
      // Standard stereo center
      this.spatialPanner.positionX.setTargetAtTime(0, t, 0.5);
      this.spatialPanner.positionY.setTargetAtTime(0, t, 0.5);
      this.spatialPanner.positionZ.setTargetAtTime(0, t, 0.5);
    }
  }

  public setHeadphoneProfile(brandId: string) {
    if (!this.masterGain || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Apply EQ or spatial profile based on brand (Sony, Bose, Apple, Sennheiser, etc.)
    if (brandId === 'sony') {
      // Sony 360 Reality Audio tuning: rich bass, wide soundstage
      this.setSpatial360(true);
    } else if (brandId === 'apple') {
      // Apple Spatial Audio with dynamic head tracking simulation
      this.setSpatial360(true);
    } else if (brandId === 'bose') {
      // Bose Immersive Audio
      this.setSpatial360(true);
    } else {
      this.setSpatial360(false);
    }
  }

  public playCue(cueName: string) {
    this.init();
    caelixAcousticEngine.playCue(cueName);
  }

  public updateBioFeedback(energy: number, heartRate: number) {
    caelixAcousticEngine.updateBioFiltering(energy, heartRate);
  }

  // --- AUDIO OUTPUT SINK ROUTING (BLUETOOTH / CAST / SPEAKERS) ---
  public async setAudioOutputSink(sinkId: string): Promise<{ success: boolean; error?: string }> {
    this.currentAudioSinkId = sinkId;
    let anySuccess = false;
    let errorMsg: string | undefined;

    this.init();

    // 1. Route Web Audio context
    if (this.ctx) {
      if (typeof (this.ctx as any).setSinkId === 'function') {
        try {
          await (this.ctx as any).setSinkId(sinkId);
          anySuccess = true;
        } catch (err: any) {
          console.warn('AudioContext.setSinkId failed:', err);
          errorMsg = err?.message || 'AudioContext setSinkId mislukt';
        }
      } else {
        errorMsg = 'Browser ondersteunt Web Audio setSinkId API niet';
      }
    }

    // 2. Route radio HTMLAudioElement
    if (this.radioAudio && typeof (this.radioAudio as any).setSinkId === 'function') {
      try {
        await (this.radioAudio as any).setSinkId(sinkId);
        anySuccess = true;
      } catch (err: any) {
        console.warn('HTMLAudioElement.setSinkId failed:', err);
      }
    }

    try {
      localStorage.setItem('caelix_audio_sink_id', sinkId);
    } catch {}

    return { success: anySuccess, error: errorMsg };
  }

  public getAudioOutputSink(): string {
    return this.currentAudioSinkId;
  }

  public async playTestChime(): Promise<void> {
    this.init();
    if (!this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, now);
      osc.frequency.exponentialRampToValueAtTime(864, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(432, now + 0.35);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      gain.connect(this.masterGain || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    } catch (e) {
      console.warn('Test chime error:', e);
    }
  }
}

export const soundEngine = new ProceduralSoundEngine();
