// ------------------------------------------------------------
// KATEGORIENBLITZ – Bombenspiel (2–16 Spieler)
// Alle sehen Kategorie + Anfangsbuchstabe. Die Bombe liegt immer auf dem Handy
// dessen, der dran ist. Er sagt laut einen passenden Begriff und tippt auf die
// Bombe – dann wandert sie zum nächsten Spieler. Nach einer geheimen Zufallszeit
// (einstellbar zwischen 15 und 90 s) geht sie hoch. Wer sie dann hat, verliert die Runde.
// Wurde zu Unrecht weitergegeben, legt das Haupthandy fest, bei wem sie wirklich hochging.
// Punkte: 1 Punkt für jede Runde, die man übersteht.
// Ablauf: setup → play → boom → play … → final
// ------------------------------------------------------------
import { css, shuffle, pick, avatar, ranking, winnersTitle, CROWN, paint, hostTimer, slider } from './kit.js';

import { PAKETE, STANDARD } from './kategorien-daten.js';
export const BUCHSTABEN = 'ABDEFGHIKLMNOPRSTUW'.split('');


// ---------- Ton (wird im Handy selbst erzeugt, keine Audiodateien nötig) ----------
let AC = null;
function audio() {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch { AC = null; }
  return AC;
}
// iPhones geben Ton erst nach einer Berührung frei
function unlockAudio() {
  const a = audio(); if (!a) return;
  const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource();
  src.buffer = b; src.connect(a.destination); src.start(0);
}
function tickSound(high) {
  const a = audio(); if (!a || a.state !== 'running') return;
  const t = a.currentTime;
  const o = a.createOscillator(), gn = a.createGain(), f = a.createBiquadFilter();
  o.type = 'square'; o.frequency.value = high ? 1700 : 1250;
  f.type = 'bandpass'; f.frequency.value = high ? 2600 : 2000; f.Q.value = 3;
  gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.5, t + 0.003); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(f); f.connect(gn); gn.connect(a.destination);
  o.start(t); o.stop(t + 0.06);
}
function boomSound(loud) {
  const a = audio(); if (!a || a.state !== 'running') return;
  const t = a.currentTime, len = 2.6;
  const master = a.createGain(); master.gain.value = loud ? 1 : 0.7;
  const comp = a.createDynamicsCompressor(); master.connect(comp); comp.connect(a.destination);
  // Druckwelle: Rauschen, das immer dumpfer wird
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2);
  const n = a.createBufferSource(); n.buffer = buf;
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(90, t + 1.8);
  const ng = a.createGain(); ng.gain.setValueAtTime(1.4, t); ng.gain.exponentialRampToValueAtTime(0.001, t + len);
  n.connect(lp); lp.connect(ng); ng.connect(master); n.start(t);
  // tiefer Wumms
  const o = a.createOscillator(), og = a.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.9);
  og.gain.setValueAtTime(1.6, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
  o.connect(og); og.connect(master); o.start(t); o.stop(t + 1.3);
  // Knall am Anfang
  const cb = a.createBuffer(1, Math.floor(a.sampleRate * 0.08), a.sampleRate), cd = cb.getChannelData(0);
  for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * (1 - i / cd.length);
  const c = a.createBufferSource(); c.buffer = cb; const cg = a.createGain(); cg.gain.value = 1.2; c.connect(cg); cg.connect(master); c.start(t);
}

