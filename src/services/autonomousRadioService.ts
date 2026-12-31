import {
  AutonomousRadioScheduleItem,
  AutonomousRadioState,
  DetectedActivityState,
  SoundscapeId,
} from '../types';
import { SOUNDSCAPES } from '../data/soundscapes';
import { FREE_RADIO_CHANNELS } from '../data/radioChannels';
import { soundEngine } from '../audio/soundEngine';

type RadioStateSubscriber = (state: AutonomousRadioState) => void;
type TrackTransitionCallback = (
  soundscapeId: SoundscapeId,
  reason: string,
  audioType?: 'soundscape' | 'radio',
  radioChannelId?: string
) => void;

export const AUTONOMOUS_RADIO_SCHEDULE: AutonomousRadioScheduleItem[] = [
  {
    id: 'slot_wakeup',
    timeWindow: '06:00 - 08:30',
    startHour: 6,
    startMinute: 0,
    endHour: 8,
    endMinute: 30,
    phaseName: 'Ochtend Ontwaken & Circadiane Energie',
    soundscapeId: 'wake_up',
    soundscapeName: 'Wake Up',
    description: 'Verhoogt lichaamstemperatuur en cortisol op natuurlijke wijze via 14 Hz bètagolven en ochtendharmonischen.',
    binauralHz: 14,
    ancMode: 'ambient_normal',
    mode: 'radio',
    radioChannelId: 'vip_yoga_prana_flow',
    radioChannelTitle: 'Deep Space One • Yoga & Prana',
    radioChannelSubtitle: 'SomaFM • Vloeiende ochtendambient & 432Hz rust',
    radioGenreLabel: 'Yoga & Ochtendrust',
    radioImageUrl: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_deepwork',
    timeWindow: '08:30 - 12:00',
    startHour: 8,
    startMinute: 30,
    endHour: 12,
    endMinute: 0,
    phaseName: 'Ochtendpiek & Diepe Concentratie',
    soundscapeId: 'deep_work',
    soundscapeName: 'Deep Work',
    description: 'Maximale cognitieve productiviteit en kantoorspraakmaskering via 12 Hz Sensorimotorische Ritmegolven (SMR).',
    binauralHz: 12,
    ancMode: 'cancelling',
    mode: 'radio',
    radioChannelId: 'zen_meditation_bowls',
    radioChannelTitle: 'Drone Zone • Diepe Ambient & Focus',
    radioChannelSubtitle: 'SomaFM • Ruimtelijke klankvelden & 528Hz harmonischen',
    radioGenreLabel: 'Diepe Focus & Ambient',
    radioImageUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_recharge',
    timeWindow: '12:00 - 13:30',
    startHour: 12,
    startMinute: 0,
    endHour: 13,
    endMinute: 30,
    phaseName: 'Post-Lunch Dip & Herstel',
    soundscapeId: 'recovery',
    soundscapeName: 'Recovery & Power Nap',
    description: 'Zachte 6 Hz thetagolven om de natuurlijke metabole middagdip op te vangen en het zenuwstelsel te resetten.',
    binauralHz: 6,
    ancMode: 'cancelling',
    mode: 'radio',
    radioChannelId: 'mindfulness_calm_breath',
    radioChannelTitle: 'Lush • Mellow Chillout & Ademhaling',
    radioChannelSubtitle: 'SomaFM • Zachte melodische rust oase & 432Hz',
    radioGenreLabel: 'Mindfulness & Herstel',
    radioImageUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_afternoon_focus',
    timeWindow: '13:30 - 17:00',
    startHour: 13,
    startMinute: 30,
    endHour: 17,
    endMinute: 0,
    phaseName: 'Namiddag Focus & Creatieve Flow',
    soundscapeId: 'dynamic_focus',
    soundscapeName: 'Dynamic Focus',
    description: 'Adaptieve ritmes en resonante drones om vermoeidheid tegen te gaan en de creatieve werkstroom vast te houden.',
    binauralHz: 13,
    ancMode: 'cancelling',
    mode: 'radio',
    radioChannelId: 'zen_garden_nature_radio',
    radioChannelTitle: 'Suburbs of Goa • Wereldlounge & Sitar',
    radioChannelSubtitle: 'SomaFM • Oosterse akoestiek & rustige concentratie',
    radioGenreLabel: 'Zen Wereldmuziek',
    radioImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_commute_decompress',
    timeWindow: '17:00 - 19:30',
    startHour: 17,
    startMinute: 0,
    endHour: 19,
    endMinute: 30,
    phaseName: 'Decompressie & Reistijd',
    soundscapeId: 'commute',
    soundscapeName: 'Commute & Travel',
    description: 'Veilige ambient doorlaatbaarheid en 10 Hz alfagolven om de werkdag los te laten en ontspannen thuis te komen.',
    binauralHz: 10,
    ancMode: 'ambient_voice',
    mode: 'radio',
    radioChannelId: 'groove_salad_chill',
    radioChannelTitle: 'Groove Salad • Ambient Downtempo',
    radioChannelSubtitle: 'SomaFM • Relaxte downtempo grooves & decompressie',
    radioGenreLabel: 'Chillout & Decompressie',
    radioImageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_winddown',
    timeWindow: '19:30 - 22:30',
    startHour: 19,
    startMinute: 30,
    endHour: 22,
    endMinute: 30,
    phaseName: 'Avondontspanning & Melatonine Opbouw',
    soundscapeId: 'wind_down',
    soundscapeName: 'Wind Down',
    description: 'Verlaagt hartslag en bloeddruk ter voorbereiding op de nachtelijke melatonine-afgifte via zachte 8 Hz alfatheta.',
    binauralHz: 8,
    ancMode: 'ambient_normal',
    mode: 'radio',
    radioChannelId: 'thistle_acoustic_peace',
    radioChannelTitle: 'ThistleRadio • Keltische & Akoestische Rust',
    radioChannelSubtitle: 'SomaFM • Warme snaren & rustgevende avondmelodieën',
    radioGenreLabel: 'Akoestische Rust',
    radioImageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&auto=format&fit=crop&q=80',
  },
  {
    id: 'slot_deep_sleep',
    timeWindow: '22:30 - 06:00',
    startHour: 22,
    startMinute: 30,
    endHour: 6,
    endMinute: 0,
    phaseName: 'Diepe Slaap & Celregeneratie',
    soundscapeId: 'deeper_sleep',
    soundscapeName: 'Deeper Sleep',
    description: 'Monofone sub-bass resonanties en 2 Hz deltagolven voor diepe NREM-slaap en hersencelherstel.',
    binauralHz: 2,
    ancMode: 'off',
    mode: 'radio',
    radioChannelId: 'deep_sleep_delta_radio',
    radioChannelTitle: 'Space Station Soma • Nachtrust & Diepe Dromen',
    radioChannelSubtitle: 'SomaFM • Zwevende nachtambient zonder storende stemmen',
    radioGenreLabel: 'Diepe Slaapradio',
    radioImageUrl: 'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?w=800&auto=format&fit=crop&q=80',
  },
];

