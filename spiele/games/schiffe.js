// ------------------------------------------------------------
// SCHIFFE VERSENKEN (2–6 Spieler, jeder gegen jeden)
//
// Flotte: 1× Schlachtschiff (5), 1× Kreuzer (4), 2× Zerstörer (3), 2× U-Boot (2) auf 10×10.
// Schiffe senkrecht oder waagerecht, sie dürfen sich nicht berühren (auch nicht über Eck).
//
// Ablauf (gameData.phase): setup → place → play → final
//   setup: Haupthandy wählt „Selbst platzieren“ oder „Automatisch“ und die Zeit pro Zug
//   place: jeder stellt seine Flotte auf (entfällt bei „Automatisch“)
//   play:  reihum: Gegner wählen, Feld wählen, Feuer. Treffer = nochmal schießen.
//          Alle anderen sehen live, auf wen und wohin gezielt wird.
//   final: Letzte Flotte auf dem Wasser gewinnt.
//
// Das Haupthandy entscheidet (wertet Schüsse aus, Zugwechsel, Zeitlimit).
// Der Spieler am Zug schreibt nur sein Ziel (aim) und seinen Schuss (fire).
// ------------------------------------------------------------
const N = 10;
const FLEET = [5, 4, 3, 3, 2, 2];
const SHIP_NAMES = { 5: 'Schlachtschiff', 4: 'Kreuzer', 3: 'Zerstörer', 2: 'U-Boot' };
const SECS = [10, 20, 30, 40, 50, 60];
const COLS = 'ABCDEFGHIJ';
const RESULT_MS = 1800;          // so lange steht „Treffer!“ groß da

const key = (x, y) => `c${x}${y}`;
const fieldName = (x, y) => `${COLS[x]}${y + 1}`;
const cellsOf = ([x, y, len, v]) => Array.from({ length: len }, (_, k) => (v ? [x, y + k] : [x + k, y]));

// ---------- Flotten-Logik ----------
function fits(ships, ship, ignore = -1) {
  const cells = cellsOf(ship);
  if (cells.some(([x, y]) => x < 0 || y < 0 || x >= N || y >= N)) return false;
  const taken = new Set();
  ships.forEach((s, i) => {
    if (!s || i === ignore) return;
    for (const [x, y] of cellsOf(s)) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) taken.add(key(x + dx, y + dy));
  });
  return cells.every(([x, y]) => !taken.has(key(x, y)));
}

