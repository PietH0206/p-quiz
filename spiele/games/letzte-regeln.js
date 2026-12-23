// ------------------------------------------------------------
// LETZTE KARTE – reine Regeln (ohne Oberfläche, testbar)
// Karte = "Farbe|Wert|Nummer"; Farbe r g b y oder x (Farbwahl); Wert 0–9, s (Aussetzen), t (Richtungswechsel), +2, w, w4
// Stand S = { order, turn, dir, deck, pile, color, pend, drawn, took, hands, said, open, last }
//   deck: Ende = oben · pile: Ablage, Ende = oben · pend: aufgelaufene Strafkarten
//   drawn: gerade gezogene, passende Karte (darf gelegt oder behalten werden)
//   took: hat gerade Strafkarten genommen und darf noch eine passende Karte legen
//   open: hat nur noch eine Karte und die Ansage vergessen
// ------------------------------------------------------------
import { shuffle } from './kit.js';

export const COLORS = ['r', 'g', 'b', 'y'];
export const col = (c) => c.split('|')[0], val = (c) => c.split('|')[1];
export const wild = (c) => col(c) === 'x';
export const points = (c) => { const v = val(c); return wild(c) ? 50 : /^\d$/.test(v) ? Number(v) : 20; };
export const sum = (h) => h.reduce((a, c) => a + points(c), 0);

export function makeDeck() {      // 108 Karten
  const d = []; let n = 0;
  for (const f of COLORS) { d.push(`${f}|0|${n++}`); for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 's', 't', '+2']) d.push(`${f}|${v}|${n++}`, `${f}|${v}|${n++}`); }
  for (let i = 0; i < 4; i++) d.push(`x|w|${n++}`, `x|w4|${n++}`);
  return d;
}
export function deal(ids, per, first) {
  const deck = shuffle(makeDeck()), hands = {};
  for (const id of ids) hands[id] = deck.splice(-per);
  const i = deck.findLastIndex((c) => /^\d$/.test(val(c))), [top] = deck.splice(i, 1);     // Startkarte ist immer eine Zahl
  return { order: ids, turn: first, dir: 1, deck, pile: [top], color: col(top), pend: 0, drawn: null, took: false, hands, said: {}, open: null, last: null };
}
const clone = (s) => ({ ...s, deck: [...(s.deck || [])], pile: [...(s.pile || [])], hands: Object.fromEntries(s.order.map((id) => [id, [...(s.hands?.[id] || [])]])), said: { ...(s.said || {}) }, pend: s.pend || 0, drawn: s.drawn || null, took: !!s.took, open: s.open || null });
export const next = (s, id, steps = 1) => { const n = s.order.length, i = s.order.indexOf(id); return s.order[(((i + s.dir * steps) % n) + n) % n]; };

// Darf die Karte jetzt gelegt werden?
export function fits(s, c) {
  const top = s.pile[s.pile.length - 1];
  if (s.drawn && c !== s.drawn) return false;
  if (s.pend > 0) return val(c) === 'w4' || (val(c) === '+2' && val(top) === '+2');        // +2 auf +2, +4 auf +2 und +4, nie +2 auf +4
  return wild(c) || col(c) === s.color || (!wild(top) && val(c) === val(top));
}
export const options = (s, id) => (s.turn === id ? (s.hands?.[id] || []).filter((c) => fits(s, c)) : []);

