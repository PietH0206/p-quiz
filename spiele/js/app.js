// ------------------------------------------------------------
// Bildschirme: Start, Raum erstellen, Beitreten, Lobby, Spiel
// ------------------------------------------------------------
import { db } from './backend.js';
import { DEMO, MAX_PLAYERS, PHONE, ROOM_PASSWORD_HASH } from './config.js';
import { GAMES, gameById } from './games.js';
import {
  me, COLORS, cleanCode, session, profile, playersList,
  createRoom, joinRoom, setHostPlays, leaveRoom, kick, closeRoom, startGame, endGame, watchRoom, setupPresence
} from './room.js';

const app = document.getElementById('app');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const avatar = (p, cls = '') => `<span class="avatar ${cls}" style="background:${esc(p.color)}">${esc((p.name || '?')[0])}</span>`;
const params = new URLSearchParams(location.search);
const keepParams = () => (DEMO ? '?demo' : '') + (PHONE ? `${DEMO ? '&' : '?'}phone=${PHONE}` : '');
const joinUrl = (code) => `${location.origin}${location.pathname}?join=${code}${DEMO ? '&demo' : ''}`;
// In der Demo/Büro-Vorschau öffnet das P-Quiz die echte Seite in einem neuen Tab
const pquizHref = (url) => (DEMO ? 'https://pieth0206.github.io/p-quiz/" target="_blank" rel="noopener' : url);
// Nachricht an die Büro-Seite (z. B. neuer Raumcode)
const tellParent = (msg) => { try { if (window.parent !== window) window.parent.postMessage({ party: true, phone: PHONE, ...msg }, '*'); } catch { /* egal */ } };

if (DEMO) document.body.insertAdjacentHTML('beforeend', '<span class="demo-badge">DEMO</span>');

