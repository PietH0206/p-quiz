// ------------------------------------------------------------
// JULE (Schocken) – reine Regeln und Computerstrategie (ohne Oberfläche, testbar)
// Ein Wurf sind drei Würfel. Reihenfolge von oben: Jule (4-2-1), 7 Ärsche (drei Einsen), 6 … 2 Ärsche (zwei Einsen), Pasch, Straße, Zahl.
// ------------------------------------------------------------
export const DEFAULTS = { total: 11, jule: 7, general: 3, strasse: 2, secs: 40 };
const desc = (d) => [...d].sort((a, b) => b - a);

// Was ist der Wurf wert? { cat, name, lids, v }   v vergleicht zwei Würfe, höher ist besser
export function rate(d, s = DEFAULTS) {
  const [a, b, c] = desc(d), num = a * 100 + b * 10 + c;
  if (a === 1) return { cat: 'schock', name: '7 Ärsche', lids: 7, v: 5000 };
  if (num === 421) return { cat: 'jule', name: 'Jule', lids: s.jule, v: 6000 };
  if (b === 1) return { cat: 'schock', name: `${a} Ärsche`, lids: a, v: 4000 + a };
  if (a === c) return { cat: 'general', name: `Pasch ${a}`, lids: s.general, v: 3000 + a };
  if (a === b + 1 && b === c + 1) return { cat: 'strasse', name: `Straße ${c}-${b}-${a}`, lids: s.strasse, v: 2000 + a };
  return { cat: 'zahl', name: `${a}-${b}-${c}`, lids: 1, v: num };
}

// Würfeln: held = Würfel, die liegen bleiben. six = aus zwei Sechsen eine Eins drehen (die andere Sechs rollt neu mit)
export const rnd = () => 1 + Math.floor(Math.random() * 6);
export const canSix = (d) => d.filter((x) => x === 6).length >= 2;
export function keepOf(d, held, six) {      // → [Augen oder 0 = rollt neu]
  if (!six || !canSix(d)) return d.map((x, i) => (held?.[i] ? x : 0));
  const at = d.map((x, i) => (x === 6 ? i : -1)).filter((i) => i >= 0);
  if (at.length === 3) return [1, 1, 0];     // drei Sechsen werden zwei Einsen
  return d.map((x, i) => (i === at[0] ? 1 : i === at[1] ? 0 : held?.[i] || x === 1 ? x : 0));
}
export const throwDice = (keep, r = rnd) => keep.map((x) => x || r());

// Verteilen (es liegen noch Deckel in der Mitte): jeder genau ein Wurf. Ausspielen: der Erste hat bis zu drei Würfe, die anderen höchstens so viele, wie er gebraucht hat
export const dealing = (g) => g.stack > 0;
// Wer darf gerade würfeln? Immer einer nach dem anderen
export const active = (g) => g.order.filter((id) => !g.r?.[id]?.done).slice(0, 1);
export const limit = (g, id) => (dealing(g) ? 1 : id === g.order[0] ? 3 : g.r?.[g.order[0]]?.n || 3);

// Runde auswerten. Gleicher Wurf: Wer ihn zuerst hatte (t), ist besser
export function settle(g) {
  const s = g.settings, info = (id) => ({ ...rate(g.r[id].d, s), t: g.r[id].t || 0, at: g.order.indexOf(id) });
  const rank = [...g.order].sort((x, y) => { const a = info(x), b = info(y); return b.v - a.v || a.t - b.t || a.at - b.at; });
  const best = rank[0], worst = rank[rank.length - 1], w = rate(g.r[best].d, s), caps = { ...(g.caps || {}) };
  const pile = g.stack > 0, sum = g.order.map((id) => rate(g.r[id].d, s)).reduce((a, x) => a + (x.cat === 'zahl' ? 0 : x.lids), 0) || 1, n = pile ? Math.min(sum, g.stack) : w.cat === 'jule' ? caps[best] || 0 : Math.min(w.lids, caps[best] || 0);      // Verteilen: Straßen, Pasche, Ärsche und Julen zusammengezählt, Zahlen nicht. Nur Zahlen = 1 Deckel. Jule beim Ausspielen: alle eigenen Deckel weg
  caps[worst] = (caps[worst] || 0) + n; if (!pile) caps[best] = (caps[best] || 0) - n;
  return { rank, best, worst, n, sum, from: pile ? 'stack' : best, caps, stack: pile ? g.stack - n : 0, lost: caps[worst] >= s.total };
}
// Reihenfolge der nächsten Runde ab lead. Ist die Mitte leer, nur noch wer Deckel hat; hat lead keine, beginnt der Nächste
export function nextOrder(all, caps, stack, lead) {
  const k = Math.max(0, all.indexOf(lead)), o = [...all.slice(k), ...all.slice(0, k)];
  return stack > 0 ? o : o.filter((id) => caps?.[id] > 0);
}