function randomFleet() {
  for (let tries = 0; tries < 200; tries++) {
    const ships = [];
    let ok = true;
    for (const len of FLEET) {
      let placed = false;
      for (let a = 0; a < 300 && !placed; a++) {
        const v = Math.random() < 0.5 ? 1 : 0;
        const s = [Math.floor(Math.random() * (v ? N : N - len + 1)), Math.floor(Math.random() * (v ? N - len + 1 : N)), len, v];
        if (fits(ships, s)) { ships.push(s); placed = true; }
      }
      if (!placed) { ok = false; break; }
    }
    if (ok) return ships;
  }
  return null;
}

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Aussehen ----------
const CSS = `
.bs-top { display: flex; align-items: center; gap: 10px; }
.bs-top .bs-turn { flex: 1; }
.bs-title { display: flex; flex-direction: column; gap: 2px; }
.bs-title b { font-size: 22px; letter-spacing: -.02em; }
.bs-title span { color: var(--muted); font-size: 14px; }
.bs-target { display: flex; align-items: center; gap: 10px; }
.bs-target b { font-size: 16px; }
.bs-switch { margin-left: auto; min-height: 36px; padding: 0 12px; border-radius: 9px; border: 1px solid var(--line-2); background: transparent; color: var(--text); font-size: 13px; font-weight: 600; }
.bs-pips { display: inline-flex; gap: 3px; align-items: center; }
.bs-pips i { height: 6px; border-radius: 3px; background: #C9CED6; display: block; }
.bs-pips i.dead { background: #8A3036; }
.bs-sea { padding: 8px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); }
.bs-me { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); justify-content: center; }
.bs-me b { color: var(--text); }
.bs-last { display: flex; align-items: center; gap: 7px; font-size: 13px; padding-top: 2px; }
.bs-last .avatar { width: 20px; height: 20px; font-size: 9px; border-radius: 6px; }
.bs-last .res { margin-left: auto; font-weight: 700; }
.bs-opp .nm { font-weight: 600; font-size: 15px; }
.bs-toast { position: fixed; left: 50%; top: 38%; transform: translate(-50%, -50%); z-index: 70; min-width: 240px; max-width: 86%;
  display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; padding: 18px 22px; border-radius: 18px;
  background: rgba(19,19,22,.96); border: 1px solid var(--line-2); box-shadow: 0 20px 60px rgba(0,0,0,.6); pointer-events: none; animation: bs-pop .18s ease-out; }
.bs-toast b { font-size: 36px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; }
.bs-toast span { font-size: 13px; color: var(--muted); }
.bs-toast .again { color: var(--accent-2); font-weight: 600; }
.bs-toast.hit b { color: var(--danger); } .bs-toast.sunk b { color: var(--accent-2); } .bs-toast.miss b { color: var(--muted); }
@keyframes bs-pop { from { transform: translate(-50%, -50%) scale(.92); opacity: 0; } to { transform: translate(-50%, -50%) scale(1); opacity: 1; } }
.bs-turn { display: flex; gap: 4px; align-items: flex-start; overflow-x: auto; scrollbar-width: none; }
.bs-turn .t { display: flex; flex-direction: column; align-items: center; gap: 3px; opacity: .45; flex: none; width: 46px; }
.bs-turn .t.on { opacity: 1; }
.bs-turn .t.on .avatar { box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent); }
.bs-turn .t.out { opacity: .18; }
.bs-turn small { font-size: 10px; font-weight: 600; color: var(--muted); max-width: 46px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bs-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.bs-head .tt { font-size: 21px; font-weight: 700; letter-spacing: -.02em; }
.bs-ring { position: relative; width: 58px; height: 58px; flex: none; }
.bs-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.bs-ring .tr { stroke: var(--line); }
.bs-ring .pr { stroke: var(--text); stroke-linecap: round; stroke-dasharray: 201; animation: bs-ring linear forwards; }
@keyframes bs-ring { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 201; } }
.bs-ring .n { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.bs-ring b { font-size: 18px; line-height: 1; font-variant-numeric: tabular-nums; }
.bs-ring small { font-size: 8px; letter-spacing: .14em; color: var(--muted); font-weight: 600; }
.bs-ring.low .pr { stroke: var(--danger); } .bs-ring.low b { color: var(--danger); }
.bs-banner { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: #1A170F; border: 1px solid rgba(214,180,106,.5); }
.bs-banner.red { background: #2A1214; border-color: rgba(242,102,110,.55); }
.bs-banner.red .t1 { color: var(--danger); }
.bs-banner .t1 { font-weight: 700; font-size: 16px; }
.bs-banner .t2 { font-size: 12px; color: var(--muted); }
.bs-grid { display: grid; gap: 2px; width: 100%; }
.bs-grid.big { grid-template-columns: 16px repeat(10, minmax(0, 1fr)); }
.bs-grid.mini { grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 1.5px; }
.bs-grid .lab { display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600; color: var(--dim); }
.bs-grid .lab.top { aspect-ratio: auto; height: 16px; }
.bs-c { aspect-ratio: 1; background: #121A22; border-radius: 3px; position: relative; border: 0; padding: 0; display: block; }
.bs-grid.mini .bs-c { border-radius: 2px; }
.bs-grid.mini .bs-c:not(.ship):not(.hit):not(.sunk):not(.aim) { background: #16202A; }
button.bs-c { cursor: pointer; }
.bs-c.ship { background: #C9CED6; border-radius: 0; }
.bs-c.hs { border-radius: 6px 0 0 6px; } .bs-c.he { border-radius: 0 6px 6px 0; } .bs-c.vs { border-radius: 6px 6px 0 0; } .bs-c.ve { border-radius: 0 0 6px 6px; }
.bs-grid.mini .bs-c.hs { border-radius: 3px 0 0 3px; } .bs-grid.mini .bs-c.he { border-radius: 0 3px 3px 0; } .bs-grid.mini .bs-c.vs { border-radius: 3px 3px 0 0; } .bs-grid.mini .bs-c.ve { border-radius: 0 0 3px 3px; }
.bs-c.ship.sel { background: var(--accent-2); }
.bs-c.miss::after { content: ''; position: absolute; left: 50%; top: 50%; width: 22%; height: 22%; transform: translate(-50%, -50%); border-radius: 50%; background: #4A5561; }
.bs-c.hit { background: #3A1518; }
.bs-c.hit::after { content: ''; position: absolute; inset: 24%; border-radius: 50%; background: var(--danger); box-shadow: 0 0 8px rgba(242,102,110,.6); }
.bs-c.ship.hit { background: #C9CED6; }
.bs-c.sunk { background: #8A3036 !important; }
.bs-c.sunk::after { content: ''; position: absolute; inset: 32%; border-radius: 0; box-shadow: none;
  background: linear-gradient(45deg, transparent 40%, #FFB3B8 40%, #FFB3B8 60%, transparent 60%), linear-gradient(-45deg, transparent 40%, #FFB3B8 40%, #FFB3B8 60%, transparent 60%); opacity: .85; }
.bs-c.aim { background: #2A2414; box-shadow: inset 0 0 0 2px var(--accent); }
.bs-c.aim::before { content: ''; position: absolute; left: 50%; top: -2px; bottom: -2px; width: 2px; transform: translateX(-50%); background: var(--accent); opacity: .6; }
.bs-c.aimred { box-shadow: inset 0 0 0 2px var(--danger), 0 0 0 3px rgba(242,102,110,.3); }
.bs-c.ghost { background: rgba(214,180,106,.25); }
.bs-opps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.bs-opp { padding: 10px; display: flex; flex-direction: column; gap: 8px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); text-align: left; color: var(--text); }
.bs-opp.on { border-color: var(--accent); background: #17150F; box-shadow: inset 0 0 0 1px var(--accent); }
.bs-opp.out { opacity: .3; }
.bs-opp .left { font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; margin-left: auto; }
.bs-legend { display: flex; gap: 14px; justify-content: center; font-size: 11px; color: var(--muted); }
.bs-legend span { display: flex; align-items: center; gap: 5px; }
.bs-legend i { width: 10px; height: 10px; border-radius: 3px; display: block; }
.bs-tray { display: flex; flex-wrap: wrap; gap: 10px; padding: 12px; }
.bs-tship { display: flex; gap: 2px; background: none; border: 0; padding: 4px; border-radius: 8px; }
.bs-tship i { width: 20px; height: 20px; background: #C9CED6; display: block; }
.bs-tship i:first-child { border-radius: 6px 0 0 6px; } .bs-tship i:last-child { border-radius: 0 6px 6px 0; }
.bs-tship.sel i { background: var(--accent-2); }
.bs-tship.done i { background: var(--line-2); }
.bs-tship[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--accent); }
.bs-result { text-align: center; padding: 14px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); }
.bs-result .big { font-size: 40px; font-weight: 800; letter-spacing: -.03em; line-height: 1.05; }
.bs-result .hit { color: var(--danger); } .bs-result .miss { color: var(--muted); } .bs-result .sunk { color: var(--accent-2); }
.bs-log .row { min-height: 38px; border-bottom: 1px solid var(--line); }
.bs-log .row:last-child { border-bottom: 0; }
.bs-log .avatar { width: 22px; height: 22px; font-size: 10px; border-radius: 6px; }
.bs-log .res { margin-left: auto; font-weight: 700; font-size: 13px; }
.bs-pills { display: grid; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.bs-pills button { min-height: 42px; border-radius: 9px; background: transparent; border: 0; font-weight: 600; font-size: 14px; color: var(--muted); }
.bs-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.bs-tag { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--line-2); color: var(--muted); }
.bs-tag.gold { border-color: rgba(214,180,106,.45); color: var(--accent-2); }
`;
function injectCss() {
  if (document.getElementById('bs-css')) return;
  const s = document.createElement('style'); s.id = 'bs-css'; s.textContent = CSS; document.head.appendChild(s);
}

