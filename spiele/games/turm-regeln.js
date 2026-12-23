// ------------------------------------------------------------
// TURMZAUBER – reine Regeln (ohne Oberfläche, testbar)
// 28 Karten als drei Türme (Reihen 3, 6, 9, 10), 1 offene Karte, 20 im Stapel (3 Karten bleiben draußen).
// Karte = "Rang|Farbe" (Rang 1–13). Weg darf, was offen liegt und genau eins höher oder tiefer ist; Ass passt an 2 und König.
// Ein Spielverlauf ist eine Zeichenkette aus Zügen: 'A'… = Karte 0–27, 'd' = Stapelkarte aufdecken.
// Alle bekommen dieselbe Kartenfolge; aus ihr und den Zügen lässt sich jeder Stand nachspielen.
// ------------------------------------------------------------
import { shuffle } from './kit.js';

export const STOCK = 20, END = 29 + STOCK;
export const POS = [];                                       // [Reihe, Spalte in Kartenbreiten 0–9]
for (const t of [0, 3, 6]) POS.push([0, 1.5 + t]);
for (const t of [0, 3, 6]) POS.push([1, 1 + t], [1, 2 + t]);
for (let i = 0; i < 9; i++) POS.push([2, .5 + i]);
for (let i = 0; i < 10; i++) POS.push([3, i]);
export const OVER = POS.map(([r, x]) => POS.flatMap(([q, y], i) => (q === r + 1 && Math.abs(y - x) === .5 ? [i] : [])));        // welche beiden Karten liegen darauf?
export const TOWER = [0, 1, 2].map((t) => { const all = new Set(), add = (i) => { all.add(i); OVER[i].forEach(add); }; add(t); return [...all]; });   // alle Karten eines Turms

export const makeDeck = () => shuffle(['C', 'S', 'H', 'D'].flatMap((s) => Array.from({ length: 13 }, (_, i) => `${i + 1}|${s}`)));
export const rank = (c) => +c.split('|')[0];
export const near = (a, b) => { const d = Math.abs(a - b); return d === 1 || d === 12; };

// ---------- Runden: jede etwas kürzer, im letzten Drittel sieht man nur noch die freien Karten ----------
export const roundSecs = (first, r, n) => Math.round(first * (1 - .45 * (n > 1 ? (r - 1) / (n - 1) : 0)));
export const sees = (r, n) => r <= Math.round(n * .6);

export const fresh = (deck) => ({ deck, gone: Array(28).fill(false), left: 28, open: deck[28], next: 29, run: 0, best: 0, score: 0, towers: [], mv: '' });
export const stock = (s) => END - s.next;
export const isOpen = (s, i) => !s.gone[i] && OVER[i].every((k) => s.gone[k]);
// Aufgedeckt zu sehen: freie Karten, mit Durchblick auch die direkt darunter
export const isSeen = (s, i, see) => !s.gone[i] && OVER[i].every((k) => s.gone[k] || (see && isOpen(s, k)));
export const fits = (s, i) => isOpen(s, i) && near(rank(s.deck[i]), rank(s.open));
export const moves = (s) => s.gone.flatMap((g, i) => (!g && fits(s, i) ? [i] : []));

// Zug ausführen → neuer Stand mit gain (Punkte) und up (abgeräumter Turm) oder null
export function step(s, m) {
  if (m === 'd') return stock(s) > 0 ? { ...s, open: s.deck[s.next], next: s.next + 1, run: 0, mv: s.mv + m, gain: 0, up: null } : null;
  const i = m.charCodeAt(0) - 65; if (!(i >= 0 && i < 28) || !fits(s, i)) return null;
  const gone = [...s.gone]; gone[i] = true; const run = s.run + 1, up = i < 3 ? i : null, towers = up == null ? s.towers : [...s.towers, up];
  const gain = run * 10 + (up == null ? 0 : towers.length * 100);
  return { ...s, gone, left: s.left - 1, open: s.deck[i], run, best: Math.max(s.best, run), score: s.score + gain, towers, mv: s.mv + m, gain, up };
}
export const code = (i) => String.fromCharCode(65 + i);
export const replay = (deck, mv = '') => [...mv].reduce((s, m) => step(s, m) || s, fresh(deck));

// ---------- Wie gut ist ein Zug? Zählt nur, was man in dem Moment sehen kann ----------
const FRESH = .35;                                           // eine neu aufgedeckte Karte ist auch etwas wert
function worth(s, i, depth, known) {
  const n = step(s, code(i)); let v = 1 + (n.up != null ? 1.5 : 0), sub = 0;
  for (let k = 0; k < 18; k++) if (!n.gone[k] && OVER[k].includes(i) && OVER[k].every((q) => n.gone[q])) v += FRESH;
  if (depth > 1) for (const k of moves(n)) if (known[k]) sub = Math.max(sub, worth(n, k, depth - 1, known));
  return v + sub;
}
const knownIn = (s, see) => s.gone.map((_, i) => isSeen(s, i, see));
// Anteil des Bestmöglichen über alle Situationen, in denen etwas ging (0–1). Aufdecken, obwohl etwas passt, zählt 0.
export function smart(deck, mv, see) {
  let s = fresh(deck), sum = 0, n = 0;
  for (const m of mv) {
    const can = moves(s);
    if (can.length) { n++; if (m !== 'd') { const known = knownIn(s, see), v = can.map((i) => worth(s, i, 6, known)); sum += v[can.indexOf(m.charCodeAt(0) - 65)] / Math.max(...v); } }
    s = step(s, m) || s;
  }
  return n ? sum / n : 0;
}
// Rundenabrechnung. Zeit und Köpfchen zählen im Verhältnis dazu, wie viel abgeräumt ist (nur durchklicken bringt nichts).
export function settle(deck, mv, see, secs) {
  const s = replay(deck, mv), part = (28 - s.left) / 28, q = smart(deck, mv, see);
  const time = Math.round(Math.max(0, secs || 0) * 10 * part), wit = Math.round(500 * q * q * part), all = s.left ? 0 : 300;
  return { cards: s.score, time, wit, all, total: s.score + time + wit + all, q: Math.round(q * 100), left: s.left, best: s.best };
}

// ---------- Computer: Zug, 'd' oder null (fertig) ----------
export function botMove(s, lvl, see) {
  const can = moves(s);
  if (!can.length || (stock(s) && Math.random() < [.14, .05, 0][lvl])) return stock(s) ? 'd' : null;
  if (lvl === 0) return code(can[Math.floor(Math.random() * can.length)]);
  const known = knownIn(s, see); let best = can[0], top = -1; for (const i of can) { const v = worth(s, i, lvl === 1 ? 2 : 6, known); if (v > top) { top = v; best = i; } }
  return code(best);
}
