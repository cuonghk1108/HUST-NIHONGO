import type { Server as HttpServer } from 'node:http';
import crypto from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { AdvancedLearningService } from './advancedLearningService.ts';
import { isAllowedOrigin } from '../middleware/auth.ts';

interface ArenaPlayer {
  ws: WebSocket;
  name: string;
  score: number;
  updatesCount: number;
}

interface ArenaRoom {
  code: string;
  level: string;
  mode: 'vocab' | 'kanji';
  createdAt: number;
  players: ArenaPlayer[];
  questions: ReturnType<typeof AdvancedLearningService.buildArenaQuestions>;
}

const MAX_ROOMS = 200;
const ROOM_TTL_MS = 30 * 60 * 1000;
const ALLOWED_LEVELS = new Set(['N5', 'N4', 'N3', 'N2', 'N1']);
const rooms = new Map<string, ArenaRoom>();

function pruneStaleRooms(): void {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > ROOM_TTL_MS || room.players.length === 0) {
      rooms.delete(code);
    }
  }
}

function broadcastRoom(room: ArenaRoom, payload: Record<string, unknown>) {
  const msg = JSON.stringify(payload);
  for (const p of room.players) {
    if (p.ws.readyState === WebSocket.OPEN) {
      p.ws.send(msg);
    }
  }
}

export function attachArenaWebSocketServer(httpServer: HttpServer): void {
  const wss = new WebSocketServer({
    server: httpServer,
    path: '/ws/arena',
    maxPayload: 16 * 1024, // 16 KB frame limit prevents WS memory exhaustion (SEC-004)
    verifyClient: ({ origin }: { origin: string }) => isAllowedOrigin(origin), // Anti-CSWSH origin check
  });

  wss.on('connection', (ws) => {
    let currentRoom: ArenaRoom | null = null;
    let me: ArenaPlayer | null = null;

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw)) as {
          type?: string;
          roomCode?: string;
          name?: string;
          level?: string;
          mode?: 'vocab' | 'kanji';
          deltaScore?: number;
        };

        if (msg.type === 'create') {
          if (currentRoom) {
            ws.send(JSON.stringify({ type: 'error', message: 'Bạn đang ở trong một phòng đấu rồi.' }));
            return;
          }
          pruneStaleRooms();
          if (rooms.size >= MAX_ROOMS) {
            ws.send(JSON.stringify({ type: 'error', message: 'Đấu trường đang đầy phòng. Vui lòng thử lại sau ít phút.' }));
            return;
          }
          const code = crypto.randomBytes(3).toString('hex').toUpperCase();
          const rawLevel = String(msg.level || 'N5').toUpperCase();
          const level = ALLOWED_LEVELS.has(rawLevel) ? rawLevel : 'N5';
          const mode = msg.mode === 'kanji' ? 'kanji' : 'vocab';
          const questions = AdvancedLearningService.buildArenaQuestions(level, mode);
          me = { ws, name: String(msg.name || 'Học viên 1').trim().slice(0, 30) || 'Học viên 1', score: 0, updatesCount: 0 };
          currentRoom = { code, level, mode, createdAt: Date.now(), players: [me], questions };
          rooms.set(code, currentRoom);
          ws.send(JSON.stringify({ type: 'room_created', roomCode: code, level, mode }));
          return;
        }

        if (msg.type === 'join' && msg.roomCode) {
          if (currentRoom) {
            ws.send(JSON.stringify({ type: 'error', message: 'Bạn đang ở trong một phòng đấu rồi.' }));
            return;
          }
          const code = String(msg.roomCode).trim().toUpperCase();
          const room = rooms.get(code);
          if (!room || room.players.length >= 2) {
            ws.send(JSON.stringify({ type: 'error', message: 'Phòng không tồn tại hoặc đã đủ 2 người chơi.' }));
            return;
          }
          me = { ws, name: String(msg.name || 'Học viên 2').trim().slice(0, 30) || 'Học viên 2', score: 0, updatesCount: 0 };
          room.players.push(me);
          currentRoom = room;
          broadcastRoom(room, {
            type: 'match_start',
            roomCode: room.code,
            level: room.level,
            mode: room.mode,
            players: room.players.map((p) => ({ name: p.name, score: p.score })),
            questions: room.questions,
          });
          return;
        }

        if (msg.type === 'score_update' && currentRoom && me) {
          // SEC-004: Clamp per-question score delta (only 0 or 100) and cap total updates to question count
          if (me.updatesCount >= currentRoom.questions.length) {
            return;
          }
          const rawDelta = Number(msg.deltaScore || 0);
          const safeDelta = rawDelta > 0 ? 100 : 0;
          me.updatesCount += 1;
          me.score += safeDelta;
          broadcastRoom(currentRoom, {
            type: 'scores',
            players: currentRoom.players.map((p) => ({ name: p.name, score: p.score })),
          });
        }
      } catch {
        // ignore malformed packets
      }
    });

    ws.on('close', () => {
      if (!currentRoom || !me) return;
      currentRoom.players = currentRoom.players.filter((p) => p !== me);
      if (currentRoom.players.length === 0) {
        rooms.delete(currentRoom.code);
      } else {
        broadcastRoom(currentRoom, { type: 'opponent_left', message: 'Đối thủ đã rời phòng.' });
      }
    });
  });
}
