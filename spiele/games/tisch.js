// ------------------------------------------------------------
// 3D-Tisch für Kartenspiele (Kartenklau, Letzte Karte)
// Eine gekippte Platte aus CSS-3D. Karten und Stapel liegen in Tischkoordinaten darauf,
// Namen und Zahlen liegen flach darüber; proj() rechnet Tisch → Bild.
// ------------------------------------------------------------
import { css } from './kit.js';

css('kk-tisch', `
/* Tisch in 3D: gekippte Platte, darauf Karten und Stapel; Namen liegen flach darüber (Punkte aus proj()) */
.kk-table { position: relative; flex: 1; min-height: 268px; max-height: 470px; }
.kk-scene { position: absolute; left: 50%; top: 50%; width: 358px; height: 350px; margin: -175px 0 0 -179px; transform: scale(var(--kk-s, 1)); }
.kk-view { position: absolute; inset: 0; perspective: 900px; perspective-origin: 50% 172px; }
.kk-plane { position: absolute; left: 50%; top: 172px; width: 0; height: 0; transform-style: preserve-3d; transform: rotateX(46deg); }
.kk-plane * { transform-style: preserve-3d; }
.kk-disc { position: absolute; left: -174px; top: -212px; width: 348px; height: 424px; border-radius: 48%; }
.kk-disc.sh { background: radial-gradient(closest-side, rgba(0,0,0,.75) 70%, transparent); transform: translateZ(-62px) scale(1.12); }
.kk-disc.w { background: #4A2912; } .kk-disc.w.t { background: linear-gradient(100deg, #A3683C, #C98A55 30%, #8F5830 62%, #B97A48); box-shadow: inset 0 0 0 1.5px rgba(255,225,180,.45); }
.kk-disc.f { left: -161px; top: -198px; width: 322px; height: 396px; background: radial-gradient(90% 75% at 50% 32%, var(--felt-a, #2592AC), var(--felt-b, #15667F) 52%, var(--felt-c, #0B4256)); box-shadow: inset 0 10px 22px rgba(0,0,0,.55), inset 0 0 0 2px rgba(0,0,0,.35); }
.kk-disc.f::after { content: ''; position: absolute; inset: 15px; border-radius: 48%; border: 2px solid rgba(255,220,150,.28); }
.kk-at { position: absolute; left: 0; top: 0; width: var(--w); height: calc(var(--w) * 1.4); margin: calc(var(--w) * -.7) 0 0 calc(var(--w) * -.5); }
.kk-spot { border-radius: 11% / 8%; border: 2px dashed rgba(255,255,255,.42); transform: translate3d(var(--x), var(--y), 1px); }
.kk-pile { transform: translate3d(var(--x), var(--y), 1px) rotateZ(var(--r, 0deg)); }
.kk-pile > i { position: absolute; display: block; transition: height .4s, transform .4s; }
.kk-pile .g { inset: -2px -5px -5px -2px; border-radius: 8px; background: rgba(0,0,0,.4); }
.kk-pile .s { background: repeating-linear-gradient(0deg, #FFF8EC 0 1.200px, #C9B89E 1.200px 2.200px); }
.kk-pile .s.v { left: 2%; right: 2%; bottom: 0; height: var(--h); transform-origin: 50% 100%; transform: rotateX(-90deg); }
.kk-pile .s.l { top: 2%; bottom: 2%; left: 0; width: var(--h); transform-origin: 0 50%; transform: rotateY(-90deg); background: repeating-linear-gradient(90deg, #E9DCC6 0 1.200px, #A8977E 1.200px 2.200px); }
.kk-pile .s.r { top: 2%; bottom: 2%; right: 0; width: var(--h); transform-origin: 100% 50%; transform: rotateY(90deg); background: repeating-linear-gradient(270deg, #E9DCC6 0 1.200px, #A8977E 1.200px 2.200px); }
.kk-pile .t { inset: 0; transform: translateZ(var(--h)); } .kk-pile svg, .kk-in svg { width: 100%; height: 100%; display: block; }
/* Mitspieler */
.kk-seat { position: absolute; left: var(--px); top: var(--py); width: 70px; height: 58px; margin: -31px 0 0 -35px; pointer-events: none; }
.kk-seat .avatar { position: absolute; left: 4px; top: 5px; box-shadow: 0 3px 0 rgba(0,0,0,.4); }
.kk-seat .nm { position: absolute; left: -2px; right: -2px; bottom: 0; text-align: center; font-size: 12px; font-weight: 600; line-height: 16px; border-radius: 8px; padding: 0 4px 1px; background: rgba(3,20,29,.78); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kk-seat .cnt { position: absolute; right: 5px; top: 17px; min-width: 25px; padding: 0 4px; border-radius: 9px; background: #fff; color: #22182E; font-family: var(--display); font-weight: 800; font-size: 16px; line-height: 21px; text-align: center; box-shadow: 0 2px 0 rgba(0,0,0,.4); font-variant-numeric: tabular-nums; animation: kk-pop .35s cubic-bezier(.3,1.6,.5,1); }
.kk-seat .held { position: absolute; left: 9px; top: -9px; width: 22px; height: 20px; } .kk-seat .held i { position: absolute; left: 4px; width: 13px; height: 19px; border-radius: 2.500px; background: #E8623A; border: 1.500px solid #FFF3DC; transform: rotate(-15deg); transform-origin: 50% 120%; } .kk-seat .held i + i { transform: rotate(15deg); }
.kk-seat.out { opacity: .5; filter: grayscale(1); } .kk-seat.out .cnt { font-size: 12px; } .kk-seat.sit { opacity: .55; }
.kk-seat.win .nm { background: #FFC247; color: #3A2000; }
.kk-seat .ok { position: absolute; left: 25px; top: 0; width: 18px; height: 18px; border-radius: 50%; background: #46C98B; color: #06321F; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 0 rgba(0,0,0,.35); animation: kk-pop .25s cubic-bezier(.3,1.6,.5,1); } .kk-seat .ok svg { width: 11px; height: 11px; }
@keyframes kk-pop { from { transform: scale(0); } }
.kk-pot { position: absolute; left: var(--px); top: var(--py); transform: translate(-50%, -50%); padding: 2px 11px 3px; border-radius: 12px; background: rgba(3,20,29,.82); font-family: var(--display); font-weight: 700; font-size: 14px; color: #fff; white-space: nowrap; }
.kk-pot.hot { background: #FFC247; color: #3A2000; box-shadow: 0 3px 0 #B9801C; }
`);