// ---------- Computer: rechnet alle Möglichkeiten durch ----------
const ALL = []; for (let a = 6; a; a--) for (let b = a; b; b--) for (let c = b; c; c--) ALL.push([a, b, c]);
const key = (d) => { const [a, b, c] = desc(d); return a * 100 + b * 10 + c; };
const outs = new Map();
function outcomes(keep) {                    // behaltene Würfel → [[Wurf, Wahrscheinlichkeit]]
  const fix = keep.filter(Boolean), k = desc(fix).join(''); if (outs.has(k)) return outs.get(k);
  let m = new Map([[k, 1]]);
  for (let i = fix.length; i < 3; i++) { const n = new Map(); for (const [q, p] of m) for (let x = 1; x < 7; x++) { const z = [...q, String(x)].sort().reverse().join(''); n.set(z, (n.get(z) || 0) + p / 6); } m = n; }
  const o = [...m].map(([q, p]) => [+q, p]); outs.set(k, o); return o;
}
const digits = (k) => [Math.floor(k / 100), Math.floor(k / 10) % 10, k % 10];
const holds = [...Array(7)].map((_, m) => [0, 1, 2].map((i) => !!(m >> i & 1)));
const moves = (d) => [...holds.map((held) => ({ held })), ...(canSix(d) ? [[false, false, false], [true, true, true]].map((held) => ({ held, six: true })) : [])];
// bester Weg bei noch erlaubten Würfen: U(k, n) = Wert, nach n Würfen mit Wurf k aufzuhören
function solver(U, max) {
  const memo = new Map();
  const V = (k, n) => { const id = k * 4 + n; if (!memo.has(id)) memo.set(id, best(digits(k), n)[1]); return memo.get(id); };
  const best = (d, n) => { let top = U(key(d), n), mv = null; if (n < max) for (const m of moves(d)) { const v = outcomes(keepOf(d, m.held, m.six)).reduce((a, [q, p]) => a + p * V(q, n + 1), 0); if (v > top + 1e-9) { top = v; mv = m; } } return [mv, top]; };
  return best;
}
// übliche Endergebnisse der Gegner bei 1, 2, 3 Würfen
let table = null;
function foes() {
  if (table) return table;
  const one = new Map(outcomes([0, 0, 0])), below = (m) => { const f = new Map(); for (const d of ALL) { const v = rate(d).v; let q = 0; for (const [k, p] of m) { const x = rate(digits(k)).v; q += x < v ? p : x === v ? p / 2 : 0; } f.set(key(d), q); } return f; };
  table = [null];
  for (const max of [1, 2, 3]) {
    let f = below(one), dist = one;
    for (let t = 0; t < 2; t++) {
      const best = solver((k) => f.get(k), max); let m = new Map(outcomes([0, 0, 0]));
      for (let n = 1; n < max; n++) { const z = new Map(); for (const [k, p] of m) { const [mv] = best(digits(k), n), o = mv ? outcomes(keepOf(digits(k), mv.held, mv.six)) : [[k, 1]]; for (const [q, w] of o) z.set(q, (z.get(q) || 0) + p * w); } m = z; }
      dist = m; f = below(dist);
    }
    table[max] = f;
  }
  return table;
}
const solved = new Map();
// { t: 'roll', held, six } | { t: 'stay' }
export function botMove({ d, n = 0, max = 3, lead = false, others = 1, empty = false, known = [] }, lvl = 2, random = Math.random) {
  if (!n) return { t: 'roll', held: [false, false, false] };
  if (n >= max) return { t: 'stay' };
  const r = rate(d);
  if (lvl === 0 || (lvl === 1 && random() < .4)) {        // Leicht (und Mittel manchmal): Einsen liegen lassen, ab Straße reicht es
    if (r.v >= 2000 || random() < .12) return { t: 'stay' };
    return { t: 'roll', held: d.map((x) => x === 1), six: lvl > 0 && canSix(d) && !d.includes(1) };
  }
  const lo = Math.min(...known), hi = Math.max(...known), rest = others - known.length, id = [max, lead, rest, empty, lo, hi].join();      // known = Würfe, die schon feststehen (liegen offen)
  if (!solved.has(id)) { const F = foes(), w = empty ? .8 : .3; solved.set(id, solver((k, m) => { const p = F[lead ? m : max].get(k); const v = rate(digits(k)).v; return -(v <= lo ? (1 - p) ** rest : 0) + (v > hi ? w * p ** rest : 0); }, max)); }
  const [mv] = solved.get(id)(d, n);
  return mv ? { t: 'roll', held: mv.held, six: !!mv.six } : { t: 'stay' };
}
