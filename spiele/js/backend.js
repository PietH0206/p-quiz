// ------------------------------------------------------------
// Datenbankzugriff: Firebase (echt) oder Demo (nur im eigenen Browser)
//
// Alle Pfade sind relativ, z. B. 'rooms/ABCD'. Intern wird DB_ROOT
// davorgesetzt ('party/rooms/ABCD'), damit das P-Quiz unberührt bleibt.
// ------------------------------------------------------------
import { firebaseConfig, FIREBASE_SDK, DB_ROOT, DEMO, KEY_SUFFIX } from './config.js';

const full = (p) => [DB_ROOT, ...String(p || '').split('/')].filter(Boolean).join('/');

// Eigene Kennung dieses Geräts. Im Demo-Modus pro Tab, damit mehrere Tabs mehrere Spieler sind.
const idStore = DEMO ? sessionStorage : localStorage;
export const deviceId = (() => {
  try {
    const key = 'party-id' + KEY_SUFFIX;
    let id = idStore.getItem(key);
    if (!id) { id = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); idStore.setItem(key, id); }
    return id;
  } catch { return 'p' + Math.random().toString(36).slice(2, 12); }
})();
export const sessionStore = idStore;

// ------------------------------------------------------------
// Firebase
// ------------------------------------------------------------
function makeFirebase() {
  let D = null, db = null, starting = null;
  const r = (p) => D.ref(db, full(p));
  const ready = () => {
    starting = starting || (async () => {
      const [A, Au, Db] = await Promise.all([
        import(FIREBASE_SDK + 'firebase-app.js'),
        import(FIREBASE_SDK + 'firebase-auth.js'),
        import(FIREBASE_SDK + 'firebase-database.js')
      ]);
      const app = A.initializeApp(firebaseConfig, 'partyspiele');
      D = Db; db = D.getDatabase(app);
      await Au.signInAnonymously(Au.getAuth(app));
    })().catch((e) => { starting = null; throw e; });
    return starting;
  };
  return {
    demo: false,
    ready,
    async get(p) { await ready(); return (await D.get(r(p))).val(); },
    async set(p, v) { await ready(); return D.set(r(p), v); },
    async update(p, v) { await ready(); return D.update(r(p), v); },
    async remove(p) { await ready(); return D.remove(r(p)); },
    listen(p, cb, onError) {
      let off = null, stopped = false;
      ready().then(() => {
        if (stopped) return;
        off = D.onValue(r(p), (s) => cb(s.val()), (e) => { console.error(e); onError && onError(e); });
      }).catch((e) => onError && onError(e));
      return () => { stopped = true; off && off(); };
    },
    // Online-Status: solange verbunden "on", beim Verbindungsabbruch automatisch "off"
    presence(p, on, off) {
      let unsub = null, stopped = false;
      ready().then(() => {
        if (stopped) return;
        unsub = D.onValue(D.ref(db, '.info/connected'), (s) => {
          if (s.val() !== true) return;
          D.onDisconnect(r(p)).update(off).then(() => D.update(r(p), on)).catch(() => {});
        });
      });
      return () => {
        stopped = true; unsub && unsub();
        if (D) { try { D.onDisconnect(r(p)).cancel(); } catch { /* egal */ } }
      };
    }
  };
}

// ------------------------------------------------------------
// Demo: ganze Datenbank als JSON im localStorage, Tabs hören über "storage"-Events mit
// ------------------------------------------------------------
// Gemeinsamer Speicher für alle Handys im Demo-Modus:
//  - Büro-Vorschau: die umgebende Seite stellt window.__partyBus bereit (alle Handys in einem Fenster)
//  - sonst: localStorage + "storage"-Events (mehrere Tabs im selben Browser)
function makeLocalBus() {
  const KEY = 'party-demo-db';
  const subs = new Set();
  let mem = '{}';
  const read = () => { try { return localStorage.getItem(KEY) || mem; } catch { return mem; } };
  addEventListener('storage', (e) => { if (e.key === KEY) subs.forEach((f) => f()); });
  return {
    get: read,
    set(json) { mem = json; try { localStorage.setItem(KEY, json); } catch { /* egal */ } setTimeout(() => subs.forEach((f) => f()), 0); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); }
  };
}
function findBus() {
  try { if (window.parent !== window && window.parent.__partyBus) return window.parent.__partyBus; } catch { /* anderer Ursprung */ }
  return makeLocalBus();
}