const BOMB = `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M78 30 C 86 18, 96 18, 100 10" fill="none" stroke="#C8B38A" stroke-width="4" stroke-linecap="round"/>
  <g class="kb-spark"><circle cx="101" cy="9" r="6" fill="#FFD25A"/><circle cx="101" cy="9" r="3" fill="#fff"/>
    <path d="M101 -2v6M101 14v6M90 9h6M106 9h6M93 1l4 4M105 13l4 4M109 1l-4 4M93 17l4-4" stroke="#FFB13B" stroke-width="2" stroke-linecap="round"/></g>
  <rect x="66" y="28" width="18" height="14" rx="3" transform="rotate(35 75 35)" fill="#3A3A42"/>
  <circle cx="56" cy="70" r="40" fill="#1E1E24" stroke="#3A3A42" stroke-width="3"/>
  <ellipse cx="42" cy="54" rx="11" ry="7" transform="rotate(-35 42 54)" fill="#fff" opacity=".18"/>
</svg>`;
const BOOM = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <path d="M100 6l17 44 40-26-14 46 49 2-40 29 34 35-48-4 6 48-34-34-24 42-12-47-44 22 22-43-48-12 44-22-30-39 49 10z" fill="#FF6A3D"/>
  <path d="M100 38l11 29 27-17-9 30 32 2-26 19 22 23-31-3 4 31-22-22-16 27-8-30-28 14 14-28-31-8 29-14-20-25 32 6z" fill="#FFD25A"/>
  <circle cx="100" cy="102" r="22" fill="#FFF6D8"/>