class AutonomousRadioService {
  private static instance: AutonomousRadioService;

  private isEnabled: boolean = false;
  private preferRadioChannel: boolean = true;
  private slotPreferences: Record<string, 'soundscape' | 'radio'> = {};
  private slotRadioChannels: Record<string, string> = {};
  private checkInterval: number | null = null;
  private subscribers: Set<RadioStateSubscriber> = new Set();
  private onTrackTransitionHandlers: Set<TrackTransitionCallback> = new Set();

  private lastExecutedSlotSignature: string = '';
  private lastEnforceTimestamp: number = 0;

  private currentState: AutonomousRadioState = {
    isEnabled: false,
    isLiveOnAir: false,
    mode: 'radio_stream',
    currentChannelName: 'Caelix 24/7 Bio-Radio Live',
    activeBroadcastingTrack: 'deep_work',
    activeAudioType: 'radio',
    activeRadioChannelId: 'zen_meditation_bowls',
    activeRadioChannelTitle: 'Drone Zone • Diepe Ambient & Focus',
    activeSlotId: 'slot_deepwork',
    preferRadioChannel: true,
    nextScheduledTrack: 'recovery',
    nextRadioChannelId: 'mindfulness_calm_breath',
    nextTrackTransitionTime: '12:00',
    secondsUntilNextTransition: 3600,
    reasonForCurrentSelection: 'Circadiaanse piekfocus volgens agenda playlist',
    batteryEstimatedDrainPerHour: 0.9,
    backgroundOptimizationActive: true,
    lastActivityDetected: 'sitting',
    lastTransitionTimestamp: Date.now(),
  };

