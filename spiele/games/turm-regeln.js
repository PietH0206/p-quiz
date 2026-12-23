// ------------------------------------------------------------
// TURMZAUBER – reine Regeln (ohne Oberfläche, testbar)
// 28 Karten als drei Türme (Reihen 3, 6, 9, 10), 1 offene Karte, 20 im Stapel (3 Karten bleiben draußen).
// Karte = "Rang|Farbe" (Rang 1–13). Weg darf, was offen liegt und genau eins höher oder tiefer ist; Ass passt an 2 und König.
// Ab der 4. Karte einer Serie kommt eine zweite offene Karte aus dem Stapel dazu, ab der 6. eine dritte.
// Angelegt wird auf jede davon. Wer eine neue Karte zieht, hat wieder nur eine.
// Ein Spielverlauf ist eine Zeichenkette aus Zügen: 'A'… = Karte 0–27 (davor '2' oder '3', wenn sie auf den
// zweiten oder dritten Ablagestapel geht), 'd' = Stapelkarte aufdecken, 'x' = falsche Karte angetippt.
// Alle bekommen dieselbe Kartenfolge; aus ihr und den Zügen lässt sich jeder Stand nachspielen.
// ------------------------------------------------------------
import { shuffle } from './kit.js';

export const EXTRA = [4, 6];                                  // Serienlängen für den zweiten und dritten Ablagestapel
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

// ---------- Punkte (eine gute Runde bringt rund eine Million) ----------
export const PTS = {
  card: (k) => 8000 + 6000 * (Math.min(k, 12) - 1),          // k-te Karte einer Serie
  tower: [40000, 60000, 100000],                             // erster, zweiter, dritter Turm
  miss: 25000,                                               // falsche Karte angetippt
  rest: 80000,                                               // je Karte im Stapel, nur wenn alles abgeräumt ist
  sec: 3500,                                                 // je Sekunde, mal (Anteil abgeräumt)⁶
  wit: 150000                                                // Köpfchen: Trefferquote⁴ mal Anteil²
};
// ---------- Runden: jede etwas kürzer, im letzten Drittel sieht man nur noch die freien Karten ----------
export const roundSecs = (first, r, n) => Math.round(first * (1 - 50 / 90 * (n > 1 ? (r - 1) / (n - 1) : 0)));
export const sees = (r, n) => r <= Math.round(n * .6);

export const fresh = (deck) => ({ deck, gone: Array(28).fill(false), left: 28, open: [deck[28]], cur: 0, next: 29, run: 0, best: 0, misses: 0, score: 0, towers: [], mv: '' });
export const stock = (s) => END - s.next;
export const isOpen = (s, i) => !s.gone[i] && OVER[i].every((k) => s.gone[k]);
// Aufgedeckt zu sehen: freie Karten, mit Durchblick auch die direkt darunter
export const isSeen = (s, i, see) => !s.gone[i] && OVER[i].every((k) => s.gone[k] || (see && isOpen(s, k)));
// auf welche Ablagestapel passt die Karte?
export const piles = (s, i) => (isOpen(s, i) ? s.open.flatMap((c, p) => (near(rank(s.deck[i]), rank(c)) ? [p] : [])) : []);
export const code = (i, p = 0) => (p ? String(p + 1) : '') + String.fromCharCode(65 + i);
export const read = (m) => ({ i: m.charCodeAt(m.length - 1) - 65, p: m.length > 1 ? +m[0] - 1 : 0 });
export const tokens = (mv) => (mv || '').match(/[23]?[A-\\]|[dx]/g) || [];
export const moves = (s) => s.gone.flatMap((g, i) => (g ? [] : piles(s, i).map((p) => code(i, p))));

// Runde vorbei: alles frei, oder Stapel leer und nichts passt mehr
export const ended = (s) => !s.left || (!stock(s) && !moves(s).length);

