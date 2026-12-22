// ------------------------------------------------------------
// FÜNFERPASCH – reine Regeln und Computerstrategie (ohne Oberfläche, testbar)
// ------------------------------------------------------------
export const UPPER = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'], LOWER = ['p3', 'p4', 'fh', 'ks', 'gs', 'kn', 'ch'], CATS = [...UPPER, ...LOWER];
export const NAMES = { a1: 'Einser', a2: 'Zweier', a3: 'Dreier', a4: 'Vierer', a5: 'Fünfer', a6: 'Sechser', p3: 'Dreierpasch', p4: 'Viererpasch', fh: 'Full House', ks: 'Kleine Straße', gs: 'Große Straße', kn: 'Fünferpasch', ch: 'Chance' };
export const GOAL = 63, BONUS = 35;
const add = (d) => d.reduce((a, b) => a + b, 0);

export function points(cat, d) {
  const n = [0, 0, 0, 0, 0, 0, 0]; for (const x of d) n[x]++;
  const top = Math.max(...n);
  if (cat[0] === 'a') return n[+cat[1]] * +cat[1];
  if (cat === 'p3') return top >= 3 ? add(d) : 0;
  if (cat === 'p4') return top >= 4 ? add(d) : 0;
  if (cat === 'fh') return n.includes(3) && n.includes(2) ? 25 : 0;
  if (cat === 'kn') return top === 5 ? 50 : 0;
  if (cat === 'ch') return add(d);
  let run = 0, best = 0; for (let i = 1; i <= 6; i++) { run = n[i] ? run + 1 : 0; best = Math.max(best, run); }
  return cat === 'ks' ? (best >= 4 ? 30 : 0) : best >= 5 ? 40 : 0;
}
export const upperSum = (s) => UPPER.reduce((a, c) => a + (s?.[c] || 0), 0);
export const bonus = (s) => (upperSum(s) >= GOAL ? BONUS : 0);
export const total = (s) => CATS.reduce((a, c) => a + (s?.[c] || 0), 0) + bonus(s);
export const openCats = (s) => CATS.filter((c) => s?.[c] == null);

// ---------- Computer: rechnet alle Möglichkeiten durch, die Würfel zu behalten ----------
const PAR = { a1: 2.1, a2: 5.3, a3: 8.6, a4: 12.2, a5: 15.7, a6: 19.2, p3: 21.7, p4: 13.1, fh: 22.6, ks: 29.5, gs: 32.7, kn: 16.9, ch: 22 };   // übliche Ausbeute je Feld
const key = (d) => [...d].sort().join('');
const dists = new Map();      // behaltene Würfel → Verteilung der Ergebnisse
function dist(keep) {
  const k0 = key(keep); if (dists.has(k0)) return dists.get(k0);
  let m = new Map([[k0, 1]]);
  for (let i = keep.length; i < 5; i++) { const n = new Map(); for (const [k, p] of m) for (let x = 1; x <= 6; x++) { const q = key(k + x); n.set(q, (n.get(q) || 0) + p / 6); } m = n; }
  const out = [...m]; dists.set(k0, out); return out;
}
const num = (k) => [...k].map(Number);
function worth(sheet, lvl) {   // Wert eines fertigen Wurfs: bestes offenes Feld, gemessen an der üblichen Ausbeute
  const open = openCats(sheet), memo = new Map();
  return (k) => {
    if (memo.has(k)) return memo.get(k);
    let v = -99; const d = num(k);
    for (const c of open) { const p = points(c, d); v = Math.max(v, lvl === 0 ? p : p - PAR[c] + (lvl === 2 && c[0] === 'a' ? (p - 3 * +c[1]) * .35 : 0)); }
    memo.set(k, v); return v;
  };
}
const holds = [...Array(32)].map((_, m) => [0, 1, 2, 3, 4].map((i) => !!(m >> i & 1)));
function bestHold(d, V) { let best = null, top = -1e9; const seen = new Set(); for (const h of holds) { const keep = d.filter((_, i) => h[i]), k = key(keep); if (seen.has(k)) continue; seen.add(k); const v = dist(keep).reduce((a, [s, p]) => a + p * V(s), 0); if (v > top + 1e-9) { top = v; best = h; } } return [best, top]; }
export function bestCat(sheet, d, lvl) {
  let best = null, top = -1e9;
  for (const c of openCats(sheet)) { const p = points(c, d), v = lvl === 0 ? p - (p ? 0 : PAR[c] * .1) + Math.random() * 4 : p - PAR[c] + (lvl === 2 && c[0] === 'a' ? (p - 3 * +c[1]) * .35 : 0); if (v > top) { top = v; best = c; } }
  return best;
}
// { t: 'roll', held: [5× ja/nein] } | { t: 'put', cat }
export function botMove(sheet, d, rolled, lvl) {
  if (!rolled) return { t: 'roll', held: [false, false, false, false, false] };
  if (rolled >= 3) return { t: 'put', cat: bestCat(sheet, d, lvl) };
  if (lvl === 0 || (lvl === 1 && Math.random() < .45)) {            // Leicht (und Mittel manchmal): behält einfach, was am häufigsten da ist
    if (openCats(sheet).some((c) => ['kn', 'gs', 'fh'].includes(c) && points(c, d))) return { t: 'put', cat: ['kn', 'gs', 'fh'].find((c) => sheet?.[c] == null && points(c, d)) };
    const n = (x) => d.filter((y) => y === x).length, m = d.reduce((a, b) => (n(b) > n(a) || (n(b) === n(a) && b > a) ? b : a));
    return { t: 'roll', held: d.map((x) => x === m) };
  }
  const V0 = worth(sheet, lvl); let V = V0;
  if (rolled === 1 && lvl === 2) { const memo = new Map(); V = (k) => { if (!memo.has(k)) memo.set(k, bestHold(num(k), V0)[1]); return memo.get(k); }; }   // Schwer denkt zwei Würfe voraus
  const [h] = bestHold(d, V);
  return h.every(Boolean) ? { t: 'put', cat: bestCat(sheet, d, lvl) } : { t: 'roll', held: h };
}