function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// Rückfrage als Fenster auf der Seite (confirm() ist in manchen Ansichten gesperrt)
function sheet({ title, text, ok, cancel = 'Abbrechen', danger = false }) {
  return new Promise((resolve) => {
    document.querySelector('.sheet-bg')?.remove();
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}
      <button class="btn ${danger ? 'danger' : ''}" data-ok>${esc(ok)}</button>
      <button class="btn secondary" data-no>${esc(cancel)}</button></div>`;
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
  history.replaceState(null, '', location.pathname + keepParams());
  tellParent({ screen: 'start' });
  const pq = gameById('pquiz');
  app.innerHTML = `<section class="screen">
    <div class="brand">
      <div class="logo"><svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg></div>
      <h1>Partyabend</h1>
      <p class="muted" style="margin:0">Ein Haupthandy steuert, bis zu ${MAX_PLAYERS} spielen mit.</p>
    </div>
    ${msg ? `<div class="card" style="text-align:center">${esc(msg)}</div>` : ''}
    <button class="btn" data-go="create">Raum erstellen</button>
    <button class="btn secondary" data-go="join">Raum beitreten</button>
    <div class="grow"></div>
    <span class="label">Musikquiz</span>
    <a class="game" href="${pquizHref(esc(pq.external))}">
      <span class="ic" style="background:${pq.color}">${pq.letter}</span>
      <span class="tx"><span class="nm">${esc(pq.name)}</span><span class="mt">${esc(pq.meta)}</span></span>
      <span class="go">›</span>
    </a>
  </section>`;
  app.querySelector('[data-go="create"]').onclick = showCreate;
  app.querySelector('[data-go="join"]').onclick = () => showJoin('');
}

// ------------------------------------------------------------
// Name + Farbe (für Mitspieler)
// ------------------------------------------------------------
function profileFields(taken = []) {
  const p = profile.get();
  const color = p.color && !taken.includes(p.color) ? p.color : COLORS.find((c) => !taken.includes(c)) || COLORS[0];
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
  app.innerHTML = `<section class="screen">
    <div class="row between"><span class="label">Raum erstellen</span><button class="link" data-back>Zurück</button></div>
    <h1>Neuer Raum</h1>
    <p class="muted" style="margin:0">Dieses Handy wird das Haupthandy: Es wählt die Spiele und steuert den Ablauf.</p>
    <form class="stack" style="gap:14px">
      <label class="card switch"><span><b>Auf diesem Handy mitspielen</b><br><span class="muted small">Sonst nur Steuerung</span></span>
        <input type="checkbox" id="plays"><span class="track"></span></label>
      <div class="stack" id="prof" hidden style="gap:14px">${profileFields()}</div>
      ${DEMO ? '' : `<div class="stack" style="gap:6px"><label class="label" for="pw">Passwort zum Eröffnen</label>
        <input class="input" id="pw" type="password" inputmode="numeric" autocomplete="off" placeholder="••••" style="letter-spacing:.3em;font-size:20px"></div>`}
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
// Beitreten
// ------------------------------------------------------------
function showJoin(code) {
  leaveCurrent();
  app.innerHTML = `<section class="screen">
    <div class="row between"><span class="label">Beitreten</span><button class="link" data-back>Zurück</button></div>
    <h1>Mitspielen</h1>
    <form class="stack" style="gap:14px">
      <div class="field"><label class="label" for="code">Raumcode</label>
        <input class="input code" id="code" maxlength="4" autocomplete="off" autocapitalize="characters" value="${esc(code)}" placeholder="ABCD"></div>
      ${profileFields()}
      <p class="error" id="err"></p>
      <button class="btn" type="submit">Beitreten</button>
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
  tellParent({ code });
  cur = { code, room: null, game: null };
  app.innerHTML = '<section class="screen center"><div class="dots"><span></span><span></span><span></span></div></section>';
  cur.stopWatch = watchRoom(code, (room) => onRoom(code, room), () => showStart('Keine Verbindung zur Datenbank.'));
}

function onRoom(code, room) {
  if (!cur || cur.code !== code) return;
  if (!room?.createdAt) { session.clear(); showStart('Der Raum wurde geschlossen.'); return; }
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

function playersCard(players, { isHost, code }) {
  return `<div class="card">
    <div class="row between" style="margin-bottom:4px"><span class="label">Im Raum · ${players.length}/${MAX_PLAYERS}</span></div>
    <div class="players">${players.length ? players.map((p) => `
      <div class="player ${p.online === false ? 'off' : ''}">${avatar(p)}<span class="nm">${esc(p.name)}${p.id === me ? ' <span class="muted small">(du)</span>' : ''}</span>
        ${p.online === false ? '<span class="muted small">offline</span>' : ''}
        ${isHost && p.id !== me ? `<button class="x" data-kick="${esc(p.id)}" aria-label="${esc(p.name)} entfernen">✕</button>` : ''}
      </div>`).join('') : '<div class="empty">Noch niemand da … Scannt den QR-Code oder gebt den Code ein.</div>'}</div>
  </div>`;
}

function qrSvg(text) {
  try {
    const q = window.qrcode(0, 'M'); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  } catch { return ''; }
}

function gameButton(g, count) {
  if (g.soon) return `<div class="game soon"><span class="ic" style="background:${g.color}">${g.letter}</span>
    <span class="tx"><span class="nm">${esc(g.name)}</span><span class="mt">${esc(g.meta)}</span></span><span class="tag">bald</span></div>`;
  if (g.external) return `<a class="game" href="${pquizHref(esc(g.external))}"><span class="ic" style="background:${g.color}">${g.letter}</span>
    <span class="tx"><span class="nm">${esc(g.name)}</span><span class="mt">${esc(g.meta)}</span></span><span class="tag gold">öffnen</span></a>`;
  const ok = count >= g.min && count <= g.max;
  const hint = count < g.min ? `ab ${g.min} Spielern` : count > g.max ? `höchstens ${g.max} Spieler` : g.meta;
  return `<button class="game" data-start="${g.id}" ${ok ? '' : 'disabled'}><span class="ic" style="background:${g.color}">${g.letter}</span>
    <span class="tx"><span class="nm">${esc(g.name)}</span><span class="mt">${esc(hint)}</span></span><span class="go">›</span></button>`;
}

function hostLobby({ code, room, isPlayer, players }) {
  const p = profile.get();
  app.innerHTML = `<section class="screen">
    <div class="row between"><span class="label">Partyabend · Raum</span><span class="label">Haupthandy</span></div>
    <div class="card join-box">
      <div class="qr">${qrSvg(joinUrl(code))}</div>
      <div class="stack" style="gap:6px">
        <span class="label">Raumcode</span>
        <span class="roomcode" style="text-align:left">${code}</span>
        <span class="muted small">QR-Code scannen oder auf der Seite „Raum beitreten“ den Code eingeben.</span>
      </div>
    </div>
    ${playersCard(players, { isHost: true, code })}
    <label class="card switch"><span><b>Auf diesem Handy mitspielen</b>${isPlayer ? `<br><span class="muted small">als ${esc(room.players[me].name)}</span>` : ''}</span>
      <input type="checkbox" id="plays" ${isPlayer ? 'checked' : ''}><span class="track"></span></label>
    <div class="stack" id="prof" hidden style="gap:14px">${profileFields(players.map((x) => x.color))}
      <button class="btn secondary" id="joinSelf">Mitspielen</button></div>
    <span class="label" style="margin-top:4px">Spiel wählen</span>
    <div class="games">${GAMES.map((g) => gameButton(g, players.length)).join('')}</div>
    <button class="link" data-close>Raum schließen</button>
  </section>`;

  app.querySelectorAll('[data-start]').forEach((b) => b.onclick = () => { b.disabled = true; startGame(code, b.dataset.start); });
  app.querySelectorAll('[data-kick]').forEach((b) => b.onclick = () => {
    const pl = players.find((x) => x.id === b.dataset.kick);
    sheet({ title: `${pl?.name || 'Spieler'} entfernen?`, ok: 'Entfernen', danger: true }).then((y) => y && kick(code, b.dataset.kick));
  });
  app.querySelector('[data-close]').onclick = async () => { if (await sheet({ title: 'Raum schließen?', text: 'Alle fliegen raus.', ok: 'Raum schließen', danger: true })) closeRoom(code); };
  const plays = app.querySelector('#plays');
  plays.onchange = () => {
    if (plays.checked) {
      if (p.name && !players.some((x) => x.name.toLowerCase() === p.name.toLowerCase())) setHostPlays(code, true, p);
      else { app.querySelector('#prof').hidden = false; bindColors(app); }
    } else setHostPlays(code, false);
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

function playerLobby({ code, room, players }) {
  const mine = room.players[me];
  app.innerHTML = `<section class="screen">
    <div class="row between"><span class="label">Raum ${code}</span>
      <span class="chip">${avatar(mine)}${esc(mine.name)}</span></div>
    <div class="grow"></div>
    <div class="stack" style="align-items:center;text-align:center;gap:12px">
      ${avatar(mine, 'big')}
      <h1>Du bist drin!</h1>
      <p class="muted" style="margin:0">Warte, bis das Haupthandy ein Spiel startet.</p>
      <div class="dots"><span></span><span></span><span></span></div>
      ${room.hostOnline === false ? '<p class="small" style="color:var(--danger);margin:0">Das Haupthandy ist gerade offline.</p>' : ''}
    </div>
    <div class="grow"></div>
    ${playersCard(players, { isHost: false, code })}
    <button class="link" data-leave>Raum verlassen</button>
  </section>`;
  app.querySelector('[data-leave]').onclick = async () => { if (await sheet({ title: 'Raum verlassen?', ok: 'Verlassen', danger: true })) { await leaveRoom(code); showStart(); } };
}

// ------------------------------------------------------------
// Spiel
// ------------------------------------------------------------
function unmountGame() {
  if (!cur?.game) return;
  try { cur.game.inst?.unmount(); } catch (e) { console.error(e); }
  cur.game = null;
}

async function showGame({ code, room, isHost, isPlayer, players }) {
  const roomView = { ...room, playersList: players };
  if (cur.game && cur.game.id === room.game) {
    cur.game.inst?.update(roomView);
    return;
  }
  unmountGame();
  const def = gameById(room.game);
  const token = {};
  cur.game = { id: room.game, inst: null, token };
  app.innerHTML = `<div class="gbar"><span class="label">${esc(def?.name || 'Spiel')}</span>
      <button class="gx" id="gexit">${isHost ? 'Spiel beenden' : 'Verlassen'}</button></div>
    <div id="game-root"><div class="grow"></div><div class="dots" style="align-self:center"><span></span><span></span><span></span></div><div class="grow"></div></div>`;
  const root = app.querySelector('#game-root');
  app.querySelector('#gexit').onclick = async () => {
    if (isHost) {
      if (await sheet({ title: 'Spiel beenden?', text: 'Alle kommen zurück in den Warteraum. Der Spielstand geht verloren.', ok: 'Spiel beenden', danger: true })) endGame(code);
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
    if (cur.room) cur.game.inst.update?.({ ...cur.room, playersList: playersList(cur.room) });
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
  if (s?.code) return enterRoom(s.code);
  showStart();
  if (params.has('autocreate')) app.querySelector('[data-go="create"]').click(), app.querySelector('form button[type=submit]').click();
})();
