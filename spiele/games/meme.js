// ------------------------------------------------------------
// MEME-DUELL
// Jeder bekommt ein Bild oder GIF und beschriftet es: Textfelder frei aufziehen, Schrift passt sich an.
// Modi: Normal (jeder ein Zufallsbild), Themen (mit Vorgabe), Gleiches Meme (alle dasselbe Bild),
//       Entspannt (keine Punkte, Memes werden nur gezeigt).
// Danach werden alle Memes nacheinander gezeigt, alle stimmen ab:
// gut = 2 Punkte, neutral = 1, schlecht = 0 (für das eigene Meme stimmt man nicht).
//
// Einstellbar (Haupthandy): Runden, Zeit zum Beschriften, Zeit zum Abstimmen je Meme,
// wie oft man sein Bild wechseln darf, Meme-Pakete (wie Playlists beim P-Quiz).
// Eigene Pakete: jeder kann Bilder vom Handy hochladen.
//
// Ablauf (gameData.phase): setup → caption → vote → results → caption … → final
// ------------------------------------------------------------
import { PACKS, TEST_IMAGES } from './meme-packs.js';
import { GIPHY_KEY, DEMO } from '../js/config.js';

// Spielmodi
const MODES = {
  normal:    { label: 'Normal',       desc: 'Jeder bekommt ein zufälliges Bild', color: '#E0703A',
    icon: '<path d="M4 7h3l10 10h3M4 17h3l10-10h3M17 4l3 3-3 3M17 14l3 3-3 3"/>' },
  themen:    { label: 'Themen',       desc: 'Memes zu einem vorgegebenen Thema', color: '#B04FD8',
    icon: '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4z"/><path d="M8 9h6M8 12h4"/>' },
  gleich:    { label: 'Gleiches Meme', desc: 'Alle beschriften dasselbe Bild', color: '#3FAE5A',
    icon: '<rect x="4" y="6" width="16" height="5" rx="1.5"/><rect x="4" y="13" width="16" height="5" rx="1.5"/>' },
  entspannt: { label: 'Entspannt',    desc: 'Keine Punkte, einfach Memes machen', color: '#D6A23A',
    icon: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 10.5q1-1 2 0M13.5 10.5q1-1 2 0M8.5 14.5q3.5 3 7 0"/>' }
};

// Themen für den Modus „Themen“ (beliebig erweiterbar)
const TOPICS = ['Montagmorgen', 'Wenn der Wecker klingelt', 'Im Büro', 'Die Weihnachtsfeier', 'Mein Chef', 'Diät ab morgen', 'Endlich Urlaub',
  'Beim Zahnarzt', 'Fußball', 'Die Schwiegereltern', 'Der Familien-Gruppenchat', 'Online-Shopping', 'Die Steuererklärung', 'Der erste Schnee',
  'Sonntag mit Kater', 'Deutsche Bahn', 'Fitnessstudio im Januar', 'Elternabend', 'Das WLAN ist weg', 'Akku bei 1 %', 'Grillabend', 'Homeoffice',
  'Teambesprechung', 'Neujahrsvorsätze', 'Kochen nach Rezept', 'IKEA-Möbel aufbauen', 'Mittagspause', 'Freitagnachmittag', 'Prüfungsstress',
  'Das erste Date', 'Haustiere', 'Die Nachbarn', 'Parkplatzsuche', 'Der Wetterbericht', 'Wenn das Essen endlich kommt', 'Ausschlafen',
  'Wäsche waschen', 'Spülmaschine ausräumen', 'Excel-Tabellen', 'Passwort vergessen', 'Ein Update wird installiert', 'Zu spät kommen',
  'Feierabend', 'Der erste Kaffee', 'Plötzlich Besuch', 'Beim Friseur', 'Sprachnachrichten', 'Karaoke', 'Oktoberfest', 'Kirchweih',
  'Weihnachtsgeschenke kaufen', 'Silvester', 'Der Junggesellenabschied', 'Hochzeitsgäste', 'Autofahren mit Navi', 'Der Drucker streikt',
  'Kantine', 'Wenn die Mama anruft', 'Sport im Fernsehen', 'Schnäppchenjagd'];

// Schieberegler: [min, max, Schritt]
const RANGES = {
  rounds:   { min: 1,  max: 20,  step: 1, label: 'Runden',                  fmt: (v) => `${v}` },
  capSecs:  { min: 10, max: 120, step: 5, label: 'Zeit zum Beschriften',    fmt: (v) => `${v} s` },
  voteSecs: { min: 5,  max: 60,  step: 1, label: 'Zeit zum Abstimmen je Meme', fmt: (v) => `${v} s` },
  rerolls:  { min: 0,  max: 15,  step: 1, label: 'Bild wechseln erlaubt',   fmt: (v) => (v === 0 ? 'nie' : `${v}×`) }
};
const clampSetting = (k, v) => { const r = RANGES[k]; return Math.min(r.max, Math.max(r.min, Math.round(Number(v) || r.min))); };
const POINTS = { 2: 'gut', 1: 'neutral', 0: 'schlecht' };
const MAX_UPLOAD_PX = 900;

// ---------- Aussehen ----------
const CSS = `
.mm-frame { position: relative; display: table; max-width: 100%; margin: 0 auto; border-radius: 10px; overflow: hidden; background: #000; }
.mm-frame img { display: block; max-width: 100%; max-height: 44vh; min-width: min(100%, 280px); object-fit: contain; }
.mm-frame.small img { max-height: 120px; min-height: 60px; min-width: 80px; }
.mm-frame .bx { position: absolute; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.mm-frame .bt { width: 100%; text-align: center; color: #fff; text-transform: uppercase; overflow-wrap: normal; word-break: normal;
  font-family: Impact, 'Anton', 'Arial Narrow Bold', sans-serif; font-weight: 400; line-height: 1.05; letter-spacing: .01em; font-size: 20px;
  text-shadow: -.06em -.06em 0 #000, .06em -.06em 0 #000, -.06em .06em 0 #000, .06em .06em 0 #000, 0 .06em 0 #000, 0 -.06em 0 #000, .06em 0 0 #000, -.06em 0 0 #000; }
/* Editor: Textfelder zeichnen, verschieben, Größe ändern */
.mm-edit { touch-action: none; user-select: none; -webkit-user-select: none; cursor: crosshair; }
.mm-edit .bx { outline: 1.5px dashed rgba(255,255,255,.75); outline-offset: -1px; cursor: move; overflow: visible; }
.mm-edit .bx.sel { outline: 2px solid var(--accent); }
.mm-edit .bx .ph-t { color: rgba(255,255,255,.65); font-family: var(--body); text-transform: none; text-shadow: none; font-size: 12px; font-weight: 600; letter-spacing: 0; }
.mm-edit .hd { position: absolute; width: 22px; height: 22px; border-radius: 50%; background: var(--accent); border: 2px solid #0B0A08; right: -11px; bottom: -11px; cursor: nwse-resize; display: none; }
.mm-edit .del { position: absolute; width: 24px; height: 24px; border-radius: 50%; background: #F2666E; color: #fff; border: 2px solid #0B0A08; right: -12px; top: -12px; font-size: 12px; line-height: 1; display: none; align-items: center; justify-content: center; padding: 0; }
.mm-edit .bx.sel .hd { display: block; } .mm-edit .bx.sel .del { display: flex; }
.mm-edit .nb { position: absolute; left: 3px; top: 2px; font: 700 10px var(--body), sans-serif; color: #0B0A08; background: rgba(255,255,255,.85); border-radius: 4px; padding: 0 4px; text-shadow: none; }
.mm-edit .bx.sel .nb { background: var(--accent); }
.mm-frame .ph { width: 240px; height: 180px; display: flex; align-items: center; justify-content: center; color: var(--muted); font-size: 13px; }
.mm-time { height: 6px; border-radius: 3px; background: var(--surface-hi); overflow: hidden; }
.mm-time span { display: block; height: 100%; background: var(--accent); transform-origin: left; animation: mm-shrink linear forwards; }
@keyframes mm-shrink { from { transform: scaleX(1); } to { transform: scaleX(0); } }
.mm-range { display: flex; flex-direction: column; gap: 6px; }
.mm-range .top { display: flex; justify-content: space-between; align-items: baseline; }
.mm-range output { font-weight: 700; font-size: 16px; font-variant-numeric: tabular-nums; }
.mm-range input { width: 100%; accent-color: var(--accent); height: 28px; }
.mm-modes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.mm-mode { min-height: 104px; border-radius: 14px; border: 1px solid var(--line); background: var(--surface); padding: 12px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; text-align: left; color: var(--text); }
.mm-mode svg { width: 30px; height: 30px; padding: 5px; border-radius: 9px; color: #0B0A08; }
.mm-mode b { font-size: 15px; } .mm-mode span { font-size: 12px; color: var(--muted); line-height: 1.3; }
.mm-mode[aria-pressed="true"] { border-color: var(--accent); background: var(--sel); box-shadow: inset 0 0 0 1px var(--accent); }
.mm-topic { text-align: center; padding: 10px 14px; border-radius: 12px; background: var(--sel); border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); }
.mm-topic small { display: block; font-size: 10px; font-weight: 600; color: var(--muted); }
.mm-topic b { font-size: 19px; letter-spacing: -.01em; color: var(--accent-2); }
.mm-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.mm-gallery figure { margin: 0; display: flex; flex-direction: column; gap: 6px; align-items: center; }
.mm-gallery figcaption { font-size: 12px; color: var(--muted); }
.mm-pills { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-pills button { min-height: 40px; padding: 0 14px; border-radius: 10px; background: var(--surface); border: 1px solid var(--line); font-weight: 600; font-size: 14px; color: var(--muted); }
.mm-pills button[aria-pressed="true"] { border-color: var(--accent); color: var(--text); background: var(--sel); }
.mm-pills button:disabled { opacity: .35; }
.mm-packs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
.mm-pack { min-height: 54px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); padding: 8px 12px; text-align: left; display: flex; flex-direction: column; gap: 2px; color: var(--text); }
.mm-pack b { font-size: 14px; } .mm-pack span { font-size: 11px; color: var(--muted); }
.mm-pack[aria-pressed="true"] { border-color: var(--accent); background: var(--sel); box-shadow: inset 0 0 0 1px var(--accent); }
.mm-pack:disabled { opacity: .35; }
.mm-votes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.mm-vote { min-height: 64px; border-radius: 14px; border: 1px solid var(--line-2); background: var(--surface); font-weight: 700; font-size: 15px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: var(--text); }
.mm-vote svg { width: 24px; height: 24px; }
.mm-vote.g[aria-pressed="true"] { background: rgba(91,214,154,.16); border-color: var(--ok); color: var(--ok); }
.mm-vote.n[aria-pressed="true"] { background: var(--surface-hi); border-color: var(--text); }
.mm-vote.s[aria-pressed="true"] { background: rgba(242,102,110,.14); border-color: var(--danger); color: var(--danger); }
.mm-res { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line); }
.mm-res:last-child { border-bottom: 0; }
.mm-res .pts { margin-left: auto; font-weight: 800; font-size: 20px; font-variant-numeric: tabular-nums; }
.mm-thumbs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
.mm-thumb { position: relative; aspect-ratio: 1; border-radius: 10px; overflow: hidden; background: var(--surface-hi); }
.mm-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mm-thumb .x { position: absolute; top: 4px; right: 4px; width: 30px; height: 30px; border-radius: 8px; border: 0; background: rgba(0,0,0,.72); color: #fff; }
.mm-thumb .who { position: absolute; left: 4px; bottom: 4px; max-width: calc(100% - 8px); font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 5px; background: rgba(0,0,0,.65); color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-thumb.ask img { opacity: .35; }
.mm-thumb .sure { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 6px; }
.mm-thumb .sure button { width: 100%; min-height: 32px; border-radius: 8px; border: 0; font-weight: 700; font-size: 12px; }
.mm-thumb .sure .yes { background: var(--danger); color: #fff; } .mm-thumb .sure .no { background: rgba(255,255,255,.85); color: #0B0A08; }
.mm-file { position: relative; overflow: hidden; }
.mm-file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.mm-tag { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 6px; border: 1px solid var(--line-2); color: var(--muted); }
.mm-tag.gold { border-color: color-mix(in srgb, var(--accent) 45%, transparent); color: var(--accent-2); }
`;
function injectCss() {
  if (document.getElementById('mm-css')) return;
  const f = document.createElement('link'); f.rel = 'stylesheet';
  f.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.appendChild(f);
  const s = document.createElement('style'); s.id = 'mm-css'; s.textContent = CSS; document.head.appendChild(s);
}

const ICON = {
  g: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-8a2.5 2.5 0 0 1 3 3l-1 4h5.5a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 17.2 20H7"/></svg>',
  n: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 15h8M9 9.5h.01M15 9.5h.01"/></svg>',
  s: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9zM17 13l-4 8a2.5 2.5 0 0 1-3-3l1-4H5.5a2 2 0 0 1-2-2.4l1.3-6A2 2 0 0 1 6.8 4H17"/></svg>'
};

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sameRef = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Bild verkleinern (spart Platz in der Datenbank); GIFs bleiben wie sie sind
function readImage(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('Datei nicht lesbar'));
    fr.onload = () => {
      const url = fr.result;
      if (file.type === 'image/gif') {
        if (file.size > 2.5e6) reject(new Error('GIF zu groß (max. 2,5 MB)')); else resolve(url);
        return;
      }
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, MAX_UPLOAD_PX / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Kein Bild'));
      img.src = url;
    };
    fr.readAsDataURL(file);
  });
}

