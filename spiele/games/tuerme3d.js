// ------------------------------------------------------------
// 3D-Kulisse für Turmzauber (three.js): Abendhimmel mit drei Zaubertürmen
// Je mehr Karten eines Turms weg sind, desto höher wächst er. Ist er frei, gehen die Lichter an.
//   const t = await createTowers(host)      null ohne WebGL (dann bleibt der gemalte Himmel)
//   t.layout({ xs, ground, top })           Bildpunkte: Mitte der Türme, Bodenlinie, höchste Spitze
//   t.set([0–1, 0–1, 0–1], sofort) · t.burst(i) · t.dispose()
// ------------------------------------------------------------
export async function createTowers(host) {
  let T, renderer;
  try {
    if (!document.createElement('canvas').getContext('webgl2')) return null;
    T = await import('./lib/three.min.js');
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { console.warn('3D nicht verfügbar', e); return null; }
  const { Mesh, Group } = T, rnd = (a, b) => a + Math.random() * (b - a), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setClearAlpha(0);
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; host.append(renderer.domElement);
  const scene = new T.Scene(), DIST = 24, cam = new T.PerspectiveCamera(30, 1, 1, 90); cam.position.z = DIST;
  scene.add(new T.HemisphereLight('#FFB7A0', '#3B1450', 1.25));
  const sun = new T.DirectionalLight('#FFC58A', 3.1); sun.position.set(-7, 5, 6); scene.add(sun);
  const back = new T.DirectionalLight('#8F6BFF', 1.7); back.position.set(8, 3, -4); scene.add(back);

  // ---------- Texturen ----------
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const brick = tex(512, 512, (x) => {
    x.fillStyle = '#5D4A66'; x.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 20; r++) for (let c = -1; c < 11; c++) { const s = rnd(-14, 14), px = c * 51.2 + (r % 2 ? 25.6 : 0), py = r * 25.6; x.fillStyle = `rgb(${176 + s},${152 + s},${166 + s})`; x.beginPath(); x.roundRect(px + 1.5, py + 1.5, 48, 22.5, 4); x.fill(); x.fillStyle = 'rgba(255,240,230,.22)'; x.fillRect(px + 4, py + 2.5, 42, 3); x.fillStyle = 'rgba(40,15,50,.22)'; x.fillRect(px + 4, py + 20, 42, 3.5); }
  }); brick.wrapS = brick.wrapT = T.RepeatWrapping;
  const shingle = (a, b) => { const t = tex(256, 256, (x) => { x.fillStyle = b; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 9; r++) for (let c = -1; c < 9; c++) { x.fillStyle = a; x.globalAlpha = rnd(.75, 1); x.beginPath(); x.roundRect(c * 32 + (r % 2 ? 16 : 0) + 1, r * 28.4 - 8, 30, 33, [0, 0, 15, 15]); x.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2.5, 1); return t; };
  const glowTex = tex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
  const windowTex = tex(64, 96, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(4, 96); x.lineTo(4, 34); x.quadraticCurveTo(6, 6, 32, 2); x.quadraticCurveTo(58, 6, 60, 34); x.lineTo(60, 96); x.fill(); x.strokeStyle = '#8A5A2B'; x.lineWidth = 6; x.beginPath(); x.moveTo(32, 2); x.lineTo(32, 96); x.moveTo(4, 50); x.lineTo(60, 50); x.stroke(); });

  // ---------- Türme (Höhe 10, Fuß bei y = 0) ----------
  const gold = new T.MeshStandardMaterial({ color: '#F2BE55', roughness: .3, metalness: .7 });
  const stone = (ry) => { const t = brick.clone(); t.needsUpdate = true; t.repeat.set(2, ry); return new T.MeshStandardMaterial({ map: t, roughness: .92 }); };
  const LOOK = [{ roof: ['#8E5BE8', '#4A259B'], glow: '#C79BFF' }, { roof: ['#F0654F', '#A02A33'], glow: '#FFC27A' }, { roof: ['#23B3A6', '#0C6268'], glow: '#8CFFE6' }];
  const towers = LOOK.map((L, i) => {
    const g = new Group(), body = stone(4.5), up = stone(1.2), add = (geo, m, y, x = 0, z = 0) => { const o = new Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    const roof = new T.MeshStandardMaterial({ map: shingle(...L.roof), roughness: .6 });
    add(new T.CylinderGeometry(.86, 1.12, 6.2, 28), body, 3.1);
    add(new T.CylinderGeometry(1.2, .88, .5, 28), up, 6.4); add(new T.CylinderGeometry(1.2, 1.2, .22, 28), up, 6.75);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, m = add(new T.BoxGeometry(.3, .3, .2), up, 6.98, Math.sin(a) * 1.12, Math.cos(a) * 1.12); m.rotation.y = a; }
    const slim = i === 1 ? .78 : .7; add(new T.CylinderGeometry(slim, slim, 1.35, 24), up, 7.35);
    add(new T.ConeGeometry(slim + .38, 2.15, 28), roof, 9.05); add(new T.TorusGeometry(slim + .34, .06, 8, 32), gold, 8.0).rotation.x = Math.PI / 2;
    // kleiner Erker
    const side = i === 2 ? -1 : 1; add(new T.CylinderGeometry(.36, .36, 1.2, 16), up, 4.75, side * .98, .25); add(new T.ConeGeometry(.36, .6, 16), up, 3.9, side * .98, .25).rotation.x = Math.PI; add(new T.ConeGeometry(.52, 1.05, 18), roof, 5.85, side * .98, .25);
    const orb = add(new T.SphereGeometry(.17, 16, 12), new T.MeshBasicMaterial({ color: '#6B4A7A' }), 10.25);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: L.glow, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); halo.position.y = 10.25; halo.scale.setScalar(3.4); g.add(halo);
    const wm = new T.MeshBasicMaterial({ map: windowTex, transparent: true, color: '#3A2147' });
    for (const [x, y, w, r] of [[0, 7.4, .36, slim], [-.42, 5.4, .34, .89], [.3, 3.7, .34, .96], [-.3, 2.1, .34, 1.02], [side * .98, 4.85, .22, .62]]) { const a = x === side * .98 ? 0 : x; const m = add(new T.PlaneGeometry(w, w * 1.5), wm, y, x === side * .98 ? x : Math.sin(a) * (r + .03), x === side * .98 ? .63 : Math.cos(a) * (r + .03)); m.rotation.y = x === side * .98 ? 0 : a; }
    const lamp = new T.PointLight(L.glow, 0, 9, 1.6); lamp.position.set(0, 7.2, 2.4); g.add(lamp);
    const beam = new Mesh(new T.CylinderGeometry(.55, 1.5, 16, 24, 1, true), new T.MeshBasicMaterial({ color: L.glow, transparent: true, opacity: 0, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false })); beam.position.y = 8; g.add(beam);
    scene.add(g);
    return { g, orb, halo, wm, lamp, beam, glow: new T.Color(L.glow), p: 0, to: 0, lit: 0, flash: 0, base: 0, h: 10, k: 1 };
  });

  // ---------- Hügel, Mond, Sterne, Glühpunkte ----------
  const hill = (color, z, amp, off) => { const s = new T.Shape(); s.moveTo(-22, -30); for (let x = -22; x <= 22; x += .5) s.lineTo(x, Math.sin(x * .55 + off) * amp + Math.sin(x * 1.37 + off * 2) * amp * .4); s.lineTo(22, -30); const m = new Mesh(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), new T.MeshBasicMaterial({ color })); m.position.z = z; scene.add(m); return m; };
  const hills = [hill('#6B2458', -9, 1.1, 1), hill('#471845', -5, .7, 3.4), hill('#2B0F33', 1.4, .28, 5)];
  const moon = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#FFE3BD', transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false })); moon.scale.setScalar(6.5); moon.position.z = -14; scene.add(moon);
  const disc = new Mesh(new T.CircleGeometry(.95, 40), new T.MeshBasicMaterial({ color: '#FFF0D6' })); disc.position.z = -13.5; scene.add(disc);
  const pts = (n, size, color, f) => { const b = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(f(i), i * 3); b.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.Points(b, new T.PointsMaterial({ size, map: glowTex, color, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.frustumCulled = false; scene.add(m); return m; };
  const stars = pts(90, .32, '#FFE9F2', () => [rnd(-9, 9), rnd(-2, 14), -15]);
  const motes = pts(46, .26, '#FFD08A', () => [rnd(-5.5, 5.5), rnd(-9, 9), rnd(-2, 3)]), drift = Array.from({ length: 46 }, () => [rnd(.25, .8), rnd(0, 6.3)]);
  const SP = 90, spark = pts(SP, .42, '#FFFFFF', () => [0, -99, 0]), sv = Array.from({ length: SP }, () => ({ v: [0, 0, 0], t: 9 })); let sn = 0;
  // schwebender Eindruck: die Kamera pendelt leicht

  // ---------- Maße und Takt ----------
  let gone = false, raf = 0, last = 0, L = null, W = 1, H = 1, half = 5;
  const wx = (px) => (px / W - .5) * 10, wy = (py) => half - py / H * half * 2;
  function size() {
    W = host.clientWidth; H = host.clientHeight; if (!W || !H || gone) return;
    renderer.setSize(W, H, false); half = 5 * H / W; cam.fov = Math.atan(half / DIST) * 360 / Math.PI; cam.aspect = W / H; cam.updateProjectionMatrix();
    if (L) place(); frame(true);
  }
  function place() {
    const gy = wy(L.ground); hills[0].position.y = gy + 2.6; hills[1].position.y = gy + 1.1; hills[2].position.y = gy + .05;
    moon.position.set(1.15, half * 1.6 * .78, -14); disc.position.set(1.15, half * 1.6 * .78, -13.5); stars.position.y = half - 8;
    towers.forEach((t, i) => { t.k = Math.min(1.02, Math.max(.5, (wy(L.top) - gy) / 10.6)); t.g.scale.set(Math.min(1, t.k * 1.12), t.k, Math.min(1, t.k * 1.12)); t.g.position.x = wx(L.xs[i]); t.base = gy - .15; });
  }
  function update(now, dt) {
    let moving = false;
    towers.forEach((t, i) => {
      const d = t.to - t.p; if (Math.abs(d) > .002) { t.p += d * Math.min(1, dt * 4.5); moving = true; } else t.p = t.to;
      const on = t.to >= 1 ? 1 : 0; t.lit += (on - t.lit) * Math.min(1, dt * 3); if (Math.abs(on - t.lit) > .01) moving = true; t.flash = Math.max(0, t.flash - dt * .75); if (t.flash) moving = true;
      const shake = Math.abs(d) > .02 ? Math.sin(now * .05) * .03 : 0, show = .47 + .53 * t.p;      // zu Beginn schauen die Dächer hervor
      t.g.position.y = t.base - 10.4 * t.k * (1 - show); t.g.position.x = wx(L?.xs[i] ?? W / 2) + shake; t.g.rotation.y = calm ? 0 : Math.sin(now * .0003 + i) * .06;
      const fl = t.lit * (.88 + .12 * Math.sin(now * .006 + i * 2)); t.wm.color.set('#3A2147').lerp(new T.Color('#FFD98A'), t.lit); t.orb.material.color.set('#7A5688').lerp(t.glow, .15 + t.lit * .85); t.halo.material.opacity = fl * .9; t.lamp.intensity = fl * 9; t.beam.material.opacity = t.flash * .38; t.beam.scale.set(1 + (1 - t.flash) * .6, 1, 1 + (1 - t.flash) * .6);
    });
    const m = motes.geometry.attributes.position; if (!calm) for (let i = 0; i < drift.length; i++) { let y = m.getY(i) + drift[i][0] * dt; if (y > half + 1) y = -half - 1; m.setY(i, y); m.setX(i, m.getX(i) + Math.sin(now * .001 + drift[i][1]) * dt * .25); } m.needsUpdate = true;
    motes.material.opacity = .75 + .25 * Math.sin(now * .002); stars.material.opacity = .7 + .3 * Math.sin(now * .0013);
    const a = spark.geometry.attributes.position; let any = false; sv.forEach((s, i) => { if (s.t > 1.5) { a.setY(i, -99); return; } any = true; s.t += dt; s.v[1] -= 6 * dt; a.setXYZ(i, a.getX(i) + s.v[0] * dt, a.getY(i) + s.v[1] * dt, a.getZ(i) + s.v[2] * dt); }); a.needsUpdate = true;
    if (!calm) { cam.position.x = Math.sin(now * .00023) * .35; cam.position.y = Math.sin(now * .00031) * .15; cam.lookAt(cam.position.x * .6, cam.position.y * .6, 0); }
    return moving || any;
  }
  function frame(once) {
    if (gone) return; const now = performance.now(), dt = Math.min(.1, (now - last) / 1000 || .016);
    const run = !document.hidden && (!calm || once !== true);
    if (once === true || now - last > 30) { last = now; const go = update(now, dt); renderer.render(scene, cam); if (calm && !go) { raf = 0; return; } }      // 30 Bilder pro Sekunde reichen
    if (run && once !== true) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && !gone) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else kick(); };
  document.addEventListener('visibilitychange', vis);
  const ro = new ResizeObserver(size); ro.observe(host); size(); kick();
  return {
    layout(l) { L = l; place(); frame(true); kick(); },
    set(p, now) { towers.forEach((t, i) => { t.to = p[i]; if (now) { t.p = p[i]; t.lit = p[i] >= 1 ? 1 : 0; } }); if (now) frame(true); kick(); },
    burst(i) { const t = towers[i], a = spark.geometry.attributes.position, y = t.base + 10 * t.k; t.flash = 1; spark.material.color.copy(t.glow); for (let k = 0; k < 45; k++) { const q = sn++ % SP, w = rnd(0, 6.3), v = rnd(1.5, 6); a.setXYZ(q, t.g.position.x, y - .4, .8); sv[q] = { v: [Math.cos(w) * v, rnd(1, 7), rnd(-1, 2)], t: rnd(0, .35) }; } kick(); },
    dispose() { gone = true; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('visibilitychange', vis); scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove(); }
  };
}
