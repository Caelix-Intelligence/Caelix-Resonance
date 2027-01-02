import type { Express, Request, Response } from 'express';
import { 
  SyncParticipant, 
  SyncAudioState, 
  SyncReaction, 
  SyncRoomInfo, 
  SyncSessionCategory,
  SyncChatMessage
} from '../types.ts';

interface SyncModerationReport {
  id: string;
  roomCode: string;
  reporterId: string;
  reporterName: string;
  targetUserId: string;
  targetUserName: string;
  messageId?: string;
  reason: string;
  details?: string;
  createdAt: number;
}

interface InternalSyncRoom {
  roomCode: string;
  hostId: string;
  hostName: string;
  hostAvatarId: string;
  hostAvatarCustomImage?: string;
  createdAt: number;
  expiresAt: number;
  category: SyncSessionCategory;
  title: string;
  audioState: SyncAudioState;
  participants: Map<string, SyncParticipant>;
  sseClients: Map<string, Response>;
  recentReactions: SyncReaction[];
  chatMessages: SyncChatMessage[];
  kickedUserIds: Set<string>;
  reports: SyncModerationReport[];
}

const activeRooms = new Map<string, InternalSyncRoom>();

// Generate user-friendly 6-character room code (e.g. CX-7492)
function generateRoomCode(): string {
  const prefix = 'CX';
  const digits = Math.floor(1000 + Math.random() * 9000);
  const code = `${prefix}-${digits}`;
  if (activeRooms.has(code)) {
    return generateRoomCode();
  }
  return code;
}

