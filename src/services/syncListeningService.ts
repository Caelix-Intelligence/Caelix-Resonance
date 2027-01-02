import { 
  SyncRoomInfo, 
  SyncAudioState, 
  SyncReaction, 
  SyncSessionCategory,
  Soundscape,
  RadioChannel
} from '../types';
import { SOUNDSCAPES } from '../data/soundscapes';
import { FREE_RADIO_CHANNELS } from '../data/radioChannels';
import { soundEngine } from '../audio/soundEngine';

type SyncEventType =
  | 'room_update'
  | 'audio_state'
  | 'reaction'
  | 'session_closed'
  | 'session_expired'
  | 'error'
  | 'chat_message'
  | 'chat_deleted'
  | 'moderation_report'
  | 'participant_removed'
  | 'blocked_users_updated';

type SyncListeningEventListener = (event: {
  type: SyncEventType;
  data?: any;
}) => void;

const BLOCKED_USERS_STORAGE_KEY = 'caelix_sync_blocked_users_v1';

export interface BlockedSyncUser {
  userId: string;
  userName: string;
  blockedAt: number;
}

class SyncListeningService {
  private currentRoom: SyncRoomInfo | null = null;
  private currentUserId: string = '';
  private currentUserName: string = '';
  private currentAvatarId: string = 'zen_lotus';
  private currentAvatarCustomImage: string | undefined = undefined;
  private eventSource: EventSource | null = null;
  private listeners: Set<SyncListeningEventListener> = new Set();
  private pollInterval: any = null;
  private isAutoSyncingAudio: boolean = true;
  private personalVolume: number = 0.8; // Listener can set their own personal volume
  private blockedUsers: Map<string, BlockedSyncUser> = new Map();

