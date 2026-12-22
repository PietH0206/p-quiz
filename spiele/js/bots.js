// ------------------------------------------------------------
// Computerspieler
//
// Ein Computer ist ein ganz normaler Eintrag unter players/ mit bot: true.
// Das Haupthandy zieht für ihn: Jedes Spiel mit `bots: true` (games.js) gibt neben
// update/unmount auch bot(id, stufe) zurück. Die Funktion sagt, was der Computer
// gerade tun will, oder null, wenn er nichts zu tun hat:
//   { key, wait, hurry, run }
//   key   – Kennung der Situation (jede wird nur einmal gespielt)
//   wait  – Bedenkzeit in ms
//   hurry – alle Menschen sind fertig, nicht mehr trödeln
//   run() – schreibt den Zug in die Datenbank, genau wie ein Spielerhandy
// ------------------------------------------------------------
import { db } from './backend.js';
import { COLORS } from './room.js';
import { MAX_PLAYERS } from './config.js';

export const LEVELS = [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer']];
export const levelOf = (room) => Math.max(0, LEVELS.findIndex(([id]) => id === (room?.botLevel || 'mittel')));   // 0, 1, 2
const NAMES = ['Chip', 'Bolzen', 'Pixel', 'Turbo', 'Rosti', 'Zahnrad', 'Dynamo', 'Blechi', 'Funki', 'Schraubi', 'Volt', 'Kolben', 'Sirene', 'Akku', 'Magneto', 'Lötkolben'];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function newBot(players) {
  const names = NAMES.filter((n) => !players.some((p) => p.name.toLowerCase() === n.toLowerCase()));
  const colors = COLORS.filter((c) => !players.some((p) => p.color === c));
  return {
    id: 'bot' + Math.random().toString(36).slice(2, 10),
    data: { name: pick(names.length ? names : NAMES), color: pick(colors.length ? colors : COLORS), joinedAt: Date.now(), online: true, bot: true }
  };
}
export function addBot(code, players) {
  if (players.length >= MAX_PLAYERS) return Promise.resolve();
  const b = newBot(players);
  return db.set(`rooms/${code}/players/${b.id}`, b.data);
}
export const setLevel = (code, id) => db.update(`rooms/${code}`, { botLevel: id });

// Läuft auf dem Haupthandy, solange ein Spiel offen ist
export function driveBots(state) {
  const mem = new Map();
  const t = setInterval(() => {
    const { inst, bots, level } = state();
    if (!inst?.bot) return;
    const now = Date.now();
    for (const b of bots) {
      let a = null;
      try { a = inst.bot(b.id, level); } catch (e) { console.error('Computer', e); }
      if (!a) { mem.delete(b.id); continue; }
      let m = mem.get(b.id);
      if (!m || m.key !== a.key) { m = { key: a.key, due: now + a.wait }; mem.set(b.id, m); }
      if (a.hurry && m.due - now > 1000) m.due = now + 300 + Math.random() * 700;
      if (now >= m.due) {
        m.due = now + 5000;   // kam der Zug nicht an, nach 5 s nochmal versuchen
        Promise.resolve(a.run()).catch((e) => console.error('Computer', e));
      }
    }
  }, 250);
  return () => clearInterval(t);
}

// ---------- Hilfen für die Spiele ----------
export const between = (a, b) => a + Math.random() * (b - a);
export const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
// Sind alle Menschen fertig? done(p) → true/false
export function humansDone(players, done) {
  const h = players.filter((p) => !p.bot && p.online !== false);
  return h.length > 0 && h.every(done);
}