// Platz am Tisch in Tischkoordinaten (Mitte 0/0, vorne = +y). Erster Platz ist immer vorne, dann im Uhrzeigersinn ab links
export const mir = (l, mid = []) => [...l, ...mid, ...[...l].reverse().map(([x, y]) => [-x, y])];
export const SEATS = { 2: [[0, -214]], 3: mir([[-112, -186]]), 4: mir([[-138, -108]], [[0, -217]]), 5: mir([[-139, 4], [-84, -206]]), 6: mir([[-139, 34], [-130, -150]], [[0, -216]]),
  7: mir([[-139, 74], [-142, -50], [-84, -212]]), 8: mir([[-138, 96], [-143, -22], [-120, -176]], [[0, -218]]),
  9: mir([[-138, 104], [-144, 6], [-130, -96], [-48, -216]]), 10: mir([[-138, 112], [-144, 24], [-140, -70], [-92, -182]], [[0, -224]]) };
const TILT = 46 * Math.PI / 180;
export const proj = (x, y, z = 0) => { const k = 900 / (900 - (y * Math.sin(TILT) + z * Math.cos(TILT))); return [179 + x * k, 172 + (y * Math.cos(TILT) - z * Math.sin(TILT)) * k]; };
export const high = (n) => (n > 0 ? Math.min(46, 2 + n * 1.5) : 0);
export const pileHtml = (back, n, w, x, y, r = 0) => `<div class="kk-at kk-pile" style="--w:${w}px;--x:${x}px;--y:${y}px;--r:${r}deg;--h:${high(n)}px"><i class="g"></i><i class="s l"></i><i class="s r"></i><i class="s v"></i><i class="t">${back}</i></div>`;
// Platte: Schatten, Holz, Filz
export const TABLE = `<div class="kk-disc sh"></div>${[-30, -24, -18, -12, -7].map((z) => `<div class="kk-disc w" style="transform:translateZ(${z}px)"></div>`).join('')}<div class="kk-disc w t"></div><div class="kk-disc f" style="transform:translateZ(.6px)"></div>`;
// Szene hat feste Maße und wird auf den freien Platz skaliert
export function fit(root) {
  const t = root.querySelector('.kk-table'); if (!t) return;
  root.style.setProperty('--kk-s', Math.min(1.5, t.clientWidth / 358, t.clientHeight / 340).toFixed(3));
}
