// ------------------------------------------------------------
// KARTENKLAU – Regeln (ohne Anzeige, damit man sie einzeln testen kann)
// Karten sind Texte "Rang|Farbe|Nummer". Ein Stapel ist eine Liste, oben = Ende.
// ------------------------------------------------------------
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'B', 'D', 'K', 'A'];
export const SUITS = ['D', 'H', 'S', 'C'];            // Karo < Herz < Pik < Kreuz (nur wenn beim Stechen niemand mehr Karten hat)
export const RAISE_EVERY = 5;                         // alle 5 Runden steigt der Einsatz um eine Karte
export const rank = (c) => RANKS.indexOf(c.split('|')[0]);
export const suit = (c) => SUITS.indexOf(c.split('|')[1]);
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Jeder bekommt gleich viele Karten; reicht ein Blatt nicht, kommen weitere dazu
export function deal(ids, per) {
  const deck = []; let id = 0;
  while (deck.length < ids.length * per) deck.push(...mix(RANKS.flatMap((r) => SUITS.map((s) => `${r}|${s}|${id++}`))));
  const cut = mix(deck.slice(0, ids.length * per));
  return Object.fromEntries(ids.map((p, k) => [p, cut.slice(k * per, (k + 1) * per)]));
}
export const stakeOf = (round, raise) => (raise ? Math.floor((round - 1) / RAISE_EVERY) : 0);   // verdeckte Zusatzkarten pro Spieler

// Neue Runde: Einsatz in den Pott, dann zieht jeder zwei Karten
export function openRound(piles, round, raise) {
  const p = {}, hand = {}, pot = [], extra = stakeOf(round, raise);
  for (const [id, pile] of Object.entries(piles)) {
    const a = [...pile]; if (!a.length) continue;
    for (let k = Math.min(extra, a.length - 1); k > 0; k--) pot.push(a.pop());
    hand[id] = [a.pop(), a.pop()].filter(Boolean); p[id] = a;
  }
  return { piles: p, hand, pot, duel: Object.keys(hand) };
}
// Stechen: nur die Gleichstarken ziehen neu
export function openDuel(piles, duel) {
  const p = Object.fromEntries(Object.entries(piles).map(([k, v]) => [k, [...v]])), hand = {};
  for (const id of duel) hand[id] = [p[id].pop(), p[id].pop()].filter(Boolean);
  return { piles: p, hand, duel };
}
// Aufdecken: höchste Karte gewinnt, die nicht gelegte Karte geht unter den eigenen Stapel
export function resolve({ piles, hand, pick, pot, duel }) {
  const p = Object.fromEntries(Object.entries(piles).map(([k, v]) => [k, [...v]])), table = {};
  for (const id of duel) {
    const h = hand[id] || []; if (!h.length) continue;
    const k = h[pick?.[id]] ? pick[id] : h.length > 1 && rank(h[1]) > rank(h[0]) ? 1 : 0;      // keine Wahl getroffen → die höhere
    table[id] = h[k]; p[id] = [...h.filter((_, i) => i !== k), ...(p[id] || [])];
  }
  const ids = Object.keys(table), top = Math.max(...ids.map((id) => rank(table[id]))), best = ids.filter((id) => rank(table[id]) === top);
  const out = { piles: p, table, pot: [...pot, ...Object.values(table)] };
  if (best.length === 1) return { ...out, win: best[0] };
  const can = best.filter((id) => p[id].length);
  if (can.length === 1) return { ...out, win: can[0], why: 'last', tie: best };
  if (!can.length) return { ...out, win: [...best].sort((a, b) => suit(table[b]) - suit(table[a]))[0], why: 'suit', tie: best };
  return { ...out, win: null, tie: can };
}
export const collect = (piles, win, pot) => ({ ...piles, [win]: [...mix(pot), ...(piles[win] || [])] });

// Computer: wägt ab, was die Karte wahrscheinlich bringt und was er dabei verliert
export function botPick(hand, rivals, pot, lvl) {
  if (hand.length < 2) return 0;
  const hi = rank(hand[1]) > rank(hand[0]) ? 1 : 0;
  if (lvl === 0) return Math.random() < .65 ? hi : 1 - hi;
  const worth = (c) => .5 + rank(c) * .14, chance = (c) => ((rank(c) + .35) / 13) ** (rivals * 1.35);     // Gegner legen eher hohe Karten
  const score = (c) => chance(c) * (pot + rivals * 1.1) - (1 - chance(c)) * worth(c);
  const d = score(hand[hi]) - score(hand[1 - hi]) + (Math.random() - .5) * [0, 1.6, .5][lvl];
  return d >= 0 ? hi : 1 - hi;
}