  private constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('caelix_autonomous_radio_enabled');
        if (saved !== null) {
          this.isEnabled = saved === 'true';
          this.currentState.isEnabled = this.isEnabled;
          this.currentState.isLiveOnAir = this.isEnabled;
        }

        const savedRadioPref = localStorage.getItem('caelix_autonomous_radio_prefer_stream');
        if (savedRadioPref !== null) {
          this.preferRadioChannel = savedRadioPref === 'true';
          this.currentState.preferRadioChannel = this.preferRadioChannel;
        }

        const savedSlots = localStorage.getItem('caelix_autonomous_radio_slots');
        if (savedSlots) {
          this.slotPreferences = JSON.parse(savedSlots);
        }

        const savedChannels = localStorage.getItem('caelix_autonomous_radio_slot_channels');
        if (savedChannels) {
          this.slotRadioChannels = JSON.parse(savedChannels);
        }
      } catch (e) {
        console.debug('Error loading autonomous radio pref:', e);
      }
    }

    // Always run the 1-second clock loop so countdown and state stay completely accurate
    this.startClockLoop();
  }

  public static getInstance(): AutonomousRadioService {
    if (!AutonomousRadioService.instance) {
      AutonomousRadioService.instance = new AutonomousRadioService();
    }
    return AutonomousRadioService.instance;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    this.currentState.isEnabled = enabled;
    this.currentState.isLiveOnAir = enabled;

    try {
      localStorage.setItem('caelix_autonomous_radio_enabled', String(enabled));
    } catch {}

    if (enabled) {
      // Force immediate re-evaluation and audio enforcement
      this.lastExecutedSlotSignature = '';
      this.evaluateBroadcastState();
    } else {
      this.currentState.isLiveOnAir = false;
    }

    this.notifySubscribers();
  }

  public setPreferRadioChannel(prefer: boolean) {
    this.preferRadioChannel = prefer;
    this.currentState.preferRadioChannel = prefer;
    try {
      localStorage.setItem('caelix_autonomous_radio_prefer_stream', String(prefer));
    } catch {}
    this.lastExecutedSlotSignature = '';
    this.evaluateBroadcastState();
  }

  public setSlotPreference(slotId: string, mode: 'soundscape' | 'radio') {
    this.slotPreferences[slotId] = mode;
    try {
      localStorage.setItem('caelix_autonomous_radio_slots', JSON.stringify(this.slotPreferences));
    } catch {}
    this.lastExecutedSlotSignature = '';
    this.evaluateBroadcastState();
  }

  public getSlotPreference(slotId: string): 'soundscape' | 'radio' {
    if (this.slotPreferences[slotId]) {
      return this.slotPreferences[slotId];
    }
    const def = AUTONOMOUS_RADIO_SCHEDULE.find((s) => s.id === slotId);
    return def?.mode || (this.preferRadioChannel ? 'radio' : 'soundscape');
  }

  public setSlotRadioChannel(slotId: string, channelId: string) {
    this.slotRadioChannels[slotId] = channelId;
    try {
      localStorage.setItem('caelix_autonomous_radio_slot_channels', JSON.stringify(this.slotRadioChannels));
    } catch {}
    this.lastExecutedSlotSignature = '';
    this.evaluateBroadcastState();
  }

  public getSlotRadioChannel(slotId: string): string {
    if (this.slotRadioChannels[slotId]) {
      return this.slotRadioChannels[slotId];
    }
    const def = AUTONOMOUS_RADIO_SCHEDULE.find((s) => s.id === slotId);
    return def?.radioChannelId || 'zen_meditation_bowls';
  }

  public getIsEnabled(): boolean {
    return this.isEnabled;
  }

  public getState(): AutonomousRadioState {
    return this.currentState;
  }

  private startClockLoop() {
    if (this.checkInterval) clearInterval(this.checkInterval);

    // Initial evaluation
    this.evaluateBroadcastState();

    // Check every second for exact circadian time slot transitions
    this.checkInterval = window.setInterval(() => {
      this.evaluateBroadcastState();
    }, 1000);
  }

  /**
   * Identifies which schedule slot is active according to the clock right now
   */
  public getCurrentActiveSlot(): AutonomousRadioScheduleItem {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();

    for (const slot of AUTONOMOUS_RADIO_SCHEDULE) {
      const startMins = slot.startHour * 60 + slot.startMinute;
      const endMins = slot.endHour * 60 + slot.endMinute;

      if (startMins < endMins) {
        if (currentMins >= startMins && currentMins < endMins) {
          return slot;
        }
      } else {
        // Spans midnight, e.g. 22:30 to 06:00
        if (currentMins >= startMins || currentMins < endMins) {
          return slot;
        }
      }
    }
    return AUTONOMOUS_RADIO_SCHEDULE[1]; // fallback deep_work
  }

  /**
   * Calculates next slot, next transition time string and remaining seconds
   */
  public getNextSlotAndCountdown(currentSlot: AutonomousRadioScheduleItem): {
    nextSlot: AutonomousRadioScheduleItem;
    secondsUntil: number;
    transitionTimeStr: string;
  } {
    const currentIndex = AUTONOMOUS_RADIO_SCHEDULE.findIndex((s) => s.id === currentSlot.id);
    const nextIndex = (currentIndex + 1) % AUTONOMOUS_RADIO_SCHEDULE.length;
    const nextSlot = AUTONOMOUS_RADIO_SCHEDULE[nextIndex];

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const currentSecs = now.getSeconds();

    let targetMins = currentSlot.endHour * 60 + currentSlot.endMinute;
    if (targetMins <= currentMins) {
      targetMins += 24 * 60;
    }
    const diffSeconds = (targetMins - currentMins) * 60 - currentSecs;

    const endHStr = String(currentSlot.endHour).padStart(2, '0');
    const endMStr = String(currentSlot.endMinute).padStart(2, '0');
    const transitionTimeStr = `${endHStr}:${endMStr}`;

    return { nextSlot, secondsUntil: Math.max(0, diffSeconds), transitionTimeStr };
  }

  /**
   * Force synchronization with the Agenda Playlist immediately.
   * If a soundscape is playing, it is stopped and the scheduled radio station is played immediately.
   */
  public forceSyncWithSchedule() {
    this.lastExecutedSlotSignature = '';
    this.setEnabled(true);
    this.evaluateBroadcastState();
  }

  /**
   * Plays a slot immediately for testing purposes, stopping any previously playing audio.
   */
  public playSlotDirectly(slotId: string, modeOverride?: 'soundscape' | 'radio') {
    const slot = AUTONOMOUS_RADIO_SCHEDULE.find((s) => s.id === slotId) || AUTONOMOUS_RADIO_SCHEDULE[0];
    const mode = modeOverride || this.getSlotPreference(slot.id);
    this.setSlotPreference(slot.id, mode);
    this.setEnabled(true);
    this.lastExecutedSlotSignature = '';

    if (mode === 'radio') {
      const channelId = this.getSlotRadioChannel(slot.id);
      const channel = FREE_RADIO_CHANNELS.find((c) => c.id === channelId) || FREE_RADIO_CHANNELS[0];
      soundEngine.stop(); // Stop procedural soundscape oscillators & stems
      soundEngine.playRadioChannel(channel);
      this.triggerTrackTransition(slot.soundscapeId, `Handmatige test tijdslot: ${slot.phaseName}`, 'radio', channelId);
    } else {
      const soundscape = SOUNDSCAPES.find((s) => s.id === slot.soundscapeId) || SOUNDSCAPES[0];
      soundEngine.stopRadio();
      soundEngine.play(soundscape);
      this.triggerTrackTransition(slot.soundscapeId, `Handmatige test tijdslot: ${slot.phaseName}`, 'soundscape');
    }
  }

  /**
   * Evaluates what should be broadcasting based on time + current user activity
   */
  public evaluateBroadcastState(currentActivity?: DetectedActivityState) {
    const activeSlot = this.getCurrentActiveSlot();
    const { nextSlot, secondsUntil, transitionTimeStr } = this.getNextSlotAndCountdown(activeSlot);

    let targetSoundscapeId: SoundscapeId = activeSlot.soundscapeId;
    let targetRadioChannelId = this.getSlotRadioChannel(activeSlot.id);
    let targetReason = `${activeSlot.phaseName} (${activeSlot.timeWindow})`;
    let nextTrack: SoundscapeId = nextSlot.soundscapeId;
    let nextRadio = this.getSlotRadioChannel(nextSlot.id);
    let nextTimeStr = transitionTimeStr;
    let activeSlotId = activeSlot.id;

    // 1. FIRST PRIORITY: Physical Activity Overrides
    if (currentActivity && currentActivity.activity === 'in_vehicle') {
      targetSoundscapeId = 'commute';
      targetRadioChannelId = 'groove_salad_chill';
      targetReason = `🚗 In de auto gedetecteerd (${currentActivity.speedKmh} km/h • Carkit/UWB verbonden) — Alertheid en verkeersveiligheid.`;
      nextTrack = 'wind_down';
      nextRadio = 'thistle_acoustic_peace';
      nextTimeStr = 'Bij aankomst';
      activeSlotId = 'slot_commute_decompress';
    } else if (currentActivity && currentActivity.activity === 'bicycling') {
      targetSoundscapeId = 'moving_focus';
      targetRadioChannelId = 'groove_salad_chill';
      targetReason = `🚲 Op de fiets gedetecteerd (${currentActivity.speedKmh} km/h) — Windreductie en cadansritme.`;
      nextTrack = 'deep_work';
      nextRadio = 'zen_meditation_bowls';
      nextTimeStr = 'Bij aankomst';
      activeSlotId = 'slot_afternoon_focus';
    } else if (currentActivity && currentActivity.activity === 'walking') {
      targetSoundscapeId = 'rainy_walk';
      targetRadioChannelId = 'mindfulness_calm_breath';
      targetReason = `🚶 Wandelen gedetecteerd (${currentActivity.speedKmh} km/h) — Stapritme & natuurkalmte.`;
      nextTrack = 'deep_work';
      nextRadio = 'zen_meditation_bowls';
      nextTimeStr = 'Bij stilstand';
      activeSlotId = 'slot_afternoon_focus';
    }

    const slotMode = this.getSlotPreference(activeSlotId);
    const activeAudioType: 'soundscape' | 'radio' = slotMode === 'radio' ? 'radio' : 'soundscape';

    const targetRadioChannel = FREE_RADIO_CHANNELS.find((c) => c.id === targetRadioChannelId) || FREE_RADIO_CHANNELS[0];
    const targetRadioTitle = targetRadioChannel ? targetRadioChannel.title : 'Live Radio Streaming';

    const slotSignature = `${activeSlotId}_${activeAudioType}_${targetRadioChannelId}_${targetSoundscapeId}`;
    const hasSlotChanged = this.lastExecutedSlotSignature !== slotSignature;

    this.currentState = {
      ...this.currentState,
      activeBroadcastingTrack: targetSoundscapeId,
      activeAudioType,
      activeRadioChannelId: targetRadioChannelId,
      activeRadioChannelTitle: targetRadioTitle,
      activeSlotId,
      nextScheduledTrack: nextTrack,
      nextRadioChannelId: nextRadio,
      nextTrackTransitionTime: nextTimeStr,
      secondsUntilNextTransition: secondsUntil,
      reasonForCurrentSelection: targetReason,
      lastActivityDetected: currentActivity?.activity || this.currentState.lastActivityDetected,
      isLiveOnAir: this.isEnabled,
      lastTransitionTimestamp: hasSlotChanged ? Date.now() : this.currentState.lastTransitionTimestamp,
    };

    // --- ENFORCE SCHEDULE REALITY WHEN 24/7 RADIO IS ACTIVE ---
    // If the 24/7 radio playlist is enabled, it must fulfill its duty and not let a soundscape override it!
    if (this.isEnabled) {
      const radioStatus = soundEngine.getRadioStatus();
      const isRadioActuallyPlaying = radioStatus.isPlaying && radioStatus.channel?.id === targetRadioChannelId;
      const isSoundscapeRunning = soundEngine.getIsRunning();

      const discrepancyDetected =
        (activeAudioType === 'radio' && (!isRadioActuallyPlaying || isSoundscapeRunning)) ||
        (activeAudioType === 'soundscape' && isRadioActuallyPlaying);

      const nowTs = Date.now();
      const throttleCooldownPassed = nowTs - this.lastEnforceTimestamp > 4000;

      if ((hasSlotChanged || discrepancyDetected) && throttleCooldownPassed) {
        this.lastExecutedSlotSignature = slotSignature;
        this.lastEnforceTimestamp = nowTs;
        this.currentState.lastEnforcedTimestamp = nowTs;

        // Execute takeover:
        if (activeAudioType === 'radio') {
          // STOP soundscape immediately so it never plays over the radio!
          soundEngine.stop();
          soundEngine.playRadioChannel(targetRadioChannel);
        } else {
          // STOP radio and start scheduled soundscape
          soundEngine.stopRadio();
          const targetSoundscape = SOUNDSCAPES.find((s) => s.id === targetSoundscapeId) || SOUNDSCAPES[0];
          soundEngine.play(targetSoundscape);
        }

        this.triggerTrackTransition(targetSoundscapeId, targetReason, activeAudioType, targetRadioChannelId);
      }
    }

    this.notifySubscribers();
  }

  private triggerTrackTransition(
    soundscapeId: SoundscapeId,
    reason: string,
    audioType: 'soundscape' | 'radio' = 'soundscape',
    radioChannelId?: string
  ) {
    this.onTrackTransitionHandlers.forEach((handler) => {
      try {
        handler(soundscapeId, reason, audioType, radioChannelId);
      } catch (e) {
        console.error('Radio track transition handler error:', e);
      }
    });
  }

  public onTrackTransition(callback: TrackTransitionCallback): () => void {
    this.onTrackTransitionHandlers.add(callback);
    return () => {
      this.onTrackTransitionHandlers.delete(callback);
    };
  }

  public subscribe(callback: RadioStateSubscriber): () => void {
    this.subscribers.add(callback);
    callback(this.currentState);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  private notifySubscribers() {
    this.subscribers.forEach((cb) => {
      try {
        cb(this.currentState);
      } catch (e) {
        console.error('Radio state subscriber error:', e);
      }
    });
  }
}

export const autonomousRadioService = AutonomousRadioService.getInstance();
