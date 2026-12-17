// ------------------------------------------------------------
// Meme-Pakete
//   imgflip: die bekanntesten Meme-Vorlagen (frei, kein Schlüssel nötig)
//   giphy:   GIFs zu einem Suchbegriff (braucht GIPHY_KEY in config.js)
//   test:    selbst gezeichnete Testbilder (für Demo und Büro-Vorschau)
//   Eigene Pakete legt man im Spiel an (Bilder vom Handy hochladen).
//
// Neues GIF-Paket: einfach eine Zeile mit eigenem Suchbegriff ergänzen.
// ------------------------------------------------------------
export const PACKS = [
  { id: 'klassiker',   name: 'Klassiker',     desc: 'Die bekanntesten Meme-Vorlagen', src: 'imgflip' },
  { id: 'reaktionen',  name: 'Reaktionen',    desc: 'GIFs', src: 'giphy', q: 'reaction' },
  { id: 'tiere',       name: 'Tiere',         desc: 'GIFs', src: 'giphy', q: 'funny animals' },
  { id: 'fussball',    name: 'Fußball',       desc: 'GIFs', src: 'giphy', q: 'football fail' },
  { id: 'buero',       name: 'Büro & Arbeit', desc: 'GIFs', src: 'giphy', q: 'office work funny' },
  { id: 'party',       name: 'Party',         desc: 'GIFs', src: 'giphy', q: 'party dance' },
  { id: 'fails',       name: 'Fails',         desc: 'GIFs', src: 'giphy', q: 'fail' },
  { id: 'weihnachten', name: 'Weihnachten',   desc: 'GIFs', src: 'giphy', q: 'christmas funny' },
  { id: 'test',        name: 'Testbilder',    desc: 'Gezeichnete Bilder zum Ausprobieren', src: 'test' }
];

// ---------- Testbilder (selbst gezeichnet, als SVG) ----------
const svg = (bg, body) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 400 300"><rect width="400" height="300" fill="${bg}"/>${body}</svg>`);