function take(s, id, n) {
  const got = [];
  while (got.length < n) {
    if (!s.deck.length) {                                  // Nachziehstapel leer: Ablage mischen, oberste Karte bleibt liegen
      const top = s.pile.pop(); s.deck = shuffle(s.pile); s.pile = [top];
      if (!s.deck.length) break;
    }
    got.push(s.deck.pop());
  }
  s.hands[id].push(...got); delete s.said[id];
  return got;
}
export function play(st, id, c, wish, say) {
  const s = clone(st);
  if (s.turn !== id || !s.hands[id].includes(c) || !fits(s, c) || (wild(c) && !COLORS.includes(wish))) return null;
  s.hands[id] = s.hands[id].filter((x) => x !== c); s.pile.push(c); s.drawn = null; s.took = false; s.open = null;
  s.color = wild(c) ? wish : col(c);
  const v = val(c), last = { t: 'play', by: id, card: c };
  let steps = 1;
  if (v === 't') { s.dir = -s.dir; if (s.order.length === 2) steps = 2; last.turned = true; }        // zu zweit wirkt der Richtungswechsel wie Aussetzen
  if (v === 's') { last.skip = next(s, id); steps = 2; }
  if (v === '+2') s.pend += 2;
  if (v === 'w4') s.pend += 4;
  const left = s.hands[id].length;
  if (left === 1) { if (say || s.said[id]) s.said[id] = true; else s.open = id; }
  s.last = last;
  if (!left) {                                             // fertig: offene Strafkarten nimmt der Nächste noch auf, sie zählen mit
    s.winner = id;
    if (s.pend) { take(s, next(s, id), s.pend); s.pend = 0; }
    return s;
  }
  s.turn = next(s, id, steps);
  return s;
}
// Ziehen. untilFit: so lange, bis eine passt
export function draw(st, id, untilFit = false) {
  const s = clone(st);
  if (s.turn !== id || s.drawn || s.took) return null;
  s.open = null;
  if (s.pend) { const got = take(s, id, s.pend); s.pend = 0; s.last = { t: 'take', by: id, n: got.length }; s.took = true; if (!options(s, id).length) { s.took = false; s.turn = next(s, id); } return s; }      // passt danach etwas, darf er noch legen
  let n = 0, got;
  do { [got] = take(s, id, 1); if (got) n++; } while (untilFit && got && !fits(s, got));
  s.last = { t: 'draw', by: id, n };
  if (got && fits(s, got)) s.drawn = got; else s.turn = next(s, id);
  return s;
}
export function pass(st, id) {
  const s = clone(st);
  if (s.turn !== id || !(s.drawn || s.took)) return null;
  s.drawn = null; s.took = false; s.turn = next(s, id); s.last = { t: 'pass', by: id };
  return s;
}
// Ansage nachholen bzw. jemanden beim Vergessen erwischen
export function sayIt(st, id) { const s = clone(st); if (s.open !== id) return null; s.open = null; s.said[id] = true; s.last = { t: 'say', by: id }; return s; }
export function caught(st, by, who) {
  const s = clone(st);
  if (!who || s.open !== who || by === who) return null;
  s.open = null; const got = take(s, who, 2); s.last = { t: 'caught', by, who, n: got.length };
  return s;
}
// Jemand verlässt das Spiel: Karten kommen unter den Nachziehstapel
export function leave(st, id) {
  const s = clone(st);
  if (!s.order.includes(id)) return null;
  if (s.turn === id) { s.turn = next(s, id); s.drawn = null; s.took = false; }
  s.deck.unshift(...shuffle(s.hands[id])); s.order = s.order.filter((x) => x !== id); delete s.hands[id]; delete s.said[id]; if (s.open === id) s.open = null;
  s.last = { t: 'left' };
  return s;
}

// ---------- Computer: { t: 'play', card, wish } | { t: 'draw' } | { t: 'pass' } ----------
export function botMove(s, id, lvl) {
  const h = s.hands[id] || [], can = options(s, id), rnd = Math.random;
  if (!can.length) return { t: s.drawn || s.took ? 'pass' : 'draw' };
  const many = (skip) => { const n = Object.fromEntries(COLORS.map((f) => [f, rnd() * .5])); for (const c of h) if (c !== skip && !wild(c)) n[col(c)] += 1 + points(c) / 100; return COLORS.reduce((a, b) => (n[b] > n[a] ? b : a)); };
  const nx = s.hands[next(s, id)]?.length || 9, inColor = (f, skip) => h.filter((c) => c !== skip && col(c) === f).length;
  let best = null, top = -1e9;
  for (const c of can) {
    let v = rnd() * (lvl === 0 ? 40 : 3);
    if (lvl > 0) {
      v += points(c) * .4;
      if (wild(c)) v -= lvl === 2 ? 45 : 28;                                  // Farbwahl aufheben
      else v += inColor(col(c), c) * (lvl === 2 ? 3 : 1);
      if (lvl === 2 && nx <= 2 && /^(s|t|\+2|w4)$/.test(val(c))) v += 40;    // Nächsten ausbremsen
      if (h.length === 2 && wild(c)) v -= 10;
    }
    if (v > top) { top = v; best = c; }
  }
  return { t: 'play', card: best, wish: wild(best) ? (lvl === 0 ? COLORS[Math.floor(rnd() * 4)] : many(best)) : null };
}
