// ------------------------------------------------------------
// 3D-Würfelbrett (three.js): Becher schütteln, fünf Würfel rollen mit Physik über den Filz
//
//   const dice = await createDice(host, { tap(i) })     ohne WebGL kommt ein einfacher Ersatz
//   dice.set(vals, held)        ohne Animation hinstellen
//   await dice.roll(vals, held) behaltene Würfel bleiben auf der Leiste, der Rest rollt und zeigt am Ende vals
//   dice.hold(held)             Würfel auf die Leiste legen bzw. zurückholen
//   dice.rest() · dice.party() · dice.can(ja/nein) · dice.dispose()
//
// Der Wurf wird vorab durchgerechnet; danach wird jeder Würfel so gedreht, dass die gewünschte Zahl oben landet.
// ------------------------------------------------------------
import { css } from './kit.js';

export const ROLL_MS = 2700;
css('wf-css', `
.wf-taps button { position: absolute; width: 54px; height: 54px; margin: -27px 0 0 -27px; padding: 0; border: 0; background: none; border-radius: 14px; -webkit-tap-highlight-color: transparent; } .wf-taps button:disabled { pointer-events: none; }
.wf-flat { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; } .wf-flat div { display: flex; gap: 10px; padding: 26px 18px; border-radius: 22px; background: #8E2138; box-shadow: inset 0 0 0 7px #8A5532, inset 0 8px 20px rgba(0,0,0,.5); }
.wf-flat button { width: 52px; height: 52px; padding: 0; border: 0; border-radius: 12px; background: none; transition: transform .25s; } .wf-flat button[aria-pressed="true"] { transform: translateY(16px); } .wf-flat button[aria-pressed="true"] svg { box-shadow: 0 0 0 3px var(--accent); } .wf-flat svg { width: 100%; height: 100%; display: block; border-radius: 12px; } .wf-flat .go svg { animation: wf-go .3s linear infinite; } @keyframes wf-go { to { transform: rotate(360deg); } }
`);
export const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export const dieSvg = (n) => `<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="9" fill="#FFFAEF"/><path d="M0 28V31A9 9 0 0 0 9 40H31A9 9 0 0 0 40 31V28A9 9 0 0 1 31 37H9A9 9 0 0 1 0 28Z" fill="#D9C9AE"/><g fill="${n === 1 ? '#D8283C' : '#2A1A20'}">${(PIP[n] || []).map(([x, y]) => `<circle cx="${20 + x * 10}" cy="${19 + y * 10}" r="${n === 1 ? 5.5 : 4}"/>`).join('')}</g></svg>`;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Ersatz ohne WebGL ----------
function createFlat(host, { tap }) {
  let v = [0, 0, 0, 0, 0], h = [], go = [], on = false;
  const el = document.createElement('div'); el.className = 'wf-flat'; host.append(el);
  const draw = () => { el.innerHTML = `<div>${v.map((n, i) => `<button data-die="${i}" class="${go[i] ? 'go' : ''}" aria-pressed="${!!h[i]}" aria-label="Würfel ${n}" ${on ? '' : 'disabled'}>${dieSvg(n)}</button>`).join('')}</div>`; };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-die]'); if (b && on) tap(+b.dataset.die); });
  return { flat: true, set(a, b) { v = [...a]; h = [...b]; draw(); }, async roll(a, b) { h = [...b]; go = b.map((x) => !x); draw(); await wait(1300); go = []; v = [...a]; draw(); }, hold(b) { h = [...b]; draw(); }, rest() { h = []; draw(); }, party() {}, can(x) { if (on !== x) { on = x; draw(); } }, dispose() { el.remove(); } };
}