export const TEST_IMAGES = [
  // Katze am Laptop
  svg('#2B3A55', `<rect x="90" y="200" width="220" height="14" rx="4" fill="#9AA6B8"/><rect x="120" y="120" width="160" height="82" rx="6" fill="#C9D2DE"/><rect x="128" y="128" width="144" height="66" fill="#4C8EEB"/>
    <circle cx="200" cy="105" r="48" fill="#F2A65A"/><polygon points="160,75 170,40 190,68" fill="#F2A65A"/><polygon points="240,75 230,40 210,68" fill="#F2A65A"/>
    <circle cx="183" cy="100" r="7" fill="#1B1B1B"/><circle cx="217" cy="100" r="7" fill="#1B1B1B"/><path d="M190 120 q10 8 20 0" stroke="#1B1B1B" stroke-width="4" fill="none"/>`),
  // Hund mit Sonnenbrille
  svg('#F6C453', `<circle cx="200" cy="160" r="85" fill="#C68B59"/><ellipse cx="125" cy="140" rx="28" ry="55" fill="#8B5A3C"/><ellipse cx="275" cy="140" rx="28" ry="55" fill="#8B5A3C"/>
    <rect x="140" y="125" width="52" height="30" rx="8" fill="#111"/><rect x="208" y="125" width="52" height="30" rx="8" fill="#111"/><rect x="190" y="133" width="20" height="6" fill="#111"/>
    <ellipse cx="200" cy="190" rx="20" ry="14" fill="#3A2A20"/><path d="M180 215 q20 18 40 0" stroke="#3A2A20" stroke-width="5" fill="none"/>`),
  // Brennendes Büro, Kaffeetasse
  svg('#3B1F1F', `<rect x="0" y="230" width="400" height="70" fill="#5A3A2A"/><path d="M40 230 q20 -80 40 0 q20 -110 50 0 q25 -90 45 0 q20 -120 55 0 q25 -80 45 0 q20 -100 50 0 q15 -70 35 0z" fill="#F26B3A" opacity=".9"/>
    <rect x="165" y="180" width="70" height="60" rx="8" fill="#EEE"/><path d="M235 195 q25 0 25 18 q0 18 -25 18" stroke="#EEE" stroke-width="8" fill="none"/>
    <circle cx="188" cy="205" r="4" fill="#222"/><circle cx="212" cy="205" r="4" fill="#222"/><path d="M190 222 q10 6 20 0" stroke="#222" stroke-width="3" fill="none"/>`),
  // Rakete
  svg('#0E1630', `<circle cx="60" cy="50" r="2" fill="#fff"/><circle cx="330" cy="80" r="2" fill="#fff"/><circle cx="300" cy="30" r="1.5" fill="#fff"/><circle cx="90" cy="230" r="2" fill="#fff"/>
    <path d="M200 40 q40 50 30 150 h-60 q-10 -100 30 -150z" fill="#E4E4E7"/><circle cx="200" cy="120" r="16" fill="#4C8EEB"/>
    <path d="M170 170 l-30 40 l35 -10z M230 170 l30 40 l-35 -10z" fill="#F06B70"/><path d="M180 190 q20 80 40 0z" fill="#F7CB6B"/>`),
  // Pizza
  svg('#7BE0C3', `<path d="M200 40 L330 250 Q200 290 70 250 Z" fill="#F7CB6B"/><path d="M70 250 Q200 290 330 250 L320 234 Q200 272 80 234 Z" fill="#C98A3C"/>
    <circle cx="200" cy="130" r="18" fill="#D9363E"/><circle cx="165" cy="200" r="18" fill="#D9363E"/><circle cx="240" cy="195" r="18" fill="#D9363E"/><circle cx="205" cy="235" r="10" fill="#239A5B"/>`),
  // Geist
  svg('#2A2440', `<path d="M130 250 v-110 a70 70 0 0 1 140 0 v110 l-23 -18 l-24 18 l-23 -18 l-24 18 l-23 -18 z" fill="#F4F4F5"/>
    <ellipse cx="175" cy="135" rx="10" ry="15" fill="#2A2440"/><ellipse cx="225" cy="135" rx="10" ry="15" fill="#2A2440"/><ellipse cx="200" cy="175" rx="12" ry="16" fill="#2A2440"/>`),
  // Schneemann
  svg('#9CC9F0', `<rect x="0" y="240" width="400" height="60" fill="#fff"/><circle cx="200" cy="200" r="60" fill="#fff"/><circle cx="200" cy="110" r="42" fill="#fff"/>
    <rect x="165" y="55" width="70" height="12" fill="#222"/><rect x="178" y="20" width="44" height="38" fill="#222"/><polygon points="200,112 245,120 200,122" fill="#F2A65A"/>
    <circle cx="186" cy="100" r="5" fill="#222"/><circle cx="214" cy="100" r="5" fill="#222"/><path d="M160 150 h80" stroke="#D9363E" stroke-width="12"/>`),
  // Kaktus mit Partyhut
  svg('#F4D9B0', `<rect x="0" y="250" width="400" height="50" fill="#E2B97A"/><rect x="170" y="110" width="60" height="150" rx="30" fill="#4FD18B"/>
    <rect x="120" y="150" width="40" height="70" rx="20" fill="#4FD18B"/><rect x="240" y="130" width="40" height="70" rx="20" fill="#4FD18B"/>
    <polygon points="200,40 175,115 225,115" fill="#C9A7FF"/><circle cx="200" cy="40" r="8" fill="#F7CB6B"/>
    <circle cx="188" cy="150" r="5" fill="#1B4D2E"/><circle cx="212" cy="150" r="5" fill="#1B4D2E"/><path d="M190 168 q10 8 20 0" stroke="#1B4D2E" stroke-width="3" fill="none"/>`),
  // Pokal
  svg('#1E1B14', `<path d="M140 60 h120 v40 a60 60 0 0 1 -120 0 z" fill="#D6B46A"/><path d="M140 75 q-40 0 -35 30 q5 25 40 20 M260 75 q40 0 35 30 q-5 25 -40 20" stroke="#D6B46A" stroke-width="10" fill="none"/>
    <rect x="188" y="158" width="24" height="40" fill="#B08A43"/><rect x="155" y="198" width="90" height="22" rx="4" fill="#B08A43"/><rect x="140" y="220" width="120" height="26" rx="4" fill="#8A6A2E"/>`),
  // Pflanze am Fenster
  svg('#DDEBD9', `<rect x="60" y="40" width="280" height="170" fill="#9CC9F0" stroke="#fff" stroke-width="10"/><path d="M200 40 v170 M60 125 h280" stroke="#fff" stroke-width="8"/>
    <rect x="160" y="210" width="80" height="60" rx="6" fill="#C2603A"/><path d="M200 210 q-50 -60 -30 -100 M200 210 q50 -50 40 -110 M200 210 q0 -70 5 -120" stroke="#239A5B" stroke-width="8" fill="none"/>`),
  // Ente in der Badewanne
  svg('#BFE3F2', `<rect x="60" y="180" width="280" height="80" rx="40" fill="#fff"/><ellipse cx="200" cy="175" rx="140" ry="18" fill="#8CBCFA"/>
    <ellipse cx="200" cy="160" rx="55" ry="35" fill="#F7CB6B"/><circle cx="235" cy="120" r="28" fill="#F7CB6B"/><polygon points="258,118 285,126 258,132" fill="#F2A65A"/><circle cx="242" cy="112" r="5" fill="#222"/>`),
  // Computer mit Fehlermeldung
  svg('#20232A', `<rect x="90" y="50" width="220" height="150" rx="10" fill="#C9D2DE"/><rect x="102" y="62" width="196" height="126" fill="#1E5BB8"/>
    <rect x="130" y="95" width="140" height="60" rx="4" fill="#E4E4E7"/><rect x="130" y="95" width="140" height="14" fill="#D9363E"/><path d="M150 125 l12 12 M162 125 l-12 12" stroke="#D9363E" stroke-width="4"/>
    <rect x="175" y="125" width="80" height="6" fill="#999"/><rect x="175" y="137" width="50" height="6" fill="#999"/><rect x="180" y="200" width="40" height="30" fill="#9AA6B8"/><rect x="140" y="230" width="120" height="12" rx="4" fill="#9AA6B8"/>`)
];
