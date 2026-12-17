// ------------------------------------------------------------
// ZEICHENCHAOS (3–12 Spieler)
// Reihum zeichnet einer. Er wählt aus 3 geheimen Begriffen, dann hat er 60 s.
// Die Zeichnung erscheint live auf allen Handys, die anderen raten im Chat.
// Richtige Antworten werden ausgeblendet („✓ Lena hat es erraten“).
// Punkte: Rater je nach Tempo (100 … 20), Zeichner 30 pro Treffer. Jeder zeichnet einmal
// (Durchgänge einstellbar). Begriffe: zeichen-begriffe.js
// Ablauf: setup → choose → draw → reveal → choose … → final
// ------------------------------------------------------------
import { BEGRIFFE } from './zeichen-begriffe.js';
import { css, shuffle, avatar, secsLeft, barHtml, ranking, winnersTitle, CROWN, paint, hostTimer, slider, same, norm, lev } from './kit.js';

const CHOOSE_SECS = 15;
const REVEAL_MS = 6000;
const DRAWER_PTS = 30;
const COLORS = ['#111111', '#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#8E24AA', '#8D6E63', '#FFFFFF'];
const SIZES = [4, 10, 22];
const ERASER = 'eraser';

const CSS = `
.zc-canvas { width: 100%; aspect-ratio: 4 / 3; background: #fff; border-radius: 12px; display: block; touch-action: none; }
.zc-tools { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.zc-col { width: 30px; height: 30px; border-radius: 50%; border: 2px solid var(--line-2); padding: 0; }
.zc-col[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent); }
.zc-tool { min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; gap: 6px; }
.zc-tool[aria-pressed="true"] { border-color: var(--accent); background: #1A170F; }
.zc-size { width: 34px; justify-content: center; padding: 0; }
.zc-size i { display: block; border-radius: 50%; background: currentColor; }
.zc-word { text-align: center; font-size: 22px; font-weight: 800; letter-spacing: .18em; font-variant-numeric: tabular-nums; }
.zc-word.me { letter-spacing: -.01em; color: var(--accent-2); }
.zc-chat { display: flex; flex-direction: column; gap: 4px; max-height: 150px; overflow-y: auto; padding: 8px 12px; }
.zc-msg { font-size: 14px; }
.zc-msg b { font-weight: 600; margin-right: 6px; }
.zc-msg.ok { color: var(--ok); font-weight: 600; }
.zc-msg.sys { color: var(--muted); font-size: 13px; }
.zc-form { display: flex; gap: 8px; }
.zc-form .input { flex: 1; }
.zc-form .btn { width: auto; padding: 0 16px; }
.zc-choices { display: flex; flex-direction: column; gap: 8px; }
.zc-choices .btn { font-size: 18px; }
.zc-head { display: flex; align-items: center; gap: 10px; }
.zc-head .who { flex: 1; font-weight: 600; }
.zc-head .s { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.zc-head .s b { color: var(--text); }
`;

