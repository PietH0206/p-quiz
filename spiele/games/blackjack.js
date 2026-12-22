// ------------------------------------------------------------
// BLACKJACK (1–7 Spieler + Bank)
// Klassische Regeln: 6 Decks, Bank steht auf allen 17, Blackjack zahlt 3:2,
// Verdoppeln auf zwei Karten, einmal Teilen (geteilte Asse bekommen nur eine Karte),
// Bank prüft bei Ass/Zehn auf Blackjack. Zeitablauf = Halten.
// Das Haupthandy ist der „Server“: Es mischt, teilt aus, prüft jede Aktion und
// verwaltet alle Chips. Spieler schicken nur Wünsche (act/…), das Haupthandy entscheidet.
// Bank: PC (Haus) oder ein Mitspieler – dann gehen Gewinne/Verluste auf seine Chips.
// Ablauf: setup → bet → play → dealer → result → bet … → final
// ------------------------------------------------------------
import { css, shuffle, avatar, slider, hostTimer, paint } from './kit.js';
import { between, gauss, humansDone } from '../js/bots.js';

const DECKS = 6;
const CHIP_VALUES = [5, 25, 100, 500];
const CHIP_COLORS = { 5: '#D64545', 25: '#2E9E5B', 100: '#1F1F24', 500: '#7B4BD6' };
const DEALER_STEP = 750;      // ms zwischen Bank-Karten
const RESULT_MS = 6500;       // Auflösung, dann automatisch nächste Runde
const SUITS = { S: '♠', H: '♥', D: '♦', C: '♣' };

