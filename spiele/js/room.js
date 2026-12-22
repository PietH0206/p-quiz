// ------------------------------------------------------------
// Räume: erstellen, beitreten, verlassen, Spiel starten/beenden
//
// party/rooms/{CODE}
//   host, hostOnline, createdAt, state ('lobby' | 'playing'), game,
//   solo: true = alleine spielen (Raum liegt nur auf diesem Handy)
//   botLevel: 'leicht' | 'mittel' | 'schwer' (Stärke der Computerspieler)
//   players/{id}: { name, color, joinedAt, online, bot }
//   gameData: Spielstand des laufenden Spiels (wird beim Beenden gelöscht)
// ------------------------------------------------------------
import { db, deviceId, sessionStore } from './backend.js';
import { MAX_PLAYERS, ROOM_MAX_AGE_HOURS, KEY_SUFFIX } from './config.js';

export const me = deviceId;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');

export const COLORS = ['#FFB3D9', '#7BE0C3', '#9FB4FF', '#FFD38A', '#C9A7FF', '#FF9F8A',
                       '#8FE3FF', '#B8E986', '#FFE27A', '#F7A8FF', '#A8C5D6', '#FFC2A8'];

// ---------- Sitzung merken (zum Wiederkommen nach Neuladen) ----------
export const session = {
  get() { try { return JSON.parse(sessionStore.getItem('party-session' + KEY_SUFFIX)); } catch { return null; } },
  set(v) { try { sessionStore.setItem('party-session' + KEY_SUFFIX, JSON.stringify(v)); } catch { /* egal */ } },
  clear() { try { sessionStore.removeItem('party-session' + KEY_SUFFIX); } catch { /* egal */ } }
};
export const profile = {
  get() { try { return JSON.parse(localStorage.getItem('party-profile' + KEY_SUFFIX)) || {}; } catch { return {}; } },
  set(v) { try { localStorage.setItem('party-profile' + KEY_SUFFIX, JSON.stringify(v)); } catch { /* egal */ } }
};

// Nur vollständige Spielereinträge zählen (ein Abbruch kann Reste wie {online:false} hinterlassen)
export function playersList(room) {
  return Object.entries(room?.players || {})
    .filter(([, p]) => p && p.name)
    .map(([id, p]) => ({ id, ...p }))
    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
}

async function cleanupOldRooms() {
  try {
    const rooms = await db.get('rooms');
    const limit = Date.now() - ROOM_MAX_AGE_HOURS * 3600e3;
    const old = Object.entries(rooms || {}).filter(([, r]) => !r?.createdAt || r.createdAt < limit).map(([c]) => c);
    if (old.length) await db.update('rooms', Object.fromEntries(old.map((c) => [c, null])));
  } catch (e) { console.warn('Aufräumen nicht möglich', e); }
}

export async function createRoom({ plays, name, color, solo = false, bot = null }) {
  await cleanupOldRooms();
  let code;
  for (let i = 0; i < 8; i++) {
    code = newCode();
    if (!(await db.get(`rooms/${code}/createdAt`))) break;
  }
  const now = Date.now();
  const room = { host: me, hostOnline: true, createdAt: now, state: 'lobby', game: null };
  if (plays) room.players = { [me]: { name, color, joinedAt: now, online: true } };
  if (solo) room.solo = true;
  if (bot) room.players[bot.id] = { ...bot.data, joinedAt: now + 1 };
  await db.set(`rooms/${code}`, room);
  session.set(solo ? { code, solo: true } : { code });
  return code;
}

export async function joinRoom(code, { name, color }) {
  const room = await db.get(`rooms/${code}`);
  if (!room?.createdAt) throw new Error('Diesen Raum gibt es nicht. Prüf den Code.');
  const list = playersList(room);
  const already = list.find((p) => p.id === me);
  if (!already) {
    const bot = list.length >= MAX_PLAYERS && list.filter((p) => p.bot).pop();   // Menschen gehen vor
    if (bot) await db.remove(`rooms/${code}/players/${bot.id}`);
    else if (list.length >= MAX_PLAYERS) throw new Error(`Der Raum ist voll (${MAX_PLAYERS} Spieler).`);
    if (list.some((p) => p.name.trim().toLowerCase() === name.trim().toLowerCase())) throw new Error('Den Namen gibt es schon. Nimm einen anderen.');
  }
  await db.update(`rooms/${code}/players/${me}`, { name, color, joinedAt: already?.joinedAt || Date.now(), online: true });
  session.set({ code });
}

// Haupthandy spielt (nicht) mit
export async function setHostPlays(code, plays, { name, color } = {}) {
  if (plays) await db.update(`rooms/${code}/players/${me}`, { name, color, joinedAt: Date.now(), online: true });
  else await db.remove(`rooms/${code}/players/${me}`);
}

export const leaveRoom = async (code) => { session.clear(); await db.remove(`rooms/${code}/players/${me}`); };
export const kick = (code, id) => db.remove(`rooms/${code}/players/${id}`);
export const closeRoom = async (code) => { session.clear(); await db.remove(`rooms/${code}`); };
export const startGame = (code, game) => db.update(`rooms/${code}`, { state: 'playing', game, gameData: null });
export const endGame = (code) => db.update(`rooms/${code}`, { state: 'lobby', game: null, gameData: null });
export const watchRoom = (code, cb, onError) => db.listen(`rooms/${code}`, cb, onError);

// Online-Status melden (Haupthandy und/oder Spieler)
export function setupPresence(code, { asHost, asPlayer }) {
  const stops = [];
  if (asHost) stops.push(db.presence(`rooms/${code}`, { hostOnline: true }, { hostOnline: false }));
  if (asPlayer) stops.push(db.presence(`rooms/${code}/players/${me}`, { online: true }, { online: false }));
  return () => stops.forEach((s) => s());
}
