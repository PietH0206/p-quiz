// ------------------------------------------------------------
// Schachtel-Cover: jedes Spiel hat ein eigenes gezeichnetes Bild (160 × 120).
// Stil: flache, kräftige Flächen, Licht von links oben, Schattenseite rechts.
// ------------------------------------------------------------
const CREAM = '#FFF3DC', INK = '#1E1424';
const shade = (d, o = .16) => `<path d="${d}" fill="#000" opacity="${o}"/>`;

// Spielfigur
// Rakete von Cosmic Clash
const rocket = (x, y, rot, c, d) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-4 17 L0 31 L4 17 Z" fill="#FFD266"/><path d="M-8 4 L-15 15 V21 L-6 15 Z M8 4 L15 15 V21 L6 15 Z" fill="${d}"/><path d="M0 -22 C8 -14 10 -3 9 7 L6 17 H-6 L-9 7 C-10 -3 -8 -14 0 -22 Z" fill="${c}"/><path d="M0 -22 C4.500 -17.500 7 -13 8.200 -8 H-8.200 C-7 -13 -4.500 -17.500 0 -22 Z" fill="#fff"/><circle cy="0" r="4.600" fill="#fff"/><circle cy="0" r="3" fill="#0B2A4A"/><rect x="-8.500" y="8.500" width="17" height="3" fill="#fff"/></g>`;
const pawn = (x, y, s, c, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})">
  <ellipse cy="40" rx="19" ry="4.5" fill="#000" opacity=".22"/>
  <path d="M-17 40 C-15 22 -7 17 -6 4 H6 C7 17 15 22 17 40 Q0 45 -17 40 Z" fill="${c}"/>${shade('M1 4 H6 C7 17 15 22 17 40 Q9 43 3 42 Z')}
  <circle cy="-6" r="12.5" fill="${c}"/>${shade('M2 -18.3 A12.5 12.5 0 0 1 2 6.3 A17 17 0 0 0 2 -18.3 Z')}
  <ellipse cx="-4.5" cy="-11" rx="3.6" ry="2.4" fill="#fff" opacity=".6"/>${extra}</g>`;

// Strahlen im Hintergrund
const rays = (cx, cy, n, c, o = 1) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = a + Math.PI / n, r = 220;
    d += `M${cx} ${cy} L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)} L${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)} Z `;
  }
  return `<path d="${d}" fill="${c}" opacity="${o}"/>`;
};
const star = (x, y, r, c) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1 L.25 -.25 L1 0 L.25 .25 L0 1 L-.25 .25 L-1 0 L-.25 -.25 Z" fill="${c}"/>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9 C-12 0 -9 -9 -4 -9 C-1 -9 0 -6 0 -5 C0 -6 1 -9 4 -9 C9 -9 12 0 0 9 Z" fill="${c}"/>`;
const spade = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 C2 -5 10 -1 10 4 C10 9 4 9 1.5 6 L4 11 H-4 L-1.5 6 C-4 9 -10 9 -10 4 C-10 -1 -2 -5 0 -10 Z" fill="${c}"/>`;