// ------------------------------------------------------------
export function mount(ctx) {
  injectCss();
  const { esc, db } = ctx;
  let players = ctx.players;
  let g = null;
  let busy = false;
  let timer = null, timerFor = null, tick = null;
  let lastHtml = '';
  let view = 'game';              // 'game' | 'packs'
  let ownPacks = {};              // eigene Pakete { id: {name, n} }
  let openPack = null;            // im Paket-Verwalter geöffnet
  let packIdx = {};               // Bild-IDs des geöffneten Pakets
  let uploadMsg = '';
  let allowUpload = false;          // dürfen Spieler hochladen? (stellt das Haupthandy ein, bleibt gespeichert)
  let confirmDel = null;            // Bild, das gerade zum Löschen angetippt wurde
  const canUpload = () => ctx.isHost || allowUpload;
  const canDelete = (info) => ctx.isHost || (info?.uid && info.uid === ctx.me);
  let startErr = '';
  const imgCache = new Map();     // eigene Bilder: "pack/id" → dataURL
  let writeTimer = null;

  const saved = (() => { try { return JSON.parse(localStorage.getItem('ps-meme-settings')); } catch { return null; } })();
  const defaults = { mode: 'normal', rounds: 3, capSecs: 90, voteSecs: 15, rerolls: 2, packs: DEMO ? ['test'] : ['klassiker'], ...(saved || {}) };
  if (!MODES[defaults.mode]) defaults.mode = 'normal';
  for (const k of Object.keys(RANGES)) defaults[k] = clampSetting(k, defaults[k]);

  const mode = () => (MODES[g?.settings?.mode] ? g.settings.mode : 'normal');
  const relaxed = () => mode() === 'entspannt';
  const byId = (id) => players.find((p) => p.id === id) || { id, name: '?', color: '#5C5C64' };
  const avatar = (p, s = 28) => `<span class="avatar" style="background:${esc(p.color)};width:${s}px;height:${s}px;font-size:${Math.round(s * .45)}px">${esc((p.name || '?')[0])}</span>`;
  const subsOf = (r = g?.round) => g?.subs?.[`r${r}`] || {};
  const votesOf = (r = g?.round) => g?.votes?.[`r${r}`] || {};
  // Textfelder: {x, y, w, h, t} – Position und Größe relativ zum Bild (0…1)
  const DEFAULT_BOXES = () => [{ x: 0.04, y: 0.03, w: 0.92, h: 0.22, t: '' }, { x: 0.04, y: 0.75, w: 0.92, h: 0.22, t: '' }];
  // Am Anfang gibt es keine Felder – jeder zieht sie selbst auf
  const boxesOf = (s) => (Array.isArray(s?.boxes) ? s.boxes.filter(Boolean)
    : (s?.top || s?.bot) ? [{ ...DEFAULT_BOXES()[0], t: s.top || '' }, { ...DEFAULT_BOXES()[1], t: s.bot || '' }] : []);
  const hasText = (s) => boxesOf(s).some((b) => (b.t || '').trim());
  const MAX_BOXES = 6;
  let edit = null;                 // lokal beim Beschriften: { round, boxes, sel }
  const capLeft = () => Math.max(0, Math.ceil((g.capStart + g.settings.capSecs * 1000 - Date.now()) / 1000));
  const voteLeft = () => Math.max(0, Math.ceil((g.voteStart + g.settings.voteSecs * 1000 - Date.now()) / 1000));

  // ---------- Bilder ----------
  function srcOf(ref) {
    if (!ref) return '';
    if (ref.t === 'url') return ref.u;
    if (ref.t === 'test') return TEST_IMAGES[ref.i % TEST_IMAGES.length];
    if (ref.t === 'own') return imgCache.get(`${ref.p}/${ref.id}`) || '';
    return '';
  }
  const pct = (v) => `${(Math.max(0, Math.min(1, v)) * 100).toFixed(2)}%`;
  function meme(ref, boxes, { small = false, editor = false } = {}) {
    const src = srcOf(ref);
    const own = ref?.t === 'own' ? `${ref.p}/${ref.id}` : '';
    const list = (boxes || []).filter((b) => editor || (b.t || '').trim());
    return `<div class="mm-frame ${small ? 'small' : ''} ${editor ? 'mm-edit' : ''}" ${editor ? 'data-editor' : ''} ${own && !src ? `data-own="${esc(own)}"` : ''}>
      ${src ? `<img src="${esc(src)}" alt="Meme-Bild" draggable="false">` : '<div class="ph">Bild lädt …</div>'}
      ${list.map((b, i) => `<div class="bx ${editor && edit?.sel === i ? 'sel' : ''}" data-bx="${i}" style="left:${pct(b.x)};top:${pct(b.y)};width:${pct(b.w)};height:${pct(b.h)}">
        <span class="bt">${(b.t || '').trim() ? esc(b.t) : editor ? `<span class="ph-t">Feld ${i + 1}</span>` : ''}</span>
        ${editor ? `<span class="nb">${i + 1}</span><span class="hd" data-hd="${i}"></span><button class="del" data-del="${i}" aria-label="Feld ${i + 1} löschen">✕</button>` : ''}</div>`).join('')}</div>`;
  }

  // Schriftgröße so wählen, dass der Text genau ins Feld passt
  function fitAll(root = ctx.root) {
    root.querySelectorAll('.mm-frame .bx').forEach((bx) => {
      const t = bx.querySelector('.bt');
      if (!t || t.querySelector('.ph-t')) return;
      const H = bx.clientHeight, W = bx.clientWidth;
      if (!H || !W) return;
      let lo = 5, hi = Math.max(6, Math.min(H, 160));
      while (hi - lo > 0.5) {
        const mid = (lo + hi) / 2;
        t.style.fontSize = mid + 'px';
        if (t.scrollHeight <= H + 1 && t.scrollWidth <= W + 1) lo = mid; else hi = mid;
      }
      t.style.fontSize = lo + 'px';
    });
  }
  async function fillOwn() {
    for (const el of ctx.root.querySelectorAll('[data-own]')) {
      const k = el.dataset.own;
      if (!imgCache.has(k)) {
        const [p, id] = k.split('/');
        try { const v = await db.get(`memes/img/${p}/${id}`); if (v?.d) imgCache.set(k, v.d); } catch { /* egal */ }
      }
      const d = imgCache.get(k);
      if (d && el.isConnected) { el.removeAttribute('data-own'); const ph = el.querySelector('.ph'); if (ph) ph.outerHTML = `<img src="${esc(d)}" alt="Meme-Bild">`; }
    }
    for (const el of ctx.root.querySelectorAll('[data-thumb]')) {
      const k = el.dataset.thumb;
      if (!imgCache.has(k)) {
        const [p, id] = k.split('/');
        try { const v = await db.get(`memes/img/${p}/${id}`); if (v?.d) imgCache.set(k, v.d); } catch { /* egal */ }
      }
      const d = imgCache.get(k);
      if (d && el.isConnected && !el.querySelector('img')) el.insertAdjacentHTML('afterbegin', `<img src="${esc(d)}" alt="">`);
    }
  }

  async function buildPool(packIds) {
    const pool = [];
    for (const id of packIds) {
      const pk = PACKS.find((p) => p.id === id);
      try {
        if (pk?.src === 'test') TEST_IMAGES.forEach((_, i) => pool.push({ t: 'test', i }));
        else if (pk?.src === 'imgflip') {
          const r = await (await fetch('https://api.imgflip.com/get_memes')).json();
          (r?.data?.memes || []).forEach((m) => pool.push({ t: 'url', u: m.url }));
        } else if (pk?.src === 'giphy' && GIPHY_KEY) {
          const u = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY_KEY)}&q=${encodeURIComponent(pk.q)}&limit=50&rating=pg-13&lang=de`;
          const r = await (await fetch(u)).json();
          (r?.data || []).forEach((gif) => { const url = gif.images?.downsized_medium?.url || gif.images?.fixed_height?.url; if (url) pool.push({ t: 'url', u: url }); });
        } else if (!pk) {
          const idx = await db.get(`memes/idx/${id}`);
          Object.keys(idx || {}).forEach((imgId) => pool.push({ t: 'own', p: id, id: imgId }));
        }
      } catch (e) { console.warn('Paket nicht ladbar', id, e); }
    }
    return shuffle(pool).slice(0, 400);
  }

  // ---------- Haupthandy ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      busy = true;
      db.set(ctx.path, { phase: 'setup', settings: defaults }).finally(() => { busy = false; if (ctx.isHost) hostLogic(); });
      return;
    }
    const present = players.filter((p) => p.online !== false);
    if (g.phase === 'caption') {
      const key = `c${g.round}`;
      if (timerFor !== key) {
        clearTimeout(timer); timerFor = key;
        timer = setTimeout(toVote, Math.max(0, g.capStart + g.settings.capSecs * 1000 - Date.now()) + 900);
      }
      const subs = subsOf();
      if (present.length && present.every((p) => subs[p.id]?.done)) toVote();
    } else if (g.phase === 'vote') {
      const key = `v${g.round}-${g.idx}`;
      if (timerFor !== key) {
        clearTimeout(timer); timerFor = key;
        timer = setTimeout(nextMeme, Math.max(0, g.voteStart + g.settings.voteSecs * 1000 - Date.now()) + 600);
      }
      const author = g.order[g.idx];
      const v = votesOf()[author] || {};
      const voters = present.filter((p) => p.id !== author);
      if (!relaxed() && voters.length && voters.every((p) => v[p.id] != null)) {
        clearTimeout(timer); timerFor = key + '-done';
        timer = setTimeout(nextMeme, 900);       // kurz zeigen, dann weiter
      }
    } else { clearTimeout(timer); timerFor = null; }
  }

  async function write(update) {
    busy = true;
    try { await db.update(ctx.path, update); } finally { busy = false; if (ctx.isHost) hostLogic(); }
  }

  function assign(pool, round) {
    const picks = shuffle(pool);
    const same = mode() === 'gleich';
    const subs = {};
    players.forEach((p, i) => { subs[p.id] = { ref: picks[same ? 0 : i % Math.max(1, picks.length)], done: false, rr: 0 }; });
    const extra = { [`subs/r${round}`]: subs, topic: null };
    if (mode() === 'themen') {
      const used = round === 1 ? [] : (g.usedTopics || []);
      let free = TOPICS.filter((t) => !used.includes(t));
      if (!free.length) free = TOPICS;
      const topic = free[Math.floor(Math.random() * free.length)];
      extra.topic = topic;
      extra.usedTopics = [...(free === TOPICS ? [] : used), topic];
    }
    return extra;
  }

  async function startGame(el) {
    startErr = '';
    el.disabled = true; el.textContent = 'Bilder werden geladen …';
    const pool = await buildPool(g.settings.packs || []);
    if (!pool.length) { startErr = 'In den gewählten Paketen wurden keine Bilder gefunden.'; draw(true); return; }
    write({ phase: 'caption', round: 1, capStart: Date.now(), pool, subs: null, votes: null, totals: null, roundPts: null, shown: null, order: null, idx: null, ...assign(pool, 1) });
  }

  function toVote() {
    if (busy || g?.phase !== 'caption') return;
    const subs = subsOf();
    const authors = shuffle(Object.keys(subs).filter((id) => hasText(subs[id]) && players.some((p) => p.id === id)));
    if (!authors.length) { finishRound([]); return; }
    write({ phase: 'vote', order: authors, idx: 0, voteStart: Date.now() });
  }

  function nextMeme() {
    if (busy || g?.phase !== 'vote') return;
    if (g.idx + 1 < g.order.length) write({ idx: g.idx + 1, voteStart: Date.now() });
    else finishRound(g.order);
  }

  function finishRound(order) {
    if (relaxed()) { write({ phase: 'results', [`shown/r${g.round}`]: order.length ? order : null }); return; }
    const votes = votesOf();
    const pts = {};
    for (const id of order) pts[id] = Object.values(votes[id] || {}).reduce((a, b) => a + b, 0);
    const totals = { ...(g.totals || {}) };
    for (const [id, v] of Object.entries(pts)) totals[id] = (totals[id] || 0) + v;
    write({ phase: 'results', [`roundPts/r${g.round}`]: pts, totals });
  }

  function nextRound() {
    if (g.round >= g.settings.rounds) { write({ phase: 'final' }); return; }
    const r = g.round + 1;
    write({ phase: 'caption', round: r, capStart: Date.now(), order: null, idx: null, ...assign(g.pool || [], r) });
  }

  // ---------- Eigene Pakete ----------
  async function createPack(name) {
    if (!canUpload()) return;
    const id = 'own' + Date.now().toString(36);
    await db.set(`memes/packs/${id}`, { name: name.slice(0, 30), by: byId(ctx.me).name || 'Haupthandy', at: Date.now(), n: 0 });
    openPack = id; listenPack();
  }
  // Direkt hochladen, ohne vorher ein Paket anzulegen: landet im Paket „Eigene Bilder“
  async function quickUpload(files) {
    if (!canUpload()) return;
    const id = 'own-standard';
    if (!ownPacks[id]) await db.set(`memes/packs/${id}`, { name: 'Eigene Bilder', by: byId(ctx.me).name || 'Haupthandy', at: Date.now(), n: 0 });
    view = 'packs'; openPack = id; listenPack();
    await upload(files);
    if (ctx.isHost && g?.settings && !(g.settings.packs || []).includes(id)) db.update(ctx.path, { settings: { ...g.settings, packs: [...(g.settings.packs || []), id] } });
  }
  async function upload(files) {
    if (!canUpload()) { uploadMsg = 'Hochladen ist gerade nicht erlaubt.'; draw(true); return; }
    let ok = 0, fail = 0;
    for (const f of files) {
      if (!(f.type || '').startsWith('image/') && !/\.(jpe?g|png|gif|webp|heic|heif)$/i.test(f.name || '')) { fail++; continue; }
      uploadMsg = `Lädt hoch … ${ok + 1}/${files.length}`; draw(true);
      try {
        const d = await readImage(f);
        const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        await db.set(`memes/img/${openPack}/${id}`, { d, at: Date.now() });
        await db.set(`memes/idx/${openPack}/${id}`, { at: Date.now(), by: byId(ctx.me).name || 'Haupthandy', uid: ctx.me });
        imgCache.set(`${openPack}/${id}`, d);
        ok++;
      } catch (e) { console.warn(e); fail++; }
    }
    const n = Object.keys((await db.get(`memes/idx/${openPack}`)) || {}).length;
    await db.update(`memes/packs/${openPack}`, { n });
    uploadMsg = `${ok} Bild${ok === 1 ? '' : 'er'} hinzugefügt${fail ? ` · ${fail} ging nicht` : ''}`;
    draw(true);
  }
  async function deleteImg(id) {
    await db.remove(`memes/img/${openPack}/${id}`);
    await db.remove(`memes/idx/${openPack}/${id}`);
    const n = Object.keys((await db.get(`memes/idx/${openPack}`)) || {}).length;
    await db.update(`memes/packs/${openPack}`, { n });
  }
  async function deletePack(id) {
    await Promise.all([db.remove(`memes/img/${id}`), db.remove(`memes/idx/${id}`), db.remove(`memes/packs/${id}`)]);
    if (g?.settings?.packs?.includes(id)) db.update(ctx.path, { settings: { ...g.settings, packs: g.settings.packs.filter((p) => p !== id) } });
    openPack = null; packIdx = {}; draw(true);
  }
  let stopPack = null;
  function listenPack() {
    stopPack?.();
    packIdx = {};
    if (!openPack) return;
    stopPack = db.listen(`memes/idx/${openPack}`, (v) => { packIdx = v || {}; draw(true); });
  }

  // ---------- Klicks / Eingaben ----------
  function setSetting(k, v) {
    const settings = { ...g.settings, [k]: v };
    try { localStorage.setItem('ps-meme-settings', JSON.stringify(settings)); } catch { /* egal */ }
    db.update(ctx.path, { settings });
  }

  async function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const a = el.dataset.a;
    if (a === 'pack') {
      const cur = new Set(g.settings.packs || []);
      cur.has(el.dataset.v) ? cur.delete(el.dataset.v) : cur.add(el.dataset.v);
      setSetting('packs', [...cur]);
    }
    if (a === 'start') startGame(el);
    if (a === 'mode') setSetting('mode', el.dataset.v);
    if (a === 'reroll') {
      const s = subsOf()[ctx.me];
      const max = g.settings.rerolls;
      if (!s || s.done || mode() === 'gleich' || (s.rr || 0) >= max) return;
      const others = (g.pool || []).filter((r) => !sameRef(r, s.ref));
      if (!others.length) return;
      const ref = others[Math.floor(Math.random() * others.length)];
      db.update(`${ctx.path}/subs/r${g.round}/${ctx.me}`, { ref, rr: (s.rr || 0) + 1 });
    }
    if (a === 'done') { flushText(); db.update(`${ctx.path}/subs/r${g.round}/${ctx.me}`, { done: true }); }
    if (a === 'addbox' && edit && edit.boxes.length < MAX_BOXES) {
      const n = edit.boxes.length;
      edit.boxes.push({ x: 0.15, y: Math.min(0.7, 0.35 + (n % 3) * 0.1), w: 0.7, h: 0.18, t: '' });
      edit.sel = edit.boxes.length - 1; saveSoon(); draw(true);
      ctx.root.querySelector('#mm-text')?.focus();
    }
    if (a === 'edit') db.update(`${ctx.path}/subs/r${g.round}/${ctx.me}`, { done: false });
    if (a === 'vote') {
      const author = g.order?.[g.idx];
      if (!author || author === ctx.me || g.phase !== 'vote') return;
      db.set(`${ctx.path}/votes/r${g.round}/${author}/${ctx.me}`, Number(el.dataset.v));
    }
    if (a === 'skip-cap') toVote();
    if (a === 'skip-vote') nextMeme();
    if (a === 'next-round') nextRound();
    if (a === 'again') write({ phase: 'setup', round: null, subs: null, votes: null, totals: null, roundPts: null, shown: null, order: null, idx: null, pool: null, topic: null, usedTopics: null });
    if (a === 'end') ctx.endGame();
    // Paket-Verwalter
    if (a === 'packs') { view = 'packs'; openPack = null; uploadMsg = ''; draw(true); }
    if (a === 'packs-back') { if (openPack) { openPack = null; stopPack?.(); uploadMsg = ''; } else view = 'game'; draw(true); }
    if (a === 'open-pack') { openPack = el.dataset.v; uploadMsg = ''; listenPack(); draw(true); }
    if (a === 'del-img' && canDelete(packIdx[el.dataset.v])) {
      if (confirmDel === el.dataset.v) { confirmDel = null; deleteImg(el.dataset.v); }
      else { confirmDel = el.dataset.v; draw(true); }
    }
    if (a === 'del-cancel') { confirmDel = null; draw(true); }
    if (a === 'allow-upload' && ctx.isHost) db.set('memes/allowUpload', !allowUpload);
    if (a === 'del-pack' && ctx.isHost) { el.textContent = 'Wirklich löschen? Nochmal tippen'; el.dataset.a = 'del-pack-ok'; }
    else if (a === 'del-pack-ok' && ctx.isHost) deletePack(openPack);
  }

  function onSubmit(e) {
    const f = e.target.closest('[data-form="newpack"]');
    if (!f) return;
    e.preventDefault();
    const name = f.querySelector('input').value.trim();
    if (name) createPack(name);
  }
  function onChange(e) {
    if (e.target.matches('[data-range]') && ctx.isHost) setSetting(e.target.dataset.range, clampSetting(e.target.dataset.range, e.target.value));
    if (e.target.matches('[data-upload]') && e.target.files?.length) upload([...e.target.files]);
    if (e.target.matches('[data-upload-quick]') && e.target.files?.length) quickUpload([...e.target.files]);
  }
  const round3 = (v) => Math.round(v * 1000) / 1000;
  function flushText() {
    clearTimeout(writeTimer);
    if (!edit || g?.phase !== 'caption' || edit.round !== g.round) return;
    const boxes = edit.boxes.map((b) => ({ x: round3(b.x), y: round3(b.y), w: round3(b.w), h: round3(b.h), t: (b.t || '').slice(0, 120) }));
    db.update(`${ctx.path}/subs/r${g.round}/${ctx.me}`, { boxes: boxes.length ? boxes : [] , top: null, bot: null });
  }
  const saveSoon = () => { clearTimeout(writeTimer); writeTimer = setTimeout(flushText, 400); };
  function onInput(e) {
    const t = e.target;
    if (t.matches('[data-range]')) {
      const out = ctx.root.querySelector(`[data-out="${t.dataset.range}"]`);
      if (out) out.textContent = RANGES[t.dataset.range].fmt(Number(t.value));
      return;
    }
    if (t.id === 'mm-text' && edit?.boxes[edit.sel]) {
      edit.boxes[edit.sel].t = t.value;
      const bt = ctx.root.querySelector(`[data-editor] [data-bx="${edit.sel}"] .bt`);
      if (bt) { bt.textContent = t.value; if (!t.value.trim()) bt.innerHTML = `<span class="ph-t">Feld ${edit.sel + 1}</span>`; fitAll(); }
      saveSoon();
    }
  }

  // ---------- Ansichten ----------
  const bar = (start, secs) => `<div class="mm-time"><span style="animation-duration:${secs * 1000}ms;animation-delay:-${Math.max(0, Date.now() - start)}ms"></span></div>`;

  function draw(force) {
    if (!g?.phase) { ctx.root.innerHTML = '<div class="grow"></div><p class="muted" style="text-align:center">Lädt …</p><div class="grow"></div>'; return; }
    const html = view === 'packs' ? viewPacks() : { setup: viewSetup, caption: viewCaption, vote: viewVote, results: viewResults, final: viewFinal }[g.phase]();
    if (!force && html === lastHtml) return;
    lastHtml = html;
    // Eingaben beim Neuzeichnen behalten
    draw.textFocus = document.activeElement?.id === 'mm-text';
    const keep = {};
    let focusId = null;
    ['mm-packname'].forEach((id) => { const el = ctx.root.querySelector('#' + id); if (el) { keep[id] = el.value; if (document.activeElement === el) focusId = id; } });
    let out = html;
    if (g.phase === 'caption' && view === 'game') out = out.replace('%%BAR%%', bar(g.capStart, g.settings.capSecs));
    if (g.phase === 'vote' && view === 'game') out = out.replace('%%BAR%%', bar(g.voteStart, g.settings.voteSecs));
    ctx.root.innerHTML = out;
    for (const [id, v] of Object.entries(keep)) { const el = ctx.root.querySelector('#' + id); if (el) el.value = v; }
    const textFocused = draw.textFocus;
    if (focusId) ctx.root.querySelector('#' + focusId)?.focus({ preventScroll: true });
    if (textFocused) { const ti = ctx.root.querySelector('#mm-text'); if (ti) { ti.focus({ preventScroll: true }); ti.setSelectionRange(ti.value.length, ti.value.length); } }
    fillOwn();
    fitAll();
  }

  function slider(k, value) {
    const r = RANGES[k];
    return `<div class="mm-range"><div class="top"><label class="label" for="mm-r-${k}">${r.label}</label><output data-out="${k}">${r.fmt(value)}</output></div>
      <input type="range" id="mm-r-${k}" data-range="${k}" min="${r.min}" max="${r.max}" step="${r.step}" value="${value}"></div>`;
  }

  function packList(selected, clickable) {
    const own = Object.entries(ownPacks).map(([id, p]) => ({ id, name: p.name, desc: `Eigene · ${p.n || 0} Bilder`, own: true, n: p.n || 0 }));
    const all = [...PACKS.filter((p) => p.src !== 'test' || DEMO || selected.includes('test')), ...own];
    return `<div class="mm-packs">${all.map((p) => {
      const noKey = p.src === 'giphy' && !GIPHY_KEY;
      const empty = p.own && !p.n;
      const dis = !clickable || noKey || empty;
      return `<button class="mm-pack" data-a="pack" data-v="${esc(p.id)}" aria-pressed="${selected.includes(p.id)}" ${dis ? 'disabled' : ''}>
        <b>${esc(p.name)}</b><span>${noKey ? 'GIFs · Schlüssel fehlt' : esc(p.desc)}</span></button>`;
    }).join('')}</div>`;
  }

  function rules() {
    return `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span>
      <span class="small" style="line-height:1.45">Jeder bekommt ein Bild und beschriftet es so witzig wie möglich. Danach werden alle Memes gezeigt, und alle stimmen ab:
      <b>gut = 2</b>, <b>neutral = 1</b>, <b>schlecht = 0</b> Punkte. Wer am Ende die meisten Punkte hat, gewinnt.</span></div>`;
  }

  function viewSetup() {
    const s = g.settings;
    const ownBtn = ctx.isHost
      ? `<label class="btn secondary mm-file">📷 Eigene Bilder hochladen<input type="file" accept="image/*" multiple data-upload-quick></label>
         <button class="btn secondary" data-a="packs">Eigene Bilder verwalten</button>
         <label class="card switch"><span><b>Spieler dürfen Bilder hochladen</b><br><span class="muted small">Sonst nur das Haupthandy</span></span>
           <input type="checkbox" data-a="allow-upload" ${allowUpload ? 'checked' : ''}><span class="track"></span></label>`
      : allowUpload ? `<label class="btn secondary mm-file">📷 Eigene Bilder hochladen<input type="file" accept="image/*" multiple data-upload-quick></label>` : '';
    if (!ctx.isHost) {
      return `<div class="grow"></div><div class="stack" style="align-items:center;text-align:center;gap:10px">
        <h1>Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p>
        <div class="dots"><span></span><span></span><span></span></div></div><div class="grow"></div>${rules()}${ownBtn}`;
    }
    const sel = s.packs || [];
    const m = mode();
    return `
      <div class="stack"><span class="label">Spielmodus</span>
        <div class="mm-modes">${Object.entries(MODES).map(([id, x]) => `<button class="mm-mode" data-a="mode" data-v="${id}" aria-pressed="${m === id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="background:${x.color}">${x.icon}</svg>
          <b>${x.label}</b><span>${x.desc}</span></button>`).join('')}</div></div>
      <div class="stack"><span class="label">Meme-Pakete</span>${ownBtn}${packList(sel, true)}
        ${GIPHY_KEY ? '' : '<span class="muted small">Für die GIF-Pakete fehlt noch der GIPHY-Schlüssel.</span>'}</div>
      <div class="card stack" style="gap:16px">
        ${slider('rounds', s.rounds)}
        ${slider('capSecs', s.capSecs)}
        ${slider('voteSecs', s.voteSecs).replace(RANGES.voteSecs.label, m === 'entspannt' ? 'Anzeigezeit je Meme' : RANGES.voteSecs.label)}
        ${m === 'gleich' ? '' : slider('rerolls', s.rerolls)}
      </div>
      <p class="muted small" style="margin:0">${m === 'entspannt' ? 'Ohne Punkte: Alle Memes werden nacheinander gezeigt, ganz ohne Abstimmung.'
        : 'Abgestimmt wird in zufälliger Reihenfolge und ohne Namen. Haben alle abgestimmt, geht es sofort weiter.'}</p>
      ${startErr ? `<p class="error">${esc(startErr)}</p>` : ''}
      <button class="btn" data-a="start" ${players.length >= 2 && sel.length ? '' : 'disabled'}>${players.length < 2 ? 'Mindestens 2 Spieler' : sel.length ? 'Spiel starten' : 'Paket wählen'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  function header(sub) {
    return `<div class="row between"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span><span class="muted small">${sub}</span></div>`;
  }
  const topicBox = () => (g.topic ? `<div class="mm-topic"><small>Thema</small><b>${esc(g.topic)}</b></div>` : '');

  function viewCaption() {
    const subs = subsOf();
    const done = players.filter((p) => subs[p.id]?.done).length;
    let html = header(`<b data-secs style="color:var(--text)">${capLeft()}</b> s`) + '%%BAR%%' + topicBox();
    const mine = subs[ctx.me];
    if (ctx.isPlayer && mine) {
      const max = g.settings.rerolls;
      const left = Math.max(0, max - (mine.rr || 0));
      if (mine.done) {
        html += meme(mine.ref, boxesOf(mine)) +
          `<div class="stack" style="align-items:center;text-align:center;gap:6px"><b>Fertig ✓</b><span class="muted small">Warte auf die anderen … (${done}/${players.length})</span></div>
          <button class="btn secondary" data-a="edit">Nochmal bearbeiten</button>`;
      } else {
        if (!edit || edit.round !== g.round) edit = { round: g.round, boxes: boxesOf(mine).map((b) => ({ ...b })), sel: 0 };
        if (edit.sel >= edit.boxes.length) edit.sel = edit.boxes.length - 1;
        const cur = edit.boxes[edit.sel];
        html += meme(mine.ref, edit.boxes, { editor: true }) +
          `${cur ? '<p class="muted small" style="margin:-4px 0 0;text-align:center">Weiteres Feld aufziehen · Feld antippen zum Bearbeiten, ziehen zum Verschieben, Ecke zum Vergrößern</p>' : ''}
          ${cur ? `<div class="field"><label class="label" for="mm-text">Text für Feld ${edit.sel + 1}</label>
            <input class="input" id="mm-text" maxlength="120" autocomplete="off" placeholder="Text eingeben" value="${esc(cur.t || '')}"></div>`
          : '<p class="muted" style="text-align:center;margin:0">Zieh mit dem Finger ein Textfeld auf dem Bild auf – oder tipp auf „+ Textfeld“.</p>'}
          <button class="btn secondary" data-a="addbox" ${edit.boxes.length >= MAX_BOXES ? 'disabled' : ''}>+ Textfeld</button>
          <div class="row" style="gap:8px">
            ${mode() === 'gleich' ? '' : `<button class="btn secondary" data-a="reroll" ${left === 0 ? 'disabled' : ''}>Anderes Bild${max === 0 ? '' : ` (${left})`}</button>`}
            <button class="btn" data-a="done">Fertig</button></div>`;
      }
    }
    if (ctx.isHost) {
      if (!ctx.isPlayer) {
        html += `<div class="grow"></div><div class="stack" style="align-items:center;text-align:center;gap:8px"><h1>Alle beschriften</h1>
          <p class="muted" style="margin:0">Jeder macht auf seinem Handy ein Meme.</p></div>
          <div class="card players">${players.map((p) => `<div class="player">${avatar(p)}<span class="nm">${esc(p.name)}</span><span class="small ${subs[p.id]?.done ? '' : 'muted'}">${subs[p.id]?.done ? '✓ fertig' : 'schreibt …'}</span></div>`).join('')}</div><div class="grow"></div>`;
      }
      html += `<button class="btn secondary" data-a="skip-cap">Jetzt abstimmen (${done}/${players.length} fertig)</button>`;
    }
    return html;
  }

  function viewVote() {
    const author = g.order[g.idx];
    const s = subsOf()[author] || {};
    const v = votesOf()[author] || {};
    const present = players.filter((p) => p.online !== false && p.id !== author);
    const n = present.filter((p) => v[p.id] != null).length;
    let html = header(`Meme ${g.idx + 1} von ${g.order.length} · <b data-secs style="color:var(--text)">${voteLeft()}</b> s`) + '%%BAR%%' + topicBox() + meme(s.ref, boxesOf(s));
    if (relaxed()) {
      html += '<div class="grow"></div>';
      if (ctx.isHost) html += `<button class="btn secondary" data-a="skip-vote">Weiter</button>`;
      return html;
    }
    if (ctx.isPlayer && author === ctx.me) {
      html += `<p class="muted" style="text-align:center;margin:0">Das ist dein Meme – die anderen stimmen ab.</p>`;
    } else if (ctx.isPlayer) {
      const mine = v[ctx.me];
      html += `<div class="mm-votes">
        <button class="mm-vote g" data-a="vote" data-v="2" aria-pressed="${mine === 2}">${ICON.g}Gut</button>
        <button class="mm-vote n" data-a="vote" data-v="1" aria-pressed="${mine === 1}">${ICON.n}Neutral</button>
        <button class="mm-vote s" data-a="vote" data-v="0" aria-pressed="${mine === 0}">${ICON.s}Schlecht</button></div>`;
    }
    html += `<p class="muted small" style="text-align:center;margin:0">${n} / ${present.length} abgestimmt</p><div class="grow"></div>`;
    if (ctx.isHost) html += `<button class="btn secondary" data-a="skip-vote">Weiter</button>`;
    return html;
  }

  function breakdown(votes) {
    const c = { 2: 0, 1: 0, 0: 0 };
    Object.values(votes || {}).forEach((x) => { c[x] = (c[x] || 0) + 1; });
    return `gut ${c[2]} · neutral ${c[1]} · schlecht ${c[0]}`;
  }

  function standings(withRound) {
    const totals = g.totals || {};
    const rp = g.roundPts?.[`r${g.round}`] || {};
    const list = [...players].sort((a, b) => (totals[b.id] || 0) - (totals[a.id] || 0));
    let pos = 0, last = null;
    return `<div class="card players">${list.map((p, i) => {
      const t = totals[p.id] || 0;
      if (t !== last) { pos = i + 1; last = t; }
      return `<div class="player"><span style="width:20px;text-align:right;font-weight:600;color:${pos === 1 ? 'var(--accent)' : 'var(--dim)'}">${pos}.</span>${avatar(p)}
        <span class="nm">${esc(p.name)}${p.id === ctx.me ? ' <span class="muted small">(du)</span>' : ''}</span>
        ${withRound && rp[p.id] != null ? `<span class="small" style="color:var(--accent-2);font-weight:600">+${rp[p.id]}</span>` : ''}
        <b style="min-width:32px;text-align:right">${t}</b></div>`;
    }).join('')}</div>`;
  }

  function gallery(r, ids) {
    const subs = g.subs?.[`r${r}`] || {};
    return `<div class="mm-gallery">${ids.map((id) => `<figure>${meme(subs[id].ref, boxesOf(subs[id]), { small: true })}<figcaption>${esc(byId(id).name)}</figcaption></figure>`).join('')}</div>`;
  }

  function viewResults() {
    if (relaxed()) {
      const ids = g.shown?.[`r${g.round}`] || [];
      const last = g.round >= g.settings.rounds;
      return `<div class="row between"><span class="label">Runde ${g.round} von ${g.settings.rounds}</span></div>${topicBox()}
        <h1>Die Memes dieser Runde</h1>
        ${ids.length ? gallery(g.round, ids) : '<p class="muted" style="text-align:center">Diese Runde hat niemand etwas geschrieben.</p>'}
        <div class="grow"></div>
        ${ctx.isHost ? `<button class="btn" data-a="next-round">${last ? 'Spiel beenden' : `Runde ${g.round + 1} starten`}</button>`
          : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy startet die nächste Runde.</p>'}`;
    }
    const rp = g.roundPts?.[`r${g.round}`] || {};
    const subs = subsOf();
    const ranked = Object.keys(rp).sort((a, b) => rp[b] - rp[a]);
    const best = ranked[0];
    const last = g.round >= g.settings.rounds;
    let html = `<div class="row between"><span class="label">Runde ${g.round} von ${g.settings.rounds} · Ergebnis</span></div>${topicBox()}`;
    if (best) {
      const s = subs[best];
      html += `<div class="stack" style="align-items:center;text-align:center;gap:6px"><span class="mm-tag gold">Meme der Runde</span>${meme(s.ref, boxesOf(s))}
        <span class="row" style="gap:8px">${avatar(byId(best), 24)}<b>${esc(byId(best).name)}</b><span class="muted small">${rp[best]} Punkte</span></span></div>`;
      html += `<div class="card" style="padding:4px 14px">${ranked.slice(1).map((id) => `<div class="mm-res">
          <div style="width:96px;flex:none">${meme(subs[id].ref, boxesOf(subs[id]), { small: true })}</div>
          <span class="stack" style="gap:2px">${'<span class="row" style="gap:6px">' + avatar(byId(id), 22) + '<b>' + esc(byId(id).name) + '</b></span>'}<span class="muted small">${breakdown(votesOf()[id])}</span></span>
          <span class="pts">${rp[id]}</span></div>`).join('')}</div>`;
    } else {
      html += `<p class="muted" style="text-align:center">Diese Runde hat niemand etwas geschrieben.</p>`;
    }
    html += `<span class="label">Gesamtstand</span>${standings(true)}<div class="grow"></div>`;
    if (ctx.isHost) html += `<button class="btn" data-a="next-round">${last ? 'Zum Endstand' : `Runde ${g.round + 1} starten`}</button>`;
    else html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy startet die nächste Runde.</p>`;
    return html;
  }

  function viewFinal() {
    if (relaxed()) {
      let n = 0;
      for (let r = 1; r <= g.round; r++) n += (g.shown?.[`r${r}`] || []).length;
      return `<span class="label">Fertig</span><div class="grow"></div>
        <div class="stack" style="align-items:center;text-align:center;gap:8px"><h1>${n} Memes gemacht</h1><p class="muted" style="margin:0">Ganz ohne Punkte – danke fürs Mitmachen!</p></div>
        <div class="grow"></div>
        ${ctx.isHost ? '<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>'
          : '<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>'}`;
    }
    const totals = g.totals || {};
    const best = Math.max(0, ...players.map((p) => totals[p.id] || 0));
    const winners = players.filter((p) => (totals[p.id] || 0) === best && best > 0);
    // bestes Meme des ganzen Spiels
    let top = null;
    for (let r = 1; r <= g.round; r++) {
      const rp = g.roundPts?.[`r${r}`] || {};
      for (const [id, pts] of Object.entries(rp)) if (!top || pts > top.pts) top = { id, pts, s: g.subs?.[`r${r}`]?.[id] };
    }
    let html = `<span class="label">Endstand</span>
      <div class="stack" style="align-items:center;text-align:center;gap:8px">
        <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5l4.4 3.8L12 5.5l4.1 6.8 4.4-3.8-1.8 9H5.3z" fill="#D6B46A"/><rect x="5.3" y="18.8" width="13.4" height="2.2" rx="1.1" fill="#B08A43"/></svg>
        <h1>${winners.length ? `${winners.map((p) => esc(p.name)).join(' & ')} ${winners.length > 1 ? 'gewinnen' : 'gewinnt'}!` : 'Keine Punkte – nächstes Mal!'}</h1></div>
      ${standings(false)}`;
    if (top?.s) html += `<div class="stack" style="align-items:center;text-align:center;gap:6px"><span class="mm-tag gold">Bestes Meme des Spiels</span>${meme(top.s.ref, boxesOf(top.s))}
      <span class="muted small">von ${esc(byId(top.id).name)} · ${top.pts} Punkte</span></div>`;
    html += '<div class="grow"></div>';
    if (ctx.isHost) html += `<button class="btn" data-a="again">Nochmal spielen</button><button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    else html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy entscheidet, wie es weitergeht.</p>`;
    return html;
  }

  function viewPacks() {
    if (!openPack) {
      const list = Object.entries(ownPacks);
      return `<div class="row between"><span class="label">Eigene Bilder</span><button class="link" data-a="packs-back">Zurück</button></div>
        <h1>Eigene Pakete</h1>
        ${canUpload() ? `<label class="btn mm-file">📷 Bilder vom Handy hochladen<input type="file" accept="image/*" multiple data-upload-quick></label>
          ${uploadMsg ? `<p class="muted small" style="margin:0;text-align:center">${esc(uploadMsg)}</p>` : ''}` : ''}
        <p class="muted" style="margin:0">Hochgeladene Bilder landen im Paket „Eigene Bilder“ und bleiben gespeichert, bis jemand sie löscht. Für Insider-Sammlungen kannst du unten auch eigene Pakete anlegen.</p>
        <div class="card players">${list.length ? list.map(([id, p]) => `<button class="player" data-a="open-pack" data-v="${esc(id)}" style="width:100%;background:none;border-left:0;border-right:0;border-top:0;text-align:left;color:var(--text)">
            <span class="nm">${esc(p.name)}</span><span class="muted small">${p.n || 0} Bilder</span><span class="muted">›</span></button>`).join('') : '<div class="empty">Noch keine eigenen Pakete.</div>'}</div>
        ${canUpload() ? `<form class="stack" data-form="newpack" style="gap:8px"><label class="label" for="mm-packname">Neues Paket</label>
          <input class="input" id="mm-packname" maxlength="30" placeholder="Name, z. B. Insider" autocomplete="off">
          <button class="btn" type="submit">Paket anlegen</button></form>` : '<p class="muted small" style="text-align:center;margin:0">Hochladen ist gerade nicht erlaubt – das Haupthandy kann es freigeben.</p>'}`;
    }
    const p = ownPacks[openPack] || { name: '…' };
    const ids = Object.keys(packIdx).sort((a, b) => (packIdx[b].at || 0) - (packIdx[a].at || 0));
    return `<div class="row between"><span class="label">Eigenes Paket</span><button class="link" data-a="packs-back">Zurück</button></div>
      <h1>${esc(p.name)}</h1>
      ${canUpload() ? '<label class="btn mm-file">Bilder hinzufügen<input type="file" accept="image/*" multiple data-upload></label>' : '<p class="muted small" style="text-align:center;margin:0">Hochladen ist gerade nicht erlaubt.</p>'}
      ${uploadMsg ? `<p class="muted small" style="margin:0;text-align:center">${esc(uploadMsg)}</p>` : ''}
      <p class="muted small" style="margin:0">${ids.length} Bilder · ${ctx.isHost ? 'Tippe auf ✕ und dann auf „Löschen“, um ein Bild einzeln zu entfernen.' : 'Eigene Bilder kannst du mit ✕ wieder löschen.'}</p>
      <div class="mm-thumbs">${ids.map((id) => {
        const info = packIdx[id] || {};
        const k = openPack + '/' + id;
        return `<div class="mm-thumb ${confirmDel === id ? 'ask' : ''}" data-thumb="${esc(k)}">${imgCache.has(k) ? `<img src="${esc(imgCache.get(k))}" alt="">` : ''}
          ${info.by ? `<span class="who">${esc(info.by)}</span>` : ''}
          ${canDelete(info) ? (confirmDel === id
            ? `<div class="sure"><button class="yes" data-a="del-img" data-v="${esc(id)}">Löschen</button><button class="no" data-a="del-cancel">Abbrechen</button></div>`
            : `<button class="x" data-a="del-img" data-v="${esc(id)}" aria-label="Bild löschen">✕</button>`) : ''}</div>`;
      }).join('')}</div>
      ${ids.length ? '' : '<div class="empty">Noch keine Bilder in diesem Paket.</div>'}
      <div class="grow"></div>
      ${ctx.isHost ? '<button class="btn danger" data-a="del-pack">Paket löschen</button>' : ''}`;
  }

  // ---------- Textfelder mit dem Finger: aufziehen, verschieben, Größe ändern ----------
  let drag = null;
  function frameRect() { const f = ctx.root.querySelector('[data-editor]'); return f ? f.getBoundingClientRect() : null; }
  function onPointerDown(e) {
    const frame = e.target.closest('[data-editor]');
    if (!frame || !edit) return;
    const del = e.target.closest('[data-del]');
    if (del) {
      e.preventDefault();
      edit.boxes.splice(Number(del.dataset.del), 1);
      edit.sel = Math.max(0, Math.min(edit.sel, edit.boxes.length - 1));
      saveSoon(); draw(true); return;
    }
    const r = frame.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const hd = e.target.closest('[data-hd]');
    const bx = e.target.closest('[data-bx]');
    if (hd) { const i = Number(hd.dataset.hd); drag = { kind: 'size', i, b0: { ...edit.boxes[i] }, px, py }; }
    else if (bx) {
      const i = Number(bx.dataset.bx);
      if (edit.sel !== i) { edit.sel = i; draw(true); }
      drag = { kind: 'move', i, b0: { ...edit.boxes[i] }, px, py, moved: false };
    } else if (edit.boxes.length < MAX_BOXES) {
      drag = { kind: 'new', px, py, i: null };
    } else return;
    e.preventDefault();
    try { ctx.root.querySelector('[data-editor]').setPointerCapture(e.pointerId); } catch { /* egal */ }
  }
  function onPointerMove(e) {
    if (!drag) return;
    const r = frameRect(); if (!r) return;
    const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    const minW = 0.12, minH = 0.08;
    if (drag.kind === 'new') {
      if (drag.i == null) {
        if (Math.abs(px - drag.px) < 0.03 && Math.abs(py - drag.py) < 0.03) return;
        edit.boxes.push({ x: drag.px, y: drag.py, w: 0.01, h: 0.01, t: '' });
        drag.i = edit.boxes.length - 1; edit.sel = drag.i; draw(true);
      }
      const b = edit.boxes[drag.i];
      b.x = Math.min(px, drag.px); b.y = Math.min(py, drag.py);
      b.w = Math.abs(px - drag.px); b.h = Math.abs(py - drag.py);
    } else if (drag.kind === 'move') {
      const b = edit.boxes[drag.i], b0 = drag.b0;
      if (Math.abs(px - drag.px) + Math.abs(py - drag.py) > 0.01) drag.moved = true;
      b.x = Math.max(0, Math.min(1 - b0.w, b0.x + px - drag.px));
      b.y = Math.max(0, Math.min(1 - b0.h, b0.y + py - drag.py));
    } else if (drag.kind === 'size') {
      const b = edit.boxes[drag.i], b0 = drag.b0;
      b.w = Math.max(minW, Math.min(1 - b0.x, b0.w + px - drag.px));
      b.h = Math.max(minH, Math.min(1 - b0.y, b0.h + py - drag.py));
    }
    const el = ctx.root.querySelector(`[data-editor] [data-bx="${drag.i}"]`);
    const b = edit.boxes[drag.i];
    if (el && b) { el.style.left = pct(b.x); el.style.top = pct(b.y); el.style.width = pct(b.w); el.style.height = pct(b.h); fitAll(); }
  }
  function onPointerUp() {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.kind === 'new' && d.i != null) {
      const b = edit.boxes[d.i];
      b.w = Math.max(b.w, 0.12); b.h = Math.max(b.h, 0.08);
      b.x = Math.min(b.x, 1 - b.w); b.y = Math.min(b.y, 1 - b.h);
      draw(true);
      ctx.root.querySelector('#mm-text')?.focus({ preventScroll: true });
    } else if (d.kind === 'new') {
      // nur getippt, nichts aufgezogen
      return;
    } else if (d.kind === 'move' && !d.moved) {
      ctx.root.querySelector('#mm-text')?.focus({ preventScroll: true });
    }
    saveSoon();
  }
  const onLoadImg = (e) => { if (e.target.tagName === 'IMG' && e.target.closest('.mm-frame')) fitAll(); };
  const onResize = () => fitAll();

  // Sekunden
  tick = setInterval(() => {
    if (!g || view !== 'game') return;
    const el = ctx.root.querySelector('[data-secs]');
    if (!el) return;
    if (g.phase === 'caption') el.textContent = capLeft();
    if (g.phase === 'vote') el.textContent = voteLeft();
  }, 500);

  // ---------- Start ----------
  ctx.root.addEventListener('click', onClick);
  ctx.root.addEventListener('submit', onSubmit);
  ctx.root.addEventListener('change', onChange);
  ctx.root.addEventListener('input', onInput);
  ctx.root.addEventListener('pointerdown', onPointerDown);
  addEventListener('pointermove', onPointerMove);
  addEventListener('pointerup', onPointerUp);
  addEventListener('pointercancel', onPointerUp);
  ctx.root.addEventListener('load', onLoadImg, true);
  addEventListener('resize', onResize);
  const stop = db.listen(ctx.path, (v) => {
    const prev = g?.phase;
    g = v;
    if (g?.phase !== prev && view === 'packs' && g?.phase !== 'setup') view = 'game';
    if (ctx.isHost) hostLogic();
    draw(false);
  });
  const stopPacks = db.listen('memes/packs', (v) => { ownPacks = v || {}; draw(true); });
  const stopAllow = db.listen('memes/allowUpload', (v) => { allowUpload = v === true; draw(true); });

  return {
    update(room) { players = room.playersList; if (ctx.isHost) hostLogic(); draw(false); },
    unmount() {
      flushText();
      stop(); stopPacks(); stopAllow(); stopPack?.(); clearTimeout(timer); clearInterval(tick); clearTimeout(writeTimer);
      ctx.root.removeEventListener('click', onClick); ctx.root.removeEventListener('submit', onSubmit);
      ctx.root.removeEventListener('change', onChange); ctx.root.removeEventListener('input', onInput);
      ctx.root.removeEventListener('pointerdown', onPointerDown); removeEventListener('pointermove', onPointerMove);
      removeEventListener('pointerup', onPointerUp); removeEventListener('pointercancel', onPointerUp);
      ctx.root.removeEventListener('load', onLoadImg, true); removeEventListener('resize', onResize);
    }
  };
}