// ---------- Karten ----------
const rankOf = (c) => c.split('|')[0];
const suitOf = (c) => c.split('|')[1];
const valueOf = (r) => (r === 'A' ? 11 : ['K', 'Q', 'J', '10'].includes(r) ? 10 : Number(r));
function total(cards) {
  let t = 0, aces = 0;
  for (const c of cards || []) { const r = rankOf(c); t += valueOf(r); if (r === 'A') aces++; }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { t, soft: aces > 0 && t <= 21 };
}
const isBJ = (cards, split) => !split && (cards || []).length === 2 && total(cards).t === 21;
function newShoe() {
  const out = []; let id = 0;
  for (let d = 0; d < DECKS; d++) for (const s of 'SHDC') for (const r of ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']) out.push(`${r}|${s}|${id++}`);
  return shuffle(out);
}

const CSS = `
.bj { --felt: #0B5A3B; --felt2: #063A26; --gold: #D9B866; display: flex; flex-direction: column; gap: 12px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.bj-table { position: relative; border-radius: 26px; padding: 14px 12px 16px; overflow: hidden;
  background: radial-gradient(130% 90% at 50% 0%, #11744C 0%, var(--felt) 40%, var(--felt2) 100%);
  box-shadow: inset 0 0 0 3px #3A2A12, inset 0 0 0 5px rgba(217,184,102,.55), inset 0 20px 60px rgba(0,0,0,.25), 0 16px 40px rgba(0,0,0,.5); }
.bj-table::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .18;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 2px, transparent 2px 5px); }
.bj-zone { position: relative; z-index: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.bj-who { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; color: rgba(255,255,255,.85); }
.bj-arc { position: relative; z-index: 1; text-align: center; font-size: 10px; font-weight: 700; letter-spacing: .16em; color: rgba(217,184,102,.75); margin: 10px 0 8px; text-transform: uppercase; }
.bj-arc b { display: block; font-size: 15px; letter-spacing: .22em; color: var(--gold); }
.bj-cards { display: flex; justify-content: center; min-height: 92px; padding-left: 30px; }
.bj-cards.sm { min-height: 52px; padding-left: 18px; }
.bj-card { width: 64px; height: 90px; margin-left: -30px; border-radius: 9px; background: linear-gradient(160deg, #fff, #ECEAE4); color: #16161A;
  box-shadow: 0 4px 10px rgba(0,0,0,.4), inset 0 0 0 1px rgba(0,0,0,.08); position: relative; flex: none; font-weight: 800; }
.bj-cards.sm .bj-card { width: 36px; height: 51px; margin-left: -18px; border-radius: 6px; }
.bj-card.red { color: #C8202D; }
.bj-card .c1 { position: absolute; left: 6px; top: 4px; font-size: 17px; line-height: 1; text-align: center; }
.bj-card .c1 small { display: block; font-size: 14px; }
.bj-card .mid { position: absolute; right: 7px; bottom: 5px; font-size: 30px; line-height: 1; }
.bj-cards.sm .bj-card .c1 { left: 3px; top: 3px; font-size: 11px; } .bj-cards.sm .bj-card .c1 small { font-size: 9px; }
.bj-cards.sm .bj-card .mid { font-size: 16px; right: 3px; bottom: 2px; }
.bj-card.back { background: repeating-linear-gradient(45deg, #8E1B2A 0 5px, #A8283A 5px 10px); box-shadow: 0 4px 10px rgba(0,0,0,.4), inset 0 0 0 3px #fff, inset 0 0 0 4px rgba(0,0,0,.15); }
.bj-card.deal { animation: bj-deal .45s cubic-bezier(.2,.9,.3,1) both; }
@keyframes bj-deal { from { transform: translate(40vw, -60vh) rotate(-30deg); opacity: 0; } 60% { opacity: 1; } to { transform: none; } }
.bj-card.flip { animation: bj-flip .5s ease-out both; }
@keyframes bj-flip { from { transform: rotateY(90deg); } to { transform: none; } }
.bj-total { min-width: 34px; padding: 3px 9px; border-radius: 12px; background: rgba(0,0,0,.45); color: #fff; font-size: 14px; font-weight: 800; text-align: center; font-variant-numeric: tabular-nums; box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); }
.bj-total.bust { background: #B3202E; } .bj-total.bj { background: var(--gold); color: #2A1E05; } .bj-total.t21 { background: #2E9E5B; }
.bj-seats { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 8px; margin-top: 12px; }
.bj-seat { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px; border-radius: 14px; background: rgba(0,0,0,.18); border: 1px solid transparent; }
.bj-seat.on { border-color: var(--gold); box-shadow: 0 0 14px rgba(217,184,102,.45); }
.bj-seat .nm { font-size: 11px; font-weight: 700; color: rgba(255,255,255,.9); max-width: 90px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bj-seat .ch { font-size: 10px; color: rgba(255,255,255,.65); font-variant-numeric: tabular-nums; }
.bj-me { position: relative; z-index: 1; display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-top: 12px; }
.bj-hand { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 6px 10px; border-radius: 16px; border: 2px solid transparent; transition: border-color .2s; }
.bj-hand.on { border-color: var(--gold); background: rgba(217,184,102,.08); box-shadow: 0 0 18px rgba(217,184,102,.35); }
.bj-row { display: flex; align-items: center; gap: 8px; }
.bj-stack { position: relative; width: 46px; height: 46px; flex: none; }
.bj-seat .bj-stack { width: 32px; height: 32px; }
.bj-chip { position: absolute; left: 0; width: 46px; height: 46px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 900; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6);
  background: radial-gradient(circle, var(--c) 0 50%, rgba(255,255,255,.95) 51% 55%, transparent 56%), repeating-conic-gradient(var(--c) 0 22.5deg, #F4F1E8 22.5deg 45deg);
  box-shadow: 0 3px 0 rgba(0,0,0,.35), 0 5px 10px rgba(0,0,0,.45), inset 0 0 0 2px rgba(0,0,0,.2); }
.bj-seat .bj-chip { width: 32px; height: 32px; font-size: 9px; }
.bj-chip.fly { animation: bj-chip .55s cubic-bezier(.2,1.3,.4,1) both; }
@keyframes bj-chip { from { transform: translate(0, 110px) rotate(-200deg) scale(.5); opacity: 0; } 70% { opacity: 1; } to { transform: none; opacity: 1; } }
.bj-stack.won .bj-chip { animation: bj-won 1.2s ease-in-out .3s 2 both; }
@keyframes bj-won { 50% { transform: translateY(-10px) scale(1.12); box-shadow: 0 0 18px rgba(255,215,110,.9), 0 5px 10px rgba(0,0,0,.45); } }
.bj-stack.lost .bj-chip { animation: bj-lost .9s ease-in .4s both; }
@keyframes bj-lost { to { transform: translateY(-160px) scale(.5) rotate(180deg); opacity: 0; } }
.bj-bet { font-size: 15px; font-weight: 900; color: #fff; font-variant-numeric: tabular-nums; padding: 3px 10px; border-radius: 12px; background: rgba(0,0,0,.4); box-shadow: inset 0 0 0 1px rgba(217,184,102,.6); }
.bj-seat .bj-bet { font-size: 11px; padding: 1px 7px; }
.bj-hand.on { animation: bj-glow 1.4s ease-in-out infinite; }
@keyframes bj-glow { 50% { box-shadow: 0 0 30px rgba(217,184,102,.6); } }
.bj-total.bust { animation: bj-shake .5s; }
@keyframes bj-shake { 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-3px); } }
.bj-total.bj { animation: bj-shine 1.6s ease-in-out infinite; }
@keyframes bj-shine { 50% { box-shadow: 0 0 16px rgba(217,184,102,.9); } }
.bj-status.go { animation: bj-pop .5s cubic-bezier(.2,1.6,.4,1) both; color: var(--accent-2); }
.bj-head-chips { display: inline-flex; align-items: center; gap: 6px; font-weight: 800; color: var(--accent-2); font-variant-numeric: tabular-nums; }
.bj-head-chips i { width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle, #D9B866 0 45%, #fff 46% 52%, transparent 53%), repeating-conic-gradient(#D9B866 0 30deg, #fff 30deg 60deg); }
.bj-head-chips.up { animation: bj-pop .5s both; color: #5BE39A; } .bj-head-chips.down { animation: bj-shake .5s both; color: #FF6B76; }
.bj-res { font-size: 13px; font-weight: 800; padding: 3px 10px; border-radius: 10px; animation: bj-pop .5s cubic-bezier(.2,1.6,.4,1) both; }
.bj-res.win { background: #2E9E5B; color: #fff; } .bj-res.bj { background: var(--gold); color: #2A1E05; box-shadow: 0 0 18px rgba(217,184,102,.8); }
.bj-res.lose { background: #B3202E; color: #fff; } .bj-res.push { background: rgba(255,255,255,.85); color: #222; }
@keyframes bj-pop { from { transform: scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
.bj-gain { position: absolute; left: 50%; top: 30%; transform: translateX(-50%); z-index: 5; font-size: 34px; font-weight: 900; color: var(--gold);
  text-shadow: 0 2px 12px rgba(0,0,0,.6); pointer-events: none; animation: bj-gain 2.2s ease-out both; }
.bj-gain.neg { color: #FF6B76; }
@keyframes bj-gain { 0% { opacity: 0; transform: translate(-50%, 20px) scale(.6); } 20% { opacity: 1; transform: translate(-50%, 0) scale(1.1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -40px); } }
.bj-coins i { position: absolute; top: -20px; width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #FFE9A8, #C9962E); z-index: 4; pointer-events: none; animation: bj-rain 1.6s ease-in both; }
@keyframes bj-rain { to { transform: translateY(560px) rotate(540deg); opacity: 0; } }
.bj-status { text-align: center; font-size: 15px; font-weight: 700; min-height: 22px; }
.bj-status small { display: block; font-size: 12px; font-weight: 500; color: var(--muted); }
.bj-timer { height: 5px; border-radius: 3px; background: rgba(255,255,255,.12); overflow: hidden; }
.bj-timer span { display: block; height: 100%; background: var(--gold); transform-origin: left; animation: bj-shrink linear both; }
@keyframes bj-shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.bj-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.bj-actions button { min-height: 60px; border-radius: 16px; border: 0; font: inherit; font-size: 17px; font-weight: 800; color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; -webkit-tap-highlight-color: transparent; }
.bj-actions button small { font-size: 11px; font-weight: 600; opacity: .8; }
.bj-actions button:active:not(:disabled) { transform: scale(.96); }
.bj-actions .hit { background: linear-gradient(#2FB36A, #1E8A4F); } .bj-actions .stand { background: linear-gradient(#E0504D, #B8302F); }
.bj-actions .dbl { background: linear-gradient(#E3B54E, #B88A26); color: #2A1E05; } .bj-actions .split { background: linear-gradient(#5B7CFA, #3A56C8); }
.bj-actions button:disabled { background: var(--surface-hi); color: var(--dim); }
.bj-chips { display: flex; justify-content: center; gap: 12px; }
.bj-chips button { width: 70px; height: 70px; border-radius: 50%; border: 0; color: #fff; font: inherit; font-size: 17px; font-weight: 900; text-shadow: 0 1px 2px rgba(0,0,0,.6);
  background: radial-gradient(circle, var(--c) 0 52%, rgba(255,255,255,.95) 53% 57%, transparent 58%), repeating-conic-gradient(var(--c) 0 22.5deg, #F4F1E8 22.5deg 45deg);
  box-shadow: 0 4px 0 rgba(0,0,0,.35), 0 8px 16px rgba(0,0,0,.45); -webkit-tap-highlight-color: transparent; transition: transform .12s; }
.bj-chips button:active:not(:disabled) { transform: translateY(-4px) scale(1.05); }
.bj-chips button:disabled { opacity: .3; }
.bj-wallet { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); }
.bj-wallet b { font-size: 20px; font-variant-numeric: tabular-nums; color: var(--accent-2); }
.bj-pills { display: grid; grid-template-columns: 1fr 1fr; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.bj-pills button { min-height: 44px; border-radius: 9px; background: transparent; border: 0; font: inherit; font-weight: 600; font-size: 14px; color: var(--muted); }
.bj-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.bj-bankers { display: flex; flex-wrap: wrap; gap: 6px; }
.bj-bankers button { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 12px 0 6px; border-radius: 20px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; }
.bj-bankers button[aria-pressed="true"] { border-color: var(--accent); background: var(--sel); }
@media (prefers-reduced-motion: reduce) { .bj-card.deal, .bj-card.flip, .bj-chip.fly, .bj-gain, .bj-coins i { animation: none !important; } }
`;

export function mount(ctx) {
  css('bj-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false;
  const timer = hostTimer();
  let lastChips = null;
  let dealerTimer = null, seenCards = new Set(), seenChips = new Set(), lastRoundShown = null;
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-blackjack')); } catch { return null; } })();
  const defaults = { bank: 'pc', start: 1000, min: 10, max: 500, rounds: 10, secs: 20, ...(saved || {}) };
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const fmt = (n) => Math.round(n).toLocaleString('de-DE');
  const bankId = () => (g?.settings?.bank && g.settings.bank !== 'pc' ? g.settings.bank : null);
  const gamblers = () => players.filter((p) => p.id !== bankId());
  const chipsOf = (id) => g?.chips?.[id] ?? 0;
  const handsOf = (id) => g?.hands?.[id] || [];

  // =========================================================
  // Haupthandy = Server
  // =========================================================
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'bet') {
      const seated = gamblers().filter((p) => chipsOf(p.id) >= g.settings.min);
      if (seated.length && seated.every((p) => g.bets?.[p.id]?.ok)) { deal(); return; }
      timer.arm(`b${g.round}`, g.start + g.settings.secs * 1000 + 800, deal);
    } else if (g.phase === 'play') {
      if (g.act) { handleAct(g.act); return; }
      const t = g.turn;
      if (!t) return;
      if (!players.some((p) => p.id === t.pid)) { advance({ [`hands/${t.pid}/${t.h}/done`]: true }); return; }
      timer.arm(`t${t.n}-${t.start}`, t.start + g.settings.secs * 1000 + 600, () => { if (g.turn?.n === t.n) advance({ [`hands/${t.pid}/${t.h}/done`]: true }); });
    } else if (g.phase === 'dealer') {
      timer.clear();
      if (!dealerTimer) dealerTimer = setTimeout(() => { dealerTimer = null; dealerStep(); }, DEALER_STEP);
    } else if (g.phase === 'result') {
      timer.arm(`r${g.round}`, g.resultAt + RESULT_MS, nextRound);
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  // Karten ziehen aus dem Schuh (wird bei < 25 % neu gemischt)
  function drawer(shoe) {
    let s = shoe && shoe.length > DECKS * 13 ? [...shoe] : newShoe();
    return { take: () => { if (!s.length) s = newShoe(); return s.pop(); }, rest: () => s };
  }

  function startGame() {
    const chips = {};
    for (const p of players) chips[p.id] = g.settings.start;
    write({ phase: 'bet', round: 1, start: Date.now(), chips, bets: null, hands: null, dealer: null, turn: null, act: null, results: null, shoe: newShoe(), history: null });
  }
  function nextRound() {
    if (busy || g?.phase !== 'result') return;
    const anyone = gamblers().some((p) => chipsOf(p.id) >= g.settings.min);
    if (g.round >= g.settings.rounds || !anyone) { write({ phase: 'final' }); return; }
    write({ phase: 'bet', round: g.round + 1, start: Date.now(), bets: null, hands: null, dealer: null, turn: null, act: null, results: null });
  }

  function deal() {
    if (busy || g?.phase !== 'bet') return;
    const { min, max } = g.settings;
    const chips = { ...g.chips };
    const seated = [];
    for (const p of gamblers()) {
      const b = Math.floor(Number(g.bets?.[p.id]?.v || 0));
      if (b >= min && b <= max && b <= chips[p.id]) { seated.push(p.id); chips[p.id] -= b; }
    }
    if (!seated.length) { write({ phase: 'result', results: {}, resultAt: Date.now(), dealer: null, hands: null }); return; }
    const d = drawer(g.shoe);
    const hands = {};
    for (const id of seated) hands[id] = [{ cards: [d.take()], bet: Number(g.bets[id].v) }];
    const up = d.take();
    for (const id of seated) hands[id][0].cards.push(d.take());
    const hole = d.take();
    const dealer = { cards: [up], hole };
    // Bank schaut bei Ass oder Zehn nach Blackjack
    const peekBJ = valueOf(rankOf(up)) >= 10 && isBJ([up, hole]);
    for (const id of seated) if (isBJ(hands[id][0].cards)) hands[id][0].done = true;
    const order = seated.filter((id) => hands[id].some((h) => !h.done));
    const base = { chips, hands, shoe: d.rest(), seat: seated, act: null, dealerPeek: peekBJ };
    if (peekBJ || !order.length) {
      write({ ...base, phase: 'dealer', dealer, turn: null });
      return;
    }
    write({ ...base, phase: 'play', dealer, turn: { pid: order[0], h: 0, start: Date.now() + 1400, n: 1 } });
  }

  // nächste offene Hand suchen
  function advance(extra = {}) {
    const hands = JSON.parse(JSON.stringify(g.hands || {}));
    for (const [k, v] of Object.entries(extra)) {
      const m = k.match(/^hands\/([^/]+)\/(\d+)\/(\w+)$/);
      if (m && hands[m[1]]?.[m[2]]) hands[m[1]][m[2]][m[3]] = v;
    }
    const seat = g.seat || [];
    for (const id of seat) {
      const hs = hands[id] || [];
      for (let i = 0; i < hs.length; i++) if (!hs[i].done) {
        write({ ...extra, act: null, turn: { pid: id, h: i, start: Date.now(), n: (g.turn?.n || 0) + 1 } });
        return;
      }
    }
    write({ ...extra, act: null, turn: null, phase: 'dealer' });
  }

  function handleAct(a) {
    const t = g.turn;
    if (!t || a.pid !== t.pid || a.n !== t.n) { write({ act: null }); return; }
    const hand = handsOf(t.pid)[t.h];
    if (!hand || hand.done) { write({ act: null }); return; }
    const d = drawer(g.shoe);
    const base = `hands/${t.pid}/${t.h}`;
    const two = hand.cards.length === 2;
    const chips = chipsOf(t.pid);
    if (a.a === 'hit') {
      const cards = [...hand.cards, d.take()];
      const v = total(cards).t;
      const up = { [`${base}/cards`]: cards, shoe: d.rest() };
      if (v >= 21) { up[`${base}/done`] = true; advance(up); }
      else write({ ...up, act: null, turn: { ...t, start: Date.now() } });
    } else if (a.a === 'stand') {
      advance({ [`${base}/done`]: true });
    } else if (a.a === 'double' && two && chips >= hand.bet) {
      advance({ [`${base}/cards`]: [...hand.cards, d.take()], [`${base}/bet`]: hand.bet * 2, [`${base}/doubled`]: true, [`${base}/done`]: true,
        [`chips/${t.pid}`]: chips - hand.bet, shoe: d.rest() });
    } else if (a.a === 'split' && two && handsOf(t.pid).length === 1 && valueOf(rankOf(hand.cards[0])) === valueOf(rankOf(hand.cards[1])) && chips >= hand.bet) {
      const aces = rankOf(hand.cards[0]) === 'A';
      const h1 = { cards: [hand.cards[0], d.take()], bet: hand.bet, split: true };
      const h2 = { cards: [hand.cards[1], d.take()], bet: hand.bet, split: true };
      if (aces || total(h1.cards).t === 21) h1.done = true;
      if (aces || total(h2.cards).t === 21) h2.done = true;
      const up = { [`hands/${t.pid}`]: [h1, h2], [`chips/${t.pid}`]: chips - hand.bet, shoe: d.rest() };
      if (h1.done) advance(up);
      else write({ ...up, act: null, turn: { ...t, start: Date.now() } });
    } else write({ act: null });
  }

  // Bank spielt: Karte aufdecken, dann bis 17 ziehen (Bank steht auf allen 17)
  function dealerStep() {
    if (g?.phase !== 'dealer' || busy) return;
    const dl = g.dealer;
    if (!dl) { settle(); return; }
    if (dl.hole) { write({ dealer: { cards: [...dl.cards, dl.hole], hole: null } }); return; }
    const allBust = Object.values(g.hands || {}).flat().every((h) => total(h.cards).t > 21);
    const allBJ = Object.values(g.hands || {}).flat().every((h) => isBJ(h.cards, h.split));
    if (total(dl.cards).t < 17 && !allBust && !allBJ && !g.dealerPeek) {
      const d = drawer(g.shoe);
      write({ dealer: { cards: [...dl.cards, d.take()], hole: null }, shoe: d.rest() });
      return;
    }
    settle();
  }
  function settle() {
    const dl = g.dealer?.cards || [];
    const dv = total(dl).t, dBJ = isBJ(dl);
    const chips = { ...g.chips }, results = {};
    let bankNet = 0;
    for (const [id, hs] of Object.entries(g.hands || {})) {
      results[id] = hs.map((h) => {
        const v = total(h.cards).t, bj = isBJ(h.cards, h.split);
        let res, pay;
        if (v > 21) { res = 'bust'; pay = 0; }
        else if (bj && !dBJ) { res = 'bj'; pay = h.bet * 2.5; }
        else if (dBJ && !bj) { res = 'lose'; pay = 0; }
        else if (bj && dBJ) { res = 'push'; pay = h.bet; }
        else if (dv > 21 || v > dv) { res = 'win'; pay = h.bet * 2; }
        else if (v === dv) { res = 'push'; pay = h.bet; }
        else { res = 'lose'; pay = 0; }
        chips[id] = (chips[id] || 0) + pay;
        bankNet += h.bet - pay;
        return { res, net: pay - h.bet };
      });
    }
    const b = bankId();
    if (b) chips[b] = (chips[b] || 0) + bankNet;
    write({ phase: 'result', chips, results, bankNet, resultAt: Date.now(), [`history/${g.round}`]: { ...Object.fromEntries(Object.keys(chips).map((k) => [k, chips[k]])) } });
  }

  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    if (k === 'min' && settings.max < v) settings.max = v;
    if (k === 'max' && settings.min > v) settings.min = v;
    try { localStorage.setItem('ps-blackjack', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  // ---------- Computer: sieht nur die offene Karte der Bank ----------
  function botPlay(id, lvl) {
    const hand = handsOf(id)[g.turn.h], cards = hand.cards, { t, soft } = total(cards);
    const up = valueOf(rankOf(g.dealer.cards[0]));
    const two = cards.length === 2, rich = chipsOf(id) >= hand.bet;
    if (lvl === 0) return Math.random() < .15 ? (Math.random() < .5 ? 'hit' : 'stand') : t < 15 ? 'hit' : 'stand';   // spielt nach Gefühl
    const v = valueOf(rankOf(cards[0]));
    if (lvl === 2 && two && rich && handsOf(id).length === 1 && v === valueOf(rankOf(cards[1]))) {
      if (v === 11 || v === 8 || (v === 9 && ![7, 10, 11].includes(up)) || ([2, 3, 7].includes(v) && up <= 7) || (v === 6 && up <= 6)) return 'split';
    }
    if (soft) return t >= 19 || (t === 18 && up <= 8) ? 'stand' : 'hit';
    if (two && rich && ((t === 11 && up < 11) || (t === 10 && up < 10) || (lvl === 2 && t === 9 && up >= 3 && up <= 6))) return 'double';
    if (t >= 17) return 'stand';
    if (t >= 13) return up <= 6 ? 'stand' : 'hit';
    return t === 12 && up >= 4 && up <= 6 ? 'stand' : 'hit';
  }
  function bot(id, lvl) {
    if (g?.phase === 'bet') {
      const chips = chipsOf(id), { min, max } = g.settings;
      if (id === bankId() || chips < min || g.bets?.[id]?.ok) return null;
      const ok = (p) => p.id === bankId() || chipsOf(p.id) < min || g.bets?.[p.id]?.ok;
      return { key: `b${g.round}`, wait: between(1200, 4000), hurry: humansDone(players, ok),
        run: () => {
          const want = chips * (lvl === 0 ? between(.02, .25) : between(.04, .1));
          return db.set(`${ctx.path}/bets/${id}`, { v: Math.max(min, Math.min(max, chips, Math.round(want / 5) * 5)), ok: true });
        } };
    }
    const t = g?.turn;
    if (g?.phase !== 'play' || g.act || t?.pid !== id || !handsOf(id)[t.h] || handsOf(id)[t.h].done) return null;
    return { key: `t${t.n}-${t.h}-${handsOf(id)[t.h].cards.length}`, wait: Math.max(0, t.start - Date.now()) + between(1000, 1900),
      run: () => db.set(`${ctx.path}/act`, { pid: id, a: botPlay(id, lvl), n: g.turn.n }) };
  }

  // =========================================================
  // Eingaben
  // =========================================================
  function myBet() { return Number(g?.bets?.[ctx.me]?.v || 0); }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'bank') setSetting('bank', el.dataset.v);
    if (a === 'start') { el.disabled = true; startGame(); }
    if (a === 'chip' && g.phase === 'bet' && !g.bets?.[ctx.me]?.ok) {
      const v = Math.min(myBet() + Number(el.dataset.v), g.settings.max, chipsOf(ctx.me));
      db.set(`${ctx.path}/bets/${ctx.me}`, { v, ok: false });
    }
    if (a === 'clear' && g.phase === 'bet') db.remove(`${ctx.path}/bets/${ctx.me}`);
    if (a === 'same' && g.phase === 'bet') { const v = Math.min(Number(el.dataset.v), chipsOf(ctx.me), g.settings.max); db.set(`${ctx.path}/bets/${ctx.me}`, { v, ok: false }); }
    if (a === 'ok' && g.phase === 'bet' && myBet() >= g.settings.min) db.update(`${ctx.path}/bets/${ctx.me}`, { ok: true });
    if (a === 'unok' && g.phase === 'bet') db.update(`${ctx.path}/bets/${ctx.me}`, { ok: false });
    if (['hit', 'stand', 'double', 'split'].includes(a) && g.turn?.pid === ctx.me) {
      el.disabled = true;
      try { navigator.vibrate?.(15); } catch { /* egal */ }
      db.set(`${ctx.path}/act`, { pid: ctx.me, a, n: g.turn.n });
    }
    if (a === 'deal') deal();
    if (a === 'next') nextRound();
    if (a === 'again') write({ phase: 'setup', round: null, chips: null, bets: null, hands: null, dealer: null, turn: null, act: null, results: null, history: null, seat: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) {
    const k = e.target.dataset.range; if (!k) return;
    const o = ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = rangeFmt(k)(Number(e.target.value));
  }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }
  const rangeFmt = (k) => (k === 'secs' ? (v) => v + ' s' : k === 'rounds' ? (v) => v : (v) => fmt(v));

  // =========================================================
  // Darstellung
  // =========================================================
  function cardHtml(c, small, flip) {
    const [r, s, id] = c.split('|');
    const isNew = !seenCards.has(id);
    seenNow.add(id);
    return `<span class="bj-card ${s === 'H' || s === 'D' ? 'red' : ''} ${isNew ? (flip ? 'flip' : 'deal') : ''}" style="${isNew && !flip ? `animation-delay:${(newIdx++) * 140}ms` : ''}">
      <span class="c1">${r}<small>${SUITS[s]}</small></span><span class="mid">${SUITS[s]}</span></span>`;
  }
  let seenNow = new Set(), newIdx = 0;
  function cardsHtml(cards, small, hole) {
    const hk = 'hole' + g.round;
    const holeNew = hole && !seenCards.has(hk);
    if (hole) seenNow.add(hk);
    return `<div class="bj-cards ${small ? 'sm' : ''}">${(cards || []).map((c, i) => cardHtml(c, small, !hole && i === 1 && seenCards.has(hk))).join('')}${hole ? `<span class="bj-card back ${holeNew ? 'deal' : ''}" style="${holeNew ? `animation-delay:${(newIdx++) * 140}ms` : ''}"></span>` : ''}</div>`;
  }
  function totalBadge(cards, split) {
    if (!cards?.length) return '';
    const { t, soft } = total(cards);
    const cls = t > 21 ? 'bust' : isBJ(cards, split) ? 'bj' : t === 21 ? 't21' : '';
    return `<span class="bj-total ${cls}">${isBJ(cards, split) ? 'BJ' : t > 21 ? t + ' ✕' : soft && t < 21 ? `${t - 10}/${t}` : t}</span>`;
  }
  function chipStack(amount, key, state = '') {
    if (!amount) return '';
    const parts = [];
    let rest = amount;
    for (const v of [...CHIP_VALUES].reverse()) while (rest >= v && parts.length < 6) { parts.push(v); rest -= v; }
    if (!parts.length) parts.push(5);
    const isNew = !seenChips.has(key + amount);
    seenChipsNow.add(key + amount);
    return `<span class="bj-stack ${state}">${parts.map((v, i) => `<span class="bj-chip ${isNew ? 'fly' : ''}" style="top:${-i * 5}px;--c:${CHIP_COLORS[v]};${isNew ? `animation-delay:${i * 70}ms` : ''}">${i === parts.length - 1 ? (amount >= 1000 ? Math.round(amount / 100) / 10 + 'k' : amount) : ''}</span>`).join('')}</span>`;
  }
  let seenChipsNow = new Set();
  const resLabel = { win: 'Gewonnen', bj: 'Blackjack!', lose: 'Verloren', bust: 'Überkauft', push: 'Unentschieden' };
  const resCls = { win: 'win', bj: 'bj', lose: 'lose', bust: 'lose', push: 'push' };

  function dealerZone() {
    const dl = g.dealer;
    const b = bankId();
    const name = b ? `Bank: ${esc(byId(b).name)}` : 'Bank';
    const cards = dl?.cards || [];
    return `<div class="bj-zone"><span class="bj-who">${b ? A(byId(b), 22) : ''}${name}${cards.length ? totalBadge(cards) : ''}</span>
      ${cardsHtml(cards, false, !!dl?.hole)}</div>
      <div class="bj-arc"><b>BLACKJACK</b>zahlt 3 zu 2 · Bank steht auf 17</div>`;
  }
  function seatHtml(id) {
    const p = byId(id), hs = handsOf(id), bet = g.bets?.[id];
    const on = g.turn?.pid === id;
    const res = g.phase === 'result' ? g.results?.[id] : null;
    return `<div class="bj-seat ${on ? 'on' : ''}">${A(p, 24)}<span class="nm">${esc(p.name)}</span>
      ${hs.length ? hs.map((h, i) => `${cardsHtml(h.cards, true)}<span class="bj-row">${totalBadge(h.cards, h.split)}${res?.[i] ? `<span class="bj-res ${resCls[res[i].res]}" style="font-size:10px;padding:2px 6px">${res[i].net > 0 ? '+' : ''}${fmt(res[i].net)}</span>` : ''}</span>`).join('')
        : g.phase === 'bet' ? `<span class="bj-row">${chipStack(Number(bet?.v || 0), 'b' + id)}${bet?.ok ? '<span class="bj-res win" style="font-size:10px;padding:2px 6px">✓</span>' : ''}</span>` : '<span class="ch">setzt aus</span>'}
      <span class="ch">${fmt(chipsOf(id))} Chips</span></div>`;
  }
  function myZone() {
    const hs = handsOf(ctx.me);
    const res = g.phase === 'result' ? g.results?.[ctx.me] : null;
    if (g.phase === 'bet') {
      const b = myBet();
      return `<div class="bj-me"><div class="bj-hand"><span class="bj-row">${chipStack(b, 'b' + ctx.me) || '<span class="bj-who" style="opacity:.6">Einsatz setzen</span>'}<span class="bj-bet">${b ? fmt(b) : ''}</span></span></div></div>`;
    }
    if (!hs.length) return `<div class="bj-me"><span class="bj-who" style="opacity:.7">${bankId() === ctx.me ? 'Du bist die Bank' : 'Du setzt diese Runde aus'}</span></div>`;
    return `<div class="bj-me">${hs.map((h, i) => `<div class="bj-hand ${g.turn?.pid === ctx.me && g.turn.h === i ? 'on' : ''}">
      ${cardsHtml(h.cards, false)}
      <span class="bj-row">${totalBadge(h.cards, h.split)}${chipStack(h.bet, `h${ctx.me}${i}`, res?.[i] ? (res[i].net > 0 ? 'won' : res[i].net < 0 ? 'lost' : '') : '')}<span class="bj-bet">${fmt(h.bet)}${h.doubled ? ' ×2' : ''}</span></span>
      ${res?.[i] ? `<span class="bj-res ${resCls[res[i].res]}">${resLabel[res[i].res]} ${res[i].net > 0 ? '+' + fmt(res[i].net) : res[i].net < 0 ? fmt(res[i].net) : ''}</span>` : ''}</div>`).join('')}</div>`;
  }

  function table(inner = '') {
    const others = (g.seat?.length && g.phase !== 'bet' ? g.seat : gamblers().map((p) => p.id)).filter((id) => id !== ctx.me);
    let gainFx = '';
    if (g.phase === 'result' && lastRoundShown !== g.round) {
      const mine = (g.results?.[ctx.me] || []).reduce((s, r) => s + r.net, 0);
      const bankMine = bankId() === ctx.me ? g.bankNet || 0 : 0;
      const sum = mine + bankMine;
      if (sum) gainFx = `<div class="bj-gain ${sum < 0 ? 'neg' : ''}">${sum > 0 ? '+' : ''}${fmt(sum)}</div>`;
      if (sum > 0) gainFx += `<div class="bj-coins">${Array.from({ length: 14 }, (_, i) => `<i style="left:${5 + Math.random() * 88}%;animation-delay:${(i * 0.07).toFixed(2)}s"></i>`).join('')}</div>`;
    }
    return `<div class="bj-table">${gainFx}${dealerZone()}${inner}
      ${others.length ? `<div class="bj-seats">${others.map(seatHtml).join('')}</div>` : ''}
      ${ctx.isPlayer ? myZone() : ''}</div>`;
  }
  const timerBar = (start, secs) => {
    const el = Date.now() - start;   // negativ = Zeit läuft erst nach dem Austeilen
    return `<div class="bj-timer"><span style="animation-duration:${secs * 1000}ms;animation-delay:${-el}ms"></span></div>`;
  };

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Komm näher an 21 als die Bank, ohne drüber zu gehen.
      Bildkarten zählen 10, Ass 1 oder 11. Blackjack (Ass + Zehn) zahlt 3:2. Verdoppeln auf den ersten zwei Karten, Teilen bei gleichem Wert.
      Die Bank zieht bis 16 und steht ab 17. Läuft die Zeit ab, wird automatisch gehalten.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt den Tisch ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    const bankOpts = `<button data-a="bank" data-v="pc" aria-pressed="${s.bank === 'pc'}">🎰 Computer</button>${players.map((p) => `<button data-a="bank" data-v="${esc(p.id)}" aria-pressed="${s.bank === p.id}">${A(p, 26)}${esc(p.name)}</button>`).join('')}`;
    const n = players.filter((p) => p.id !== (s.bank !== 'pc' ? s.bank : null)).length;
    return `${rules}
      <div class="stack"><span class="label">Wer ist die Bank?</span><div class="bj-bankers">${bankOpts}</div></div>
      <div class="card stack" style="gap:16px">
        ${slider(esc, 'start', 'Startkapital', s.start, 100, 10000, 100, fmt)}
        ${slider(esc, 'min', 'Mindesteinsatz', s.min, 5, 500, 5, fmt)}
        ${slider(esc, 'max', 'Höchsteinsatz', s.max, 10, 5000, 10, fmt)}
        ${slider(esc, 'rounds', 'Runden', s.rounds, 1, 30, 1)}
        ${slider(esc, 'secs', 'Zeit pro Entscheidung', s.secs, 5, 60, 5, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 1 && n <= 7 ? '' : 'disabled'}>${n < 1 ? 'Mindestens 1 Spieler neben der Bank' : n > 7 ? 'Höchstens 7 Spieler am Tisch' : 'Tisch eröffnen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function head() {
    const now = chipsOf(ctx.me);
    const cls = lastChips != null && now !== lastChips ? (now > lastChips ? 'up' : 'down') : '';
    const from = lastChips ?? now;
    return `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r">${ctx.isPlayer ? `<span class="bj-head-chips ${cls}"><i></i><span data-count="${from}" data-to="${now}">${fmt(from)}</span></span>` : ''}</span></div>`;
  }

  function vBet() {
    const me = ctx.me;
    const canPlay = ctx.isPlayer && bankId() !== me && chipsOf(me) >= g.settings.min;
    const b = myBet(), ok = g.bets?.[me]?.ok;
    const lastBet = Number(g.lastBet?.[me] || 0);
    let h = head() + timerBar(g.start, g.settings.secs) + table();
    if (canPlay) {
      h += `<div class="bj-status">${ok ? 'Einsatz steht – warte auf die anderen' : 'Setz deinen Einsatz'}<small>Min. ${fmt(g.settings.min)} · Max. ${fmt(g.settings.max)}</small></div>`;
      if (!ok) {
        h += `<div class="bj-chips">${CHIP_VALUES.map((v) => `<button data-a="chip" data-v="${v}" style="--c:${CHIP_COLORS[v]}" ${b + v > g.settings.max || b + v > chipsOf(me) ? 'disabled' : ''}>${v}</button>`).join('')}</div>
          <div class="bj-actions"><button class="stand" data-a="clear" ${b ? '' : 'disabled'}>Löschen</button>
          <button class="hit" data-a="ok" ${b >= g.settings.min ? '' : 'disabled'}>Setzen${b ? `<small>${fmt(b)} Chips</small>` : ''}</button></div>`;
      } else h += `<div class="bj-actions" style="grid-template-columns:1fr"><button class="split" data-a="unok">Einsatz ändern</button></div>`;
      void lastBet;
    } else if (ctx.isPlayer && bankId() === me) {
      h += `<div class="bj-status">Du bist die Bank<small>Die Spieler setzen gerade · Bankguthaben ${fmt(chipsOf(me))}</small></div>`;
    } else if (ctx.isPlayer) {
      h += `<div class="bj-status">Zu wenig Chips<small>Du schaust diese Runde zu</small></div>`;
    } else h += `<div class="bj-status">Einsätze werden gesetzt</div>`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="deal">Jetzt austeilen</button>`;
    return h;
  }

  function vPlay() {
    const t = g.turn;
    const mine = t?.pid === ctx.me;
    const hand = mine ? handsOf(ctx.me)[t.h] : null;
    let h = head() + (t ? timerBar(t.start, g.settings.secs) : '') + table();
    if (mine && hand && Date.now() >= t.start - 200) {
      const two = hand.cards.length === 2;
      const canDouble = two && chipsOf(ctx.me) >= hand.bet;
      const canSplit = two && handsOf(ctx.me).length === 1 && valueOf(rankOf(hand.cards[0])) === valueOf(rankOf(hand.cards[1])) && chipsOf(ctx.me) >= hand.bet;
      h += `<div class="bj-status go">Du bist dran${handsOf(ctx.me).length > 1 ? ` · Hand ${t.h + 1}` : ''}<small>${total(hand.cards).t} Punkte</small></div>
        <div class="bj-actions">
          <button class="hit" data-a="hit">Karte<small>Hit</small></button>
          <button class="stand" data-a="stand">Halten<small>Stand</small></button>
          <button class="dbl" data-a="double" ${canDouble ? '' : 'disabled'}>Verdoppeln<small>Double · +${fmt(hand.bet)}</small></button>
          <button class="split" data-a="split" ${canSplit ? '' : 'disabled'}>Teilen<small>Split · +${fmt(hand.bet)}</small></button></div>`;
    } else if (t) {
      h += `<div class="bj-status">${mine ? 'Karten werden ausgeteilt …' : `${esc(byId(t.pid).name)} ist dran`}<small>${mine ? '' : 'Karte, Halten, Verdoppeln oder Teilen'}</small></div>`;
    }
    return h;
  }
  function vDealer() {
    return head() + table() + `<div class="bj-status">${g.dealerPeek ? 'Die Bank hat Blackjack!' : 'Die Bank spielt'}<small>zieht bis 16, steht ab 17</small></div>`;
  }
  function vResult() {
    const dv = total(g.dealer?.cards || []).t;
    const b = bankId();
    let h = head() + table() + `<div class="bj-status">${g.dealer ? (dv > 21 ? 'Bank überkauft!' : isBJ(g.dealer.cards) ? 'Bank hat Blackjack' : `Bank hat ${dv}`) : 'Niemand hat gesetzt'}
      <small>${b ? `${esc(byId(b).name)} als Bank: ${(g.bankNet || 0) >= 0 ? '+' : ''}${fmt(g.bankNet || 0)}` : 'Nächste Runde startet gleich'}</small></div>`;
    if (ctx.isHost) h += `<button class="btn" data-a="next">${g.round >= g.settings.rounds ? 'Zum Endstand' : 'Nächste Runde'}</button>`;
    return h;
  }
  function vFinal() {
    const list = [...players].sort((a, b) => chipsOf(b.id) - chipsOf(a.id));
    const start = g.settings.start;
    return `<span class="label">Endstand</span><div class="k-center"><h1>${esc(list[0]?.name || '')} räumt ab!</h1><p class="muted" style="margin:0">Startkapital ${fmt(start)} Chips</p></div>
      <div class="card players">${list.map((p, i) => { const d = chipsOf(p.id) - start; return `<div class="player"><span style="width:18px;text-align:right;font-weight:700;color:${i === 0 ? 'var(--accent)' : 'var(--dim)'}">${i + 1}.</span>${A(p, 28)}
        <span class="nm">${esc(p.name)}${p.id === bankId() ? ' <span class="muted small">(Bank)</span>' : ''}</span><span style="text-align:right;font-weight:700">${fmt(chipsOf(p.id))}<br><span class="small" style="color:${d >= 0 ? 'var(--ok)' : 'var(--danger)'}">${d >= 0 ? '+' : ''}${fmt(d)}</span></span></div>`; }).join('')}</div>
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Neuer Tisch</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    seenNow = new Set(); seenChipsNow = new Set(); newIdx = 0;
    const html = { setup: vSetup, bet: vBet, play: vPlay, dealer: vDealer, result: vResult, final: vFinal }[g.phase]();
    paint(ctx.root, g.phase === 'setup' || g.phase === 'final' ? html : `<div class="bj">${html}</div>`);
    seenNow.forEach((id) => seenCards.add(id));
    seenChipsNow.forEach((k) => seenChips.add(k));
    if (g.phase === 'result') lastRoundShown = g.round;
    ctx.root.querySelectorAll('[data-count]').forEach((el) => {
      const a = Number(el.dataset.count), b = Number(el.dataset.to);
      if (a === b) return;
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 900); el.textContent = fmt(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    if (ctx.isPlayer && g.chips) lastChips = chipsOf(ctx.me);
    if (g.phase === 'bet') { seenCards = new Set(); }
  }

  // Sobald der Zug beginnt, Knöpfe zeigen (nach der Austeil-Animation)
  const tick = setInterval(() => { if (g?.phase === 'play' && g.turn?.pid === ctx.me && !ctx.root.querySelector('[data-a=hit]') && Date.now() >= g.turn.start - 200) draw(); }, 300);
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => {
    g = v;
    if (ctx.isHost) hostLogic();
    draw();
  });
  return {
    bot,
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearTimeout(dealerTimer); clearInterval(tick);
      ctx.root.removeEventListener('click', onClick);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
