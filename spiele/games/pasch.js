// ------------------------------------------------------------
// FÜNFERPASCH (1–8 Spieler): fünf Würfel, drei Würfe, 13 Felder
// Regeln und Computer: pasch-regeln.js · 3D-Würfel: wuerfel3d.js
// Das Haupthandy würfelt und führt die Zettel. Der Spieler am Zug schickt act/<id> = { no, t: 'roll', held } | { no, t: 'put', cat }
// und zeigt über hold = { no, h } allen, welche Würfel er gerade behalten will.
// Ablauf: setup → play → final
// ------------------------------------------------------------
import { css, avatar, slider, hostTimer, morph, barHtml, ranking, winnersTitle, shuffle, CROWN } from './kit.js';
import { between } from '../js/bots.js';
import { createDice, dieSvg, ROLL_MS } from './wuerfel3d.js';
import { UPPER, LOWER, CATS, NAMES, GOAL, BONUS, points, upperSum, bonus, total, openCats, botMove, bestCat } from './pasch-regeln.js';

const TEXT = { p3: '3×', p4: '4×', fh: '3+2', ks: '1–4', gs: '1–5', kn: '5×', ch: 'Σ' };
const SHORT = { ks: 'Kl. Straße', gs: 'Gr. Straße' };
const CSS = `
.pw { display: flex; flex-direction: column; gap: 9px; flex: 1; padding-bottom: calc(env(safe-area-inset-bottom) + 4px); }
.pw-chips { display: flex; gap: 7px; overflow-x: auto; margin: 0 -16px; padding: 4px 16px 5px; scrollbar-width: none; } .pw-chips::-webkit-scrollbar { display: none; }
.pw-chips button { flex: 1 0 74px; max-width: 170px; min-width: 0; display: flex; align-items: center; gap: 7px; min-height: 44px; padding: 4px 9px 5px 6px; border: 0; border-radius: 15px; background: var(--surface); color: var(--text); text-align: left; box-shadow: inset 0 1.500px 0 rgba(255,255,255,.07), 0 3px 0 var(--edge); -webkit-tap-highlight-color: transparent; }
.pw-chips .in { min-width: 0; flex: 1; } .pw-chips .nm { display: block; font-size: 12.500px; font-weight: 600; line-height: 1.15; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted); } .pw-chips b { display: block; font-family: var(--display); font-weight: 800; font-size: 18px; line-height: 1.05; font-variant-numeric: tabular-nums; }
.pw-chips .now { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 1.500px 0 rgba(255,255,255,.4), 0 3px 0 var(--accent-edge); } .pw-chips .now .nm { color: inherit; } .pw-chips [aria-pressed="true"] { outline: 2.500px solid var(--text); outline-offset: 1.500px; }
.pw-stage { position: relative; flex: 1; min-height: 206px; max-height: 380px; margin: 0 -8px; }
.pw-view { position: absolute; inset: 0; }
.pw-fx { position: absolute; left: 50%; top: 38%; transform: translate(-50%, -50%); padding: 7px 20px 9px; text-align: center; border-radius: 19px; background: #fff; color: #2A1A20; font-family: var(--display); font-weight: 800; font-size: 25px; white-space: nowrap; box-shadow: 0 5px 0 rgba(0,0,0,.35); animation: pw-fx 2.1s both; pointer-events: none; } .pw-fx.big { background: linear-gradient(#FFDE7A, #FFB92E); color: #3A2000; font-size: 33px; animation-duration: 2.8s; } .pw-fx small { display: block; font-size: 14px; font-weight: 600; text-align: center; opacity: .75; }
@keyframes pw-fx { 0% { opacity: 0; scale: .3; } 12% { opacity: 1; scale: 1.14; } 20% { scale: 1; } 82% { opacity: 1; translate: 0 0; } 100% { opacity: 0; translate: 0 -26px; } }
.pw-say { display: flex; align-items: center; gap: 10px; min-height: 40px; } .pw-say > div { flex: 1; min-width: 0; } .pw-say b { display: block; font-family: var(--display); font-weight: 800; font-size: 19px; line-height: 1.12; } .pw-say.me b { color: var(--accent-2); } .pw-say small { display: block; font-size: 13.500px; line-height: 1.25; color: var(--muted); }
.pw-left { flex: none; display: flex; gap: 5px; } .pw-left i { width: 13px; height: 13px; border-radius: 4px; background: var(--accent); box-shadow: 0 2px 0 var(--accent-edge); } .pw-left i.x { background: var(--bg-2); box-shadow: inset 0 1.500px 0 rgba(0,0,0,.4); }
.pw-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; min-height: 58px; align-items: start; } .pw-acts .btn { margin: 0; padding-left: 6px; padding-right: 6px; line-height: 1.1; } .pw-acts .btn:disabled { transition: none; } .pw-acts .one { grid-column: 1 / -1; }
.pw-sheet { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 8px; }
.pw-sheet > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.pw-cell { display: flex; align-items: center; gap: 7px; width: 100%; height: 36px; padding: 0 5px 0 6px; border: 0; border-radius: 11px; background: var(--surface); color: var(--text); font-family: var(--body); font-size: 14px; font-weight: 600; text-align: left; -webkit-tap-highlight-color: transparent; }
.pw-cell svg { width: 23px; height: 23px; flex: none; } .pw-cell .ic { flex: none; width: 31px; font-family: var(--display); font-weight: 800; font-size: 13px; text-align: center; color: var(--accent-2); white-space: nowrap; } .pw-cell .tx { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .pw-cell:disabled { opacity: 1; }
.pw-cell .pt { flex: none; min-width: 34px; height: 27px; padding: 0 5px; border-radius: 8px; font-family: var(--display); font-weight: 800; font-size: 17px; line-height: 27px; text-align: center; font-variant-numeric: tabular-nums; background: var(--bg-2); color: var(--muted); }
.pw-cell.done { color: var(--muted); background: none; box-shadow: inset 0 0 0 1.500px var(--surface); } .pw-cell.done .pt { background: var(--surface-hi); color: var(--text); } .pw-cell.done.zero .pt { color: var(--muted); }
.pw-cell.may .pt { background: none; box-shadow: inset 0 0 0 2px var(--accent); color: var(--accent-2); } .pw-cell.may.nil .pt { box-shadow: inset 0 0 0 1.500px var(--muted); color: var(--muted); opacity: .6; }
.pw-cell[aria-pressed="true"] { background: var(--accent); color: var(--on-accent); box-shadow: 0 3px 0 var(--accent-edge); } .pw-cell[aria-pressed="true"] .ic, .pw-cell[aria-pressed="true"] .pt { color: inherit; } .pw-cell[aria-pressed="true"] .pt { box-shadow: inset 0 0 0 2px currentColor; opacity: 1; }
.pw-cell.fresh .pt { animation: pw-in 1s cubic-bezier(.3,1.6,.5,1); } @keyframes pw-in { 0% { transform: scale(0); } 45% { transform: scale(1.35); background: var(--accent); color: var(--on-accent); } }
.pw-bonus { position: relative; height: 36px; display: flex; align-items: center; justify-content: space-between; padding: 0 10px; border-radius: 11px; background: var(--bg-2); overflow: hidden; font-size: 13.500px; font-weight: 600; } .pw-bonus i { position: absolute; left: 0; top: 0; bottom: 0; background: var(--accent); opacity: .32; transition: width .5s; } .pw-bonus span, .pw-bonus b { position: relative; } .pw-bonus b { font-family: var(--display); font-size: 16px; } .pw-bonus.ok i { opacity: 1; } .pw-bonus.ok { color: var(--on-accent); }
.pw-rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 9px; font-size: 15px; line-height: 1.38; } .pw-ex { display: flex; justify-content: center; gap: 8px; padding: 4px 0 6px; } .pw-ex svg { width: 42px; filter: drop-shadow(0 4px 3px rgba(0,0,0,.35)); }
.pw-table { overflow-x: auto; padding: 8px 0; } .pw-table table { border-collapse: collapse; width: 100%; font-size: 14px; } .pw-table th, .pw-table td { padding: 6px 9px; text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap; } .pw-table th:first-child { position: sticky; left: 0; background: var(--surface); text-align: left; font-weight: 600; padding-left: 14px; } .pw-table tbody tr:nth-child(odd) td { background: rgba(0,0,0,.14); } .pw-table .sum td, .pw-table .sum th { font-family: var(--display); font-weight: 800; font-size: 16px; color: var(--accent-2); }
@media (max-height: 740px) { .pw { gap: 7px; } .pw-cell, .pw-bonus { height: 31px; } .pw-cell .pt { height: 24px; line-height: 24px; font-size: 16px; } .pw-cell svg { width: 20px; height: 20px; } .pw-sheet > div { gap: 4px; } .pw-stage { min-height: 150px; } .pw-acts { min-height: 52px; } .pw .btn { min-height: 48px; } .pw-say { min-height: 34px; } .pw-say b { font-size: 17px; } }
@media (max-height: 660px) { .pw-stage { min-height: 136px; } .pw-cell, .pw-bonus { height: 28px; } .pw-cell { font-size: 13px; gap: 5px; } .pw-cell .ic { width: 27px; } .pw-cell .pt { height: 22px; line-height: 22px; } .pw-sheet > div { gap: 3px; } .pw-chips button { min-height: 38px; } }
@media (max-width: 350px) { .pw-cell { font-size: 12px; gap: 3px; padding-left: 4px; } .pw-cell .ic { width: 23px; font-size: 11.500px; } .pw-cell .pt { min-width: 28px; } }
`;