// ------------------------------------------------------------
export function mount(ctx) {
  injectCss();
  const { esc, db } = ctx;
  let players = ctx.players;
  let g = null;
  let busy = false;
  let timer = null, timerFor = null;
  let tick = null;

  // lokal: Aufstellen
  let draft = null;          // [ship|null × 6]
  let selShip = 0;           // gewähltes Schiff in der Leiste
  let vertical = 0;
  // lokal: Ziel wählen
  let pickTarget = null;     // Gegner, der in der Auswahl markiert ist
  let flash = null, flashSeen = null, flashTimer = null;

  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-schiffe-settings')); } catch { return null; } })();
  const defaults = { placement: 'manual', secs: 30, ...(saved || {}) };
  if (!SECS.includes(defaults.secs)) defaults.secs = 30;

  // ---------- Hilfen ----------
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const avatar = (p, s = 30) => `<span class="avatar" style="background:${esc(p.color)};width:${s}px;height:${s}px;font-size:${Math.round(s * .45)}px">${esc((p.name || '?')[0])}</span>`;
  const order = () => (g?.order || []).filter((id) => players.some((p) => p.id === id));
  const isOut = (id) => !!g?.out?.[id] || !players.some((p) => p.id === id);
  const alive = () => order().filter((id) => !isOut(id));
  const inGame = (id) => (g?.order || []).includes(id);
  const shipsOf = (id) => g?.fleets?.[id]?.ships || [];
  const shotsOn = (id) => g?.shots?.[id] || {};
  const sunkOf = (id) => g?.sunk?.[id] || [];
  const leftOf = (id) => FLEET.length - sunkOf(id).length;
  const secs = () => g?.settings?.secs || 30;
  const turnLeft = () => Math.max(0, Math.ceil(((g?.turn?.start || 0) + secs() * 1000 - Date.now()) / 1000));

  function shapeClass(ship, x, y) {
    const [sx, sy, len, v] = ship;
    const k = v ? y - sy : x - sx;
    if (v) return k === 0 ? 'vs' : k === len - 1 ? 've' : '';
    return k === 0 ? 'hs' : k === len - 1 ? 'he' : '';
  }

  // Meer zeichnen. opts: { own, ships, aim:[x,y], aimRed, click:'aim'|'place', mini }
  function grid(targetId, opts = {}) {
    const ships = opts.ships || (opts.own ? shipsOf(targetId) : []);
    const shots = targetId ? shotsOn(targetId) : {};
    const sunk = targetId ? sunkOf(targetId) : [];
    const shipAt = {}, sunkAt = {};
    ships.forEach((s, i) => s && cellsOf(s).forEach(([x, y]) => { shipAt[key(x, y)] = [s, i]; }));
    sunk.forEach((s) => cellsOf(s).forEach(([x, y]) => { sunkAt[key(x, y)] = s; }));
    let h = `<div class="bs-grid ${opts.mini ? 'mini' : 'big'}">`;
    if (!opts.mini) { h += '<span></span>'; for (let x = 0; x < N; x++) h += `<span class="lab top">${COLS[x]}</span>`; }
    for (let y = 0; y < N; y++) {
      if (!opts.mini) h += `<span class="lab">${y + 1}</span>`;
      for (let x = 0; x < N; x++) {
        const k = key(x, y);
        let c = 'bs-c';
        const sh = shipAt[k];
        if (sunkAt[k]) c += ' sunk ' + shapeClass(sunkAt[k], x, y);
        else {
          if (sh) { c += ' ship ' + shapeClass(sh[0], x, y); if (opts.sel === sh[1]) c += ' sel'; }
          const s = shots[k];
          if (s) c += s.hit ? ' hit' : ' miss';
        }
        if (opts.aim && opts.aim[0] === x && opts.aim[1] === y) c += opts.aimRed ? ' aimred' : ' aim';
        const can = opts.click === 'place' || (opts.click === 'aim' && !shots[k]);
        h += can ? `<button class="${c}" data-a="${opts.click}" data-x="${x}" data-y="${y}" aria-label="${fieldName(x, y)}"></button>` : `<span class="${c}"></span>`;
      }
    }
    return h + '</div>';
  }

  const legend = `<div class="bs-legend"><span><i style="background:#4A5561;border-radius:50%"></i>Wasser</span><span><i style="background:#F2666E;border-radius:50%"></i>Treffer</span><span><i style="background:#8A3036;width:18px;border-radius:5px"></i>versenkt</span></div>`;

  function ring() {
    const left = turnLeft();
    const el = Math.max(0, Date.now() - (g.turn?.start || Date.now()));
    return `<div class="bs-ring ${left <= 5 ? 'low' : ''}" data-ring><svg viewBox="0 0 74 74"><circle class="tr" cx="37" cy="37" r="32" fill="none" stroke-width="6"/>
      <circle class="pr" cx="37" cy="37" r="32" fill="none" stroke-width="6" style="animation-duration:${secs() * 1000}ms;animation-delay:-${el}ms"/></svg>
      <div class="n"><b data-secs>${left}</b><small>SEK</small></div></div>`;
  }

  function topBar() {
    const act = g.turn?.pid;
    return `<div class="bs-top"><div class="bs-turn">${(g.order || []).map((id) => {
      const p = byId(id);
      return `<div class="t ${id === act ? 'on' : ''} ${isOut(id) ? 'out' : ''}">${avatar(p, 26)}<small>${esc(p.name)}</small></div>`;
    }).join('')}</div>${ring()}</div>`;
  }
  // Schiffe übrig als kleine Balken
  const pips = (id) => {
    const sunkLens = sunkOf(id).map((sh) => sh[2]);
    return `<span class="bs-pips" title="${leftOf(id)} von ${FLEET.length} Schiffen">${FLEET.map((len) => {
      const k = sunkLens.indexOf(len);
      if (k >= 0) sunkLens.splice(k, 1);
      return `<i class="${k >= 0 ? 'dead' : ''}" style="width:${len * 4}px"></i>`;
    }).join('')}</span>`;
  };

  function oppCards(shooter, selected, clickable) {
    const opps = order().filter((id) => id !== shooter);
    const live = opps.filter((id) => !isOut(id));
    const dead = opps.filter((id) => isOut(id));
    return `<div class="bs-opps">${live.map((id) => {
      const p = byId(id);
      const tag = clickable ? 'button' : 'div';
      return `<${tag} class="bs-opp ${id === selected ? 'on' : ''}" ${clickable ? `data-a="pick" data-id="${esc(id)}"` : ''}>
        <span class="row" style="gap:7px">${avatar(p, 22)}<span style="font-weight:600;font-size:14px">${esc(p.name)}${id === ctx.me ? ' (du)' : ''}</span><span class="left">${leftOf(id)}/${FLEET.length}</span></span>
        ${grid(id, { mini: true, own: id === ctx.me && !clickable })}</${tag}>`;
    }).join('')}</div>
    ${dead.map((id) => `<div class="bs-opp out" style="flex-direction:row;align-items:center;padding:8px 12px">${avatar(byId(id), 22)}<span style="font-weight:600;font-size:14px">${esc(byId(id).name)}</span><span class="muted small" style="margin-left:auto">versenkt · raus</span></div>`).join('')}`;
  }

  function myFleetCard() {
    if (!inGame(ctx.me)) return '';
    const hitsTaken = Object.values(shotsOn(ctx.me)).filter((s) => s.hit).length;
    return `<div class="card stack" style="gap:8px;padding:10px">
      <div class="row between"><span class="label">Deine Flotte</span><span class="muted small">${isOut(ctx.me) ? 'versenkt' : `${leftOf(ctx.me)}/${FLEET.length} Schiffe · ${hitsTaken} Treffer kassiert`}</span></div>
      <div style="width:62%;align-self:center">${grid(ctx.me, { own: true, mini: true })}</div></div>`;
  }

  function resultToast() {
    if (!flash) return '';
    const by = byId(flash.by), t = byId(flash.target);
    const cls = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
    const word = flash.skip ? 'Zeit um' : flash.sunk ? 'Versenkt!' : flash.hit ? 'Treffer!' : 'Wasser';
    const sub = flash.skip ? `${esc(by.name)} hat nicht geschossen`
      : flash.sunk ? `${esc(SHIP_NAMES[flash.sunk])} von ${esc(t.name)}${flash.out ? ` – ${esc(t.name)} ist raus` : ''}`
      : `${esc(by.name)} → ${esc(t.name)} · ${fieldName(flash.x, flash.y)}`;
    return `<div class="bs-toast ${cls}"><b>${word}</b><span>${sub}</span>${flash.hit && !flash.skip ? `<span class="again">${esc(by.name)} darf nochmal</span>` : ''}</div>`;
  }
  function resultCard() {
    if (!flash) return '';
    const by = byId(flash.by), t = byId(flash.target);
    const cls = flash.sunk ? 'sunk' : flash.hit ? 'hit' : 'miss';
    const word = flash.sunk ? `Versenkt!` : flash.hit ? 'Treffer!' : flash.skip ? 'Zeit um' : 'Wasser';
    return `<div class="bs-result"><span class="label">${flash.skip ? esc(by.name) + ' hat nicht geschossen' : `${esc(by.name)} → ${esc(t.name)} · ${fieldName(flash.x, flash.y)}`}</span>
      <div class="big ${cls}">${word}</div>
      <span class="muted small">${flash.sunk ? esc(SHIP_NAMES[flash.sunk]) + ' versenkt' + (flash.out ? ` – ${esc(t.name)} ist raus` : '') : flash.hit ? `${esc(by.name)} darf nochmal` : 'Der Nächste ist dran'}</span></div>`;
  }

  function logCard(limit = 4) {
    const entries = Object.values(g.log || {}).sort((a, b) => b.n - a.n).slice(0, limit);
    if (!entries.length) return '';
    return `<div class="card bs-log" style="padding:4px 12px">${entries.map((e) => `<div class="row">${avatar(byId(e.by), 22)}<span style="color:var(--dim)">→</span>${e.skip ? '<span class="muted small">Zeit abgelaufen</span>' : `${avatar(byId(e.target), 22)}<span class="muted small">${fieldName(e.x, e.y)}</span>`}
      <span class="res" style="color:${e.sunk ? 'var(--accent-2)' : e.hit ? 'var(--danger)' : 'var(--muted)'}">${e.skip ? '–' : e.sunk ? 'Versenkt · ' + esc(SHIP_NAMES[e.sunk]) : e.hit ? 'Treffer' : 'Wasser'}</span></div>`).join('')}</div>`;
  }

  // ---------- Haupthandy: Ablauf ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      busy = true;
      db.set(ctx.path, { phase: 'setup', settings: defaults }).finally(() => { busy = false; if (ctx.isHost) hostLogic(); });
      return;
    }
    if (g.phase === 'place') {
      const ps = players.filter((p) => p.online !== false);
      if (ps.length >= 2 && ps.every((p) => g.fleets?.[p.id]?.ready)) startPlay();
      return;
    }
    if (g.phase !== 'play') { clearTimeout(timer); timerFor = null; return; }
    const t = g.turn;
    if (!t) return;
    if (alive().length <= 1) { finish(); return; }
    // Schuss auswerten
    if (g.fire && g.fire.n === t.n && g.fire.by === t.pid) { resolve(g.fire); return; }
    // Spieler am Zug weg oder raus → weiter
    if (isOut(t.pid)) { nextTurn(false, { skip: true, by: t.pid }); return; }
    if (timerFor !== t.n) {
      clearTimeout(timer); timerFor = t.n;
      timer = setTimeout(() => { if (g?.turn?.n === t.n && g.phase === 'play') nextTurn(false, { skip: true, by: t.pid }); },
        Math.max(0, t.start + secs() * 1000 - Date.now()) + 600);
    }
  }

  async function write(update) {
    busy = true;
    try { await db.update(ctx.path, update); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }

  function startGame() {
    const ids = players.map((p) => p.id);
    if (g.settings.placement === 'auto') {
      const fleets = Object.fromEntries(ids.map((id) => [id, { ships: randomFleet(), ready: true }]));
      write({ phase: 'play', fleets, ...firstTurn(ids), shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, winner: null });
    } else {
      write({ phase: 'place', fleets: null, shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, winner: null, order: null, turn: null });
    }
  }
  function firstTurn(ids) {
    const ord = shuffle(ids);
    return { order: ord, turn: { pid: ord[0], start: Date.now(), n: 1 } };
  }
  function startPlay() {
    // Wer noch nicht fertig ist, bekommt eine zufällige Flotte
    const fleets = { ...(g.fleets || {}) };
    for (const p of players) if (!fleets[p.id]?.ready) fleets[p.id] = { ships: randomFleet(), ready: true };
    write({ phase: 'play', fleets, ...firstTurn(players.map((p) => p.id)) });
  }

  function nextTurn(again, logEntry, extra = {}) {
    const t = g.turn;
    const ord = order();
    let pid = t.pid;
    if (!again || isOut(pid)) {
      const live = ord.filter((id) => !isOut(id) && !extra[`out/${id}`]);
      const idx = ord.indexOf(t.pid);
      pid = null;
      for (let i = 1; i <= ord.length; i++) {
        const cand = ord[(idx + i + ord.length) % ord.length];
        if (live.includes(cand)) { pid = cand; break; }
      }
      pid = pid || live[0];
    }
    const n = t.n + 1;
    // Nach einem Treffer bleibt das Ziel beim selben Gegner (man kann aber wechseln)
    const keep = again && pid === t.pid && logEntry?.target && !extra[`out/${logEntry.target}`] && !isOut(logEntry.target);
    const upd = { ...extra, turn: { pid, start: Date.now(), n }, aim: keep ? { target: logEntry.target, n } : null, fire: null };
    if (logEntry) { upd[`log/n${t.n}`] = { ...logEntry, n: t.n }; upd.last = { ...logEntry, n: t.n, t: Date.now() }; }
    write(upd);
  }

  function resolve(f) {
    const { target, x, y } = f;
    const k = key(x, y);
    if (isOut(target) || target === f.by || shotsOn(target)[k]) { write({ fire: null }); return; }
    const ships = shipsOf(target);
    const hitShip = ships.find((s) => cellsOf(s).some(([sx, sy]) => sx === x && sy === y));
    const extra = { [`shots/${target}/${k}`]: { by: f.by, hit: !!hitShip } };
    const entry = { by: f.by, target, x, y, hit: !!hitShip };
    if (hitShip) {
      const shots = { ...shotsOn(target), [k]: { hit: true } };
      if (cellsOf(hitShip).every(([sx, sy]) => shots[key(sx, sy)])) {
        const sunk = [...sunkOf(target), hitShip];
        extra[`sunk/${target}`] = sunk;
        entry.sunk = hitShip[2];
        if (sunk.length >= FLEET.length) { extra[`out/${target}`] = (g.turn.n); entry.out = true; }
      }
    }
    const remaining = alive().filter((id) => !extra[`out/${id}`]);
    if (remaining.length <= 1) {
      write({ ...extra, [`log/n${g.turn.n}`]: { ...entry, n: g.turn.n }, last: { ...entry, n: g.turn.n, t: Date.now() },
        phase: 'final', winner: remaining[0] || f.by, aim: null, fire: null });
      return;
    }
    nextTurn(!!hitShip, entry, extra);
  }

  function finish() { write({ phase: 'final', winner: alive()[0] || null, aim: null, fire: null }); }

  // ---------- Klicks ----------
  async function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const a = el.dataset.a;
    const myTurn = g?.phase === 'play' && g.turn?.pid === ctx.me;
    if (a === 'placement' || a === 'secs') {
      const settings = { ...g.settings, [a]: a === 'secs' ? Number(el.dataset.v) : el.dataset.v };
      try { localStorage.setItem('ps-schiffe-settings', JSON.stringify(settings)); } catch { /* egal */ }
      db.update(ctx.path, { settings });
    }
    if (a === 'start') { el.disabled = true; startGame(); }
    if (a === 'force') { el.disabled = true; startPlay(); }
    // Aufstellen
    if (a === 'tray') {
      const i = Number(el.dataset.i);
      if (draft[i]) { vertical = draft[i][3]; draft[i] = null; }   // gesetztes Schiff wieder aufnehmen
      selShip = i; draw();
    }
    if (a === 'rotate') { vertical = vertical ? 0 : 1; draw(); }
    if (a === 'random') { draft = randomFleet(); selShip = -1; draw(); }
    if (a === 'place') {
      const x = Number(el.dataset.x), y = Number(el.dataset.y);
      const hitIdx = draft.findIndex((s) => s && cellsOf(s).some(([sx, sy]) => sx === x && sy === y));
      if (hitIdx >= 0) {                              // auf ein Schiff getippt → drehen
        const s = draft[hitIdx];
        const turned = [s[0], s[1], s[2], s[3] ? 0 : 1];
        if (fits(draft, turned, hitIdx)) { draft[hitIdx] = turned; }
        else { draft[hitIdx] = null; selShip = hitIdx; vertical = s[3]; }   // passt nicht → aufnehmen
        draw(); return;
      }
      if (selShip < 0 || draft[selShip]) selShip = draft.findIndex((s) => !s);
      if (selShip < 0) return;
      const len = FLEET[selShip];
      // Schiff so setzen, dass es möglichst passt (angetipptes Feld = Anfang, sonst nach links/oben schieben)
      let ship = null;
      for (let back = 0; back < len && !ship; back++) {
        const s = vertical ? [x, y - back, len, 1] : [x - back, y, len, 0];
        if (fits(draft, s)) ship = s;
      }
      if (!ship) { flashMsg('Passt hier nicht – Schiffe dürfen sich nicht berühren.'); return; }
      draft[selShip] = ship;
      selShip = draft.findIndex((s) => !s);
      draw();
    }
    if (a === 'ready' && draft.every(Boolean)) db.set(`${ctx.path}/fleets/${ctx.me}`, { ships: draft, ready: true });
    if (a === 'unready') db.update(`${ctx.path}/fleets/${ctx.me}`, { ready: false });
    // Spielen
    if (a === 'pick' && myTurn) db.set(`${ctx.path}/aim`, { target: el.dataset.id, n: g.turn.n });
    if (a === 'switch' && myTurn) db.set(`${ctx.path}/aim`, { n: g.turn.n, choosing: true });
    if (a === 'aim' && myTurn && g.aim?.target) {
      db.set(`${ctx.path}/aim`, { target: g.aim.target, x: Number(el.dataset.x), y: Number(el.dataset.y), n: g.turn.n });
    }
    if (a === 'fire' && myTurn && g.aim?.target && g.aim.x != null && !g.fire) {
      el.disabled = true;
      db.set(`${ctx.path}/fire`, { by: ctx.me, target: g.aim.target, x: g.aim.x, y: g.aim.y, n: g.turn.n });
    }
    if (a === 'again') write({ phase: 'setup', fleets: null, shots: null, sunk: null, out: null, log: null, last: null, aim: null, fire: null, order: null, turn: null, winner: null });
    if (a === 'end') ctx.endGame();
  }

  let msgTimer = null, msg = '';
  function flashMsg(t) { msg = t; draw(); clearTimeout(msgTimer); msgTimer = setTimeout(() => { msg = ''; draw(); }, 2200); }

  // ---------- Ansichten ----------
  function draw() {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    // Ergebnis eines neuen Schusses kurz groß zeigen
    if (g.last && g.last.n !== flashSeen) {
      flashSeen = g.last.n;
      if (Date.now() - (g.last.t || 0) < RESULT_MS + 3000) {
        flash = g.last; clearTimeout(flashTimer);
        flashTimer = setTimeout(() => { flash = null; draw(); }, RESULT_MS);
      }
    }
    ctx.root.innerHTML = { setup: viewSetup, place: viewPlace, play: viewPlay, final: viewFinal }[g.phase]();
  }

  function rules() {
    return `<div class="card stack" style="gap:8px"><span class="label">So geht’s</span>
      <span class="small" style="line-height:1.45">Jeder hat eine Flotte: 1× Schlachtschiff (5), 1× Kreuzer (4), 2× Zerstörer (3), 2× U-Boot (2).
      Reihum wählt der Spieler am Zug einen Gegner und ein Feld. <b>Solange du triffst, darfst du weiterschießen</b> – auf denselben oder einen anderen Gegner.
      Alle sehen live mit, auf wen gezielt wird. Wer keine Schiffe mehr hat, ist raus – die letzte Flotte gewinnt.</span></div>`;
  }

  function viewSetup() {
    const s = g.settings;
    if (!ctx.isHost) {
      return `<div class="grow"></div><div class="stack" style="align-items:center;text-align:center;gap:10px">
        <h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p>
        <div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules()}`;
    }
    const n = players.length;
    return `<h1>Schiffe versenken</h1>${rules()}
      <div class="stack"><span class="label">Schiffe aufstellen</span>
        <div class="bs-pills" style="grid-template-columns:1fr 1fr">
          <button data-a="placement" data-v="manual" aria-pressed="${s.placement !== 'auto'}">Selbst platzieren</button>
          <button data-a="placement" data-v="auto" aria-pressed="${s.placement === 'auto'}">Automatisch</button></div></div>
      <div class="stack"><span class="label">Zeit pro Zug</span>
        <div class="bs-pills" style="grid-template-columns:repeat(6,1fr)">${SECS.map((v) => `<button data-a="secs" data-v="${v}" aria-pressed="${s.secs === v}">${v} s</button>`).join('')}</div></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${n >= 2 && n <= 6 ? '' : 'disabled'}>${n < 2 ? 'Mindestens 2 Spieler' : n > 6 ? 'Höchstens 6 Spieler' : 'Spiel starten'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function viewPlace() {
    const mine = g.fleets?.[ctx.me];
    const readyList = `<div class="card players">${players.map((p) => `<div class="player">${avatar(p, 24)}<span class="nm">${esc(p.name)}${p.id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}</span>
      ${g.fleets?.[p.id]?.ready ? '<span class="bs-tag gold">Bereit</span>' : '<span class="muted small">stellt auf …</span>'}</div>`).join('')}</div>`;
    let html = '';
    if (ctx.isPlayer && !mine?.ready) {
      if (!draft) { draft = mine?.ships ? [...mine.ships] : FLEET.map(() => null); selShip = draft.findIndex((s) => !s); }
      const placed = draft.filter(Boolean).length;
      html += `<div class="row between"><span class="label">Flotte aufstellen</span><span class="bs-tag">${placed} / ${FLEET.length} gesetzt</span></div>
        <p class="muted small" style="margin:0">Schiff unten wählen, dann aufs Feld tippen. Tippen auf ein Schiff dreht es. Schiffe dürfen sich nicht berühren.</p>
        ${grid(null, { ships: draft, click: 'place', sel: selShip >= 0 ? -1 : -1 })}
        <div class="card bs-tray">${FLEET.map((len, i) => `<button class="bs-tship ${draft[i] ? 'done' : ''} ${i === selShip ? 'sel' : ''}" data-a="tray" data-i="${i}" aria-pressed="${i === selShip}" aria-label="${SHIP_NAMES[len]} (${len})">${'<i></i>'.repeat(len)}</button>`).join('')}</div>
        <p class="small" style="margin:0;min-height:18px;color:var(--danger);text-align:center">${esc(msg)}</p>
        <div class="row" style="gap:8px"><button class="btn secondary" data-a="rotate">↻ ${vertical ? 'Senkrecht' : 'Waagerecht'}</button><button class="btn secondary" data-a="random">Zufällig</button></div>
        <button class="btn" data-a="ready" ${placed === FLEET.length ? '' : 'disabled'}>Bereit</button>`;
    } else if (ctx.isPlayer) {
      draft = null;
      html += `<div class="row between"><span class="label">Flotte aufstellen</span><span class="bs-tag gold">Bereit ✓</span></div>
        <p class="muted" style="margin:0">Deine Flotte steht. Warte auf die anderen …</p>
        ${grid(ctx.me, { own: true })}${readyList}
        <button class="btn secondary" data-a="unready">Neu aufstellen</button>`;
    } else {
      html += `<h1>Flotten werden aufgestellt</h1>${readyList}<div class="grow"></div>`;
    }
    if (ctx.isHost) html += `<button class="btn secondary" data-a="force">Rest automatisch aufstellen und los</button>`;
    return html;
  }

  function bigSea(id, opts = {}) {
    return `<div class="bs-sea">${grid(id, opts)}</div>`;
  }

  function lastLine() {
    const e = Object.values(g.log || {}).sort((a, b) => b.n - a.n)[0];
    if (!e) return '';
    const txt = e.skip ? 'Zeit abgelaufen' : e.sunk ? `Versenkt · ${esc(SHIP_NAMES[e.sunk])}` : e.hit ? 'Treffer' : 'Wasser';
    return `<div class="bs-last"><span class="label">Letzter Schuss</span>${avatar(byId(e.by), 20)}${e.skip ? '' : `<span style="color:var(--dim)">→</span>${avatar(byId(e.target), 20)}<span class="muted small">${fieldName(e.x, e.y)}</span>`}
      <span class="res" style="color:${e.sunk ? 'var(--accent-2)' : e.hit ? 'var(--danger)' : 'var(--muted)'}">${txt}</span></div>`;
  }

  function viewPlay() {
    const t = g.turn;
    const shooter = byId(t.pid);
    const myTurn = t.pid === ctx.me;
    const aim = g.aim && g.aim.n === t.n ? g.aim : null;
    const target = aim && !aim.choosing && aim.target && !isOut(aim.target) ? aim.target : null;
    const field = target && aim.x != null ? fieldName(aim.x, aim.y) : null;
    let html = topBar() + resultToast();

    // ---------- Ich bin dran ----------
    if (myTurn) {
      const again = g.last && g.last.by === ctx.me && g.last.hit && g.last.n === t.n - 1;
      if (!target) {
        html += `<div class="bs-title"><b>Du bist dran</b><span>${again ? 'Treffer! Du darfst nochmal – auf wen?' : 'Tippe auf den Gegner, auf den du schießen willst'}</span></div>`;
        html += `<div class="bs-opps">${order().filter((id) => id !== ctx.me && !isOut(id)).map((id) => {
          const p = byId(id);
          return `<button class="bs-opp" data-a="pick" data-id="${esc(id)}">
            <span class="row" style="gap:7px">${avatar(p, 24)}<span class="nm">${esc(p.name)}</span></span>
            ${grid(id, { mini: true })}<span class="row between" style="width:100%">${pips(id)}<span class="left">${leftOf(id)}/${FLEET.length}</span></span></button>`;
        }).join('')}</div>`;
        return html;
      }
      const tp = byId(target);
      html += `<div class="bs-title"><b>${again ? 'Treffer! Nochmal' : 'Du bist dran'}</b><span>${field ? `Ziel: ${field} – jetzt Feuer` : 'Tippe auf ein Feld im Meer'}</span></div>
        <div class="bs-target">${avatar(tp, 26)}<span class="stack" style="gap:2px"><b>${esc(tp.name)}</b>${pips(target)}</span>
          <button class="bs-switch" data-a="switch">Gegner wechseln</button></div>
        ${bigSea(target, { click: 'aim', aim: aim.x != null ? [aim.x, aim.y] : null })}
        <button class="btn" data-a="fire" ${field && !g.fire ? '' : 'disabled'}>${field ? 'Feuer auf ' + field : 'Feld wählen'}</button>`;
      return html;
    }

    // ---------- Jemand anderes ist dran ----------
    const onMe = target === ctx.me;
    const amAlive = inGame(ctx.me) && !isOut(ctx.me);
    const t1 = target ? (onMe ? `${esc(shooter.name)} zielt auf dich!` : `${esc(shooter.name)} zielt auf ${esc(byId(target).name)}`) : `${esc(shooter.name)} ist dran`;
    const t2 = target ? (field ? `Feld ${field}` : 'sucht ein Feld aus …') : 'wählt gerade einen Gegner …';
    html += `<div class="bs-banner ${onMe ? 'red' : ''}">${avatar(shooter, 36)}<div class="stack" style="gap:2px"><span class="t1">${t1}</span><span class="t2">${t2}</span></div></div>`;
    if (target) {
      const tp = byId(target);
      html += `<div class="bs-target">${avatar(tp, 26)}<span class="stack" style="gap:2px"><b>${onMe ? 'Deine Flotte' : esc(tp.name)}</b>${pips(target)}</span></div>
        ${bigSea(target, { own: onMe, aim: aim.x != null ? [aim.x, aim.y] : null, aimRed: onMe })}`;
      if (amAlive && !onMe) html += `<div class="bs-me">Deine Flotte: <b>${leftOf(ctx.me)}/${FLEET.length}</b> Schiffe ${pips(ctx.me)}</div>`;
    } else if (amAlive) {
      html += `<div class="bs-target">${avatar(byId(ctx.me), 26)}<span class="stack" style="gap:2px"><b>Deine Flotte</b>${pips(ctx.me)}</span></div>${bigSea(ctx.me, { own: true })}`;
    } else {
      if (inGame(ctx.me)) html += `<p class="muted small" style="margin:0;text-align:center">Deine Flotte ist versenkt – du schaust weiter zu.</p>`;
      html += `<div class="card players">${order().map((id) => `<div class="player ${isOut(id) ? 'off' : ''}">${avatar(byId(id), 26)}<span class="nm">${esc(byId(id).name)}</span>${isOut(id) ? '<span class="muted small">raus</span>' : pips(id)}</div>`).join('')}</div>`;
    }
    html += lastLine();
    return html;
  }

  function stats() {
    const st = {};
    for (const id of g.order || []) st[id] = { shots: 0, hits: 0, sunk: 0 };
    for (const [tid, cells] of Object.entries(g.shots || {})) {
      for (const s of Object.values(cells)) { if (!st[s.by]) continue; st[s.by].shots++; if (s.hit) st[s.by].hits++; }
      void tid;
    }
    for (const e of Object.values(g.log || {})) if (e.sunk && st[e.by]) st[e.by].sunk++;
    return st;
  }

  function viewFinal() {
    const st = stats();
    const ids = g.order || [];
    const ranked = [...ids].sort((a, b) => {
      const oa = g.out?.[a] || Infinity, ob = g.out?.[b] || Infinity;
      return ob - oa;
    });
    const w = g.winner ? byId(g.winner) : null;
    let html = `<span class="label">Endstand</span>
      <div class="stack" style="align-items:center;text-align:center;gap:8px">
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg>
        <h1>${w ? esc(w.name) + ' gewinnt!' : 'Spiel vorbei'}</h1>
        <p class="muted" style="margin:0">Letzte Flotte auf dem Wasser · ${Math.max(0, (g.turn?.n || 1) - 1)} Schüsse</p></div>
      <div class="card players">${ranked.map((id, i) => {
        const p = byId(id), s = st[id] || { shots: 0, hits: 0, sunk: 0 };
        const q = s.shots ? Math.round((s.hits / s.shots) * 100) : 0;
        return `<div class="player"><span style="width:18px;text-align:right;font-weight:600;color:${i === 0 ? 'var(--accent)' : 'var(--dim)'}">${i + 1}.</span>${avatar(p, 28)}
          <span class="nm">${esc(p.name)}${id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}<br><span class="muted small">${g.out?.[id] ? 'raus' : `${leftOf(id)} Schiffe übrig`} · ${s.sunk} versenkt</span></span>
          <span class="muted small" style="text-align:right">${s.hits} Treffer<br>${q} %</span></div>`;
      }).join('')}</div><div class="grow"></div>`;
    if (ctx.isHost) html += `<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    else html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>`;
    return html;
  }

  // Sekunden
  tick = setInterval(() => {
    if (g?.phase !== 'play') return;
    const left = turnLeft();
    ctx.root.querySelectorAll('[data-secs]').forEach((el) => { el.textContent = left; });
    ctx.root.querySelectorAll('[data-ring]').forEach((el) => el.classList.toggle('low', left <= 5));
  }, 500);

  // ---------- Start ----------
  ctx.root.addEventListener('click', onClick);
  const stop = db.listen(ctx.path, (v) => {
    const prevTurn = g?.turn?.n;
    g = v;
    if (g?.turn?.n !== prevTurn) pickTarget = null;
    if (g?.phase !== 'place') draft = null;
    if (ctx.isHost) hostLogic();
    draw();
  });

  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(); },
    unmount() {
      stop(); clearTimeout(timer); clearInterval(tick); clearTimeout(flashTimer); clearTimeout(msgTimer);
      ctx.root.removeEventListener('click', onClick);
    }
  };
}
