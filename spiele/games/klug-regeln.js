// ------------------------------------------------------------
// SECHSMALKLUG – Brett und Regeln (ohne Oberfläche, testbar)
// Das Brett besteht aus 43 sechseckigen Feldern: ein Rundweg aus 24 Feldern mit sechs Steinfeldern an den Ecken
// und sechs gewundene Pfade zur Mitte.
// ------------------------------------------------------------
export const KAT = [
  { name: 'Welt & Reisen', kurz: 'Welt', c: '#2FB3A8', d: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9' },
  { name: 'Film & Musik', kurz: 'Film & Musik', c: '#F4B52E', d: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 1 1 5 0' },
  { name: 'Geschichte', kurz: 'Geschichte', c: '#D4583C', d: 'M6 3h12M6 21h12M7 3c0 5 4 6 5 9c-1 3-5 4-5 9M17 3c0 5-4 6-5 9c1 3 5 4 5 9' },
  { name: 'Kunst & Sprache', kurz: 'Kunst', c: '#9A6BDB', d: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2c2-2 5-2 9-2V4c-4 0-7 0-9 2v14' },
  { name: 'Natur & Technik', kurz: 'Natur', c: '#55AE4F', d: 'M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7 15h10' },
  { name: 'Sport & Genuss', kurz: 'Sport', c: '#4488E0', d: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 15v5M8 20h8' }
];
export const NEU = 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01';      // Feld „Nochmal würfeln“

// Felder: { q, r, x, z, cat, stein, neu, mitte }
export const FELDER = [{ q: 0, r: 0, mitte: true }];
const turn = (q, r, k) => { for (let i = 0; i < k; i++) [q, r] = [-r, q + r]; return { q, r }; };
for (let k = 0; k < 6; k++) {
  const f = (q, r, o) => FELDER.push({ ...turn(q, r, k), ...o }), c = (n) => (k + n) % 6;
  f(4, 0, { cat: k, stein: true }); f(3, 1, { cat: c(1) }); f(2, 2, { cat: c(3) }); f(1, 3, { neu: true });
  f(2, 1, { cat: c(2) }); f(1, 1, { cat: c(4) }); f(1, 0, { cat: c(5) });
}
FELDER.forEach((f, i) => { f.i = i; f.x = Math.sqrt(3) * (f.q + f.r / 2); f.z = 1.5 * f.r; });
// Wege: der Rundweg außen und von der Mitte jeder Seite ein Pfad nach innen. So bleibt die Auswahl beim Ziehen klein
const WEGE = [];
for (let k = 0; k < 6; k++) {
  const n = (t) => 1 + k * 7 + t, naechste = 1 + ((k + 1) % 6) * 7;      // 0 Ecke, 1 bis 3 Rundweg, 4 bis 6 Pfad nach innen
  WEGE.push([n(0), n(1)], [n(1), n(2)], [n(2), n(3)], [n(3), naechste], [n(2), n(4)], [n(4), n(5)], [n(5), n(6)], [n(6), 0]);
}
export const NACHBARN = FELDER.map((f) => WEGE.flatMap(([a, b]) => (a === f.i ? [b] : b === f.i ? [a] : [])));

// Wohin mit n Schritten? Jeder Zug besucht kein Feld doppelt. Anhalten mit übrigen Schritten geht auf Ecken, deren Stein
// noch fehlt, und mit genug Steinen in der Mitte
export function ziele(von, n, mask = 63, need = 6) {
  const fertig = zahl(mask) >= need, stop = (i) => (fertig ? i === 0 : FELDER[i].stein && !hat(mask, FELDER[i].cat));
  const out = {};
  const go = (p) => {
    const at = p[p.length - 1], k = p.length - 1;
    if (k && (k === n || stop(at)) && (!out[at] || out[at].length > k)) out[at] = p.slice(1);
    if (k === n) return;
    for (const b of NACHBARN[at]) if (!p.includes(b)) go([...p, b]);
  };
  go([von]); return out;
}
// Entfernungen von einem Feld aus
export function weit(von) { const d = FELDER.map(() => 99); d[von] = 0; const q = [von]; while (q.length) { const a = q.shift(); for (const b of NACHBARN[a]) if (d[b] > d[a] + 1) { d[b] = d[a] + 1; q.push(b); } } return d; }
const WEIT = FELDER.map((f) => weit(f.i));

export const hat = (mask, k) => !!((mask || 0) >> k & 1);
export const zahl = (mask) => [0, 1, 2, 3, 4, 5].filter((k) => hat(mask, k)).length;
export const DEFAULTS = { need: 6, level: 1, secs: 30 };
export const REIHE = 3;            // so viele Fragen darf man in einem Zug höchstens beantworten

// Computer: Wissen je Spielstärke und Fragenstufe, Wahl des Feldes
export const WISSEN = [[.66, .44, .28], [.86, .64, .42], [.95, .82, .62]];
export function botZiel(z, mask, need, lvl, random = Math.random) {
  const opt = Object.keys(z).map(Number); if (lvl === 0 && random() < .45) return opt[Math.floor(random() * opt.length)];
  const fertig = zahl(mask) >= need, offen = FELDER.filter((f) => f.stein && !hat(mask, f.cat)).map((f) => f.i);
  const wert = (i) => { const f = FELDER[i]; if (fertig) return i === 0 ? 100 : -WEIT[i][0]; if (f.stein && !hat(mask, f.cat)) return 60; return (f.neu ? 5 : 0) - Math.min(...offen.map((o) => WEIT[i][o])) * 1.5; };
  return opt.map((i) => [wert(i) + random() * .5, i]).sort((a, b) => b[0] - a[0])[0][1];
}