// Helper to normalize room code (handle lowercase, spaces, missing hyphens)
function normalizeCode(raw: string): string {
  if (!raw) return '';
  const cleaned = raw.toUpperCase().replace(/\s+/g, '').trim();
  if (cleaned.length === 6 && !cleaned.includes('-')) {
    return `${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
  }
  return cleaned;
}

// Convert internal room to public client payload
function sanitizeRoomInfo(room: InternalSyncRoom): SyncRoomInfo {
  const now = Date.now();
  const timeRemainingSeconds = Math.max(0, Math.floor((room.expiresAt - now) / 1000));
  
  return {
    roomCode: room.roomCode,
    hostId: room.hostId,
    hostName: room.hostName,
    createdAt: room.createdAt,
    expiresAt: room.expiresAt,
    timeRemainingSeconds,
    category: room.category,
    title: room.title,
    audioState: room.audioState,
    participants: Array.from(room.participants.values()),
    recentReactions: room.recentReactions.slice(-15),
    chatMessages: room.chatMessages.slice(-50),
  };
}

// Broadcast event to all connected SSE clients in a room
function broadcastToRoom(room: InternalSyncRoom, eventType: string, payload: any) {
  const data = JSON.stringify({ type: eventType, data: payload, timestamp: Date.now() });
  for (const [userId, clientRes] of room.sseClients.entries()) {
    try {
      clientRes.write(`event: ${eventType}\ndata: ${data}\n\n`);
    } catch (e) {
      room.sseClients.delete(userId);
    }
  }
}

// Periodic cleanup of abandoned or expired rooms
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of activeRooms.entries()) {
    // If expired for more than 15 minutes and no participants active
    if (now > room.expiresAt + 15 * 60 * 1000) {
      // Close any remaining SSE connections
      broadcastToRoom(room, 'session_expired', { message: 'Sessie is verlopen.' });
      activeRooms.delete(code);
    }
  }
}, 60 * 1000);

export function setupSyncSessionRoutes(app: Express) {
  // 1. Create a new Synchronized Listening Room (Host as Orchestrator)
  app.post('/api/sync-session/create', (req: Request, res: Response) => {
    try {
      const {
        hostId,
        hostName,
        avatarId,
        avatarCustomImage,
        category,
        title,
        initialAudioState,
      } = req.body;

      if (!hostId || !hostName) {
        return res.status(400).json({ error: 'hostId en hostName zijn verplicht' });
      }

      const roomCode = generateRoomCode();
      const now = Date.now();
      const expiresAt = now + 15 * 60 * 1000; // 15 minutes valid code

      const hostParticipant: SyncParticipant = {
        id: hostId,
        name: hostName,
        avatarId: avatarId || 'zen_lotus',
        avatarCustomImage: avatarCustomImage || undefined,
        role: 'orchestrator',
        isLive: true,
        joinedAt: now,
        lastSeenAt: now,
        deviceType: req.headers['user-agent']?.includes('Mobile') ? 'Mobile' : 'Desktop',
      };

      const defaultAudioState: SyncAudioState = {
        audioType: initialAudioState?.audioType || 'soundscape',
        soundscapeId: initialAudioState?.soundscapeId || 'relax',
        soundscapeName: initialAudioState?.soundscapeName || 'Relax',
        soundscapeSubtitle: initialAudioState?.soundscapeSubtitle || 'Kalmeert je geest & activeert herstel',
        binauralType: initialAudioState?.binauralType || 'alpha',
        binauralHz: initialAudioState?.binauralHz || 10,
        radioChannelId: initialAudioState?.radioChannelId,
        radioChannelTitle: initialAudioState?.radioChannelTitle,
        radioChannelSubtitle: initialAudioState?.radioChannelSubtitle,
        radioGenre: initialAudioState?.radioGenre,
        radioGenreLabel: initialAudioState?.radioGenreLabel,
        radioStreamUrl: initialAudioState?.radioStreamUrl,
        radioImageUrl: initialAudioState?.radioImageUrl,
        isPlaying: Boolean(initialAudioState?.isPlaying),
        masterTimestampMs: 0,
        serverSentAt: now,
        sessionCategory: category || 'intervisie',
        sessionTitle: title || 'Gezamenlijke Luister Sessie',
        natureLayers: initialAudioState?.natureLayers || {
          rain: { enabled: false, volume: 0.5 },
          wind: { enabled: false, volume: 0.4 },
          forest: { enabled: false, volume: 0.5 },
          fireplace: { enabled: false, volume: 0.4 },
        },
        activeBreathingPhase: 'idle',
      };

      const room: InternalSyncRoom = {
        roomCode,
        hostId,
        hostName,
        hostAvatarId: avatarId || 'zen_lotus',
        hostAvatarCustomImage: avatarCustomImage,
        createdAt: now,
        expiresAt,
        category: category || 'intervisie',
        title: title || 'Gezamenlijke Luister Sessie',
        audioState: defaultAudioState,
        participants: new Map([[hostId, hostParticipant]]),
        sseClients: new Map(),
        recentReactions: [],
        chatMessages: [],
        kickedUserIds: new Set(),
        reports: [],
      };

      activeRooms.set(roomCode, room);

      return res.json({
        success: true,
        room: sanitizeRoomInfo(room),
      });
    } catch (e: any) {
      console.error('Error in /api/sync-session/create:', e);
      return res.status(500).json({ error: e.message || 'Fout bij aanmaken sessie' });
    }
  });

  // 2. Join Room using Room Code
  app.post('/api/sync-session/join', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        userName,
        avatarId,
        avatarCustomImage,
      } = req.body;

      if (!rawCode || !userId || !userName) {
        return res.status(400).json({ error: 'roomCode, userId en userName zijn verplicht' });
      }

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ 
          error: `Geen actieve sessie gevonden voor code ${roomCode}. Controleer de code of vraag de teamleider om een nieuwe code.` 
        });
      }

      const now = Date.now();
      if (now > room.expiresAt) {
        return res.status(410).json({ 
          error: `De code ${roomCode} is verlopen (geldigheidsduur van 15 minuten verstreken). Vraag de teamleider om de code te vernieuwen.` 
        });
      }

      if (room.kickedUserIds.has(userId)) {
        return res.status(403).json({
          error: 'Je toegang tot deze sessie is geblokkeerd door de host.',
        });
      }

      const isHost = userId === room.hostId;
      const participant: SyncParticipant = {
        id: userId,
        name: userName,
        avatarId: avatarId || 'calm_wave',
        avatarCustomImage: avatarCustomImage || undefined,
        role: isHost ? 'orchestrator' : 'listener',
        isLive: true,
        joinedAt: now,
        lastSeenAt: now,
        deviceType: req.headers['user-agent']?.includes('Mobile') ? 'Mobile' : 'Desktop',
      };

      room.participants.set(userId, participant);

      // Broadcast update to all room members
      broadcastToRoom(room, 'participant_update', {
        event: 'join',
        participant,
        participants: Array.from(room.participants.values()),
      });

      return res.json({
        success: true,
        room: sanitizeRoomInfo(room),
      });
    } catch (e: any) {
      console.error('Error in /api/sync-session/join:', e);
      return res.status(500).json({ error: e.message || 'Fout bij deelnemen aan sessie' });
    }
  });

  // 3. Update Audio State (Orchestrator only)
  app.post('/api/sync-session/state', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        audioState,
      } = req.body;

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      if (room.hostId !== userId) {
        return res.status(403).json({ error: 'Alleen de teamleider/orchestrator kan de audiostream wijzigen' });
      }

      const now = Date.now();
      room.audioState = {
        ...room.audioState,
        ...audioState,
        serverSentAt: now,
      };

      // Broadcast audio state change to all connected listeners immediately
      broadcastToRoom(room, 'audio_state', room.audioState);

      return res.json({
        success: true,
        audioState: room.audioState,
      });
    } catch (e: any) {
      console.error('Error in /api/sync-session/state:', e);
      return res.status(500).json({ error: e.message || 'Fout bij bijwerken audiostatus' });
    }
  });

  // 4. Send Emoji Reaction in Session
  app.post('/api/sync-session/reaction', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        emoji,
      } = req.body;

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      const participant = room.participants.get(userId);
      const reaction: SyncReaction = {
        id: `rx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: userId || 'anonymous',
        userName: participant?.name || 'Deelnemer',
        userAvatarId: participant?.avatarId || 'zen_lotus',
        userAvatarCustomImage: participant?.avatarCustomImage,
        emoji: emoji || '❤️',
        timestamp: Date.now(),
      };

      room.recentReactions.push(reaction);
      if (room.recentReactions.length > 30) {
        room.recentReactions.shift();
      }

      broadcastToRoom(room, 'reaction', reaction);

      return res.json({ success: true, reaction });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij verzenden reactie' });
    }
  });

  // 4b. Update Emotion / Mood State ("Hoe voel jij je?")
  app.post('/api/sync-session/emotion', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        emotions,
        emoji,
        label,
      } = req.body;

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      const participant = room.participants.get(userId);
      if (participant) {
        const emotionList = Array.isArray(emotions) && emotions.length > 0 
          ? emotions.slice(0, 4) 
          : [{ emoji: emoji || '😌', label: label || 'Ontspannen' }];

        participant.currentEmotion = {
          emotions: emotionList,
          emoji: emotionList[0]?.emoji || '😌',
          label: emotionList[0]?.label || 'Ontspannen',
          updatedAt: Date.now(),
        };

        // Broadcast participant update so all group members see updated emotion
        broadcastToRoom(room, 'participant_update', {
          event: 'emotion_update',
          userId,
          participants: Array.from(room.participants.values()),
        });
      }

      return res.json({ success: true, currentEmotion: participant?.currentEmotion });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij doorgeven gemoedstoestand' });
    }
  });

  // 4c. Send Ephemeral Live Chat Message
  app.post('/api/sync-session/chat/send', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        text,
      } = req.body;

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      if (room.kickedUserIds.has(userId)) {
        return res.status(403).json({ error: 'Je bent geblokkeerd in deze sessie.' });
      }

      if (!text || !text.trim()) {
        return res.status(400).json({ error: 'Berichttekst mag niet leeg zijn' });
      }

      const participant = room.participants.get(userId);
      const message: SyncChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: userId || 'anonymous',
        userName: participant?.name || 'Deelnemer',
        userAvatarId: participant?.avatarId || 'zen_lotus',
        userAvatarCustomImage: participant?.avatarCustomImage,
        text: text.trim().slice(0, 500), // Max 500 characters
        timestamp: Date.now(),
      };

      room.chatMessages.push(message);
      if (room.chatMessages.length > 100) {
        room.chatMessages.shift();
      }

      broadcastToRoom(room, 'chat_message', message);

      return res.json({ success: true, message });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij versturen chatbericht' });
    }
  });

  // 4d. Delete Own Live Chat Message for Everyone
  app.post('/api/sync-session/chat/delete', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        messageId,
      } = req.body;

      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      const isHost = userId === room.hostId;
      const index = room.chatMessages.findIndex((m) => m.id === messageId);

      if (index !== -1) {
        const msg = room.chatMessages[index];
        // User can delete their own message, or host can moderate
        if (msg.userId === userId || isHost) {
          room.chatMessages.splice(index, 1);
          broadcastToRoom(room, 'chat_deleted', { messageId });
          return res.json({ success: true, messageId });
        } else {
          return res.status(403).json({ error: 'Je kunt alleen je eigen berichten verwijderen' });
        }
      }

      return res.status(404).json({ error: 'Bericht niet gevonden' });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij verwijderen bericht' });
    }
  });

  // 4e. Report User or Chat Content (Google Play UGC Compliance)
  app.post('/api/sync-session/moderation/report', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        reporterId,
        targetUserId,
        targetUserName,
        messageId,
        reason,
        details,
      } = req.body || {};

      const roomCode = normalizeCode(typeof rawCode === 'string' ? rawCode : '');
      const room = activeRooms.get(roomCode);
      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      if (typeof reporterId !== 'string' || typeof targetUserId !== 'string' || !reporterId || !targetUserId) {
        return res.status(400).json({ error: 'Ongeldige meldingsgegevens' });
      }

      const allowedReasons = ['harassment', 'inappropriate', 'spam', 'other'];
      const cleanReason = typeof reason === 'string' && allowedReasons.includes(reason) ? reason : 'other';
      const cleanDetails = typeof details === 'string' ? details.trim().slice(0, 300) : '';
      const reporter = room.participants.get(reporterId);
      const target = room.participants.get(targetUserId);

      const report: SyncModerationReport = {
        id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        roomCode,
        reporterId,
        reporterName: reporter?.name || 'Deelnemer',
        targetUserId,
        targetUserName: target?.name || (typeof targetUserName === 'string' ? targetUserName.slice(0, 80) : 'Deelnemer'),
        messageId: typeof messageId === 'string' ? messageId.slice(0, 80) : undefined,
        reason: cleanReason,
        details: cleanDetails || undefined,
        createdAt: Date.now(),
      };

      room.reports.push(report);
      if (room.reports.length > 50) {
        room.reports.shift();
      }

      // Notify session host / moderator via SSE so they can take immediate action
      const hostSse = room.sseClients.get(room.hostId);
      if (hostSse) {
        try {
          const payload = JSON.stringify({
            type: 'moderation_report',
            data: {
              reportId: report.id,
              targetUserId: report.targetUserId,
              targetUserName: report.targetUserName,
              messageId: report.messageId,
              reason: report.reason,
            },
            timestamp: Date.now(),
          });
          hostSse.write(`event: moderation_report\ndata: ${payload}\n\n`);
        } catch {
          // ignore broken host SSE
        }
      }

      return res.json({
        success: true,
        reportId: report.id,
      });
    } catch {
      return res.status(500).json({ error: 'Fout bij verwerken melding' });
    }
  });

  // 4f. Block / Remove Disruptive User (Host can remove from session; listeners hide locally)
  app.post('/api/sync-session/moderation/block', (req: Request, res: Response) => {
    try {
      const {
        roomCode: rawCode,
        userId,
        targetUserId,
        kickFromRoom,
      } = req.body || {};

      const roomCode = normalizeCode(typeof rawCode === 'string' ? rawCode : '');
      const room = activeRooms.get(roomCode);
      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      if (typeof userId !== 'string' || typeof targetUserId !== 'string' || !targetUserId) {
        return res.status(400).json({ error: 'Ongeldige blokkeeractie' });
      }

      // If the host requests removal, kick participant and remove their chat messages
      if (kickFromRoom && userId === room.hostId && targetUserId !== room.hostId) {
        room.kickedUserIds.add(targetUserId);
        room.participants.delete(targetUserId);
        room.chatMessages = room.chatMessages.filter((m) => m.userId !== targetUserId);

        const targetSse = room.sseClients.get(targetUserId);
        if (targetSse) {
          try {
            const payload = JSON.stringify({
              type: 'participant_removed',
              data: { message: 'Je bent door de host uit deze sessie verwijderd.' },
              timestamp: Date.now(),
            });
            targetSse.write(`event: participant_removed\ndata: ${payload}\n\n`);
            targetSse.end();
          } catch {
            // ignore
          }
          room.sseClients.delete(targetUserId);
        }

        broadcastToRoom(room, 'participant_update', {
          event: 'kick',
          userId: targetUserId,
          participants: Array.from(room.participants.values()),
        });
      }

      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Fout bij blokkeren deelnemer' });
    }
  });

  // 5. Renew / Extend Room Code Expiration by 15 minutes (Orchestrator only)
  app.post('/api/sync-session/renew-code', (req: Request, res: Response) => {
    try {
      const { roomCode: rawCode, userId, generateNewCode } = req.body;
      const oldCode = normalizeCode(rawCode);
      const room = activeRooms.get(oldCode);

      if (!room) {
        return res.status(404).json({ error: 'Sessie niet gevonden' });
      }

      if (room.hostId !== userId) {
        return res.status(403).json({ error: 'Alleen de teamleider kan de code vernieuwen' });
      }

      const now = Date.now();
      room.expiresAt = now + 15 * 60 * 1000;

      let targetCode = oldCode;
      if (generateNewCode) {
        activeRooms.delete(oldCode);
        targetCode = generateRoomCode();
        room.roomCode = targetCode;
        activeRooms.set(targetCode, room);
      }

      broadcastToRoom(room, 'code_renewed', {
        roomCode: targetCode,
        expiresAt: room.expiresAt,
        timeRemainingSeconds: 15 * 60,
      });

      return res.json({
        success: true,
        roomCode: targetCode,
        expiresAt: room.expiresAt,
        timeRemainingSeconds: 15 * 60,
      });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij vernieuwen code' });
    }
  });

  // 6. Leave Session (Listener)
  app.post('/api/sync-session/leave', (req: Request, res: Response) => {
    try {
      const { roomCode: rawCode, userId } = req.body;
      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (room && userId) {
        const p = room.participants.get(userId);
        if (p) {
          p.isLive = false;
          p.lastSeenAt = Date.now();
        }
        room.sseClients.delete(userId);

        broadcastToRoom(room, 'participant_update', {
          event: 'leave',
          userId,
          participants: Array.from(room.participants.values()),
        });
      }

      return res.json({ success: true });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij verlaten' });
    }
  });

  // 7. Close Session (Orchestrator ends session for everyone)
  app.post('/api/sync-session/close', (req: Request, res: Response) => {
    try {
      const { roomCode: rawCode, userId } = req.body;
      const roomCode = normalizeCode(rawCode);
      const room = activeRooms.get(roomCode);

      if (!room) {
        return res.json({ success: true });
      }

      if (room.hostId !== userId) {
        return res.status(403).json({ error: 'Alleen de teamleider kan de sessie beëindigen' });
      }

      // Notify all connected listeners that session has been closed
      broadcastToRoom(room, 'session_closed', {
        message: 'De gezamenlijke luistersessie is beëindigd door de teamleider.',
        hostName: room.hostName,
        closedAt: Date.now(),
      });

      // Cleanup room
      activeRooms.delete(roomCode);

      return res.json({ success: true, message: 'Sessie succesvol gesloten' });
    } catch (e: any) {
      return res.status(500).json({ error: 'Fout bij sluiten sessie' });
    }
  });

  // 8. Get Room Info Snapshot
  app.get('/api/sync-session/room/:roomCode', (req: Request, res: Response) => {
    const roomCode = normalizeCode(req.params.roomCode);
    const room = activeRooms.get(roomCode);

    if (!room) {
      return res.status(404).json({ error: 'Sessie niet gevonden of verlopen' });
    }

    return res.json({
      success: true,
      room: sanitizeRoomInfo(room),
    });
  });

  // 9. Real-Time Server-Sent Events (SSE) Stream
  app.get('/api/sync-session/stream/:roomCode', (req: Request, res: Response) => {
    const roomCode = normalizeCode(req.params.roomCode);
    const userId = (req.query.userId as string) || `guest_${Date.now()}`;
    const room = activeRooms.get(roomCode);

    if (!room) {
      return res.status(404).json({ error: 'Sessie niet gevonden' });
    }

    // Set headers for Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    // Store SSE client
    room.sseClients.set(userId, res);

    // Send initial snapshot immediately
    const initialData = JSON.stringify({
      type: 'init',
      data: sanitizeRoomInfo(room),
      timestamp: Date.now(),
    });
    res.write(`event: init\ndata: ${initialData}\n\n`);

    // Heartbeat every 15 seconds to keep connection alive
    const heartbeat = setInterval(() => {
      try {
        res.write(`event: heartbeat\ndata: ${JSON.stringify({ ping: Date.now() })}\n\n`);
      } catch (err) {
        clearInterval(heartbeat);
        room.sseClients.delete(userId);
      }
    }, 15000);

    // Clean up on client disconnect
    req.on('close', () => {
      clearInterval(heartbeat);
      room.sseClients.delete(userId);
      const participant = room.participants.get(userId);
      if (participant && !participant.isLive) {
        broadcastToRoom(room, 'participant_update', {
          event: 'leave',
          userId,
          participants: Array.from(room.participants.values()),
        });
      }
    });
  });
}