</svg>`;

const CSS = `
.kb-task { display: flex; align-items: center; gap: 14px; }
.kb-letter { width: 64px; height: 64px; border-radius: 18px; background: var(--accent); color: #1A1406; display: flex; align-items: center; justify-content: center; font-size: 38px; font-weight: 800; flex: none; }
.kb-cat { font-size: 21px; font-weight: 700; line-height: 1.2; }
.kb-bomb { position: relative; -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; align-self: center; width: min(72vw, 250px); aspect-ratio: 1; border: 0; padding: 0; background: radial-gradient(circle at 50% 55%, rgba(255,106,61,.22), transparent 62%); border-radius: 50%;
  cursor: pointer; touch-action: manipulation; animation: kb-pulse .9s ease-in-out infinite; -webkit-tap-highlight-color: transparent; }
.kb-bomb:active { transform: scale(.94); }
.kb-bomb svg { width: 100%; height: 100%; display: block; overflow: visible; }
.kb-hold { position: absolute; inset: -6px; width: calc(100% + 12px) !important; height: calc(100% + 12px) !important; transform: rotate(-90deg); pointer-events: none; }
.kb-hold circle { fill: none; stroke: #FF6A3D; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 100; stroke-dashoffset: 100; opacity: 0; }
.kb-bomb.holding { animation: none; transform: scale(.95); }
.kb-bomb.holding .kb-hold circle { opacity: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 1s linear; }
.kb-bomb.small { width: 120px; animation: none; background: none; cursor: default; }
@keyframes kb-pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
.kb-spark { animation: kb-flicker .18s steps(2) infinite; transform-origin: 101px 9px; }
@keyframes kb-flicker { 50% { transform: scale(.7) rotate(20deg); opacity: .75; } }
.kb-turn { text-align: center; font-size: 26px; font-weight: 800; letter-spacing: -.02em; margin: 0; }
.kb-hint { text-align: center; color: var(--muted); font-size: 14px; margin: 0; line-height: 1.45; }
.kb-ring { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.kb-ring .pl { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 56px; font-size: 11px; color: var(--muted); text-align: center; overflow: hidden; }
.kb-ring .pl .avatar { opacity: .45; }
.kb-ring .pl.has .avatar { opacity: 1; box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px #FF6A3D; }
.kb-ring .pl.has { color: var(--text); font-weight: 700; }
.kb-boom { align-self: center; width: min(62vw, 210px); animation: kb-bang .5s cubic-bezier(.2,1.6,.4,1); }
.kb-boom svg { width: 100%; display: block; }
@keyframes kb-bang { from { transform: scale(.2) rotate(-20deg); opacity: 0; } to { transform: none; opacity: 1; } }
.kb-shake { animation: kb-shake .45s; }
@keyframes kb-shake { 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
.kb-fix { display: flex; flex-wrap: wrap; gap: 6px; }
.kb-fix button { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 0 12px 0 6px; border-radius: 19px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font: inherit; font-size: 14px; font-weight: 600; }
.kb-fix button[aria-pressed="true"] { border-color: #FF6A3D; background: rgba(255,106,61,.14); }
.kb-packs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.kb-pack { position: relative; display: flex; flex-direction: column; gap: 3px; padding: 12px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); color: var(--text); text-align: left; font: inherit; }
.kb-pack b { font-size: 15px; padding-right: 22px; } .kb-pack span { font-size: 12px; color: var(--muted); line-height: 1.3; }
.kb-pack[aria-pressed="true"] { border-color: var(--accent); background: #1A170F; box-shadow: inset 0 0 0 1px var(--accent); }
.kb-pack[aria-pressed="true"]::after { content: '✓'; position: absolute; right: 10px; top: 9px; width: 20px; height: 20px; border-radius: 50%; background: var(--accent); color: #1A1406; font-size: 12px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
.kb-pack.adult { border-color: rgba(242,102,110,.35); }
.kb-pack.adult[aria-pressed="true"] { border-color: #F2666E; background: #24110F; box-shadow: inset 0 0 0 1px #F2666E; }
.kb-pack.adult[aria-pressed="true"]::after { background: #F2666E; color: #fff; }
.kb-18 { align-self: flex-start; font-size: 10px !important; font-weight: 800; color: #fff !important; background: #D6404A; padding: 1px 6px; border-radius: 6px; margin-bottom: 2px; }
.kb-sound { min-height: 34px; padding: 0 12px; border-radius: 17px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font: inherit; font-size: 13px; font-weight: 600; }
.kb-count { font-size: 13px; color: var(--muted); text-align: center; margin: 0; }
`;

export function mount(ctx) {
  css('kb-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '', lastPhase = null;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-bombe')); } catch { return null; } })();
  const defaults = { rounds: 8, min: 20, max: 60, packs: STANDARD, ...(saved || {}) };
  const pool = () => { const sel = g?.settings?.packs?.length ? g.settings.packs : STANDARD; return PAKETE.filter((p) => sel.includes(p.id)).flatMap((p) => p.kat); };
  let soundOn = (() => { try { return localStorage.getItem('ps-bombe-ton') !== 'aus'; } catch { return true; } })();
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const inGame = () => (g?.order || []).filter((id) => players.some((p) => p.id === id));

  // ---------- Haupthandy ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'play') {
      // Hat der Bombenträger das Spiel verlassen? Dann wandert sie automatisch weiter.
      if (!players.some((p) => p.id === g.holder)) { const n = nextOf(g.holder); if (n) write({ holder: n }); return; }
      timer.arm(`p${g.round}`, g.boomAt, boom);
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function nextOf(id) {
    const all = g.order || [];
    const i = all.indexOf(id);
    for (let k = 1; k <= all.length; k++) {
      const c = all[(i + k) % all.length];
      if (players.some((p) => p.id === c)) return c;
    }
    return null;
  }
  function newRound(r) {
    const used = r === 1 ? [] : (g.used || []);
    const all = pool();
    let free = all.filter((k) => !used.includes(k));
    if (!free.length) free = all;
    const cat = shuffle(free)[0];
    const letter = pick(BUCHSTABEN.filter((l) => l !== g.letter));
    const lo = Math.min(g.settings.min, g.settings.max), hi = Math.max(g.settings.min, g.settings.max);
    const fuse = (lo + Math.random() * (hi - lo)) * 1000;
    // Reihenfolge: in Runde 1 zufällig, danach bleibt sie (neue Spieler hinten dran)
    const ids = players.map((p) => p.id);
    const order = r === 1 ? shuffle(ids) : [...(g.order || []).filter((id) => ids.includes(id)), ...ids.filter((id) => !(g.order || []).includes(id))];
    // Start: Runde 1 der Erste, danach der Spieler nach dem letzten Verlierer
    let start = order[0];
    if (r > 1) { const i = order.indexOf(g.loser); start = order[(i + 1) % order.length]; }
    write({ phase: 'play', round: r, cat, letter, order, holder: start, passes: 0, boomAt: Date.now() + fuse, loser: null, used: [...used, cat], ...(r === 1 ? { history: null } : {}) });
  }
  function boom() {
    if (busy || g?.phase !== 'play') return;
    write({ phase: 'boom', loser: g.holder, [`history/${g.round}`]: { loser: g.holder, ids: players.map((p) => p.id) } });
  }
  // Punkte aus dem Verlauf: 1 Punkt pro überstandener Runde
  function tally() {
    const scores = {}, bombs = {};
    for (const h of Object.values(g.history || {})) {
      if (!h) continue;
      for (const id of h.ids || []) scores[id] = (scores[id] || 0) + (id === h.loser ? 0 : 1);
      if (h.loser) bombs[h.loser] = (bombs[h.loser] || 0) + 1;
    }
    return { scores, bombs };
  }
  function next() { if (g.round >= g.settings.rounds) write({ phase: 'final' }); else newRound(g.round + 1); }
  function togglePack(id) {
    const cur = new Set(g.settings.packs?.length ? g.settings.packs : STANDARD);
    if (cur.has(id)) { if (cur.size > 1) cur.delete(id); } else cur.add(id);
    setSetting('packs', PAKETE.map((p) => p.id).filter((x) => cur.has(x)));
  }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    if (k === 'min' && settings.max < v) settings.max = v;
    if (k === 'max' && settings.min > v) settings.min = v;
    try { localStorage.setItem('ps-bombe', JSON.stringify(settings)); } catch { /* egal */ }
    lastHtml = '';
    db.update(ctx.path, { settings });
  }

  // ---------- Eingaben ----------
  let passing = false;
  async function pass() {
    if (passing || g?.phase !== 'play' || g.holder !== ctx.me || Date.now() >= g.boomAt) return;
    const n = nextOf(ctx.me);
    if (!n || n === ctx.me) return;
    passing = true;
    try { navigator.vibrate?.(30); } catch { /* egal */ }
    try { await db.update(ctx.path, { holder: n, passes: (g.passes || 0) + 1 }); } finally { setTimeout(() => { passing = false; }, 300); }
  }
  // Weitergeben nur nach 1 Sekunde Gedrückthalten
  const HOLD_MS = 1000;
  let holdT = null, holdEl = null;
  function holdStart(e) {
    const el = e.target.closest('[data-hold]'); if (!el) return;
    e.preventDefault();
    holdCancel();
    holdEl = el; el.classList.add('holding');
    try { el.setPointerCapture(e.pointerId); } catch { /* egal */ }
    holdT = setTimeout(() => { holdT = null; el.classList.remove('holding'); pass(); }, HOLD_MS);
  }
  function holdCancel() {
    clearTimeout(holdT); holdT = null;
    holdEl?.classList.remove('holding'); holdEl = null;
  }
  const noMenu = (e) => { if (e.target.closest('[data-hold]')) e.preventDefault(); };

  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; newRound(1); }
    if (a === 'pack' && ctx.isHost) togglePack(el.dataset.v);
    if (a === 'sound') { soundOn = !soundOn; try { localStorage.setItem('ps-bombe-ton', soundOn ? 'an' : 'aus'); } catch { /* egal */ } if (soundOn) unlockAudio(); lastHtml = ''; draw(); }
    if (a === 'fix' && ctx.isHost && g.phase === 'boom') db.update(ctx.path, { loser: el.dataset.id, [`history/${g.round}/loser`]: el.dataset.id });
    if (a === 'next') next();
    if (a === 'again') write({ phase: 'setup', round: null, cat: null, letter: null, order: null, holder: null, passes: null, loser: null, history: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onInput(e) {
    const k = e.target.dataset.range; if (!k) return;
    const o = ctx.root.querySelector(`[data-out="${k}"]`); if (o) o.textContent = k === 'rounds' ? e.target.value : e.target.value + ' s';
  }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  const head = (r) => `<div class="k-head"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="r" style="display:flex;gap:8px;align-items:center">${r}<button class="kb-sound" data-a="sound" aria-label="Ton an oder aus" style="min-height:28px;padding:0 9px">${soundOn ? '🔊' : '🔇'}</button></span></div>`;
  const task = () => `<div class="card kb-task"><span class="kb-letter">${esc(g.letter)}</span><span class="kb-cat">${esc(g.cat)}</span></div>`;
  const ring = () => `<div class="kb-ring">${inGame().map(byId).map((p) =>
    `<span class="pl ${p.id === g.holder ? 'has' : ''}">${A(p, 36)}${esc(p.name)}</span>`).join('')}</div>`;

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Kategorie und Anfangsbuchstabe gelten für alle.
      Wer die Bombe hat, sagt laut einen passenden Begriff und hält die Bombe 1 Sekunde gedrückt – dann ist der Nächste dran. Schon genannte Begriffe zählen nicht.
      Irgendwann zwischen <b>${Math.min(s.min, s.max)} und ${Math.max(s.min, s.max)} Sekunden</b> geht sie hoch – wer sie dann hat, verliert die Runde.
      Jede überstandene Runde bringt 1 Punkt.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><div class="kb-bomb small">${BOMB}</div><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p>
      <button class="kb-sound" data-a="sound">${soundOn ? '🔊 Ton an' : '🔇 Ton aus'}</button></div><div class="grow"></div>${rules}`;
    return `<h1>Kategorienblitz</h1>${rules}
      <div class="stack"><div class="row between"><span class="label">Kategorien</span><span class="muted small">${pool().length} Kategorien</span></div>
        <div class="kb-packs">${PAKETE.map((p) => `<button class="kb-pack ${p.adult ? 'adult' : ''}" data-a="pack" data-v="${p.id}" aria-pressed="${(s.packs?.length ? s.packs : STANDARD).includes(p.id)}">
          ${p.adult ? '<span class="kb-18">18+</span>' : ''}<b>${esc(p.name)}</b><span>${esc(p.desc)} · ${p.kat.length}</span></button>`).join('')}</div></div>
      <button class="kb-sound" data-a="sound" style="align-self:flex-start">${soundOn ? '🔊 Ton an' : '🔇 Ton aus'}</button>
      <div class="card stack" style="gap:16px">${slider(esc, 'rounds', 'Runden', s.rounds, 1, 20, 1)}
        ${slider(esc, 'min', 'Frühestens hoch nach', s.min, 15, 90, 5, (v) => v + ' s')}
        ${slider(esc, 'max', 'Spätestens hoch nach', s.max, 15, 90, 5, (v) => v + ' s')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 2 ? '' : 'disabled'}>${players.length >= 2 ? 'Spiel starten' : 'Mindestens 2 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vPlay() {
    const h = byId(g.holder);
    let x = head(`${g.passes || 0}× weitergegeben`) + task();
    if (g.holder === ctx.me) {
      x += `<p class="kb-turn">Du bist dran!</p>
        <button class="kb-bomb" data-hold aria-label="Bombe 1 Sekunde gedrückt halten zum Weitergeben">${BOMB}<svg class="kb-hold" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="100"/></svg></button>
        <p class="kb-hint">Begriff laut sagen – dann <b>1 Sekunde</b> auf die Bombe drücken.<br>Sie geht weiter an <b>${esc(byId(nextOf(ctx.me)).name)}</b>.</p>`;
    } else {
      const meNext = ctx.isPlayer && nextOf(g.holder) === ctx.me;
      x += `<div class="grow"></div><div class="k-center">${A(h, 64)}<p class="kb-turn">${esc(h.name)} hat die Bombe</p>
        <p class="kb-hint" ${meNext ? 'style="color:var(--accent-2)"' : ''}>${meNext ? 'Du bist als Nächstes dran – überleg schon mal!' : 'Hör gut zu: Passt der Begriff?'}</p></div><div class="grow"></div>`;
    }
    return x + ring();
  }

  function vBoom() {
    const l = byId(g.loser);
    const { scores, bombs } = tally();
    const last = g.round >= g.settings.rounds;
    const note = {}; for (const [id, n] of Object.entries(bombs)) note[id] = `${n}× explodiert`;
    let x = head('Bumm!') + `<div class="kb-boom">${BOOM}</div>
      <div class="k-center">${A(l, 44)}<p class="kb-turn">${g.loser === ctx.me ? 'Bei dir ist sie hochgegangen!' : `Bei ${esc(l.name)} ist sie hochgegangen`}</p>
      <p class="kb-count">${esc(g.cat)} mit ${esc(g.letter)} · ${g.passes || 0}× weitergegeben</p></div>`;
    if (ctx.isHost) {
      x += `<div class="card stack" style="gap:8px"><span class="label">Korrigieren</span>
        <span class="small muted">Hat jemand zu Unrecht weitergegeben? Tippe an, bei wem die Bombe wirklich hochgegangen ist.</span>
        <div class="kb-fix">${inGame().map(byId).map((p) => `<button data-a="fix" data-id="${esc(p.id)}" aria-pressed="${p.id === g.loser}">${A(p, 26)}${esc(p.name)}</button>`).join('')}</div></div>`;
    }
    x += `<span class="label">Gesamtstand</span>${ranking(esc, players, scores, { me: ctx.me, note })}<div class="grow"></div>`;
    x += ctx.isHost ? `<button class="btn" data-a="next">${last ? 'Zum Endstand' : 'Nächste Runde'}</button>` : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy macht weiter.</p>';
    return x;
  }

  function vFinal() {
    const { scores, bombs } = tally();
    const note = {}; for (const [id, n] of Object.entries(bombs)) note[id] = `${n}× explodiert`;
    return `<span class="label">Endstand</span><div class="k-center">${CROWN}<h1>${winnersTitle(esc, players, scores)}</h1></div>
      ${ranking(esc, players, scores, { me: ctx.me, note })}<div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const html = { setup: vSetup, play: vPlay, boom: vBoom, final: vFinal }[g.phase]();
    const justBoomed = g.phase === 'boom' && lastPhase === 'play';
    lastPhase = g.phase;
    if (html === lastHtml) return;
    lastHtml = html;
    paint(ctx.root, html);
    if (justBoomed) {
      ctx.root.classList.remove('kb-shake'); void ctx.root.offsetWidth; ctx.root.classList.add('kb-shake');
      if (g.loser === ctx.me) { try { navigator.vibrate?.([200, 80, 300]); } catch { /* egal */ } }
      if (soundOn) boomSound(g.loser === ctx.me);
    }
  }

  // Ticken nur auf dem Handy, das gerade die Bombe hat
  let tickN = 0;
  const ticker = setInterval(() => {
    if (!soundOn || g?.phase !== 'play' || g.holder !== ctx.me || Date.now() >= g.boomAt) return;
    tickSound(tickN++ % 2 === 0);
  }, 500);
  const unlock = () => { if (soundOn) unlockAudio(); };
  document.addEventListener('pointerdown', unlock, true);
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('pointerdown', holdStart);
  ctx.root.addEventListener('pointerup', holdCancel); ctx.root.addEventListener('pointercancel', holdCancel); ctx.root.addEventListener('lostpointercapture', holdCancel);
  ctx.root.addEventListener('contextmenu', noMenu);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  const stop = db.listen(ctx.path, (v) => {
    g = v;
    if (g?.settings) { g.settings.min ??= 20; g.settings.max ??= 60; }
    if (ctx.isHost) hostLogic();
    draw();
  });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); holdCancel(); clearInterval(ticker); document.removeEventListener('pointerdown', unlock, true); ctx.root.classList.remove('kb-shake');
      ctx.root.removeEventListener('pointerdown', holdStart);
      ctx.root.removeEventListener('pointerup', holdCancel); ctx.root.removeEventListener('pointercancel', holdCancel); ctx.root.removeEventListener('lostpointercapture', holdCancel);
      ctx.root.removeEventListener('contextmenu', noMenu);
      ctx.root.removeEventListener('click', onClick);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
    }
  };
}