  constructor() {
    // Generate persistent temporary user id if none exists in session
    try {
      let uid = sessionStorage.getItem('caelix_sync_user_id');
      if (!uid) {
        uid = `usr_${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem('caelix_sync_user_id', uid);
      }
      this.currentUserId = uid;
    } catch {
      this.currentUserId = `usr_${Date.now()}`;
    }
    this.loadBlockedUsers();
  }

  private loadBlockedUsers() {
    try {
      const raw = localStorage.getItem(BLOCKED_USERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item && typeof item.userId === 'string') {
              this.blockedUsers.set(item.userId, {
                userId: item.userId,
                userName: typeof item.userName === 'string' ? item.userName : 'Deelnemer',
                blockedAt: typeof item.blockedAt === 'number' ? item.blockedAt : Date.now(),
              });
            }
          });
        }
      }
    } catch {}
  }

  private saveBlockedUsers() {
    try {
      localStorage.setItem(
        BLOCKED_USERS_STORAGE_KEY,
        JSON.stringify(Array.from(this.blockedUsers.values()))
      );
    } catch {}
  }

  public getBlockedUsers(): BlockedSyncUser[] {
    return Array.from(this.blockedUsers.values());
  }

  public isUserBlocked(userId: string): boolean {
    return this.blockedUsers.has(userId);
  }

  public getUserId(): string {
    return this.currentUserId;
  }

  public getCurrentRoom(): SyncRoomInfo | null {
    return this.currentRoom;
  }

  public isOrchestrator(): boolean {
    if (!this.currentRoom) return false;
    return this.currentRoom.hostId === this.currentUserId;
  }

  public isConnected(): boolean {
    return Boolean(this.currentRoom);
  }

  public getPersonalVolume(): number {
    return this.personalVolume;
  }

  public setPersonalVolume(vol: number) {
    this.personalVolume = Math.max(0, Math.min(1, vol));
    soundEngine.setMixer({ masterVolume: this.personalVolume });
  }

  public subscribe(listener: SyncListeningEventListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(type: SyncEventType, data?: any) {
    this.listeners.forEach((listener) => {
      try {
        listener({ type, data });
      } catch (err) {
        console.error('Error in sync listener:', err);
      }
    });
  }

  // 1. Create a room as Orchestrator / Teamleider
  public async createRoom(params: {
    hostName: string;
    avatarId: string;
    avatarCustomImage?: string;
    category: SyncSessionCategory;
    title: string;
    currentSoundscapeId: string;
    isPlaying: boolean;
  }): Promise<SyncRoomInfo> {
    this.currentUserName = params.hostName;
    this.currentAvatarId = params.avatarId;
    this.currentAvatarCustomImage = params.avatarCustomImage;

    const radioStatus = soundEngine.getRadioStatus();
    let initialAudioState: SyncAudioState;

    if (radioStatus.isPlaying && radioStatus.channel) {
      const ch = radioStatus.channel;
      initialAudioState = {
        audioType: 'radio',
        soundscapeId: params.currentSoundscapeId,
        soundscapeName: 'Live Radio',
        radioChannelId: ch.id,
        radioChannelTitle: ch.title,
        radioChannelSubtitle: ch.subtitle,
        radioGenre: ch.genre,
        radioGenreLabel: ch.genreLabel,
        radioStreamUrl: ch.streamUrl,
        radioImageUrl: ch.imageUrl,
        isPlaying: true,
        masterTimestampMs: 0,
        serverSentAt: Date.now(),
        sessionCategory: params.category,
        sessionTitle: params.title,
      };
    } else {
      const matchedSoundscape = SOUNDSCAPES.find(s => s.id === params.currentSoundscapeId) || SOUNDSCAPES[0];
      initialAudioState = {
        audioType: 'soundscape',
        soundscapeId: matchedSoundscape.id,
        soundscapeName: matchedSoundscape.name,
        soundscapeSubtitle: matchedSoundscape.subtitle,
        binauralType: matchedSoundscape.binauralType,
        binauralHz: matchedSoundscape.targetFrequency || 10,
        isPlaying: params.isPlaying,
        masterTimestampMs: 0,
        serverSentAt: Date.now(),
        sessionCategory: params.category,
        sessionTitle: params.title,
      };
    }

    const response = await fetch('/api/sync-session/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostId: this.currentUserId,
        hostName: params.hostName,
        avatarId: params.avatarId,
        avatarCustomImage: params.avatarCustomImage,
        category: params.category,
        title: params.title,
        initialAudioState,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Fout bij aanmaken sessie' }));
      throw new Error(err.error || 'Fout bij aanmaken sessie');
    }

    const json = await response.json();
    this.currentRoom = json.room;
    this.setupEventStream(json.room.roomCode);
    this.notify('room_update', this.currentRoom);
    return json.room;
  }

  // 2. Join room as Listener
  public async joinRoom(params: {
    roomCode: string;
    userName: string;
    avatarId: string;
    avatarCustomImage?: string;
  }): Promise<SyncRoomInfo> {
    this.currentUserName = params.userName;
    this.currentAvatarId = params.avatarId;
    this.currentAvatarCustomImage = params.avatarCustomImage;

    const response = await fetch('/api/sync-session/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomCode: params.roomCode,
        userId: this.currentUserId,
        userName: params.userName,
        avatarId: params.avatarId,
        avatarCustomImage: params.avatarCustomImage,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Fout bij deelnemen' }));
      throw new Error(err.error || 'Fout bij deelnemen');
    }

    const json = await response.json();
    this.currentRoom = json.room;
    this.setupEventStream(json.room.roomCode);
    
    // Immediately apply host audio state to listener device
    if (this.currentRoom?.audioState) {
      this.applyIncomingAudioState(this.currentRoom.audioState);
    }

    this.notify('room_update', this.currentRoom);
    return json.room;
  }

  // 3. Update Audio State (Orchestrator only)
  public async updateOrchestratorAudio(audioUpdates: Partial<SyncAudioState>) {
    if (!this.currentRoom || !this.isOrchestrator()) return;

    const newAudioState: SyncAudioState = {
      ...this.currentRoom.audioState,
      ...audioUpdates,
      serverSentAt: Date.now(),
    };

    this.currentRoom.audioState = newAudioState;

    try {
      await fetch('/api/sync-session/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          userId: this.currentUserId,
          audioState: newAudioState,
        }),
      });
    } catch (e) {
      console.error('Failed to sync orchestrator state:', e);
    }
  }

  // 3b. Broadcast Soundscape Change (Orchestrator only)
  public async broadcastSoundscapeChange(soundscape: Soundscape, isPlaying: boolean = true) {
    if (!this.currentRoom || !this.isOrchestrator()) return;

    await this.updateOrchestratorAudio({
      audioType: 'soundscape',
      soundscapeId: soundscape.id,
      soundscapeName: soundscape.name,
      soundscapeSubtitle: soundscape.subtitle,
      binauralType: soundscape.binauralType,
      binauralHz: soundscape.targetFrequency || 10,
      isPlaying: isPlaying,
    });
  }

  // 3c. Broadcast Radio Station Change (Orchestrator only)
  public async broadcastRadioChange(channel: RadioChannel, isPlaying: boolean = true) {
    if (!this.currentRoom || !this.isOrchestrator()) return;

    await this.updateOrchestratorAudio({
      audioType: 'radio',
      radioChannelId: channel.id,
      radioChannelTitle: channel.title,
      radioChannelSubtitle: channel.subtitle,
      radioGenre: channel.genre,
      radioGenreLabel: channel.genreLabel,
      radioStreamUrl: channel.streamUrl,
      radioImageUrl: channel.imageUrl,
      isPlaying: isPlaying,
    });
  }

  // 3d. Broadcast Playback Toggle (Play/Pause)
  public async broadcastPlaybackToggle(isPlaying: boolean) {
    if (!this.currentRoom || !this.isOrchestrator()) return;

    await this.updateOrchestratorAudio({
      isPlaying: isPlaying,
    });
  }

  // 4. Send Reaction
  public async sendReaction(emoji: string) {
    if (!this.currentRoom) return;
    try {
      await fetch('/api/sync-session/reaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          userId: this.currentUserId,
          emoji,
        }),
      });
    } catch (e) {
      console.error('Failed to send reaction:', e);
    }
  }

  // 4b. Send Emotion / Mood State ("Hoe voel jij je?") - up to 4 emotions
  public async sendEmotions(emotions: { emoji: string; label: string }[]) {
    if (!this.currentRoom) return;
    try {
      const activeEmotions = emotions.slice(0, 4);
      await fetch('/api/sync-session/emotion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          userId: this.currentUserId,
          emotions: activeEmotions,
          emoji: activeEmotions[0]?.emoji || '😌',
          label: activeEmotions[0]?.label || 'Ontspannen',
        }),
      });
    } catch (e) {
      console.error('Failed to send emotion state:', e);
    }
  }

  public async sendEmotion(emoji: string, label: string) {
    return this.sendEmotions([{ emoji, label }]);
  }

  // 4c. Send Live Chat Message
  public async sendChatMessage(text: string) {
    if (!this.currentRoom || !text.trim()) return;
    try {
      await fetch('/api/sync-session/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          userId: this.currentUserId,
          text: text.trim(),
        }),
      });
    } catch (e) {
      console.error('Failed to send chat message:', e);
    }
  }

  // 4d. Delete Own Live Chat Message
  public async deleteChatMessage(messageId: string) {
    if (!this.currentRoom) return;
    try {
      await fetch('/api/sync-session/chat/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          userId: this.currentUserId,
          messageId,
        }),
      });
    } catch (e) {
      console.error('Failed to delete chat message:', e);
    }
  }

  // 4e. Block a participant locally (and optionally remove from room if host)
  public async blockUser(targetUserId: string, targetUserName: string, kickFromRoom: boolean = false) {
    if (!targetUserId || targetUserId === this.currentUserId) return;

    this.blockedUsers.set(targetUserId, {
      userId: targetUserId,
      userName: targetUserName || 'Deelnemer',
      blockedAt: Date.now(),
    });
    this.saveBlockedUsers();
    this.notify('blocked_users_updated', this.getBlockedUsers());

    if (this.currentRoom) {
      try {
        await fetch('/api/sync-session/moderation/block', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomCode: this.currentRoom.roomCode,
            userId: this.currentUserId,
            targetUserId,
            kickFromRoom: Boolean(kickFromRoom && this.isOrchestrator()),
          }),
        });
      } catch {
        // local block still remains active
      }
    }
  }

  public unblockUser(targetUserId: string) {
    if (this.blockedUsers.delete(targetUserId)) {
      this.saveBlockedUsers();
      this.notify('blocked_users_updated', this.getBlockedUsers());
    }
  }

  // 4f. Report inappropriate chat content or user
  public async reportContent(params: {
    targetUserId: string;
    targetUserName: string;
    messageId?: string;
    reason: 'harassment' | 'inappropriate' | 'spam' | 'other';
    details?: string;
    alsoBlock?: boolean;
  }): Promise<{ success: boolean; reportId?: string }> {
    if (params.alsoBlock && params.targetUserId) {
      await this.blockUser(params.targetUserId, params.targetUserName, false);
    }
    if (!this.currentRoom) {
      return { success: true };
    }
    try {
      const response = await fetch('/api/sync-session/moderation/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode: this.currentRoom.roomCode,
          reporterId: this.currentUserId,
          targetUserId: params.targetUserId,
          targetUserName: params.targetUserName,
          messageId: params.messageId,
          reason: params.reason,
          details: params.details?.trim().slice(0, 300),
        }),
      });
      if (!response.ok) {
        return { success: false };
      }
      const data = await response.json();
      return { success: Boolean(data.success), reportId: data.reportId };
    } catch {
      return { success: false };
    }
  }

  // 5. Renew / Extend Code Expiration (Orchestrator only)
  public async renewCode(generateNewCode: boolean = false): Promise<string> {
    if (!this.currentRoom || !this.isOrchestrator()) return '';

    const response = await fetch('/api/sync-session/renew-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        roomCode: this.currentRoom.roomCode,
        userId: this.currentUserId,
        generateNewCode,
      }),
    });

    if (!response.ok) {
      throw new Error('Kon de code niet vernieuwen');
    }

    const data = await response.json();
    if (this.currentRoom) {
      this.currentRoom.roomCode = data.roomCode;
      this.currentRoom.expiresAt = data.expiresAt;
      this.currentRoom.timeRemainingSeconds = data.timeRemainingSeconds;
      this.notify('room_update', this.currentRoom);
    }

    return data.roomCode;
  }

  // 6. Leave Room (Listener)
  public async leaveRoom() {
    if (!this.currentRoom) return;

    const roomCode = this.currentRoom.roomCode;
    this.closeEventStream();
    this.currentRoom = null;

    // Immediately stop local audio on disconnect
    try {
      soundEngine.pause();
      soundEngine.stopRadio();
    } catch (e) {}

    try {
      await fetch('/api/sync-session/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode,
          userId: this.currentUserId,
        }),
      });
    } catch (e) {}

    this.notify('room_update', null);
  }

  // 7. Close Session (Orchestrator ends for everyone)
  public async closeSessionAsOrchestrator() {
    if (!this.currentRoom || !this.isOrchestrator()) return;

    const roomCode = this.currentRoom.roomCode;
    this.closeEventStream();
    this.currentRoom = null;

    // Immediately stop local audio on session close
    try {
      soundEngine.pause();
      soundEngine.stopRadio();
    } catch (e) {}

    try {
      await fetch('/api/sync-session/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomCode,
          userId: this.currentUserId,
        }),
      });
    } catch (e) {}

    this.notify('session_closed', { isHostClosing: true });
    this.notify('room_update', null);
  }

  // Generate WhatsApp Share Message
  public generateWhatsAppInvite(roomCode: string, title?: string): string {
    const sessionTitle = title || 'Caelix Samen Luisteren Sessie';
    const text = `🎧 Doe mee met onze "${sessionTitle}" op Caelix Resonance!

🔑 Sessie Code: *${roomCode}* (Geldig voor 15 minuten)
🔗 Open de app en vul de code in bij "Samen Luisteren".

Samen synchroon ontspannen, focussen of intervisie houden in realtime.`;

    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }

  // Apply received orchestrator state to local audio engine
  private async applyIncomingAudioState(audioState: SyncAudioState) {
    if (this.isOrchestrator()) return; // Orchestrator drives their own sound

    if (audioState.audioType === 'radio' && audioState.radioChannelId) {
      if (audioState.isPlaying) {
        const channel: RadioChannel = FREE_RADIO_CHANNELS.find(c => c.id === audioState.radioChannelId) || {
          id: audioState.radioChannelId,
          title: audioState.radioChannelTitle || 'Live Radio',
          subtitle: audioState.radioChannelSubtitle || 'Samen Luisteren Radio',
          genre: (audioState.radioGenre as any) || 'mindfulness',
          genreLabel: audioState.radioGenreLabel || 'Radio',
          streamUrl: audioState.radioStreamUrl || '',
          imageUrl: audioState.radioImageUrl || '',
          bitrate: '128 kbps AAC',
          listenersEst: 'Live',
          recommendedCircadianPhase: 'day',
          recommendedPhaseLabel: 'Samen Luisteren',
          description: 'Synchrone live radiostream',
          tags: ['Live', 'Sync'],
          isVerifiedFreeToUse: true,
          sourceInspiration: 'Samen Luisteren',
        };
        await soundEngine.playRadioChannel(channel);
      } else {
        soundEngine.pauseRadio();
        soundEngine.stopRadio();
      }
    } else {
      const targetSoundscape = SOUNDSCAPES.find(s => s.id === audioState.soundscapeId) || SOUNDSCAPES[0];

      if (audioState.isPlaying) {
        soundEngine.play(targetSoundscape);
      } else {
        soundEngine.pause();
        soundEngine.stopRadio();
      }
    }
  }

  // Setup SSE stream
  private setupEventStream(roomCode: string) {
    this.closeEventStream();

    try {
      const sseUrl = `/api/sync-session/stream/${encodeURIComponent(roomCode)}?userId=${encodeURIComponent(this.currentUserId)}`;
      this.eventSource = new EventSource(sseUrl);

      this.eventSource.addEventListener('init', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          this.currentRoom = parsed.data;
          this.notify('room_update', this.currentRoom);
        } catch {}
      });

      this.eventSource.addEventListener('participant_update', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          if (this.currentRoom && parsed.data.participants) {
            this.currentRoom.participants = parsed.data.participants;
            this.notify('room_update', this.currentRoom);
          }
        } catch {}
      });

      this.eventSource.addEventListener('audio_state', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          const state: SyncAudioState = parsed.data;
          if (this.currentRoom) {
            this.currentRoom.audioState = state;
          }
          if (!this.isOrchestrator()) {
            this.applyIncomingAudioState(state);
          }
          this.notify('audio_state', state);
        } catch {}
      });

      this.eventSource.addEventListener('reaction', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          const reaction: SyncReaction = parsed.data;
          if (this.currentRoom) {
            if (!this.currentRoom.recentReactions) this.currentRoom.recentReactions = [];
            this.currentRoom.recentReactions.push(reaction);
            if (this.currentRoom.recentReactions.length > 20) {
              this.currentRoom.recentReactions.shift();
            }
          }
          this.notify('reaction', reaction);
        } catch {}
      });

      this.eventSource.addEventListener('chat_message', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          const msg = parsed.data;
          if (this.currentRoom) {
            if (!this.currentRoom.chatMessages) this.currentRoom.chatMessages = [];
            this.currentRoom.chatMessages.push(msg);
            if (this.currentRoom.chatMessages.length > 100) {
              this.currentRoom.chatMessages.shift();
            }
          }
          this.notify('chat_message', msg);
        } catch {}
      });

      this.eventSource.addEventListener('chat_deleted', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          const { messageId } = parsed.data;
          if (this.currentRoom && this.currentRoom.chatMessages) {
            this.currentRoom.chatMessages = this.currentRoom.chatMessages.filter((m) => m.id !== messageId);
          }
          this.notify('chat_deleted', { messageId });
        } catch {}
      });

      this.eventSource.addEventListener('code_renewed', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          if (this.currentRoom) {
            this.currentRoom.roomCode = parsed.data.roomCode;
            this.currentRoom.expiresAt = parsed.data.expiresAt;
            this.currentRoom.timeRemainingSeconds = parsed.data.timeRemainingSeconds;
            this.notify('room_update', this.currentRoom);
          }
        } catch {}
      });

      this.eventSource.addEventListener('session_closed', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          this.closeEventStream();
          this.currentRoom = null;
          try {
            soundEngine.pause();
            soundEngine.stopRadio();
          } catch (err) {}
          this.notify('session_closed', parsed.data);
          this.notify('room_update', null);
        } catch {}
      });

      this.eventSource.addEventListener('session_expired', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          this.closeEventStream();
          this.currentRoom = null;
          try {
            soundEngine.pause();
            soundEngine.stopRadio();
          } catch (err) {}
          this.notify('session_expired', parsed.data);
          this.notify('room_update', null);
        } catch {}
      });

      this.eventSource.addEventListener('moderation_report', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          this.notify('moderation_report', parsed.data);
        } catch {}
      });

      this.eventSource.addEventListener('participant_removed', (e: MessageEvent) => {
        try {
          const parsed = JSON.parse(e.data);
          this.closeEventStream();
          this.currentRoom = null;
          try {
            soundEngine.pause();
            soundEngine.stopRadio();
          } catch (err) {}
          this.notify('participant_removed', parsed.data);
          this.notify('room_update', null);
        } catch {}
      });

      this.eventSource.onerror = () => {
        // Fallback or retry
      };

    } catch (err) {
      console.warn('SSE not supported or failed, falling back to polling', err);
    }
  }

  private closeEventStream() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }
}

export const syncListeningService = new SyncListeningService();