// Zug ausführen → neuer Stand mit gain (Punkte), up (abgeräumter Turm), added (neuer Ablagestapel) oder null
export function step(s, m, deal = true) {
  if (m === 'd') return stock(s) > 0 ? { ...s, open: [s.deck[s.next]], cur: 0, next: s.next + 1, run: 0, mv: s.mv + m, gain: 0, up: null, added: 0 } : null;
  if (m === 'x') return { ...s, score: s.score - PTS.miss, misses: s.misses + 1, mv: s.mv + m, gain: -PTS.miss, up: null, added: 0 };
  const { i, p } = read(m); if (!(i >= 0 && i < 28) || s.gone[i] || !piles(s, i).includes(p)) return null;
  const gone = [...s.gone]; gone[i] = true; const run = s.run + 1, up = i < 3 ? i : null, towers = up == null ? s.towers : [...s.towers, up];
  const gain = PTS.card(run) + (up == null ? 0 : PTS.tower[towers.length - 1]), open = [...s.open]; open[p] = s.deck[i]; let next = s.next, added = 0;
  if (deal && s.left > 1 && EXTRA.includes(run) && open.length < 3 && stock(s) > 0) { open.push(s.deck[next++]); added = open.length; }
  return { ...s, gone, left: s.left - 1, open, cur: p, next, run, best: Math.max(s.best, run), score: s.score + gain, towers, mv: s.mv + m, gain, up, added };
}
export const replay = (deck, mv = '') => tokens(mv).reduce((s, m) => step(s, m) || s, fresh(deck));

// ---------- Wie gut ist ein Zug? Zählt nur, was man in dem Moment sehen kann ----------
const FRESH = .35;                                           // eine neu aufgedeckte Karte ist auch etwas wert
function worth(s, m, depth, known) {
  const n = step(s, m, false), { i } = read(m); let v = 1 + (n.up != null ? 1.5 : 0) + (EXTRA.includes(n.run) && stock(s) ? .8 : 0), sub = 0;      // die neue Stapelkarte kennt noch keiner
  for (let k = 0; k < 18; k++) if (!n.gone[k] && OVER[k].includes(i) && OVER[k].every((q) => n.gone[q])) v += FRESH;
  if (depth > 1) for (const k of moves(n)) if (known[read(k).i]) sub = Math.max(sub, worth(n, k, depth - 1, known));
  return v + sub;
}
const knownIn = (s, see) => s.gone.map((_, i) => isSeen(s, i, see));
// Anteil des Bestmöglichen über alle Situationen, in denen etwas ging (0–1). Aufdecken, obwohl etwas passt, zählt 0.
export function smart(deck, mv, see) {
  let s = fresh(deck), sum = 0, n = 0;
  for (const m of tokens(mv)) {
    if (m === 'x') continue;
    const can = moves(s);
    if (can.length) { n++; if (m !== 'd') { const known = knownIn(s, see), v = can.map((k) => worth(s, k, s.open.length > 1 ? 4 : 6, known)); sum += (v[can.indexOf(m)] || 0) / Math.max(...v); } }
    s = step(s, m) || s;
  }
  return n ? sum / n : 0;
}
// Rundenabrechnung. Damit sich Tricks nicht lohnen:
//   Reststapel zählt nur, wenn alles weg ist (einfach abwarten bringt nichts),
//   Zeit und Köpfchen hängen stark daran, wie viel abgeräumt ist (durchklicken bringt nichts),
//   Fehlgriffe kosten mehr als eine einzelne Karte bringt (wild herumtippen bringt nichts).
export function settle(deck, mv, see, secs) {
  const s = replay(deck, mv), part = (28 - s.left) / 28, q = smart(deck, mv, see), r = (v) => Math.round(v / 100) * 100;
  const minus = s.misses * PTS.miss, cards = s.score + minus, rest = s.left ? 0 : stock(s) * PTS.rest;
  const time = r(Math.max(0, secs || 0) * PTS.sec * part ** 6), wit = r(PTS.wit * q ** 4 * part * part);
  return { cards, minus, misses: s.misses, rest, stock: s.left ? 0 : stock(s), time, wit, total: Math.max(0, cards - minus + rest + time + wit), q: Math.round(q * 100), left: s.left, best: s.best };
}

// ---------- Computer: Zug, 'd' oder null (fertig) ----------
export function botMove(s, lvl, see) {
  const can = moves(s);
  if (!can.length || (stock(s) && Math.random() < [.14, .05, 0][lvl])) return stock(s) ? 'd' : null;
  if (lvl === 0) return can[Math.floor(Math.random() * can.length)];
  const known = knownIn(s, see); let best = can[0], top = -1; for (const i of can) { const v = worth(s, i, lvl === 1 ? 2 : s.open.length > 1 ? 4 : 6, known); if (v > top) { top = v; best = i; } }
  return best;
}
