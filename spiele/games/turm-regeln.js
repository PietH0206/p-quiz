// ------------------------------------------------------------
// TURMZAUBER – reine Regeln (ohne Oberfläche, testbar)
// 28 Karten als drei Türme (Reihen 3, 6, 9, 10), 1 offene Karte, 23 im Stapel, 1 Joker.
// Karte = "Rang|Farbe" (Rang 1–13). Weg darf, was offen liegt und genau eins höher oder tiefer ist; Ass passt an 2 und König.
// Ein Spielverlauf ist eine Zeichenkette aus Zügen: 'A'… = Karte 0–27, 'd' = Stapelkarte aufdecken, 'j' = Joker.
// Alle bekommen dieselbe Kartenfolge; aus ihr und den Zügen lässt sich jeder Stand nachspielen.
// ------------------------------------------------------------
import { shuffle } from './kit.js';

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

export const fresh = (deck) => ({ deck, gone: Array(28).fill(false), left: 28, open: deck[28], next: 29, joker: true, wild: false, run: 0, best: 0, score: 0, towers: [], mv: '' });
export const stock = (s) => 52 - s.next;
export const isOpen = (s, i) => !s.gone[i] && OVER[i].every((k) => s.gone[k]);
export const fits = (s, i) => isOpen(s, i) && (s.wild || near(rank(s.deck[i]), rank(s.open)));
export const moves = (s) => s.gone.flatMap((g, i) => (!g && fits(s, i) ? [i] : []));
export const stuck = (s) => !s.left || (!stock(s) && !s.joker && !moves(s).length);

// Zug ausführen → neuer Stand mit gain (Punkte) und up (abgeräumter Turm) oder null
export function step(s, m) {
  if (m === 'd') return stock(s) ? { ...s, open: s.deck[s.next], next: s.next + 1, wild: false, run: 0, mv: s.mv + m, gain: 0, up: null } : null;
  if (m === 'j') return s.joker && s.left ? { ...s, joker: false, wild: true, mv: s.mv + m, gain: 0, up: null } : null;      // Joker: jede offene Karte passt, die Serie läuft weiter
  const i = m.charCodeAt(0) - 65; if (!(i >= 0 && i < 28) || !fits(s, i)) return null;
  const gone = [...s.gone]; gone[i] = true; const run = s.run + 1, up = i < 3 ? i : null, towers = up == null ? s.towers : [...s.towers, up];
  const gain = run * 10 + (up == null ? 0 : towers.length * 100);
  return { ...s, gone, left: s.left - 1, open: s.deck[i], wild: false, run, best: Math.max(s.best, run), score: s.score + gain, towers, mv: s.mv + m, gain, up };
}
export const code = (i) => String.fromCharCode(65 + i);
export const replay = (deck, mv = '') => [...mv].reduce((s, m) => step(s, m) || s, fresh(deck));
// Alles abgeräumt: Bonus für Restzeit, Restkarten und den gesparten Joker
export const bonus = (s, secs) => (s.left ? 0 : 500 + Math.max(0, Math.round(secs)) * 5 + stock(s) * 20 + (s.joker ? 200 : 0));

// ---------- Computer ----------
function reach(s, depth) {      // längste Serie von hier
  if (!depth) return [0, null];
  let best = [0, null];
  for (const i of moves(s)) { const n = step(s, code(i)), [v] = reach(n, depth - 1), w = 1 + v + (n.up != null ? 1.5 : 0) + OVER.reduce((a, o) => a + (o.includes(i) && o.every((k) => n.gone[k]) ? .12 : 0), 0); if (w > best[0]) best = [w, code(i)]; }
  return best;
}
export function botMove(s, lvl) {
  const can = moves(s);
  if (can.length && !(lvl === 0 && Math.random() < .12)) return lvl === 0 ? code(can[Math.floor(Math.random() * can.length)]) : reach(s, lvl === 1 ? 2 : 7)[1];
  if (s.joker && (!stock(s) || (lvl === 2 && s.run >= 5) || (lvl === 1 && s.run >= 4))) return 'j';
  if (stock(s)) return 'd';
  return can.length ? code(can[0]) : null;
}