export function mount(ctx) {
  css('zc-css', CSS);
  const { esc, db } = ctx;
  let players = ctx.players, g = null, busy = false, lastHtml = '', layoutKey = null;
  const timer = hostTimer();
  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-zeichnen')); } catch { return null; } })();
  const defaults = { secs: 60, laps: 1, ...(saved || {}) };
  let pen = { color: COLORS[0], size: SIZES[1] };
  let myStrokes = [];            // eigene Strich-Schlüssel (für Rückgängig)
  let closeHint = '';
  const A = (p, s) => avatar(esc, p, s);
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const drawer = () => g?.order?.[g.ti];
  const isDrawer = () => drawer() === ctx.me;

  // ---------- Haupthandy ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) { write({ phase: 'setup', settings: defaults }, true); return; }
    if (g.phase === 'choose') {
      if (!players.some((p) => p.id === drawer())) { nextTurn(); return; }
      timer.arm(`c${g.ti}`, g.start + CHOOSE_SECS * 1000 + 500, () => pickWord(g.choices[0]));
    } else if (g.phase === 'draw') {
      timer.arm(`d${g.ti}`, g.start + g.settings.secs * 1000 + 700, reveal);
      const guessers = players.filter((p) => p.id !== drawer() && p.online !== false);
      if (!players.some((p) => p.id === drawer())) reveal();
      else if (guessers.length && guessers.every((p) => g.solved?.[p.id] != null)) reveal();
    } else if (g.phase === 'reveal') {
      timer.arm(`r${g.ti}`, g.revealAt + REVEAL_MS, nextTurn);
    } else timer.clear();
  }
  async function write(u, set = false) {
    busy = true;
    try { await (set ? db.set(ctx.path, u) : db.update(ctx.path, u)); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }
  function choicesFor(used) {
    const free = shuffle(BEGRIFFE.filter((w) => !used.includes(w)));
    return (free.length >= 3 ? free : shuffle(BEGRIFFE)).slice(0, 3);
  }
  function startGame() {
    const ids = players.map((p) => p.id);
    let order = [];
    for (let l = 0; l < g.settings.laps; l++) order = order.concat(shuffle(ids));
    const choices = choicesFor([]);
    write({ phase: 'choose', order, ti: 0, start: Date.now(), choices, word: null, strokes: null, solved: null, chat: null, scores: null, gained: null, used: choices });
  }
  function pickWord(w) {
    if (g?.phase !== 'choose') return;
    write({ phase: 'draw', word: w, start: Date.now(), strokes: null, solved: null, chat: null, gained: null });
  }
  function reveal() {
    if (busy || g?.phase !== 'draw') return;
    const secs = g.settings.secs;
    const gained = {};
    let n = 0;
    for (const [id, ms] of Object.entries(g.solved || {})) {
      gained[id] = Math.max(20, Math.round(100 * (1 - ms / (secs * 1000))));
      n++;
    }
    const d = drawer();
    if (d) gained[d] = (gained[d] || 0) + n * DRAWER_PTS;
    const scores = { ...(g.scores || {}) };
    for (const [id, v] of Object.entries(gained)) scores[id] = (scores[id] || 0) + v;
    write({ phase: 'reveal', gained, scores, revealAt: Date.now() });
  }
  function nextTurn() {
    if (busy) return;
    if (g.ti + 1 >= g.order.length) { write({ phase: 'final' }); return; }
    const choices = choicesFor(g.used || []);
    write({ phase: 'choose', ti: g.ti + 1, start: Date.now(), choices, word: null, strokes: null, solved: null, chat: null, gained: null, used: [...(g.used || []), ...choices] });
  }
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-zeichnen', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  // ---------- Zeichnen ----------
  let cur = null, sendT = 0;
  function canvasEl() { return ctx.root.querySelector('.zc-canvas'); }
  function renderCanvas() {
    const cv = canvasEl(); if (!cv) return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    const list = Object.entries(g?.strokes || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, s]) => s);
    if (cur && !g?.strokes?.[cur.key]) list.push(cur.s);
    for (const s of list) {
      const p = s.p || [];
      if (p.length < 2) continue;
      c.strokeStyle = s.c === ERASER ? '#fff' : s.c; c.lineWidth = (s.w / 1000) * W; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo((p[0] / 1000) * W, (p[1] / 1000) * H);
      if (p.length === 2) c.lineTo((p[0] / 1000) * W + 0.1, (p[1] / 1000) * H);
      for (let i = 2; i < p.length; i += 2) c.lineTo((p[i] / 1000) * W, (p[i + 1] / 1000) * H);
      c.stroke();
    }
  }
  const sizeUnits = (px, cv) => Math.round((px / cv.getBoundingClientRect().width) * 1000 * 3);   // Breite in 1/1000 der Fläche
  function pt(e, cv) {
    const r = cv.getBoundingClientRect();
    return [Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 1000), Math.round(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * 1000)];
  }
  function onPointerDown(e) {
    const cv = e.target.closest('.zc-canvas');
    if (!cv || !isDrawer() || g?.phase !== 'draw' || secsLeft(g.start, g.settings.secs) <= 0) return;
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch { /* egal */ }
    const key = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    cur = { key, s: { c: pen.color, w: pen.color === ERASER ? sizeUnits(pen.size * 2.2, cv) : sizeUnits(pen.size, cv), p: pt(e, cv) } };
    myStrokes.push(key);
    renderCanvas();
  }
  function onPointerMove(e) {
    if (!cur) return;
    const cv = canvasEl(); if (!cv) return;
    cur.s.p.push(...pt(e, cv));
    renderCanvas();
    const now = Date.now();
    if (now - sendT > 90) { sendT = now; db.set(`${ctx.path}/strokes/${cur.key}`, cur.s); }
  }
  function onPointerUp() {
    if (!cur) return;
    const c = cur; cur = null;
    db.set(`${ctx.path}/strokes/${c.key}`, c.s);
  }

  // ---------- Klicks ----------
  function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'start') { el.disabled = true; startGame(); }
    if (a === 'word' && isDrawer() && g.phase === 'choose') { el.disabled = true; pickWord(g.choices[Number(el.dataset.i)]); }
    if (a === 'color') { pen.color = el.dataset.v; updateTools(); }
    if (a === 'size') { pen.size = Number(el.dataset.v); if (pen.color === ERASER) pen.color = COLORS[0]; updateTools(); }
    if (a === 'eraser') { pen.color = ERASER; updateTools(); }
    if (a === 'undo' && isDrawer()) {
      const keys = Object.keys(g.strokes || {}).filter((k) => myStrokes.includes(k)).sort();
      const k = keys[keys.length - 1];
      if (k) { myStrokes = myStrokes.filter((x) => x !== k); db.remove(`${ctx.path}/strokes/${k}`); }
    }
    if (a === 'clear' && isDrawer()) db.remove(`${ctx.path}/strokes`);
    if (a === 'skip') reveal();
    if (a === 'next') nextTurn();
    if (a === 'again') write({ phase: 'setup', order: null, ti: null, choices: null, word: null, strokes: null, solved: null, chat: null, scores: null, gained: null, used: null });
    if (a === 'end') ctx.endGame();
  }
  function onSubmit(e) {
    if (!e.target.closest('[data-form="guess"]')) return;
    e.preventDefault();
    const inp = e.target.querySelector('input');
    const t = inp.value.trim().slice(0, 40);
    inp.value = '';
    if (!t || g?.phase !== 'draw' || isDrawer() || g.solved?.[ctx.me] != null) return;
    const key = 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
    if (same(t, g.word)) {
      db.update(ctx.path, { [`solved/${ctx.me}`]: Date.now() - g.start, [`chat/${key}`]: { by: ctx.me, ok: true } });
      closeHint = '';
    } else {
      db.set(`${ctx.path}/chat/${key}`, { by: ctx.me, t });
      const a = norm(t), b = norm(g.word);
      closeHint = a && b && lev(a, b) <= 2 && Math.max(a.length, b.length) > 3 ? `„${t}“ ist knapp dran!` : '';
    }
  }
  function onInput(e) { if (e.target.dataset.range) { const o = ctx.root.querySelector(`[data-out="${e.target.dataset.range}"]`); if (o) o.textContent = e.target.dataset.range === 'secs' ? e.target.value + ' s' : e.target.value + '×'; } }
  function onChange(e) { if (e.target.dataset.range && ctx.isHost) setSetting(e.target.dataset.range, Number(e.target.value)); }

  // ---------- Ansichten ----------
  function hintWord() {
    const w = g.word || '';
    const half = secsLeft(g.start, g.settings.secs) <= g.settings.secs / 2;
    return [...w].map((ch, i) => (ch === ' ' || ch === '-' ? ch : i === 0 && half ? ch.toUpperCase() : '_')).join(' ');
  }
  function toolsHtml() {
    return `<div class="zc-tools">${COLORS.map((c) => `<button class="zc-col" data-a="color" data-v="${c}" style="background:${c}" aria-label="Farbe" aria-pressed="${pen.color === c}"></button>`).join('')}</div>
      <div class="zc-tools">${SIZES.map((s) => `<button class="zc-tool zc-size" data-a="size" data-v="${s}" aria-pressed="${pen.size === s && pen.color !== ERASER}" aria-label="Stiftgröße"><i style="width:${Math.min(20, s)}px;height:${Math.min(20, s)}px"></i></button>`).join('')}
        <button class="zc-tool" data-a="eraser" aria-pressed="${pen.color === ERASER}">Radierer</button>
        <button class="zc-tool" data-a="undo">↶ Zurück</button>
        <button class="zc-tool" data-a="clear">Alles löschen</button></div>`;
  }
  function updateTools() { const t = ctx.root.querySelector('#zc-tools'); if (t) t.innerHTML = toolsHtml(); }
  function chatHtml() {
    const msgs = Object.entries(g.chat || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([, m]) => m);
    if (!msgs.length) return '<div class="zc-msg sys">Noch keine Tipps …</div>';
    return msgs.map((m) => (m.ok
      ? `<div class="zc-msg ok">✓ ${esc(byId(m.by).name)} hat es erraten!</div>`
      : `<div class="zc-msg"><b>${esc(byId(m.by).name)}</b>${esc(m.t)}</div>`)).join('');
  }
  function statusHtml() {
    const d = byId(drawer());
    const n = Object.keys(g.solved || {}).length;
    return `${A(d, 28)}<span class="who">${isDrawer() ? 'Du zeichnest' : esc(d.name) + ' zeichnet'}</span><span class="s"><b data-secs>${secsLeft(g.start, g.settings.secs)}</b> s · ${n}/${Math.max(0, players.length - 1)} erraten</span>`;
  }

  function vSetup() {
    const s = g.settings;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Reihum zeichnet einer einen geheimen Begriff, die anderen raten im Chat.
      Je schneller geraten, desto mehr Punkte (100 … 20). Der Zeichner bekommt ${DRAWER_PTS} Punkte pro Treffer.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="k-center"><h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules}`;
    return `<h1>Zeichenchaos</h1>${rules}
      <div class="card stack" style="gap:16px">${slider(esc, 'secs', 'Zeit zum Zeichnen', s.secs, 30, 120, 10, (v) => v + ' s')}${slider(esc, 'laps', 'Jeder zeichnet', s.laps, 1, 3, 1, (v) => v + '×')}</div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length >= 3 ? '' : 'disabled'}>${players.length >= 3 ? 'Spiel starten' : 'Mindestens 3 Spieler'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function vChoose() {
    const d = byId(drawer());
    const head = `<div class="k-head"><span class="label">Runde ${g.ti + 1} von ${g.order.length}</span><span class="r"><b data-secs2>${secsLeft(g.start, CHOOSE_SECS)}</b> s</span></div>`;
    if (isDrawer()) {
      return head + `<div class="grow"></div><div class="k-center"><h1>Du zeichnest!</h1><p class="muted" style="margin:0">Such dir einen Begriff aus – nur du siehst ihn.</p></div>
        <div class="zc-choices">${g.choices.map((w, i) => `<button class="btn secondary" data-a="word" data-i="${i}">${esc(w)}</button>`).join('')}</div><div class="grow"></div>`;
    }
    return head + `<div class="grow"></div><div class="k-center">${A(d, 64)}<h1>${esc(d.name)} sucht sich einen Begriff aus</h1><div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>
      ${ranking(esc, players, g.scores || {}, { me: ctx.me })}`;
  }

  function vDraw() {
    const solvedMe = g.solved?.[ctx.me] != null;
    let h = `<div class="zc-head" id="zc-status">${statusHtml()}</div><div id="zc-bar">${barHtml(g.start, g.settings.secs)}</div>`;
    if (isDrawer()) h += `<div class="zc-word me">${esc(g.word)}</div>`;
    else h += `<div class="zc-word" id="zc-hint">${solvedMe ? esc(g.word) : esc(hintWord())}</div>`;
    h += `<canvas class="zc-canvas"></canvas>`;
    if (isDrawer()) h += `<div id="zc-tools" class="stack" style="gap:8px">${toolsHtml()}</div>`;
    else if (ctx.isPlayer) {
      h += solvedMe ? '<p class="small" style="text-align:center;margin:0;color:var(--ok)">Richtig! Warte auf die anderen …</p>'
        : `<form class="zc-form" data-form="guess" autocomplete="off"><input class="input" id="zc-guess" maxlength="40" placeholder="Was wird gezeichnet?" enterkeyhint="send" autocapitalize="off"><button class="btn" type="submit">Raten</button></form>
           <p class="small" id="zc-close" style="margin:0;text-align:center;color:var(--accent-2);min-height:18px"></p>`;
    }
    h += `<div class="card zc-chat" id="zc-chat">${chatHtml()}</div>`;
    if (ctx.isHost) h += `<button class="btn secondary" data-a="skip">Runde beenden</button>`;
    return h;
  }

  function vReveal() {
    const d = byId(drawer());
    let h = `<div class="k-head"><span class="label">Runde ${g.ti + 1} von ${g.order.length}</span><span class="r">Auflösung</span></div>
      <div class="k-center"><span class="muted">${esc(d.name)} hat gezeichnet</span><span class="k-big" style="color:var(--accent-2)">${esc(g.word)}</span></div>
      <canvas class="zc-canvas"></canvas>
      <span class="label">Punkte dieser Runde</span>${ranking(esc, players, g.scores || {}, { me: ctx.me, gains: g.gained })}<div class="grow"></div>`;
    h += ctx.isHost ? `<button class="btn" data-a="next">${g.ti + 1 >= g.order.length ? 'Zum Endstand' : 'Weiter'}</button>` : '<p class="muted small" style="text-align:center;margin:0">Gleich geht’s weiter …</p>';
    return h;
  }

  function vFinal() {
    return `<span class="label">Endstand</span><div class="k-center">${CROWN}<h1>${winnersTitle(esc, players, g.scores || {})}</h1></div>
      ${ranking(esc, players, g.scores || {}, { me: ctx.me })}<div class="grow"></div>
      ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>' : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
  }

  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    // Während des Zeichnens nur Teile aktualisieren, damit die Zeichenfläche bleibt
    if (g.phase === 'draw') {
      const key = `d${g.ti}-${isDrawer()}-${g.solved?.[ctx.me] != null}-${ctx.isHost}`;
      if (layoutKey === key && canvasEl()) {
        const st = ctx.root.querySelector('#zc-status'); if (st) st.innerHTML = statusHtml();
        const ch = ctx.root.querySelector('#zc-chat'); if (ch) { const atEnd = ch.scrollTop + ch.clientHeight >= ch.scrollHeight - 4; ch.innerHTML = chatHtml(); if (atEnd) ch.scrollTop = ch.scrollHeight; }
        const cl = ctx.root.querySelector('#zc-close'); if (cl) cl.textContent = closeHint;
        renderCanvas();
        return;
      }
      layoutKey = key; lastHtml = '';
      paint(ctx.root, vDraw());
      const ch = ctx.root.querySelector('#zc-chat'); if (ch) ch.scrollTop = ch.scrollHeight;
      renderCanvas();
      return;
    }
    layoutKey = null;
    const html = { setup: vSetup, choose: vChoose, reveal: vReveal, final: vFinal }[g.phase]();
    if (html === lastHtml) { renderCanvas(); return; }
    lastHtml = html;
    paint(ctx.root, html);
    renderCanvas();
  }

  const tick = setInterval(() => {
    if (g?.phase === 'draw') {
      const el = ctx.root.querySelector('[data-secs]'); if (el) el.textContent = secsLeft(g.start, g.settings.secs);
      const hn = ctx.root.querySelector('#zc-hint'); if (hn && g.solved?.[ctx.me] == null) hn.textContent = hintWord();
    }
    if (g?.phase === 'choose') { const el = ctx.root.querySelector('[data-secs2]'); if (el) el.textContent = secsLeft(g.start, CHOOSE_SECS); }
  }, 500);
  const onResize = () => renderCanvas();
  ctx.root.addEventListener('click', onClick); ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('input', onInput); ctx.root.addEventListener('change', onChange);
  ctx.root.addEventListener('pointerdown', onPointerDown);
  addEventListener('pointermove', onPointerMove); addEventListener('pointerup', onPointerUp); addEventListener('pointercancel', onPointerUp);
  addEventListener('resize', onResize);
  const stop = db.listen(ctx.path, (v) => {
    const prevTi = g?.ti;
    g = v;
    if (g?.ti !== prevTi) { myStrokes = []; closeHint = ''; }
    if (ctx.isHost) hostLogic();
    draw();
  });
  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); timer.clear(); clearInterval(tick);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('input', onInput); ctx.root.removeEventListener('change', onChange);
      ctx.root.removeEventListener('pointerdown', onPointerDown);
      removeEventListener('pointermove', onPointerMove); removeEventListener('pointerup', onPointerUp); removeEventListener('pointercancel', onPointerUp);
      removeEventListener('resize', onResize);
    }
  };
}