export function mount(ctx) {
  css('pw-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, gone = false, wrote = 0;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-pasch')); } catch { return null; } })();
  const defaults = { secs: 60, ...(saved || {}) };
  let dice = null, making = false, seenRoll = null, seenTurn = '', rolling = false, rollT = null;
  let held = [], sel = null, sent = -1, stepKey = '', look = null, holdUntil = 0, partied = null;
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const nm = (id) => (id === ctx.me ? 'Du' : esc(byId(id).name));
  const here = (id) => players.some((p) => p.id === id);
  const sheet = (id) => g?.sheets?.[id] || {};
  const mine = () => ctx.isPlayer && (g?.order || []).includes(ctx.me);
  const myTurn = () => g?.phase === 'play' && g.turn === ctx.me && mine();
  const free = () => myTurn() && sent !== g.no && !rolling;
  const heldNow = () => (g?.rolled > 0 && g.rolled < 3 ? (myTurn() ? held : g.hold?.no === g.no ? g.hold.h || [] : g.kept || []) : g?.rolled ? g.kept || [] : []);

  // =========================================================
  // Haupthandy = Spielleitung
  // =========================================================
  function hostLogic() {
    if (busy || (g?.no || 0) < wrote) return;               // eigener Schreibvorgang noch nicht zurück
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase !== 'play') { timer.clear(); return; }
    const away = g.order.find((id) => !here(id));
    if (away) {
      const order = g.order.filter((id) => id !== away); if (!order.length) { ctx.endGame(); return; }
      const u = { order, no: g.no + 1, act: null };
      if (g.turn === away) Object.assign(u, turnTo(g.order[(g.order.indexOf(away) + 1) % g.order.length]));
      if (order.every((id) => !openCats(sheet(id)).length)) u.phase = 'final';
      write(u); return;
    }
    const a = g.act?.[g.turn];
    if (a && a.no === g.no) {
      if (a.t === 'roll' && (g.rolled || 0) < 3) { const h = [0, 1, 2, 3, 4].map((i) => (g.rolled ? !!a.held?.[i] : false)); if (!h.every(Boolean)) { roll(h); return; } }
      if (a.t === 'put' && g.rolled && openCats(sheet(g.turn)).includes(a.cat)) { put(a.cat); return; }
      write({ act: null }); return;
    }
    const off = players.find((p) => p.id === g.turn)?.online === false;
    timer.arm(`z${g.no}${off}`, g.since + (off ? 3500 : g.settings.secs * 1000 + 700), () => {       // Zeit um: wenigstens einmal würfeln, dann bestes Feld
      if (busy || g?.phase !== 'play') return;
      if (!g.rolled) roll([false, false, false, false, false]); else put(bestCat(sheet(g.turn), g.dice, 1));
    });
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); if (set) wrote = 0; if (u.no) wrote = u.no; } finally { busy = false; if (ctx.isHost && !gone) hostLogic(); }
  }
  const turnTo = (id) => ({ turn: id, rolled: 0, kept: null, hold: null, since: Date.now() + 900 });
  function start() {
    const order = shuffle(players.map((p) => p.id)).slice(0, 8);
    write({ phase: 'play', settings: g.settings, order, sheets: null, dice: [1, 2, 3, 4, 5], rollN: g.rollN || 0, no: (g.no || 0) + 1, last: null, act: null, ...turnTo(order[0]) });
  }
  function roll(kept) {
    const d = g.dice.map((x, i) => (kept[i] ? x : 1 + Math.floor(Math.random() * 6)));
    write({ dice: d, kept, rolled: (g.rolled || 0) + 1, rollN: (g.rollN || 0) + 1, hold: null, act: null, no: g.no + 1, since: Date.now() + ROLL_MS, last: null });
  }
  function put(cat) {
    const id = g.turn, pts = points(cat, g.dice), s = { ...sheet(id), [cat]: pts }, sheets = { ...(g.sheets || {}), [id]: s };
    const last = { by: id, cat, pts, bonus: bonus(s) > 0 && !bonus(sheet(id)) };
    const next = [...Array(g.order.length)].map((_, k) => g.order[(g.order.indexOf(id) + 1 + k) % g.order.length]).find((x) => openCats(sheets[x]).length);
    write(next ? { sheets, last, act: null, no: g.no + 1, ...turnTo(next) } : { sheets, last, act: null, no: g.no + 1, phase: 'final' });
  }

  // ---------- Computer ----------
  function bot(id, lvl) {
    if (g?.phase !== 'play' || g.turn !== id) return null;
    return { key: 'z' + g.no, wait: Math.max(0, g.since - Date.now()) + (g.rolled ? between(900, 1900) : between(500, 1000)), run: () => db.set(`${ctx.path}/act/${id}`, { no: g.no, ...botMove(sheet(id), g.dice, g.rolled || 0, lvl) }) };
  }

  // =========================================================
  // Eingaben
  // =========================================================
  function act(a) {
    if (!free()) return;
    sent = g.no; sel = null; try { navigator.vibrate?.(a.t === 'roll' ? [20, 40, 20, 40, 30] : 15); } catch { /* egal */ }
    db.set(`${ctx.path}/act/${ctx.me}`, { no: g.no, ...a }); draw();
    setTimeout(() => { if (!gone && sent === g?.no) { sent = -1; draw(); } }, 4000);
  }
  function tapDie(i) {
    if (!free() || !g.rolled || g.rolled >= 3) return;
    held = [0, 1, 2, 3, 4].map((k) => (k === i ? !held[k] : !!held[k])); try { navigator.vibrate?.(8); } catch { /* egal */ }
    dice?.hold(held); db.set(`${ctx.path}/hold`, { no: g.no, h: held }); draw();
  }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-pasch', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'roll') act({ t: 'roll', held: [0, 1, 2, 3, 4].map((i) => !!held[i]) });
    if (a === 'cat' && free() && g.rolled && (look || ctx.me) === ctx.me) { const c = el.dataset.c; if (sheet(ctx.me)[c] == null) { sel = sel === c ? null : c; draw(); } }
    if (a === 'put' && sel) act({ t: 'put', cat: sel });
    if (a === 'look') { const id = el.dataset.id; look = look === id || id === ctx.me ? null : id; draw(); }
    if (a === 'start') { el.disabled = true; start(); }
    if (a === 'again') write({ phase: 'setup', settings: g.settings, rollN: g.rollN || 0, no: g.no || 0 }, true);
    if (a === 'end') ctx.endGame();
  }
  const fmt = (v) => v + ' s';
  const onInput = (e) => { const k = e.target.dataset.range, o = k && ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = fmt(e.target.value); };
  const onChange = (e) => { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); };

  // =========================================================
  // Darstellung
  // =========================================================
  function vSetup() {
    const n = players.length;
    const rules = `<div class="card stack" style="gap:12px"><div class="pw-ex">${[5, 5, 5, 5, 5].map(dieSvg).join('')}</div><ul class="pw-rules">
      <li>Bis zu <b>drei Würfe</b> pro Zug. Tippe Würfel an, die du behalten willst.</li>
      <li>Danach trägst du <b>ein Feld</b> ein. Passt nichts, musst du eins streichen.</li>
      <li>Oben <b>${GOAL} Punkte</b> oder mehr bringen <b>${BONUS} extra</b>.</li>
      <li>Dreier- und Viererpasch und Chance zählen alle Augen. Full House 25, kleine Straße 30, große Straße 40, <b>Fünferpasch 50</b>.</li></ul></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    return `${rules}<div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit pro Wurf', g.settings.secs, 15, 120, 5, fmt)}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 1 && n <= 8 ? '' : 'disabled'}>${n > 8 ? 'Höchstens 8 Spieler' : n < 1 ? 'Mindestens 1 Spieler' : 'Losspielen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }
  function chips() {
    const cur = look || (mine() ? ctx.me : g.turn);
    return `<div class="pw-chips">${g.order.map((id) => `<button data-a="look" data-id="${esc(id)}" class="${g.phase === 'play' && g.turn === id ? 'now' : ''}" aria-pressed="${g.order.length > 1 && cur === id}" aria-label="Zettel von ${esc(byId(id).name)}">${A(byId(id), 28)}<span class="in"><span class="nm">${nm(id)}</span><b>${total(sheet(id))}</b></span></button>`).join('')}</div>`;
  }
  function sheetHtml() {
    const id = look || (mine() ? ctx.me : g.turn), s = sheet(id), own = id === ctx.me && free() && g.rolled > 0, peek = g.phase === 'play' && id === g.turn && g.rolled > 0 && !rolling;
    const cell = (c) => {
      const v = s[c], p = v == null && peek ? points(c, g.dice) : null, ic = c[0] === 'a' ? dieSvg(+c[1]) : `<span class="ic">${TEXT[c]}</span>`, L = g.last;
      return `<button class="pw-cell ${v != null ? `done ${v ? '' : 'zero'}` : p != null ? `may ${p ? '' : 'nil'}` : ''} ${L && L.by === id && L.cat === c ? 'fresh' : ''}" data-a="cat" data-c="${c}" ${own && v == null ? '' : 'disabled'} aria-pressed="${sel === c && own}" aria-label="${NAMES[c]}">${ic}<span class="tx">${SHORT[c] || NAMES[c]}</span><span class="pt">${v ?? p ?? ''}</span></button>`;
    };
    const up = upperSum(s), ok = up >= GOAL;
    return `<div class="pw-sheet" data-key="s${id}"><div>${UPPER.map(cell).join('')}<div class="pw-bonus ${ok ? 'ok' : ''}"><i style="width:${Math.min(100, up / GOAL * 100).toFixed(0)}%"></i><span>${ok ? `Bonus (${up})` : `Bonus ab ${GOAL}`}</span><b>${ok ? '+' + BONUS : up}</b></div></div><div>${LOWER.map(cell).join('')}</div></div>`;
  }
  function status() {
    const my = myTurn(), r = g.rolled || 0; let t, s = '';
    if (g.phase !== 'play') { t = 'Alle Zettel sind voll'; }
    else if (rolling) { t = my ? 'Und …' : `${nm(g.turn)} würfelt`; s = r > 1 ? `Wurf ${r} von 3` : 'Erster Wurf'; }
    else if (my) { t = r ? (r < 3 ? 'Behalten oder eintragen?' : 'Trag ein Feld ein') : 'Du bist dran'; s = !r ? 'Schüttel den Becher' : r < 3 ? (held.some(Boolean) ? `${held.filter(Boolean).length} behalten, der Rest rollt neu` : 'Würfel antippen, die liegen bleiben sollen') : 'Tippe auf dein Feld im Zettel'; }
    else { t = `${nm(g.turn)} ist dran`; s = r ? `Nach Wurf ${r} von 3` : 'Gleich geht’s los'; }
    if (look && look !== ctx.me) s = `Du siehst den Zettel von ${esc(byId(look).name)}`;
    return `<div class="pw-say ${my ? 'me' : ''}"><div><b>${t}</b><small>${s}</small></div><span class="pw-left" aria-label="Noch ${3 - r} Würfe">${[0, 1, 2].map((i) => `<i class="${i < r ? 'x' : ''}"></i>`).join('')}</span></div>`;
  }
  function acts() {
    if (!mine()) return '';
    if (look && look !== ctx.me) return '<div class="pw-acts"><button class="btn secondary one" data-a="look" data-id="' + ctx.me + '">Zu meinem Zettel</button></div>';
    if (!myTurn() || rolling || sent === g.no) return '<div class="pw-acts"></div>';
    const r = g.rolled || 0, p = sel ? points(sel, g.dice) : 0, all = held.length === 5 && held.every(Boolean);
    if (!r) return '<div class="pw-acts"><button class="btn one" data-a="roll">Würfeln</button></div>';
    const enter = `<button class="btn ${r >= 3 ? 'one' : ''}" data-a="put" ${sel ? '' : 'disabled'}>${sel ? (p ? `${p} eintragen` : 'Streichen') : r >= 3 ? 'Feld auswählen' : 'Eintragen'}</button>`;
    return `<div class="pw-acts">${r < 3 ? `<button class="btn ${sel ? 'secondary' : ''}" data-a="roll" ${all ? 'disabled' : ''}>Noch mal (${3 - r})</button>` : ''}${enter}</div>`;
  }
  function vPlay() {
    const live = g.phase === 'play', L = g.last, five = live && !rolling && g.rolled > 0 && points('kn', g.dice) > 0;
    const fx = five ? `<div class="pw-fx big" data-key="k${g.rollN}">Fünferpasch!</div>` : L && !g.rolled ? `<div class="pw-fx" data-key="l${g.no}">${L.pts ? `+${L.pts}` : 'Gestrichen'}<small>${nm(L.by)}: ${NAMES[L.cat]}${L.bonus ? `, Bonus +${BONUS}!` : ''}</small></div>` : '<span data-key="fx0"></span>';
    return `${g.order.length > 1 || !mine() ? chips() : ''}
      <div data-key="bar${live ? g.no : 'x'}" data-keep>${live ? barHtml(g.since, g.settings.secs) : '<div class="k-time" style="opacity:0"></div>'}</div>
      <div class="pw-stage" data-key="stage"><div class="pw-view" data-key="view" data-keep></div>${fx}</div>
      ${status()}${acts()}${sheetHtml()}`;
  }
  function vFinal() {
    const list = g.order.filter(here).map(byId), sc = Object.fromEntries(list.map((p) => [p.id, total(sheet(p.id))])), row = (n, f, c = '') => `<tr class="${c}"><th>${n}</th>${list.map((p) => `<td>${f(sheet(p.id))}</td>`).join('')}</tr>`;
    const best = [...list].sort((a, b) => sc[b.id] - sc[a.id]), alone = list.length === 1; list.splice(0, list.length, ...best);
    return `<div class="k-center" style="padding:10px 0">${CROWN}<h1>${alone ? `${sc[best[0].id]} Punkte` : winnersTitle(esc, list, sc)}</h1>${alone ? '<p class="muted" style="margin:0">Schaffst du beim nächsten Mal mehr?</p>' : ''}</div>
      ${alone ? '' : ranking(esc, list, sc, { me: ctx.me })}
      <div class="card pw-table"><table><thead><tr><th></th>${list.map((p) => `<td>${A(p, 26)}</td>`).join('')}</tr></thead><tbody>${UPPER.map((c) => row(NAMES[c], (s) => s[c] ?? '')).join('')}${row('Bonus', (s) => bonus(s) || '0')}${LOWER.map((c) => row(NAMES[c], (s) => s[c] ?? '')).join('')}${row('Gesamt', total, 'sum')}</tbody></table></div>
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  // ---------- 3D-Würfel mit dem Spielstand abgleichen ----------
  async function stage3d() {
    const host = ctx.root.querySelector('.pw-view');
    if (!host) { if (dice) { dice.dispose(); dice = null; } return; }
    if (dice && dice.host !== host) { dice.dispose(); dice = null; }
    if (!dice) {
      if (making) return; making = true;
      const d = await createDice(host, { tap: tapDie }); making = false;
      if (gone || !host.isConnected) { d.dispose(); return; }
      dice = d; dice.host = host; dice.set(g.dice || [1, 2, 3, 4, 5], heldNow());
    }
    dice.can(free() && g.rolled > 0 && g.rolled < 3);
  }
  function track() {
    if (g?.phase !== 'play') { if (g?.phase !== 'final') seenRoll = null; return; }
    if (stepKey !== String(g.no)) { stepKey = String(g.no); sel = null; if (!g.rolled || !myTurn()) held = []; else held = [0, 1, 2, 3, 4].map((i) => !!g.kept?.[i]); if (g.rolled >= 3) held = []; }
    if (seenRoll === null) { seenRoll = g.rollN || 0; seenTurn = g.turn; return; }
    if (seenRoll !== (g.rollN || 0)) {                    // neuer Wurf → rollen lassen, Punkte erst danach zeigen
      seenRoll = g.rollN; seenTurn = g.turn; rolling = true; clearTimeout(rollT);
      const n = g.rollN, done = () => { if (gone || seenRoll !== n || !rolling) return; rolling = false; clearTimeout(rollT); if (points('kn', g.dice) > 0 && partied !== n && g.rolled) { partied = n; dice?.party(); } draw(); };
      rollT = setTimeout(done, ROLL_MS + 900);
      if (dice) dice.roll([...g.dice], [0, 1, 2, 3, 4].map((i) => !!g.kept?.[i])).then(done);
    } else if (!g.rolled && seenTurn !== g.turn + g.no) { seenTurn = g.turn + g.no; dice?.rest(); }
    else if (g.rolled && !rolling && !myTurn()) dice?.hold([0, 1, 2, 3, 4].map((i) => !!heldNow()[i]));
  }
  function draw() {
    if (gone) return;
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const v = g.phase === 'setup' ? 's' : g.phase === 'play' || Date.now() < holdUntil ? 'p' : 'f';
    morph(ctx.root, `<div class="pw" data-key="${v}">${{ s: vSetup, p: vPlay, f: vFinal }[v]()}</div>`);
    const now = ctx.root.querySelector('.pw-chips .now'), box = now?.parentElement; if (box && box.scrollWidth > box.clientWidth) box.scrollTo({ left: now.offsetLeft - box.clientWidth / 2 + now.offsetWidth / 2, behavior: 'smooth' });
    stage3d();
  }

  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => {
    if (g?.phase === 'play' && v?.phase === 'final') { holdUntil = Date.now() + 2300; setTimeout(draw, 2350); }
    if (v?.phase !== 'play') { rolling = false; look = null; }
    g = v; track(); if (ctx.isHost) hostLogic(); draw();
  });
  return {
    bot,
    update(room) { players = room.playersList; if (look && !here(look)) look = null; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      gone = true; stop(); timer.clear(); clearTimeout(rollT); dice?.dispose();
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