export async function createDice(host, opts) {
  let T, renderer;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return createFlat(host, opts);
    T = await import('./lib/three.min.js');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { console.warn('3D nicht verfügbar', e); return createFlat(host, opts); }
  const { Mesh, Group } = T, V = (x, y, z) => new T.Vector3(x, y, z), Q = () => new T.Quaternion();
  const rnd = (a, b) => a + Math.random() * (b - a), ease = (k) => k * k * (3 - 2 * k);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setClearAlpha(0);
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = 1;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const taps = document.createElement('div'); taps.className = 'wf-taps';
  host.append(renderer.domElement, taps);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 120);

  // ---------- Licht ----------
  scene.add(new T.HemisphereLight('#FFF1E0', '#5A1A2A', 1.55));
  const sun = new T.DirectionalLight('#FFF3DF', 2.9); sun.position.set(-4.5, 11, 4.5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; scene.add(sun);
  const rim = new T.DirectionalLight('#FF9FB0', .9); rim.position.set(7, 5, -7); scene.add(rim);

  // ---------- Brett: Holzrahmen, Filz, vorne die Leiste für behaltene Würfel ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
  const feltTex = (a, b) => tex(256, 256, (x) => { x.fillStyle = a; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 5200; i++) { x.globalAlpha = rnd(.05, .3); x.strokeStyle = Math.random() < .5 ? b : '#000'; const px = rnd(0, 256), py = rnd(0, 256), w = rnd(0, 6.28); x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(w) * 4, py + Math.sin(w) * 4); x.stroke(); } });
  const woodTex = tex(512, 256, (x) => { x.fillStyle = '#74421F'; x.fillRect(0, 0, 512, 256); for (let y = 0; y < 256; y += 1.6) { x.globalAlpha = rnd(.05, .32); x.strokeStyle = Math.random() < .55 ? '#3B1D0A' : '#B27840'; x.lineWidth = rnd(.6, 2.6); x.beginPath(); const p = rnd(0, 6), a = rnd(1, 5); for (let i = 0; i <= 512; i += 16) x.lineTo(i, y + Math.sin(i * .0123 * 2 + p) * a); x.stroke(); } });
  const rr = (s, x0, y0, x1, y1, r) => { s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return s; };
  const W = 4.25, Z0 = -2.75, Z1 = 1.75, RAIL = 2.93;            // Innenmaße des Wurffelds, Mitte der Leiste
  const frame = rr(new T.Shape(), -4.85, -3.35, 4.85, 3.95, .85);
  // Loch-Umriss: Path ist in Shape enthalten (gleiche Zeichenbefehle)
  for (const h of [[-W, Z0, W, Z1, .45], [-3.75, 2.3, 3.75, 3.56, .4]]) frame.holes.push(rr(new T.Shape(), ...h));
  const woodGeo = new T.ExtrudeGeometry(frame, { depth: .5, bevelEnabled: true, bevelThickness: .09, bevelSize: .09, bevelSegments: 3, curveSegments: 10 }); woodGeo.rotateX(Math.PI / 2);
  woodTex.repeat.set(.16, .3);
  const wood = new Mesh(woodGeo, new T.MeshStandardMaterial({ map: woodTex, roughness: .5, metalness: .03 })); wood.position.y = .36; wood.castShadow = wood.receiveShadow = true; scene.add(wood);
  const felt = feltTex('#7C1832', '#B23A58'); felt.repeat.set(3, 2.4);
  const floor = new Mesh(new T.PlaneGeometry(9.2, 6.8), new T.MeshStandardMaterial({ map: felt, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, .3); floor.receiveShadow = true; scene.add(floor);
  const felt2 = feltTex('#3A0F1C', '#7A2A40'); felt2.repeat.set(3, .6);
  const rail = new Mesh(new T.PlaneGeometry(7.7, 1.5), new T.MeshStandardMaterial({ map: felt2, roughness: 1 })); rail.rotation.x = -Math.PI / 2; rail.position.set(0, .012, RAIL); rail.receiveShadow = true; scene.add(rail);
  const gold = new T.MeshStandardMaterial({ color: '#E9B44C', roughness: .32, metalness: .75 });
  const slotMat = new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .13 });
  const slotX = (i) => (i - 2) * 1.42;
  for (let i = 0; i < 5; i++) { const s = new Mesh(new T.RingGeometry(.5, .545, 4, 1, Math.PI / 4), slotMat); s.rotation.x = -Math.PI / 2; s.position.set(slotX(i), .02, RAIL); scene.add(s); }
  const under = new Mesh(new T.PlaneGeometry(13, 10.5), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 20, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }) })); under.rotation.x = -Math.PI / 2; under.position.set(.1, -.2, .7); scene.add(under);

  // ---------- Würfel ----------
  const pips = (n) => tex(160, 160, (x) => {
    const g = x.createLinearGradient(0, 0, 160, 160); g.addColorStop(0, '#FFFCF4'); g.addColorStop(1, '#F6EBD6'); x.fillStyle = g; x.fillRect(0, 0, 160, 160);
    for (const [a, b] of PIP[n]) { const px = 80 + a * 39, py = 80 + b * 39, r = n === 1 ? 23 : 15.5, c = x.createRadialGradient(px - r * .25, py - r * .35, r * .1, px, py, r); c.addColorStop(0, n === 1 ? '#8E1023' : '#0E070B'); c.addColorStop(.75, n === 1 ? '#D8283C' : '#33212A'); c.addColorStop(1, n === 1 ? '#F0596A' : '#5D4650'); x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  });
  const FACE = [3, 4, 1, 6, 2, 5];                    // +x −x +y −y +z −z (gegenüber immer 7)
  const AX = { 3: V(1, 0, 0), 4: V(-1, 0, 0), 1: V(0, 1, 0), 6: V(0, -1, 0), 2: V(0, 0, 1), 5: V(0, 0, -1) };
  const mats = FACE.map((n) => new T.MeshStandardMaterial({ map: pips(n), roughness: .24, metalness: 0 }));
  const geo = new T.RoundedBoxGeometry(1, 1, 1, 5, .15);
  const D = Array.from({ length: 5 }, (_, i) => { const m = new Mesh(geo, mats); m.castShadow = m.receiveShadow = true; m.position.set(slotX(i) * .95, .5, -.5); scene.add(m); return { m, val: 1 + i, held: false, spot: V(slotX(i) * .95, .5, -.5), yaw: 0 }; });
  const upright = (val, yaw) => Q().setFromAxisAngle(V(0, 1, 0), yaw).multiply(Q().setFromUnitVectors(AX[val], V(0, 1, 0)));
  // Gelesene Zahl oben → Drehung so, dass sie auch gerade zum Betrachter liegt
  const flat = (val, yaw) => upright(val, yaw);

  // ---------- Becher ----------
  const cup = new Group(); {
    const leather = tex(256, 128, (x) => { x.fillStyle = '#4A2517'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 1500; i++) { x.globalAlpha = rnd(.05, .25); x.fillStyle = Math.random() < .5 ? '#7B452C' : '#1E0D07'; x.beginPath(); x.arc(rnd(0, 256), rnd(0, 128), rnd(.6, 2.6), 0, 7); x.fill(); } x.globalAlpha = .8; x.strokeStyle = '#E2B878'; x.lineWidth = 2; x.setLineDash([7, 6]); x.beginPath(); x.moveTo(0, 14); x.lineTo(256, 14); x.moveTo(0, 114); x.lineTo(256, 114); x.stroke(); }); leather.repeat.set(3, 1);
    const wall = new Mesh(new T.LatheGeometry([[0, -1.5], [1.16, -1.5], [1.24, -1.4], [1.42, 1.3], [1.42, 1.5], [1.28, 1.5], [1.26, 1.3], [1.08, -1.25], [0, -1.25]].map(([a, b]) => new T.Vector2(a, b)), 40), new T.MeshStandardMaterial({ map: leather, roughness: .62, side: T.DoubleSide })); wall.castShadow = true;
    const ring = new Mesh(new T.TorusGeometry(1.36, .085, 10, 44), gold); ring.rotation.x = Math.PI / 2; ring.position.y = 1.48;
    cup.add(wall, ring); cup.visible = false; scene.add(cup);
  }

  // ---------- Konfetti ----------
  const N = 130, conf = new T.InstancedMesh(new T.PlaneGeometry(.2, .12), new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }), N); conf.visible = false; conf.frustumCulled = false; scene.add(conf);
  ['#FFC247', '#FF6B7A', '#5ED28A', '#74ACFF', '#FFFFFF'].forEach((c, k, a) => { for (let i = k; i < N; i += a.length) conf.setColorAt(i, new T.Color(c)); });

  // ---------- Kamera und Bildtakt (zeichnet nur, wenn sich etwas bewegt) ----------
  let gone = false, busy = 0, raf = 0, canTap = false;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || gone) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const dir = V(0, 1, .44).normalize(), at = V(0, 0, .3), pts = [[-4.95, .6, -3.4], [4.95, .6, -3.4], [-4.95, .6, 4.05], [4.95, .6, 4.05], [-4.95, -.2, 4.05]].map((p) => V(...p));
    let lo = 8, hi = 60;
    for (let i = 0; i < 22; i++) { const d = (lo + hi) / 2; cam.position.copy(at).addScaledVector(dir, d); cam.lookAt(at); cam.updateMatrixWorld(); if (pts.every((p) => { const q = p.clone().project(cam); return Math.abs(q.x) < .995 && Math.abs(q.y) < .985; })) hi = d; else lo = d; }
    render(); place();
  }
  const render = () => { if (!gone) renderer.render(scene, cam); };
  function place() {      // unsichtbare Tippflächen über den Würfeln
    taps.innerHTML = D.map((d, i) => { const q = d.m.position.clone().project(cam); return `<button data-die="${i}" ${canTap && !busy ? '' : 'disabled'} aria-pressed="${d.held}" aria-label="Würfel ${d.val}${d.held ? ', wird behalten' : ''}" style="left:${((q.x + 1) / 2 * host.clientWidth).toFixed(1)}px;top:${((1 - q.y) / 2 * host.clientHeight).toFixed(1)}px"></button>`; }).join('');
  }
  taps.addEventListener('click', (e) => { const b = e.target.closest('[data-die]'); if (b && canTap && !busy) opts.tap(+b.dataset.die); });
  const jobs = new Set();
  function loop() { raf = 0; const now = performance.now(); for (const j of [...jobs]) { const k = Math.min(1, (now - j.t0) / j.ms); j.fn(k); if (k >= 1) { jobs.delete(j); j.done(); } } render(); if (jobs.size && !gone) raf = requestAnimationFrame(loop); }
  const tween = (ms, fn) => new Promise((done) => { if (gone) return done(); const j = { t0: performance.now(), ms, fn, done }; jobs.add(j); if (!raf) raf = requestAnimationFrame(loop); setTimeout(() => { if (jobs.has(j)) { jobs.delete(j); fn(1); done(); if (!jobs.size) render(); } }, ms + 250); });   // Notnagel, falls die Seite im Hintergrund ist
  const ro = new ResizeObserver(resize); ro.observe(host);

  // ---------- Physik: Würfel mit acht Ecken gegen Boden und Wände, untereinander als Kugeln ----------
  function simulate(n) {
    const dt = 1 / 240, G = 42, R = .72, inv = 6, C = [];
    for (const x of [-.46, .46]) for (const y of [-.46, .46]) for (const z of [-.46, .46]) C.push(V(x, y, z));
    const planes = [[V(0, 1, 0), 0], [V(1, 0, 0), -W + .04], [V(-1, 0, 0), -W + .04], [V(0, 0, 1), Z0 + .04], [V(0, 0, -1), -Z1 + .04]];
    const B = Array.from({ length: n }, (_, i) => ({ p: V(2.3 - (i % 2) * .5, 2.1 + i * .62, -.5 + rnd(-.7, .7)), v: V(rnd(-8.5, -2.5), rnd(-4, -1), rnd(-4.5, 4.5)), q: Q().set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), w: V(rnd(-10, 10), rnd(-10, 10), rnd(6, 20)), out: i * 11, tr: [] }));
    const r = V(), vc = V(), t = V(), x = V(), dq = Q(), d = V();
    const hit = (b, nrm, depth, e, mu) => {
      vc.copy(b.w).cross(r).add(b.v); const vn = vc.dot(nrm); if (vn >= 0) return;
      const j = -(1 + (vn < -1.6 ? e : 0)) * vn / (1 + inv * x.copy(r).cross(nrm).lengthSq());
      b.v.addScaledVector(nrm, j); b.w.addScaledVector(x.copy(r).cross(nrm), inv * j);
      t.copy(vc).addScaledVector(nrm, -vn); const s = t.length(); if (s < 1e-4) return; t.divideScalar(-s);
      const jt = Math.min(mu * j, s / (1 + inv * x.copy(r).cross(t).lengthSq())); b.v.addScaledVector(t, jt); b.w.addScaledVector(x.copy(r).cross(t), inv * jt);
    };
    let steps = 0;
    for (; steps < 420; steps++) {
      let calm = steps > 150;
      for (const b of B) {
        if (steps >= b.out) {
          b.v.y -= G * dt; b.w.multiplyScalar(.9985); b.v.multiplyScalar(.9992); b.p.addScaledVector(b.v, dt);
          dq.set(b.w.x * dt / 2, b.w.y * dt / 2, b.w.z * dt / 2, 0).multiply(b.q); b.q.set(b.q.x + dq.x, b.q.y + dq.y, b.q.z + dq.z, b.q.w + dq.w).normalize();
          for (const [nr, off] of planes) { let deep = 0; for (const c of C) { r.copy(c).applyQuaternion(b.q); const h = r.dot(nr) + b.p.dot(nr) - off; if (h < 0) { hit(b, nr, -h, nr.y ? .42 : .72, nr.y ? .32 : .1); deep = Math.max(deep, -h); } } if (deep) b.p.addScaledVector(nr, deep * .5); }
          if (b.v.lengthSq() > .05 || b.w.lengthSq() > .1) calm = false;
        } else calm = false;
      }
      for (let i = 0; i < n; i++) for (let k = i + 1; k < n; k++) {
        const a = B[i], b = B[k]; if (steps < Math.max(a.out, b.out)) continue;
        d.copy(b.p).sub(a.p); const l = d.length(); if (l >= 2 * R || !l) continue; d.divideScalar(l);
        const vn = t.copy(b.v).sub(a.v).dot(d); if (vn < 0) { const j = -(1.35) * vn / 2; a.v.addScaledVector(d, -j); b.v.addScaledVector(d, j); const s = j * .7; a.w.add(x.set(rnd(-s, s), 0, rnd(-s, s))); b.w.add(x.set(rnd(-s, s), 0, rnd(-s, s))); }
        const c = (2 * R - l) * .5; a.p.addScaledVector(d, -c); b.p.addScaledVector(d, c);
      }
      if (steps % 4 === 0) for (const b of B) b.tr.push([b.p.clone(), b.q.clone(), steps >= b.out]);
      if (calm) break;
    }
    // Endlage: nächste flache Stellung, die letzten Bilder blenden weich dorthin
    for (const b of B) {
      let up = null, best = -2; for (const v of [1, 2, 3, 4, 5, 6]) { const y = AX[v].clone().applyQuaternion(b.q).y; if (y > best) { best = y; up = v; } }
      const fix = Q().setFromUnitVectors(AX[up].clone().applyQuaternion(b.q), V(0, 1, 0)), qe = fix.multiply(b.q.clone()), pe = V(Math.max(-W + .74, Math.min(W - .74, b.p.x)), .5, Math.max(Z0 + .74, Math.min(Z1 - .8, b.p.z)));
      const L = b.tr.length, m = Math.min(16, L); for (let i = 0; i < m; i++) { const k = ease((i + 1) / m), f = b.tr[L - m + i]; f[0].lerp(pe, k); f[1].slerp(qe, k); }
      b.up = up;
    }
    return B;
  }

  // ---------- Abläufe ----------
  let chain = Promise.resolve();
  const enqueue = (fn) => (chain = chain.then(async () => { if (gone) return; busy++; place(); try { await fn(); } catch (e) { console.error(e); } busy--; render(); if (!gone) place(); }));
  const homeOf = (d, i) => (d.held ? V(slotX(i), .5, RAIL) : d.spot);
  function moveAll(list, ms = 380) {      // im Bogen an den Platz (Leiste oder Filz)
    if (!list.length) return Promise.resolve();
    const from = list.map((i) => [D[i].m.position.clone(), D[i].m.quaternion.clone()]), to = list.map((i) => [homeOf(D[i], i), flat(D[i].val, D[i].held ? 0 : D[i].yaw)]);
    return tween(ms, (k) => { const e = ease(k); list.forEach((i, n) => { const m = D[i].m; m.position.lerpVectors(from[n][0], to[n][0], e); m.position.y += Math.sin(k * Math.PI) * 1.1; m.quaternion.slerpQuaternions(from[n][1], to[n][1], e); m.scale.setScalar(1); m.visible = true; }); });
  }
  const api = {
    set(vals, held = []) { enqueue(async () => { D.forEach((d, i) => { d.val = vals[i]; d.held = !!held[i]; d.m.visible = true; d.m.scale.setScalar(1); d.m.position.copy(homeOf(d, i)); d.m.quaternion.copy(flat(d.val, d.held ? 0 : d.yaw)); }); }); },
    hold(held) { const ch = D.map((d, i) => i).filter((i) => D[i].held !== !!held[i]); if (!ch.length) return; enqueue(async () => { ch.forEach((i) => { D[i].held = !!held[i]; }); await moveAll(ch, 300); }); },
    rest() { enqueue(async () => { D.forEach((d, i) => { d.held = false; d.spot = V(slotX(i) * .95, .5, -.5); d.yaw = 0; }); await moveAll([0, 1, 2, 3, 4], 420); }); },
    roll(vals, held) {
      return enqueue(async () => {
        const go = D.map((_, i) => i).filter((i) => !held[i]), keep = D.map((_, i) => i).filter((i) => held[i] && (!D[i].held || D[i].val !== vals[i]));
        D.forEach((d, i) => { d.held = !!held[i]; if (d.held) d.val = vals[i]; }); if (keep.length) moveAll(keep, 320);
        // einsammeln: Würfel springen in den Becher
        const from = go.map((i) => [D[i].m.position.clone(), D[i].m.quaternion.clone()]), mouth = V(2.9, 2.9, .1);
        cup.visible = true; cup.rotation.set(0, 0, 0);
        await tween(330, (k) => { const e = ease(k); cup.position.set(2.9 + (1 - e) * 5, 1.75 + (1 - e) * 2.5, .1); cup.rotation.z = -.5 * (1 - e); go.forEach((i, n) => { const m = D[i].m, q = Math.max(0, Math.min(1, k * 1.35 - n * .06)); m.position.lerpVectors(from[n][0], mouth, q); m.position.y += Math.sin(q * Math.PI) * 1.3; m.rotateX(.16); m.scale.setScalar(1 - .5 * q); }); });
        go.forEach((i) => { D[i].m.visible = false; });
        // schütteln
        await tween(520, (k) => { const a = Math.sin(k * Math.PI), w = k * 34; cup.position.set(2.9 + Math.sin(w) * .3 * a, 1.75 + k * .5 + Math.abs(Math.cos(w * .9)) * .32 * a, .1 + Math.cos(w * .7) * .2 * a); cup.rotation.set(Math.cos(w) * .16 * a, 0, Math.sin(w * 1.1) * .2 * a); });
        // ausleeren
        const B = simulate(go.length), frames = Math.max(...B.map((b) => b.tr.length));
        B.forEach((b, n) => { const d = D[go[n]]; d.val = vals[go[n]]; b.fix = Q().setFromUnitVectors(AX[d.val], AX[b.up]); });
        const dur = Math.min(1720, frames / 60 * 1000);
        tween(620, (k) => { const e = ease(Math.min(1, k * 2.6)), o = ease(Math.max(0, k * 1.6 - .6)); cup.position.set(2.9 + .5 * e + o * 5.5, 2.25 + .35 * e + o * 2, .1); cup.rotation.set(0, 0, 1.95 * e - .7 * o); if (k >= 1) cup.visible = false; });
        await wait(60);
        const M = Q();
        await tween(dur, (k) => { const f = k * (frames - 1); B.forEach((b, n) => { const L = b.tr.length - 1, a = Math.min(L, Math.floor(f)), z = Math.min(L, a + 1), m = D[go[n]].m; if (!b.tr[a][2]) return; m.visible = true; m.scale.setScalar(Math.min(1, .6 + (a - b.out / 4) * .06)); m.position.lerpVectors(b.tr[a][0], b.tr[z][0], f - Math.floor(f)); m.quaternion.copy(M.slerpQuaternions(b.tr[a][1], b.tr[z][1], f - Math.floor(f)).multiply(b.fix)); }); });
        B.forEach((b, n) => { const d = D[go[n]]; d.spot = d.m.position.clone(); d.spot.y = .5; const a = V(1, 0, 0).applyQuaternion(flat(d.val, 0).invert()).applyQuaternion(d.m.quaternion); d.yaw = Math.atan2(-a.z, a.x); d.m.scale.setScalar(1); d.m.visible = true; });
      });
    },
    party() {       // Fünferpasch: Würfel hüpfen, Konfetti regnet
      enqueue(async () => {
        const c = Array.from({ length: N }, () => ({ p: V(rnd(-1, 1), .6, rnd(-1, 1)), v: V(rnd(-5, 5), rnd(7, 15), rnd(-4, 5)), r: V(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)) })), mt = new T.Matrix4(), q = Q(), eu = new T.Euler(), s = V(1, 1, 1), p = V();
        const base = D.map((d) => [d.m.position.y, d.m.quaternion.clone()]), sp = Q(); conf.visible = true;
        await tween(1900, (k) => {
          const t = k * 1.9; c.forEach((x, i) => { p.copy(x.p).addScaledVector(x.v, t * .8); p.y -= 11 * t * t * .8; eu.set(x.r.x * t, x.r.y * t, x.r.z * t); s.setScalar(k > .8 ? (1 - k) * 5 : 1); conf.setMatrixAt(i, mt.compose(p, q.setFromEuler(eu), s)); }); conf.instanceMatrix.needsUpdate = true;
          D.forEach((d, i) => { const j = Math.max(0, Math.min(1, (t - i * .13) / .75)); d.m.position.y = base[i][0] + Math.sin(j * Math.PI) * 1.9; d.m.quaternion.copy(sp.setFromAxisAngle(V(0, 1, 0), ease(j) * Math.PI * 2)).multiply(base[i][1]); });
        });
        conf.visible = false;
      });
    },
    read: () => D.map((d) => [1, 2, 3, 4, 5, 6].reduce((a, b) => (AX[b].clone().applyQuaternion(d.m.quaternion).y > AX[a].clone().applyQuaternion(d.m.quaternion).y ? b : a))),      // was liegt oben? (für Tests)
    can(x) { if (canTap !== x) { canTap = x; place(); } },
    dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); jobs.clear(); scene.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); } }); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); taps.remove(); }
  };
  resize();
  return api;
}