function makeDemo() {
  const bus = findBus();
  const listeners = new Set();
  const load = () => { try { return JSON.parse(bus.get()) || {}; } catch { return {}; } };
  const parts = (p) => full(p).split('/');
  const getAt = (tree, p) => parts(p).reduce((o, k) => (o == null ? undefined : o[k]), tree);
  const clean = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
  function setAt(tree, p, v) {
    const ks = parts(p);
    let o = tree;
    for (let i = 0; i < ks.length - 1; i++) {
      if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {};
      o = o[ks[i]];
    }
    const last = ks[ks.length - 1];
    if (v === null || v === undefined) delete o[last]; else o[last] = clean(v);
  }
  function prune(o) {   // leere Objekte entfernen (wie Firebase)
    if (!o || typeof o !== 'object') return o;
    for (const k of Object.keys(o)) {
      if (o[k] && typeof o[k] === 'object') { prune(o[k]); if (!Object.keys(o[k]).length) delete o[k]; }
    }
    return o;
  }
  function save(tree) { bus.set(JSON.stringify(prune(tree))); }
  function notify() { for (const l of listeners) l(); }
  const unsub = bus.subscribe(notify);
  addEventListener('pagehide', unsub);
  const tick = () => new Promise((res) => setTimeout(res, 15));   // wie eine kleine Netzwerkverzögerung

  return {
    demo: true,
    ready: () => Promise.resolve(),
    async get(p) { await tick(); return clean(getAt(load(), p)) ?? null; },
    async set(p, v) { await tick(); const t = load(); setAt(t, p, v); save(t); },
    async update(p, v) {
      await tick();
      const t = load();
      for (const [k, val] of Object.entries(v || {})) setAt(t, `${p}/${k}`, val);
      save(t);
    },
    async remove(p) { await tick(); const t = load(); setAt(t, p, null); save(t); },
    listen(p, cb) {
      let last;
      const fire = () => {
        const v = clean(getAt(load(), p)) ?? null;
        const s = JSON.stringify(v);
        if (s === last) return;
        last = s;
        cb(v);
      };
      listeners.add(fire);
      setTimeout(fire, 0);
      return () => listeners.delete(fire);
    },
    presence(p, on, off) {
      const goOff = () => { const t = load(); if (getAt(t, p) == null) return; for (const [k, v] of Object.entries(off)) setAt(t, `${p}/${k}`, v); bus.set(JSON.stringify(t)); };
      const goOn = (e) => { if (e.persisted) this.update(p, on); };   // Safari holt die Seite manchmal aus dem Speicher zurück
      addEventListener('pagehide', goOff); addEventListener('pageshow', goOn);
      this.update(p, on);
      return () => { removeEventListener('pagehide', goOff); removeEventListener('pageshow', goOn); };
    }
  };
}

const main = DEMO ? makeDemo() : makeFirebase();
let local = null, impl = main;
// Alleine spielen: alles bleibt auf diesem Handy, die Online-Datenbank wird nicht gebraucht
export function useLocal(on) { if (!DEMO) impl = on ? (local = local || makeDemo()) : main; }

export const db = {
  get demo() { return impl.demo; },
  ready: () => impl.ready(),
  get: (p) => impl.get(p),
  set: (p, v) => impl.set(p, v),
  update: (p, v) => impl.update(p, v),
  remove: (p) => impl.remove(p),
  listen: (p, cb, onError) => impl.listen(p, cb, onError),
  presence: (p, on, off) => impl.presence(p, on, off)
};