const ART = {
  // Schallplatte, die aus der Hülle rutscht
  pquiz: ['#B3134F', () => `${rays(100, 64, 14, '#C91F5E')}
    <circle cx="103" cy="66" r="43" fill="#000" opacity=".2"/><circle cx="101" cy="62" r="43" fill="#1D0F1C"/>
    <g fill="none" stroke="#4A2A44" stroke-width="1.2"><circle cx="101" cy="62" r="37"/><circle cx="101" cy="62" r="31"/><circle cx="101" cy="62" r="25"/></g>
    <path d="M101 62 L128 30 A42 42 0 0 1 138 42 Z M101 62 L74 94 A42 42 0 0 1 64 82 Z" fill="#fff" opacity=".1"/>
    <circle cx="101" cy="62" r="16" fill="#FFC247"/><circle cx="101" cy="62" r="3" fill="#1D0F1C"/>
    <g transform="rotate(-8 50 62)"><rect x="17" y="27" width="66" height="72" rx="3" fill="#000" opacity=".22" transform="translate(3 4)"/>
    <rect x="17" y="27" width="66" height="72" rx="3" fill="#2FC7B5"/><path d="M83 27 V99 H60 Z" fill="#25A99A"/>
    <path d="M41 80 V46 L66 40 V74" fill="none" stroke="${CREAM}" stroke-width="5" stroke-linejoin="round"/><path d="M41 53 L66 47" stroke="${CREAM}" stroke-width="5"/>
    <ellipse cx="35.5" cy="80" rx="8" ry="6" fill="${CREAM}" transform="rotate(-16 35.5 80)"/><ellipse cx="60.5" cy="74" rx="8" ry="6" fill="${CREAM}" transform="rotate(-16 60.5 74)"/></g>`],

  // Spielautomat
  klau: ['#0E4C63', () => `<path d="M0 0H160V120H0Z" fill="#14647F"/><path d="M-10 120 L80 20 L170 120 Z" fill="#1B7893" opacity=".7"/>
    ${[[-26, 44, '2', '#D42F3E'], [26, 116, '5', '#22182E']].map(([r, x, t, c]) => `<g transform="translate(${x} 62) rotate(${r})"><rect x="-21" y="-30" width="42" height="60" rx="6" fill="${CREAM}"/><path d="M2 -30 H15 Q21 -30 21 -24 V24 Q21 30 15 30 H2 Z" fill="#000" opacity=".07"/><text x="-13" y="-13" font-size="17" font-weight="800" text-anchor="middle" font-family="Gabarito, sans-serif" fill="${c}">${t}</text></g>`).join('')}
    <g transform="translate(80 58) rotate(-4)"><rect x="-30" y="-43" width="60" height="86" rx="8" fill="#fff"/><path d="M6 -43 H22 Q30 -43 30 -35 V35 Q30 43 22 43 H6 Z" fill="#000" opacity=".06"/>
      <text x="-19" y="-22" font-size="24" font-weight="800" text-anchor="middle" font-family="Gabarito, sans-serif" fill="${INK}">A</text><path d="M19 22 C22 27 28 30 28 35 C28 39 23 40 20 37 L22 42 H16 L18 37 C15 40 10 39 10 35 C10 30 16 27 19 22 Z" fill="${INK}"/>
      <path d="M-34 -10 Q0 -22 34 -10 Q35 10 17 10 Q4 10 0 1 Q-4 10 -17 10 Q-35 10 -34 -10 Z" fill="${INK}"/><path d="M32 -10 L46 -18 L43 -7 L48 2 L33 -3 Z" fill="${INK}"/>
      <ellipse cx="-15" cy="-2.500" rx="8.500" ry="6" fill="#fff"/><ellipse cx="15" cy="-2.500" rx="8.500" ry="6" fill="#fff"/><circle cx="-11" cy="-2" r="3.600" fill="${INK}"/><circle cx="19" cy="-2" r="3.600" fill="${INK}"/><path d="M-9 21 Q0 28 9 21" stroke="${INK}" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>
    <path d="M20 120 C22 104 32 98 42 101 L58 104 Q66 106 63 111 L50 111 L68 113 Q74 115 70 120 Z" fill="#FFC247"/><path d="M140 120 C138 104 128 98 118 101 L102 104 Q94 106 97 111 L110 111 L92 113 Q86 115 90 120 Z" fill="#E69A1F"/>`],
  letzte: ['#4B3674', () => `<path d="M0 0H160V120H0Z" fill="#4B3674"/><path d="M0 120 L60 0 H100 L160 120 Z" fill="#6A55A3" opacity=".55"/>
    ${[[-33, 38, 72, '#EE4540', '#FF7A6E', '<circle r="12"/>', '7'], [-12, 65, 60, '#FFC21F', '#FFE07A', '<path d="M0-15 15 0 0 15-15 0Z"/>', '3'], [10, 94, 60, '#25A85A', '#5ED28A', '<path d="M0-13 14 11H-14Z"/>', '5'], [31, 122, 72, '#2F7DEB', '#74ACFF', '<rect x="-12" y="-12" width="24" height="24" rx="3"/>', '+2']].map(([r, x, y, c, l, sh, t]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-23" y="-31" width="46" height="66" rx="7" fill="#000" opacity=".28"/><rect x="-23" y="-33" width="46" height="66" rx="7" fill="#fff"/><rect x="-20" y="-30" width="40" height="60" rx="5" fill="${c}"/><g fill="${l}">${sh}</g><text y="10" font-size="${t.length > 1 ? 24 : 30}" font-weight="800" text-anchor="middle" font-family="Gabarito, sans-serif" fill="#fff" stroke="${INK}" stroke-opacity=".28" stroke-width="3" paint-order="stroke">${t}</text></g>`).join('')}
    <path d="M44 120 C48 102 62 96 80 96 S112 102 116 120 Z" fill="#F4C9A4"/><path d="M80 96 C98 96 112 102 116 120 H80 Z" fill="#E3AF86"/>`],
  pasch: ['#7C1832', () => { const P = [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], die = (x, y, r, k) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><rect x="-19" y="-15" width="38" height="38" rx="9" fill="#000" opacity=".3"/><rect x="-19" y="-17" width="38" height="40" rx="9" fill="#D9C9AE"/><rect x="-19" y="-19" width="38" height="38" rx="9" fill="#FFFAEF"/><g fill="${INK}">${P.map(([a, b]) => `<circle cx="${a * 10}" cy="${b * 10}" r="4.200"/>`).join('')}</g></g>`;
    return `<path d="M0 0H160V120H0Z" fill="#7C1832"/><ellipse cx="70" cy="86" rx="92" ry="44" fill="#A32A4A"/>
    <g transform="translate(124 34) rotate(-62)"><path d="M-25 -30 H25 L20 34 Q0 42 -20 34 Z" fill="#6B3A22"/><path d="M6 -30 H25 L20 34 Q14 37 8 38 Z" fill="#000" opacity=".2"/><ellipse cy="-30" rx="26" ry="8.500" fill="#E9B44C"/><ellipse cy="-30" rx="21" ry="5.500" fill="#2A120A"/></g>
    ${die(82, 44, 24, .82)}${die(28, 62, -14, .95)}${die(58, 88, 9, 1.08)}${die(104, 84, -22, 1)}${die(136, 96, 14, .86)}`; }],
  klug: ['#3B2F63', () => { const C = ['#2FB3A8', '#F4B52E', '#D4583C', '#9A6BDB', '#55AE4F', '#4488E0'], h = (x, y, r) => [0, 1, 2, 3, 4, 5].map((k) => { const a = (k * 60 + 30) * Math.PI / 180; return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a) * .86).toFixed(1)}`; }).join(' '), t = (x, y, c, r = 22) => `<polygon points="${h(x, y + 7, r)}" fill="${c}"/><polygon points="${h(x, y + 7, r)}" fill="#000" opacity=".35"/><polygon points="${h(x, y, r)}" fill="${c}"/>`;
    return `<path d="M0 0H160V120H0Z" fill="#3B2F63"/><circle cx="80" cy="58" r="74" fill="#54448A" opacity=".7"/>
    ${t(60, 29, C[0])}${t(100, 29, C[2])}${t(40, 60, C[4])}${t(120, 60, C[3])}${t(60, 91, C[5])}${t(100, 91, C[1])}${t(80, 58, '#F3C14B')}
    <g transform="translate(80 30)"><ellipse cy="29" rx="15" ry="5" fill="#000" opacity=".3"/><path d="M-13 27C-13 14 -5 12 -5 -2H5C5 12 13 14 13 27Q0 33 -13 27Z" fill="#FFF8EE"/><path d="M4 0C5 13 13 14 13 27Q9 30 4 30Z" fill="#000" opacity=".14"/><circle cy="-10" r="11" fill="#FFF8EE"/><circle cx="-4" cy="-13" r="3" fill="#fff"/></g>
    <g transform="translate(136 20)"><path d="M0 -12L11 -5V5L0 16L-11 5V-5Z" fill="#E8557A"/><path d="M0 -12L11 -5L0 2L-11 -5Z" fill="#FF9DB4"/></g><g transform="translate(24 100)"><path d="M0 -12L11 -5V5L0 16L-11 5V-5Z" fill="#2FB3A8"/><path d="M0 -12L11 -5L0 2L-11 -5Z" fill="#93E6DF"/></g>`; }],
  jule: ['#2F5A34', () => { const P = { 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 2: [[-1, -1], [1, 1]], 1: [[0, 0]] }, die = (x, y, r, k, n) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})"><rect x="-19" y="-15" width="38" height="38" rx="9" fill="#000" opacity=".3"/><rect x="-19" y="-17" width="38" height="40" rx="9" fill="#D9C9AE"/><rect x="-19" y="-19" width="38" height="38" rx="9" fill="#FFFAEF"/><g fill="${n === 1 ? '#D8283C' : INK}">${P[n].map(([a, b]) => `<circle cx="${a * 10}" cy="${b * 10}" r="${n === 1 ? 6 : 4.2}"/>`).join('')}</g></g>`, lid = (x, y) => `<ellipse cx="${x}" cy="${y + 4}" rx="20" ry="8" fill="#B9985F"/><ellipse cx="${x}" cy="${y}" rx="20" ry="8" fill="#F3E3C0"/><ellipse cx="${x}" cy="${y}" rx="14" ry="5.300" fill="none" stroke="#C9382E" stroke-width="2.500"/>`;
    return `<path d="M0 0H160V120H0Z" fill="#2F5A34"/><path d="M50 0H110L150 120H10Z" fill="#477C48" opacity=".6"/><ellipse cx="80" cy="104" rx="112" ry="40" fill="#5A3015"/><ellipse cx="80" cy="98" rx="112" ry="40" fill="#935C2F"/><path d="M-10 92H170M4 112H156" stroke="#7C4822" stroke-width="2.500"/>
    ${lid(134, 88)}${lid(132, 82)}${lid(135, 76)}${lid(133, 70)}
    <g transform="translate(62 44) rotate(-24)"><path d="M-21 -34H21L29 32Q0 42 -29 32Z" fill="#6B3A22"/><path d="M6 -34H21L29 32Q20 36 12 37Z" fill="#000" opacity=".2"/><ellipse cy="-34" rx="21" ry="6" fill="#8E5236"/><path d="M-27 17Q0 27 27 17L29 32Q0 42 -29 32Z" fill="#E9B44C"/></g>
    ${die(50, 96, -9, .9, 4)}${die(84, 98, 8, .9, 2)}${die(113, 100, -14, .8, 1)}`; }],
  turm: ['#5E2160', () => { const tw = (x, y, k, c, d) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0 -11 70H11L13 0Z" fill="#C9AFC0"/><path d="M3 0 5 70H11L13 0Z" fill="#8E7390"/><path d="M-17 -8H-11V-4H-5V-8H5V-4H11V-8H17V2H-17Z" fill="#E0CBD6"/><path d="M-20 -8 0 -46 20 -8Z" fill="${c}"/><path d="M0 -46 20 -8H5Z" fill="${d}"/><circle cy="-47" r="3.500" fill="#FFE08A"/><path d="M-4 26V16Q0 9 4 16V26Z" fill="#FFD98A"/></g>`, cd = (x, y, r, t, red) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-21" width="30" height="45" rx="5" fill="#000" opacity=".3"/><rect x="-15" y="-23" width="30" height="45" rx="5" fill="#FFFBF2"/><text y="8" font-size="27" font-weight="800" text-anchor="middle" font-family="Gabarito, sans-serif" fill="${red ? '#D42338' : INK}">${t}</text></g>`;
    return `<path d="M0 0H160V60H0Z" fill="#5E2160"/><path d="M0 40H160V80H0Z" fill="#B8476A"/><path d="M0 66H160V120H0Z" fill="#F08A5D"/><circle cx="132" cy="24" r="11" fill="#FFF0D6"/><path d="M0 82Q40 62 80 80T160 74V120H0Z" fill="#6B2458"/>${tw(36, 56, .85, '#8E5BE8', '#5A31AE')}${tw(124, 58, .82, '#23B3A6', '#0C6268')}${tw(80, 50, 1.02, '#F0654F', '#A02A33')}<path d="M0 104Q50 90 160 102V120H0Z" fill="#2B0F33"/>${cd(38, 98, -13, '7', 1)}${cd(66, 92, -4, '8')}${cd(95, 92, 5, '9', 1)}${cd(123, 98, 13, '10')}`; }],
  walzen: ['#D98A12', () => `${rays(76, 62, 16, '#EBA02A')}
    <path d="M112 66 h20 V34" fill="none" stroke="#7A1420" stroke-width="6" stroke-linecap="round"/><circle cx="132" cy="30" r="8.5" fill="#FFF3DC"/><path d="M134 22 a8.5 8.5 0 0 1 0 16 a12 12 0 0 0 0 -16" fill="#000" opacity=".15"/>
    <path d="M34 36 Q76 2 118 36 V104 H34 Z" fill="#C4203A"/>${shade('M100 24 Q110 28 118 36 V104 H104 Z')}
    <path d="M44 34 Q76 10 108 34 Z" fill="#FFC247"/>${star(76, 26, 6, '#C4203A')}
    <rect x="40" y="41" width="72" height="36" rx="4" fill="#7A1420"/>
    ${[43, 66.5, 90].map((x) => `<rect x="${x}" y="44" width="19" height="30" rx="2" fill="${CREAM}"/><rect x="${x}" y="44" width="19" height="6" fill="#000" opacity=".1"/><rect x="${x}" y="68" width="19" height="6" fill="#000" opacity=".1"/>`).join('')}
    <g><path d="M49 60 Q52 50 58 50 M57 61 Q56 54 58 50" fill="none" stroke="#2E8B57" stroke-width="1.8"/><circle cx="49" cy="64" r="4.5" fill="#D7263D"/><circle cx="57" cy="65" r="4.5" fill="#D7263D"/></g>
    <path d="M69 53 L72.5 56.5 L76 51 L79.500 56.5 L83 53 L81 65 H71 Z" fill="#E8A417"/><rect x="71" y="66.500" width="10" height="2" fill="#B97A0A"/>
    <path d="M99.500 50 L106 58 L99.500 68 L93 58 Z" fill="#2C9CDB"/><path d="M99.500 50 L106 58 H93 Z" fill="#7CCBF5"/>
    <rect x="46" y="84" width="60" height="12" rx="6" fill="#7A1420"/>
    ${[[56, 93], [70, 96], [84, 92], [96, 97], [63, 101], [78, 103], [92, 105]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="8" ry="4.500" fill="#B97A0A"/><ellipse cx="${x}" cy="${y}" rx="8" ry="4.500" fill="#FFD766"/>`).join('')}`],

  // Einer passt nicht in die Reihe
  imposter: ['#5E0F22', () => `<path d="M80 -12 L132 120 H28 Z" fill="#8C1B33"/><path d="M80 -12 L112 120 H48 Z" fill="#B22A44"/><ellipse cx="80" cy="106" rx="46" ry="9" fill="#D2465E"/>
    ${pawn(22, 66, .8, '#E9B96E')}${pawn(48, 64, .88, '#F0D9A8')}${pawn(138, 66, .8, '#E9B96E')}${pawn(112, 64, .88, '#F0D9A8')}
    ${pawn(80, 58, 1.18, '#231019', `<path d="M-9 -8 L-1.500 -5 L-9 -3.500 Z M9 -8 L1.500 -5 L9 -3.500 Z" fill="#FFD766"/>
      <path d="M-21 -13 Q0 -20 21 -13 Q12 -9 0 -9 Q-12 -9 -21 -13 Z" fill="#3A1B29"/><path d="M-11 -14 L-9 -27 Q0 -23 9 -27 L11 -14 Q0 -11 -11 -14 Z" fill="#3A1B29"/><path d="M-11 -15.500 Q0 -12 11 -15.500 L10.500 -18.500 Q0 -15 -10.500 -18.500 Z" fill="#C4203A"/>`)}`],

  // Globus mit Fähnchen
  geo: ['#0B6B6E', () => `<circle cx="80" cy="60" r="62" fill="#0F7F80"/><circle cx="80" cy="60" r="50" fill="#149392"/>
    <path d="M58 108 H102 L96 100 H64 Z" fill="#E9B96E"/><path d="M42 30 A50 50 0 0 0 80 102" fill="none" stroke="#E9B96E" stroke-width="4" stroke-linecap="round"/>
    <circle cx="82" cy="58" r="38" fill="#49B9F0"/>
    <path d="M56 36 q10 -12 24 -13 q6 6 -2 10 q4 6 -6 8 q-2 10 -10 10 q-8 -4 -6 -15 Z M66 62 q10 -4 14 4 q8 4 2 12 q-4 12 -10 15 q-6 -8 -4 -16 q-6 -8 -2 -15 Z M96 38 q10 -8 17 -2 q8 10 6 22 q-6 8 -10 2 q-4 14 -12 8 q-2 -8 -7 -12 q0 -12 6 -18 Z M104 80 q6 -4 8 0 q-4 7 -9 7 Z" fill="#6CCB5F"/>
    ${shade('M96 23 A38 38 0 0 1 82 96 A44 44 0 0 0 96 23 Z', .16)}<ellipse cx="66" cy="38" rx="9" ry="5" fill="#fff" opacity=".35" transform="rotate(-38 66 38)"/>
    ${[[62, 44, '#F25C54', '#FFF3DC', '#2E5EAA'], [104, 48, '#FFC247', '#F25C54', '#FFC247'], [84, 72, '#2E5EAA', '#FFF3DC', '#2E5EAA']].map(([x, y, a, b, c]) => `<path d="M${x} ${y} V${y - 26}" stroke="#3B2A1A" stroke-width="2" stroke-linecap="round"/><g transform="translate(${x} ${y - 26})"><rect width="20" height="4.700" fill="${a}"/><rect y="4.600" width="20" height="4.700" fill="${b}"/><rect y="9.200" width="20" height="4.700" fill="${c}"/></g>`).join('')}`],

  // Kriegsschiff im Fadenkreuz
  schiffe: ['#2A8FD8', () => `<circle cx="122" cy="32" r="17" fill="#FFD766"/><path d="M0 30 q10 -9 20 -3 q8 -10 20 -2 q10 -2 11 7 H0 Z M66 22 q8 -7 16 -2 q9 -5 14 4 H66 Z" fill="#fff" opacity=".7"/>
    <path d="M0 74 q13 -8 27 0 t27 0 t27 0 t27 0 t27 0 t27 0 V120 H0 Z" fill="#1766AE"/>
    <path d="M22 66 H128 L144 62 L130 88 H34 Z" fill="#5C6B7C"/><path d="M22 66 H128 L144 62 L140 70 H25 Z" fill="#8595A6"/><path d="M29 80 H134 L130 88 H34 Z" fill="#B3323E"/>
    <rect x="62" y="44" width="34" height="22" fill="#C9D3DD"/><rect x="82" y="44" width="14" height="22" fill="#000" opacity=".12"/><rect x="68" y="32" width="18" height="12" fill="#E6ECF1"/><path d="M77 32 V16 M77 20 h10" stroke="#3E4A58" stroke-width="2.500"/>
    <g fill="#2B3440"><rect x="66" y="50" width="5" height="5"/><rect x="74" y="50" width="5" height="5"/><rect x="82" y="50" width="5" height="5"/></g>
    <path d="M38 66 a9 9 0 0 1 18 0 Z M104 66 a9 9 0 0 1 18 0 Z" fill="#3E4A58"/><path d="M42 60 L24 54 M118 60 L136 52" stroke="#3E4A58" stroke-width="4" stroke-linecap="round"/>
    <path d="M0 88 q13 -9 27 0 t27 0 t27 0 t27 0 t27 0 t27 0 V120 H0 Z" fill="#0F4F8C"/><path d="M-10 102 q13 -9 27 0 t27 0 t27 0 t27 0 t27 0 t27 0 t27 0 V120 H-10 Z" fill="#0B3D70"/>
    <g fill="none" stroke="#FF4B3E" stroke-width="3.500"><circle cx="112" cy="62" r="19"/><path d="M112 36 V50 M112 74 V88 M86 62 H100 M124 62 H138"/></g>`],

  // Gerahmtes Bild mit lachender Katze
  meme: ['#E8553A', () => `${rays(80, 60, 12, '#F26B4B')}
    <g transform="rotate(-5 80 60)"><rect x="37" y="15" width="90" height="94" rx="4" fill="#000" opacity=".22"/><rect x="33" y="10" width="90" height="94" rx="4" fill="${CREAM}"/><rect x="40" y="17" width="76" height="68" fill="#2FB6C9"/>
    <path d="M50 85 Q50 40 56 32 L66 42 Q78 38 90 42 L100 32 Q106 40 106 85 Z" fill="#F7A234"/>${shade('M92 41 L100 32 Q106 40 106 85 H92 Q100 62 92 41 Z', .12)}
    <path d="M56 32 L66 42 L57 47 Z M100 32 L90 42 L99 47 Z" fill="#D9793B"/>
    <path d="M60 56 q5 -6 10 0 M86 56 q5 -6 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M58 60 q-5 7 0 9 q5 -2 0 -9 Z M98 60 q5 7 0 9 q-5 -2 0 -9 Z" fill="#CFF3FF"/>
    <path d="M75 60 h6 l-3 4 Z" fill="#B3323E"/><path d="M66 66 H90 Q89 82 78 82 Q67 82 66 66 Z" fill="#7A1420"/><path d="M69 66 H87 L86 70 H70 Z" fill="#fff"/><path d="M71 78 Q78 72 85 78 Q82 82 78 82 Q74 82 71 78 Z" fill="#F26B7A"/>
    <path d="M56 64 l-12 -3 M56 68 l-12 2 M100 64 l12 -3 M100 68 l12 2" stroke="${CREAM}" stroke-width="1.500"/>
    <rect x="46" y="91" width="64" height="6" rx="1" fill="${INK}"/></g>
    <g transform="translate(116 20) rotate(12)"><path d="M0 0 h30 a5 5 0 0 1 5 5 v12 a5 5 0 0 1 -5 5 h-18 l-8 8 v-8 h-4 a5 5 0 0 1 -5 -5 v-12 a5 5 0 0 1 5 -5 Z" fill="#FFD766"/><path d="M5 6 v10 M5 11 h6 M11 6 v10 M16 16 l3.500 -10 l3.500 10 M17.500 12.500 h4 M28 6 v6 M28 15 v1.500" stroke="${INK}" stroke-width="2.200" fill="none"/></g>`],

  // Glas voller Kugeln
  schaetz: ['#E07A1F', () => `<circle cx="80" cy="62" r="54" fill="#EC8F35"/><ellipse cx="80" cy="108" rx="46" ry="6" fill="#000" opacity=".2"/>
    <path d="M50 32 H110 Q120 40 120 52 V96 Q120 108 108 108 H52 Q40 108 40 96 V52 Q40 40 50 32 Z" fill="#FFF3DC" opacity=".35"/>
    ${(() => { const cs = ['#D7263D', '#2C9CDB', '#FFD766', '#2FB36A', '#8E44AD', '#FFF3DC']; let o = '', k = 0;
      for (let r = 0; r < 5; r++) for (let i = 0; i < (r % 2 ? 6 : 7) - (r > 3 ? 2 : 0); i++) { const x = 47 + (r % 2 ? 5.500 : 0) + (r > 3 ? 11 : 0) + i * 11, y = 101 - r * 9.600, c = cs[(k * 5 + r * 2) % 6]; k++; o += `<circle cx="${x}" cy="${y}" r="5.700" fill="${c}"/><circle cx="${x - 1.800}" cy="${y - 2}" r="1.500" fill="#fff" opacity=".7"/>`; } return o; })()}
    <path d="M46 52 Q46 44 52 40 V96" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>
    <rect x="46" y="18" width="68" height="15" rx="4" fill="#B3323E"/><rect x="92" y="18" width="22" height="15" rx="4" fill="#000" opacity=".15"/><path d="M54 21 v9 M62 21 v9 M70 21 v9 M78 21 v9 M86 21 v9 M94 21 v9 M102 21 v9" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
    <g transform="translate(118 46) rotate(10)"><circle r="19" fill="#000" opacity=".2" cx="2" cy="3"/><circle r="19" fill="${CREAM}"/><path d="M-6.500 -5 A6.700 6.700 0 1 1 2.500 1.500 Q0 2.800 0 6" fill="none" stroke="#B3323E" stroke-width="4.500" stroke-linecap="round"/><circle cy="12" r="2.800" fill="#B3323E"/></g>`],

  // Weg durch die Epochen: Pyramide, Burg, Rakete
  zeit: ['#5DB4E5', () => `<circle cx="28" cy="24" r="11" fill="#FFE9A8"/><path d="M70 22 q8 -8 16 -2 q10 -4 13 5 H70 Z" fill="#fff" opacity=".75"/>
    <path d="M0 70 Q40 52 84 66 T160 56 V120 H0 Z" fill="#F0C36B"/><path d="M52 120 Q58 74 104 66 T160 60 V120 Z" fill="#6DBE5B"/><path d="M104 120 Q112 84 160 74 V120 Z" fill="#6A7BB5"/>
    <path d="M30 34 L56 78 H4 Z" fill="#F7DB97"/><path d="M30 34 L56 78 H36 Z" fill="#C79A45"/>
    <g fill="#A9B0BC"><path d="M66 78 V42 h5 v4 h4 v-4 h5 v4 h4 v-4 h5 V78 Z"/><path d="M89 78 V54 h5 v4 h4 v-4 h5 v4 h4 v-4 h3 V78 Z"/></g><path d="M82 46 h2 v-4 h5 V78 h-7 Z M104 58 h3 v-4 h3 V78 h-6 Z" fill="#000" opacity=".16"/><path d="M73 78 V68 a4.500 4.500 0 0 1 9 0 V78 Z" fill="#5A4632"/><path d="M77.500 42 V28 l12 4 l-12 5" fill="#D7263D" stroke="#5A4632" stroke-width="1.500"/>
    <path d="M132 18 Q146 32 142 66 H122 Q118 32 132 18 Z" fill="${CREAM}"/><path d="M132 18 Q146 32 142 66 H134 Q138 38 132 18 Z" fill="#000" opacity=".14"/><path d="M132 18 Q139 25 141 36 H123 Q125 25 132 18 Z" fill="#D7263D"/><circle cx="132" cy="46" r="5" fill="#2C9CDB" stroke="#5C6B7C" stroke-width="2"/><path d="M122 54 L113 70 H123 Z M142 54 L151 70 H141 Z" fill="#D7263D"/><path d="M125 67 H139 L132 84 Z" fill="#FFC247"/>
    <path d="M-4 104 Q40 78 82 98 T164 92" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"/>${[[28, 92.500], [80, 97], [132, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#D7263D" stroke="${CREAM}" stroke-width="3"/>`).join('')}`],

  // Stift zeichnet ein krakeliges Haus
  zeichnen: ['#4E9A2C', () => `<circle cx="70" cy="66" r="66" fill="#5DAE37"/>
    <g transform="rotate(-6 70 62)"><rect x="19" y="21" width="100" height="84" rx="3" fill="#000" opacity=".2"/><rect x="15" y="16" width="100" height="84" rx="3" fill="${CREAM}"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"><path d="M34 84 V54 L58 34 L83 54 V84 H34" stroke="#D7263D"/><path d="M52 84 V66 H64 V84" stroke="#2C6FBB"/><path d="M95 28 a7 7 0 1 0 .1 0 M95 20 v-1 M107 32 h1 M84 34 h-1 M104 24 l1 -1 M87 25 l-1 -1" stroke="#F5A623"/><path d="M24 90 q6 -5 11 0 t11 0 t11 0 t11 0 t11 0" stroke="#3E9B4F"/></g></g>
    <g transform="translate(92 88) rotate(-46)"><path d="M0 0 L16 -8 V8 Z" fill="#F3D3A0"/><path d="M0 0 L6 -3 V3 Z" fill="#3E9B4F"/><rect x="16" y="-8" width="58" height="16" fill="#FFC247"/><rect x="16" y="2.500" width="58" height="5.500" fill="#D98A12"/><rect x="16" y="-8" width="58" height="4.500" fill="#FFE08A"/><rect x="74" y="-8" width="8" height="16" fill="#B8C1CC"/><rect x="82" y="-8" width="10" height="16" rx="3" fill="#F27C8B"/></g>`],

  // Labor: Wahr und falsch blubbern aus dem Kolben
  luegen: ['#6E2A86', () => `<circle cx="76" cy="72" r="58" fill="#8237A0"/><ellipse cx="76" cy="110" rx="48" ry="6" fill="#000" opacity=".25"/>
    <path d="M66 36 H86 V60 L112 100 Q115 109 105 109 H47 Q37 109 40 100 L66 60 Z" fill="#fff" opacity=".28"/><path d="M57 74 Q66 70 76 74 T95 74 L112 100 Q115 109 105 109 H47 Q37 109 40 100 Z" fill="#7BE05A"/>${shade('M95 74 L112 100 Q115 109 105 109 H92 Q104 98 88 73 Z', .15)}
    <rect x="62" y="31" width="28" height="7" rx="3.500" fill="#E9DDF2"/><circle cx="62" cy="92" r="5" fill="#C9F7B4"/><circle cx="78" cy="98" r="3.500" fill="#C9F7B4"/><circle cx="86" cy="86" r="4" fill="#C9F7B4"/><circle cx="72" cy="82" r="2.500" fill="#C9F7B4"/><path d="M69 42 V60 L52 87" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
    <circle cx="80" cy="22" r="4" fill="#7BE05A"/><circle cx="72" cy="13" r="3" fill="#7BE05A"/>
    <g><path d="M104 14 h34 a8 8 0 0 1 8 8 v16 a8 8 0 0 1 -8 8 h-22 l-12 10 v-10 a8 8 0 0 1 -8 -8 v-16 a8 8 0 0 1 8 -8 Z" fill="${CREAM}"/><path d="M112 30 l7 8 l13 -16" fill="none" stroke="#2FB36A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g><path d="M16 22 h24 a7 7 0 0 1 7 7 v14 a7 7 0 0 1 -7 7 v9 l-10 -9 h-14 a7 7 0 0 1 -7 -7 v-14 a7 7 0 0 1 7 -7 Z" fill="#FFC247"/><path d="M21 29 l14 14 M35 29 l-14 14" stroke="#C4203A" stroke-width="5.500" stroke-linecap="round"/></g>`],

  // Zwei Köpfe, ein Gedanke
  gedanken: ['#12754C', () => `<circle cx="80" cy="40" r="66" fill="#1A8C5C"/>
    <path d="M44 48 a16 16 0 0 1 8 -30 a20 20 0 0 1 34 -8 a18 18 0 0 1 28 14 a14 14 0 0 1 -4 27 Q80 60 44 48 Z" fill="#000" opacity=".16" transform="translate(2 4)"/><path d="M44 48 a16 16 0 0 1 8 -30 a20 20 0 0 1 34 -8 a18 18 0 0 1 28 14 a14 14 0 0 1 -4 27 Q80 60 44 48 Z" fill="${CREAM}"/>
    <circle cx="52" cy="62" r="4.500" fill="${CREAM}"/><circle cx="46" cy="71" r="3" fill="${CREAM}"/><circle cx="108" cy="62" r="4.500" fill="${CREAM}"/><circle cx="114" cy="71" r="3" fill="${CREAM}"/>
    <path d="M62 20 Q80 12 98 20 L80 54 Z" fill="#FFC247"/><path d="M60 20 Q80 8 100 20 L98 25 Q80 16 62 25 Z" fill="#D9793B"/><circle cx="74" cy="28" r="4" fill="#D7263D"/><circle cx="86" cy="27" r="4" fill="#D7263D"/><circle cx="80" cy="39" r="3.500" fill="#D7263D"/>
    ${pawn(34, 90, 1.15, '#F26B4B', `<path d="M3 -8 h.1 M10 -8 h.1" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><path d="M3 -1 q4 3 7 0" stroke="${INK}" stroke-width="1.800" fill="none" stroke-linecap="round"/>`)}
    ${pawn(126, 90, 1.15, '#49B9F0', `<path d="M-3 -8 h.1 M-10 -8 h.1" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><path d="M-10 -1 q3 3 7 0" stroke="${INK}" stroke-width="1.800" fill="none" stroke-linecap="round"/>`)}`],

  // Bombe mit Buchstabenplättchen
  kategorien: ['#C94418', () => `${rays(76, 64, 14, '#DB5524')}
    <ellipse cx="78" cy="106" rx="40" ry="6" fill="#000" opacity=".25"/><circle cx="78" cy="70" r="36" fill="#2A2233"/>${shade('M92 37 A36 36 0 0 1 70 105 A44 44 0 0 0 92 37 Z', .35)}<ellipse cx="63" cy="54" rx="10" ry="6" fill="#fff" opacity=".28" transform="rotate(-40 63 54)"/>
    <rect x="92" y="30" width="18" height="15" rx="3" fill="#4B3F59" transform="rotate(38 101 37)"/><path d="M105 32 Q116 18 126 28" fill="none" stroke="#E9B96E" stroke-width="4" stroke-linecap="round"/>
    ${star(130, 29, 17, '#FFD766')}${star(130, 29, 9, '#fff')}<path d="M144 14 l5 -5 M147 40 l6 4 M130 6 v-4" stroke="#FFD766" stroke-width="3" stroke-linecap="round"/>
    ${[[16, 70, -14, 'M-6 8 L0 -8 L6 8 M-3.800 3 H3.800'], [40, 96, 8, 'M-5 -8 V8 M5 -8 L-4 0 L5 8'], [118, 92, 12, 'M5 -5.500 Q0 -10 -4 -6 Q-7 -1 0 0 Q7 2 4 6.500 Q-1 10 -5.500 5.500']].map(([x, y, r, d]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-13" y="-10" width="26" height="26" rx="4" fill="#B98A46"/><rect x="-13" y="-13" width="26" height="26" rx="4" fill="${CREAM}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}`],

  // Ass, König und Chips auf Filz
  blackjack: ['#0B5A3B', () => `<ellipse cx="80" cy="128" rx="110" ry="84" fill="#0F7049"/><path d="M-6 100 Q80 20 166 100" fill="none" stroke="#D9B866" stroke-width="2" opacity=".6"/>
    <g transform="rotate(-14 62 66)"><rect x="38" y="22" width="52" height="74" rx="6" fill="#000" opacity=".22" transform="translate(3 4)"/><rect x="38" y="22" width="52" height="74" rx="6" fill="#fff"/><path d="M44 41 l5 -13 l5 13 M46 37 h6" stroke="${INK}" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${spade(64, 62, 1.7, INK)}</g>
    <g transform="rotate(11 96 62)"><rect x="74" y="18" width="52" height="74" rx="6" fill="#000" opacity=".22" transform="translate(3 4)"/><rect x="74" y="18" width="52" height="74" rx="6" fill="#fff"/><path d="M81 25 v13 M89 25 l-7 7 l7 6" stroke="#D7263D" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${heart(100, 60, 1.7, '#D7263D')}</g>
    ${[[128, 104, '#D7263D', 4], [28, 106, '#2C6FBB', 3], [104, 110, '#FFC247', 2]].map(([x, y, c, n]) => Array.from({ length: n }, (_, i) => { const yy = y - i * 5.500; return `<path d="M${x - 15} ${yy} v5 a15 6.500 0 0 0 30 0 v-5 Z" fill="${c}"/><path d="M${x - 15} ${yy} v5 a15 6.500 0 0 0 30 0 v-5 Z" fill="#000" opacity=".22"/><ellipse cx="${x}" cy="${yy}" rx="15" ry="6.500" fill="${c}"/><ellipse cx="${x}" cy="${yy}" rx="12" ry="5" fill="none" stroke="#fff" stroke-width="2.400" stroke-dasharray="5 4"/>`; }).join('')).join('')}`],

  // Ringplanet mit Spielfeldern auf der Umlaufbahn
  astro: ['#20165C', () => `<circle cx="80" cy="56" r="70" fill="#2B1F74"/><circle cx="80" cy="56" r="48" fill="#392A92"/>${[[18, 18, 3], [44, 10, 2], [140, 22, 3.500], [150, 58, 2], [12, 60, 2.500], [116, 8, 2], [64, 22, 1.800]].map(([x, y, r]) => star(x, y, r, '#fff')).join('')}
    <path d="M36 60 A46 13 -14 0 1 124 38" fill="none" stroke="#B9A4FF" stroke-width="7"/><circle cx="80" cy="48" r="27" fill="#FF9447"/><path d="M55 40 q24 -8 48 -4 M53.500 52 q26 -6 53 0 M58 63 q22 -5 44 -1" stroke="#D9622B" stroke-width="4.500" fill="none"/>${shade('M90 23 A27 27 0 0 1 74 74 A34 34 0 0 0 90 23 Z', .2)}
    <path d="M36 60 A46 13 -14 0 0 124 38" fill="none" stroke="#DCD0FF" stroke-width="7"/>
    ${[14, 36, 58, 80, 102, 124, 146].map((x, i) => { const y = 100 + Math.pow((x - 80) / 66, 2) * -10; return `<ellipse cx="${x}" cy="${y + 3}" rx="9.500" ry="5.500" fill="#0E0A33"/><ellipse cx="${x}" cy="${y}" rx="9.500" ry="5.500" fill="${i === 3 ? '#FFD766' : i % 2 ? '#7D6CE0' : '#5A48C2'}"/>`; }).join('')}
    ${rocket(38, 78, 24, '#2FB4E8', '#1B7FB0')}${rocket(122, 78, -24, '#F0479A', '#B42A70')}`],

  // Alle zeigen auf einen
  eher: ['#5A48B5', () => `${rays(80, 64, 12, '#6756C6')}${pawn(80, 62, 1.15, '#FFC247', `<path d="M-4 -8 h.1 M4 -8 h.1" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cy="0" r="2.500" fill="${INK}"/>`)}
    ${[[10, 60, 0, '#F2A27C'], [150, 60, 180, '#C98457']].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-22" y="-12" width="26" height="24" fill="${r ? '#2FB36A' : '#D7263D'}"/><rect x="2" y="-11" width="22" height="22" rx="8" fill="${c}"/><rect x="14" y="${r ? 2 : -9}" width="28" height="8" rx="4" fill="${c}"/></g>`).join('')}
    <path d="M74 16 A7 7 0 1 1 83 22 Q80 23.500 80 27" fill="none" stroke="${CREAM}" stroke-width="4.500" stroke-linecap="round"/><circle cx="80" cy="33" r="2.600" fill="${CREAM}"/>`],

  // Zwei Handys funken sich an
  test: ['#3E5266', () => `<circle cx="80" cy="60" r="56" fill="#4B6178"/>${[[34, -8], [126, 8]].map(([x, r]) => `<g transform="translate(${x} 62) rotate(${r})"><rect x="-19" y="-36" width="38" height="72" rx="7" fill="#1B2530"/><rect x="-15" y="-31" width="30" height="58" rx="3" fill="#7BE0C3"/><path d="M-7 -2 l5 6 l9 -12" fill="none" stroke="#0E3B33" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}
    <g fill="none" stroke="${CREAM}" stroke-width="5" stroke-linecap="round"><path d="M66 50 a18 18 0 0 1 28 0 M71 60 a11 11 0 0 1 18 0"/></g><circle cx="80" cy="69" r="4" fill="${CREAM}"/>`]
};

export const coverBg = (id) => ART[id]?.[0] || '#444';
export function cover(id) {
  const a = ART[id];
  if (!a) return '';
  return `<svg class="cover" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="120" fill="${a[0]}"/>${a[1]()}</svg>`;
}
export { pawn };
