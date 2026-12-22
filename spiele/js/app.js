// ------------------------------------------------------------
// Bildschirme: Start, Raum erstellen, Beitreten, Lobby, Spiel
// ------------------------------------------------------------
import { db, useLocal } from './backend.js';
import { DEMO, MAX_PLAYERS, PHONE, ROOM_PASSWORD_HASH } from './config.js';
import { GAMES, GROUPS, gameById } from './games.js';
import { cover, coverBg } from './covers.js';
import {
  me, COLORS, cleanCode, session, profile, playersList,
  createRoom, joinRoom, setHostPlays, leaveRoom, kick, closeRoom, startGame, endGame, watchRoom, setupPresence
} from './room.js';
import { LEVELS, levelOf, newBot, addBot, setLevel, driveBots } from './bots.js';

const app = document.getElementById('app');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const avatar = (p, cls = '') => `<span class="avatar ${p.bot ? 'bot' : ''} ${cls}" style="background:${esc(p.color)}">${esc((p.name || '?')[0])}</span>`;
const params = new URLSearchParams(location.search);
const keepParams = () => (DEMO ? '?demo' : '') + (PHONE ? `${DEMO ? '&' : '?'}phone=${PHONE}` : '');
const joinUrl = (code) => `${location.origin}${location.pathname}?join=${code}${DEMO ? '&demo' : ''}`;
// In der Demo/Büro-Vorschau öffnet das P-Quiz die echte Seite in einem neuen Tab
const pquizHref = (url) => (DEMO ? 'https://pieth0206.github.io/p-quiz/" target="_blank" rel="noopener' : url);
// Nachricht an die Büro-Seite (z. B. neuer Raumcode)
const tellParent = (msg) => { try { if (window.parent !== window) window.parent.postMessage({ party: true, phone: PHONE, ...msg }, '*'); } catch { /* egal */ } };

if (DEMO) document.body.insertAdjacentHTML('beforeend', '<span class="demo-badge">DEMO</span>');

// Bildschirm zeichnen; gleicher Inhalt bleibt stehen (kein Flackern, Animationen laufen weiter)
let shown = '';
function render(html) {
  if (html === shown) return false;
  app.innerHTML = shown = html;
  return true;
}
// Farbwelt: Menü = weinrot, jedes Spiel bringt seine eigene mit
const themeMeta = document.querySelector('meta[name="theme-color"]');
function setTheme(def) {
  const st = document.documentElement.style;
  const v = def?.hue != null ? { '--h': def.hue, '--c': def.sat ?? 1, '--ah': def.accent[0], '--ac': def.accent[1], '--al': def.accent[2] } : null;
  for (const k of ['--h', '--c', '--ah', '--ac', '--al']) v ? st.setProperty(k, v[k]) : st.removeProperty(k);
  if (themeMeta) themeMeta.content = def ? coverBg(def.id) : '#3A1428';
}
const CROWN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 7.500l5 4L12 4l4.500 7.500 5-4-2 10h-15z" fill="#FFC247"/><path d="M12 4l4.500 7.500 5-4-2 10H12z" fill="#E09A1C"/><rect x="4.500" y="18.700" width="15" height="2.800" rx="1.400" fill="#FFC247"/></svg>';
const wordmark = `<span class="wordmark">${CROWN}Partyabend</span>`;
const PAWN = '<svg viewBox="0 0 11 13" fill="currentColor" aria-hidden="true"><circle cx="5.500" cy="3" r="3"/><path d="M0 13C.3 9 3.500 8.500 3.700 5.500h3.600C7.500 8.500 10.700 9 11 13z"/></svg>';

function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// Rückfrage als Fenster auf der Seite (confirm() ist in manchen Ansichten gesperrt)
function sheet({ title, text, html = '', ok, cancel = 'Abbrechen', danger = false }) {
  return new Promise((resolve) => {
    document.querySelector('.sheet-bg')?.remove();
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${html}
      <button class="btn ${danger ? 'danger' : ''}" data-ok>${esc(ok)}</button>
      ${cancel ? `<button class="btn secondary" data-no>${esc(cancel)}</button>` : ''}</div>`;
    const done = (v) => { bg.remove(); resolve(v); };
    bg.addEventListener('click', (e) => {
      if (e.target.closest('[data-ok]')) done(true);
      else if (e.target.closest('[data-no]') || e.target === bg) done(false);
    });
    document.body.appendChild(bg);
    bg.querySelector('[data-ok]').focus();
  });
}

// Laufender Raum
let cur = null;   // { code, stopWatch, stopPresence, presenceKey, room, game: {id, inst} }

function leaveCurrent() {
  document.querySelector('.sheet-bg')?.remove();
  if (!cur) return;
  cur.stopWatch?.(); cur.stopPresence?.();
  unmountGame();
  cur = null;
}

// ------------------------------------------------------------
// Startseite
// ------------------------------------------------------------
function showStart(msg) {
  leaveCurrent();
  useLocal(false);
  shown = '';
  history.replaceState(null, '', location.pathname + keepParams());
  tellParent({ screen: 'start' });
  const fan = [['geo', -30], ['meme', 30], ['luegen', -15], ['astro', 15], ['blackjack', 0]];
  render(`<section class="screen" style="padding-top:max(8px, env(safe-area-inset-top))">
    <div class="hero" aria-hidden="true">${fan.map(([id, r]) => `<div class="box" style="transform:rotate(${r}deg)">${cover(id)}</div>`).join('')}</div>
    <div class="start-title"><h1>Partyabend</h1>
      <p>Ein Handy steuert das Spiel, bis zu ${MAX_PLAYERS} Leute spielen auf ihrem eigenen mit.</p></div>
    ${msg ? `<div class="notice">${esc(msg)}</div>` : ''}
    <div class="stack" style="gap:10px">
      <button class="btn" data-go="join">Raum beitreten</button>
      <button class="btn secondary" data-go="create">Raum erstellen</button>
      <button class="btn secondary" data-go="solo">Alleine gegen den Computer</button>
    </div>
    <div class="grow"></div>
    <div class="games">${gameButton(gameById('pquiz'), 0)}</div>
  </section>`);
  app.querySelector('[data-go="create"]').onclick = showCreate;
  app.querySelector('[data-go="join"]').onclick = () => showJoin('');
  app.querySelector('[data-go="solo"]').onclick = () => { const p = profile.get(); p.name ? startSolo(p) : showSolo(); };
}

// ------------------------------------------------------------
// Name + Farbe (für Mitspieler)
// ------------------------------------------------------------
function profileFields(taken = []) {
  const p = profile.get();
  const free = COLORS.filter((c) => !taken.includes(c));
  // ohne gespeicherte Farbe zufällig vorschlagen, sonst starten alle mit derselben
  const color = p.color && !taken.includes(p.color) ? p.color : free[Math.floor(Math.random() * free.length)] || COLORS[0];
  return `<div class="field"><label class="label" for="name">Dein Name</label>
      <input class="input" id="name" maxlength="14" autocomplete="nickname" value="${esc(p.name || '')}" placeholder="z. B. Piet"></div>
    <div class="field"><span class="label">Deine Farbe</span>
      <div class="colors">${COLORS.map((c) => `<button type="button" class="color" data-color="${c}" style="background:${c}"
        aria-pressed="${c === color}" aria-label="Farbe ${c}" ${taken.includes(c) ? 'disabled' : ''}></button>`).join('')}</div></div>`;
}
function bindColors(root) {
  root.querySelectorAll('.color').forEach((b) => b.onclick = () => {
    root.querySelectorAll('.color').forEach((x) => x.setAttribute('aria-pressed', x === b));
  });
}
const readProfile = (root) => ({
  name: root.querySelector('#name').value.trim().slice(0, 14),
  color: root.querySelector('.color[aria-pressed="true"]')?.dataset.color || COLORS[0]
});

// ------------------------------------------------------------
// Raum erstellen
// ------------------------------------------------------------
async function passwordOk(pw) {
  const data = new TextEncoder().encode('partyabend:' + String(pw || '').trim());
  const buf = await crypto.subtle.digest('SHA-256', data);
  const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return hex === ROOM_PASSWORD_HASH;
}

function showCreate() {
  shown = '';
  app.innerHTML = `<section class="screen">
    <div class="topbar">${wordmark}<button class="tool" data-back>Zurück</button></div>
    <h1 style="margin-top:8px">Raum erstellen</h1>
    <p class="muted" style="margin:0">Dieses Handy wird das Haupthandy: Es wählt die Spiele und steuert den Ablauf.</p>
    <form class="stack" style="gap:18px">
      <label class="card switch"><span><b>Auf diesem Handy mitspielen</b><br><span class="muted small">Sonst nur Steuerung</span></span>
        <input type="checkbox" id="plays"><span class="track"></span></label>
      <div class="stack" id="prof" hidden style="gap:14px">${profileFields()}</div>
      ${DEMO ? '' : `<div class="stack" style="gap:6px"><label class="label" for="pw">Passwort zum Eröffnen</label>
        <input class="input" id="pw" type="password" inputmode="numeric" autocomplete="off" placeholder="••••" style="letter-spacing:.3em;font-size:22px"></div>`}
      <p class="error" id="err"></p>
      <button class="btn" type="submit">Raum erstellen</button>
    </form>
  </section>`;
  const form = app.querySelector('form');
  const plays = app.querySelector('#plays');
  plays.onchange = () => { app.querySelector('#prof').hidden = !plays.checked; };
  bindColors(app);
  app.querySelector('[data-back]').onclick = () => showStart();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const err = app.querySelector('#err');
    let p = {};
    if (plays.checked) {
      p = readProfile(app);
      if (!p.name) { err.textContent = 'Bitte gib deinen Namen ein.'; return; }
      profile.set(p);
    }
    if (!DEMO && !(await passwordOk(app.querySelector('#pw').value))) {
      err.textContent = 'Falsches Passwort.';
      app.querySelector('#pw').value = ''; app.querySelector('#pw').focus();
      return;
    }
    form.querySelector('[type=submit]').disabled = true;
    try {
      const code = await createRoom({ plays: plays.checked, ...p });
      enterRoom(code);
    } catch (e2) {
      console.error(e2);
      err.textContent = 'Keine Verbindung zur Datenbank. Prüf das Internet und versuch es nochmal.';
      form.querySelector('[type=submit]').disabled = false;
    }
  };
}

// ------------------------------------------------------------
// Alleine gegen den Computer: Raum nur auf diesem Handy, ohne Code und Passwort
// ------------------------------------------------------------
function showSolo() {
  shown = '';
  app.innerHTML = `<section class="screen">
    <div class="topbar">${wordmark}<button class="tool" data-back>Zurück</button></div>
    <h1 style="margin-top:8px">Alleine spielen</h1>
    <p class="muted" style="margin:0">Du trittst gegen Computergegner an. Alles läuft nur auf diesem Handy.</p>
    <form class="stack" style="gap:18px">${profileFields()}
      <p class="error" id="err"></p>
      <button class="btn" type="submit">Weiter</button>
    </form>
  </section>`;
  bindColors(app);
  app.querySelector('[data-back]').onclick = () => showStart();
  app.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const p = readProfile(app);
    if (!p.name) { app.querySelector('#err').textContent = 'Bitte gib deinen Namen ein.'; return; }
    profile.set(p);
    startSolo(p);
  };
}
async function startSolo(p) {
  useLocal(true);
  const me1 = { name: p.name, color: p.color || COLORS[0] };
  const code = await createRoom({ plays: true, ...me1, solo: true, bot: newBot([me1]) });
  enterRoom(code);
}

// ------------------------------------------------------------
// Beitreten
// ------------------------------------------------------------
function showJoin(code) {
  leaveCurrent();
  useLocal(false);
  shown = '';
  app.innerHTML = `<section class="screen">
    <div class="topbar">${wordmark}<button class="tool" data-back>Zurück</button></div>
    <h1 style="margin-top:8px">Raum beitreten</h1>
    <form class="stack" style="gap:18px">
      <div class="field"><label class="label" for="code">Raumcode</label>
        <input class="input code" id="code" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(code)}" placeholder="ABCD"></div>
      ${profileFields()}
      <p class="error" id="err"></p>
      <button class="btn" type="submit">Raum beitreten</button>
    </form>
  </section>`;
  const form = app.querySelector('form');
  bindColors(app);
  app.querySelector('[data-back]').onclick = () => showStart();
  const codeIn = app.querySelector('#code');
  codeIn.oninput = () => { codeIn.value = cleanCode(codeIn.value); };
  if (!PHONE) (code ? app.querySelector('#name') : codeIn).focus({ preventScroll: true });
  if (params.get('name')) app.querySelector('#name').value = params.get('name').slice(0, 14);
  if (params.get('color')) app.querySelector(`[data-color="#${params.get('color')}"]`)?.click();
  form.onsubmit = async (e) => {
    e.preventDefault();
    const err = app.querySelector('#err');
    const c = cleanCode(codeIn.value);
    const p = readProfile(app);
    if (c.length !== 4) { err.textContent = 'Der Raumcode hat 4 Zeichen.'; return; }
    if (!p.name) { err.textContent = 'Bitte gib deinen Namen ein.'; return; }
    profile.set(p);
    form.querySelector('[type=submit]').disabled = true;
    try {
      await joinRoom(c, p);
      enterRoom(c);
    } catch (e2) {
      err.textContent = e2.message || 'Beitreten hat nicht geklappt.';
      form.querySelector('[type=submit]').disabled = false;
    }
  };
  if (params.has('auto') && code && params.get('name')) form.requestSubmit();
}

// ------------------------------------------------------------
// Im Raum
// ------------------------------------------------------------
function enterRoom(code) {
  leaveCurrent();
  history.replaceState(null, '', location.pathname + keepParams());
  cur = { code, room: null, game: null, seen: null, filter: 'alle' };
  shown = '';
  app.innerHTML = '<section class="screen center"><div class="dots"><span></span><span></span><span></span></div></section>';
  cur.stopWatch = watchRoom(code, (room) => onRoom(code, room), () => showStart('Keine Verbindung zur Datenbank.'));
}

function onRoom(code, room) {
  if (!cur || cur.code !== code) return;
  if (!room?.createdAt) { session.clear(); showStart(cur.room?.solo ? '' : 'Der Raum wurde geschlossen.'); return; }
  if (!cur.room && !room.solo) tellParent({ code });
  const isHost = room.host === me;
  const isPlayer = !!room.players?.[me]?.name;
  if (!isHost && !isPlayer) {
    // aus dem Raum entfernt (oder selbst gegangen)
    session.clear();
    showStart(cur.room ? 'Du bist nicht mehr im Raum.' : 'Du bist in diesem Raum nicht angemeldet.');
    return;
  }
  cur.room = room;

  // Online-Status passend zur Rolle
  const key = `${isHost}-${isPlayer}`;
  if (cur.presenceKey !== key) {
    cur.stopPresence?.();
    cur.presenceKey = key;
    cur.stopPresence = setupPresence(code, { asHost: isHost, asPlayer: isPlayer });
  }

  const ctxInfo = { code, room, isHost, isPlayer, players: playersList(room) };
  if (room.state === 'playing' && room.game) showGame(ctxInfo);
  else { unmountGame(); isHost ? hostLobby(ctxInfo) : playerLobby(ctxInfo); }
}

// Wer ist seit dem letzten Zeichnen neu dazugekommen? (für die Einsetz-Animation)
function freshIds(players) {
  const ids = players.map((p) => p.id);
  const fresh = cur.seen ? ids.filter((id) => !cur.seen.includes(id)) : [];
  cur.seen = ids;
  return fresh;
}

function qrSvg(text) {
  try {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  } catch { return ''; }
}

// all = alle Spieler, humans = ohne Computer (die setzen in manchen Spielen aus)
function gameButton(g, all, humans = all) {
  const count = g.bots ? all : humans, sitOut = !g.bots && humans < all;
  const range = g.min ? `<span class="n">${PAWN}${g.min}–${g.max}</span>` : '';
  const body = (mt) => `${cover(g.id)}${range}<span class="tx"><span class="nm">${esc(g.name)}</span>${mt}</span>`;
  if (g.soon) return `<div class="game soon">${body(`<span class="mt">${esc(g.meta)}</span>`)}</div>`;
  if (g.external) return `<a class="game wide" href="${pquizHref(esc(g.external))}">${body(`<span class="mt">${esc(g.meta)}</span>`)}</a>`;
  const need = count < g.min ? `Ab ${g.min} ${sitOut ? 'echten ' : ''}Spielern` : count > g.max ? `Höchstens ${g.max} Spieler` : '';
  return `<button class="game" data-start="${g.id}" ${need ? 'disabled' : ''}>${body(need ? `<span class="mt need">${need}</span>` : `<span class="mt">${sitOut ? 'Computer setzt hier aus' : esc(g.meta)}</span>`)}</button>`;
}

function hostLobby({ code, room, isPlayer, players }) {
  const p = profile.get();
  const fresh = freshIds(players);
  const f = cur.filter;
  const test = gameById('test');
  const solo = !!room.solo;
  const bots = players.filter((x) => x.bot), humans = players.length - bots.length;
  const lv = LEVELS[levelOf(room)][0];
  const list = GAMES.filter((g) => g.id !== 'test' && (solo ? g.bots : f === 'alle' || g.group === f));
  const invite = `<div class="card invite">
      <div class="txt"><span class="label">Raumcode</span>
        <div class="tiles" role="text" aria-label="${code}">${[...code].map((c) => `<span class="tile">${c}</span>`).join('')}</div>
        <span class="muted small">Code eingeben oder QR-Code scannen</span></div>
      <button class="qr" data-qr aria-label="QR-Code groß anzeigen">${qrSvg(joinUrl(code))}</button>
    </div>`;
  const cpu = `<div class="cpu">
      <div class="row between"><span><b>Computergegner</b>${solo ? '' : `<br><span class="muted small">Spielen bei ${GAMES.filter((g) => g.bots).length} Spielen mit</span>`}</span>
        <span class="stepper"><button data-bot="-" aria-label="Computer entfernen" ${bots.length ? '' : 'disabled'}>−</button><b>${bots.length}</b><button data-bot="+" aria-label="Computer dazu" ${players.length < MAX_PLAYERS ? '' : 'disabled'}>+</button></span></div>
      ${bots.length ? `<div class="seg" role="group" aria-label="Stärke der Computer">${LEVELS.map(([id, n]) => `<button data-level="${id}" aria-pressed="${id === lv}">${n}</button>`).join('')}</div>` : ''}
    </div>`;
  const changed = render(`<section class="screen">
    <div class="topbar">${wordmark}<button class="tool" data-close>${solo ? 'Zurück' : 'Raum schließen'}</button></div>
    ${solo ? '' : invite}
    <div class="card stack" style="gap:14px">
      <div class="row between"><h2>${solo ? 'Am Tisch' : 'Mitspieler'}</h2><span class="muted small">${players.length} von ${MAX_PLAYERS}</span></div>
      <div class="seats players">${players.map((x) => `
        <div class="player ${x.online === false ? 'off' : ''} ${fresh.includes(x.id) ? 'new' : ''}">${avatar(x)}<span class="nm">${esc(x.name)}</span>
          ${x.id !== me ? `<button class="x" data-kick="${esc(x.id)}" aria-label="${esc(x.name)} entfernen"></button>` : ''}</div>`).join('')}
        ${!solo && players.length < MAX_PLAYERS ? Array.from({ length: Math.max(1, 5 - players.length) }, () => '<div class="player seat-free" aria-hidden="true"><span class="avatar"></span><span class="nm">frei</span></div>').join('') : ''}</div>
      ${cpu}
      ${solo ? '' : `<label class="switch"><span><b>Auf diesem Handy mitspielen</b>${isPlayer ? `<br><span class="muted small">Du spielst als ${esc(room.players[me].name)} mit</span>` : ''}</span>
        <input type="checkbox" id="plays" ${isPlayer ? 'checked' : ''}><span class="track"></span></label>
      <div class="stack" id="prof" hidden style="gap:16px">${profileFields(players.map((x) => x.color))}
        <button class="btn secondary" id="joinSelf">Mitspielen</button></div>`}
    </div>
    <h2 style="margin-top:8px;font-size:27px;font-weight:800">Was spielen wir?</h2>
    ${solo ? '' : `<div class="filters">${GROUPS.map(([id, n]) => `<button data-filter="${id}" aria-pressed="${f === id}">${esc(n)}</button>`).join('')}</div>`}
    <div class="games">${list.map((g) => gameButton(g, players.length, humans)).join('')}</div>
    ${solo ? '<p class="muted small" style="margin:4px 0 0;text-align:center">Spiele mit Reden, Raten oder Zeichnen brauchen echte Mitspieler. Dafür einen Raum erstellen.</p>'
      : `<button class="testlink" data-start="test" ${humans ? '' : 'disabled'} style="margin-top:6px">${cover('test')}<span><b>${esc(test.name)}</b><span class="muted small">${esc(test.meta)}</span></span></button>`}
  </section>`);
  if (!changed) return;

  app.querySelectorAll('[data-start]').forEach((b) => b.onclick = () => { b.disabled = true; startGame(code, b.dataset.start); });
  app.querySelectorAll('[data-filter]').forEach((b) => b.onclick = () => {
    const x = app.querySelector('.filters').scrollLeft;
    cur.filter = b.dataset.filter;
    hostLobby({ code, room: cur.room, isPlayer: !!cur.room.players?.[me]?.name, players: playersList(cur.room) });
    app.querySelector('.filters').scrollLeft = x;
  });
  app.querySelectorAll('[data-bot]').forEach((b) => b.onclick = () => {
    b.disabled = true;
    if (b.dataset.bot === '+') addBot(code, players); else kick(code, bots[bots.length - 1].id);
  });
  app.querySelectorAll('[data-level]').forEach((b) => b.onclick = () => setLevel(code, b.dataset.level));
  if (!solo) app.querySelector('[data-qr]').onclick = () => sheet({ title: 'Zum Mitspielen scannen', html: `<div class="qr-big">${qrSvg(joinUrl(code))}</div>
    <div class="tiles" style="justify-content:center;margin:10px 0 12px">${[...code].map((c) => `<span class="tile" style="flex:0 0 50px">${c}</span>`).join('')}</div>`, ok: 'Fertig', cancel: '' });
  app.querySelectorAll('[data-kick]').forEach((b) => b.onclick = () => {
    const pl = players.find((x) => x.id === b.dataset.kick);
    if (pl?.bot) return kick(code, pl.id);
    sheet({ title: `${pl?.name || 'Spieler'} entfernen?`, ok: 'Entfernen', danger: true }).then((y) => y && kick(code, b.dataset.kick));
  });
  app.querySelector('[data-close]').onclick = async () => { if (solo || await sheet({ title: 'Raum schließen?', text: 'Alle Mitspieler verlassen damit den Raum.', ok: 'Raum schließen', danger: true })) closeRoom(code); };
  if (solo) return;
  const plays = app.querySelector('#plays');
  plays.onchange = () => {
    if (plays.checked) {
      if (p.name && !players.some((x) => x.name.toLowerCase() === p.name.toLowerCase())) setHostPlays(code, true, p);
      else { app.querySelector('#prof').hidden = false; bindColors(app); }
    } else { app.querySelector('#prof').hidden = true; setHostPlays(code, false); }
  };
  app.querySelector('#joinSelf').onclick = (e) => {
    e.preventDefault();
    const np = readProfile(app);
    if (!np.name) return toast('Bitte gib deinen Namen ein.');
    if (players.some((x) => x.name.toLowerCase() === np.name.toLowerCase())) return toast('Den Namen gibt es schon.');
    profile.set(np);
    setHostPlays(code, true, np);
  };
}

// Warteraum der Mitspieler: alle sitzen um den Tisch, man selbst vorne
function playerLobby({ code, room, players }) {
  const fresh = freshIds(players);
  const i0 = Math.max(0, players.findIndex((p) => p.id === me));
  const n = players.length;
  const size = n > 12 ? 38 : n > 8 ? 44 : 54;
  const seats = players.map((p, i) => {
    const a = Math.PI / 2 + ((i - i0) / n) * Math.PI * 2;
    const x = 50 + 40 * Math.cos(a), y = 48 + 40 * Math.sin(a);
    return `<div class="seat ${p.id === me ? 'me' : ''} ${p.online === false ? 'off' : ''} ${fresh.includes(p.id) ? 'new' : ''}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--s:${size}px">${avatar(p)}<span class="nm">${esc(p.name)}</span></div>`;
  }).join('');
  const changed = render(`<section class="screen">
    <div class="topbar">${wordmark}<button class="tool" data-leave>Verlassen</button></div>
    <div class="grow"></div>
    <div class="stack" style="text-align:center;gap:6px">
      <h1 style="font-size:36px">Du bist drin!</h1>
      <p class="muted" style="margin:0">${room.hostOnline === false ? '<span style="color:var(--danger)">Das Haupthandy ist gerade offline.</span>' : 'Gleich startet das Haupthandy ein Spiel.'}</p>
    </div>
    <div class="table"><div class="felt"><div class="deck">${cover('imposter')}${cover('zeichnen')}${cover('schiffe')}</div></div>${seats}</div>
    <div class="grow"></div>
    <p class="muted small" style="text-align:center;margin:0">Raum ${code}, ${n === 1 ? '1 Spieler' : `${n} Spieler`} am Tisch</p>
  </section>`);
  if (!changed) return;
  app.querySelector('[data-leave]').onclick = async () => { if (await sheet({ title: 'Raum verlassen?', ok: 'Verlassen', danger: true })) { await leaveRoom(code); showStart(); } };
}

// ------------------------------------------------------------
// Spiel
// ------------------------------------------------------------
function unmountGame() {
  if (!cur?.game) return;
  cur.game.stopBots?.();
  try { cur.game.inst?.unmount(); } catch (e) { console.error(e); }
  cur.game = null;
  shown = '';
  document.querySelector('.curtain')?.remove();
  app.classList.remove('in-setup');
  setTheme(null);
}

// Computer sitzen nur bei Spielen mit am Tisch, die sie können
const atTable = (room) => playersList(room).filter((p) => !p.bot || gameById(room.game)?.bots);

async function showGame({ code, room, isHost, isPlayer }) {
  const players = atTable(room);
  const roomView = { ...room, playersList: players };
  app.classList.toggle('in-setup', room.gameData?.phase === 'setup');
  if (cur.game && cur.game.id === room.game) {
    cur.game.inst?.update(roomView);
    return;
  }
  unmountGame();
  const def = gameById(room.game);
  const token = {};
  cur.game = { id: room.game, inst: null, token };
  shown = '';
  setTheme(def);
  app.classList.toggle('in-setup', room.gameData?.phase === 'setup');
  scrollTo(0, 0);
  if (def && !room.gameData) {   // frisch gestartet → Titelbild auf allen Handys
    document.querySelector('.curtain')?.remove();
    document.body.insertAdjacentHTML('beforeend', `<div class="curtain" aria-hidden="true"><div class="box">${cover(def.id)}</div><b>${esc(def.name)}</b></div>`);
    const c = document.querySelector('.curtain');
    setTimeout(() => c.remove(), 1600);
  }
  app.innerHTML = `<div class="gbar"><span class="mini">${cover(def?.id)}</span><span class="gname">${esc(def?.name || 'Spiel')}</span>
      <button class="tool" id="gexit">${isHost ? 'Beenden' : 'Verlassen'}</button></div>
    <div class="gtitle">${cover(def?.id)}<strong>${esc(def?.name || '')}</strong></div>
    <div id="game-root"><div class="grow"></div><div class="dots" style="align-self:center"><span></span><span></span><span></span></div><div class="grow"></div></div>`;
  const root = app.querySelector('#game-root');
  app.querySelector('#gexit').onclick = async () => {
    if (isHost) {
      if (await sheet({ title: 'Spiel beenden?', text: room.solo ? 'Der Spielstand geht verloren.' : 'Alle kommen zurück in den Warteraum. Der Spielstand geht verloren.', ok: 'Spiel beenden', danger: true })) endGame(code);
    } else if (await sheet({ title: 'Raum verlassen?', text: 'Du bist dann nicht mehr im Raum und musst neu beitreten.', ok: 'Verlassen', danger: true })) {
      await leaveRoom(code); showStart();
    }
  };
  if (!def?.module) {
    root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Dieses Spiel gibt es hier nicht.</p><div class="grow"></div>' +
      (isHost ? '<button class="btn secondary" id="back">Zurück zum Menü</button>' : '');
    root.querySelector('#back')?.addEventListener('click', () => endGame(code));
    return;
  }
  try {
    const mod = await import(def.module);
    if (!cur || cur.game?.token !== token) return;   // inzwischen gewechselt
    cur.game.inst = mod.mount({
      root, code, me, isHost, isPlayer, esc, db,
      players,
      path: `rooms/${code}/gameData`,
      endGame: () => endGame(code)
    });
    if (cur.room) cur.game.inst.update?.({ ...cur.room, playersList: atTable(cur.room) });
    if (isHost && def.bots) cur.game.stopBots = driveBots(() => ({ inst: cur?.game?.inst, bots: cur?.room ? atTable(cur.room).filter((p) => p.bot) : [], level: levelOf(cur?.room) }));
  } catch (e) {
    console.error(e);
    root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Das Spiel konnte nicht geladen werden.</p><div class="grow"></div>' +
      (isHost ? '<button class="btn secondary" id="back">Zurück zum Menü</button>' : '');
    root.querySelector('#back')?.addEventListener('click', () => endGame(code));
  }
}

// ------------------------------------------------------------
// Start
// ------------------------------------------------------------
(function boot() {
  const params = new URLSearchParams(location.search);
  const joinCode = cleanCode(params.get('join'));
  const s = session.get();
  if (joinCode) {
    if (s?.code === joinCode) return enterRoom(joinCode);
    return showJoin(joinCode);
  }
  if (s?.code) { useLocal(!!s.solo); return enterRoom(s.code); }
  showStart();
  if (params.has('autocreate')) app.querySelector('[data-go="create"]').click(), app.querySelector('form button[type=submit]').click();
})();
