// Motive für Spielkarten: Farbzeichen und Figuren (Bube, Dame, König); benutzt von klau.js und turm.js
export const SHAPE = {
  H: '<path d="M0 9C-13 0-11-9-5.500-9-2.800-9-.900-7.500 0-5.400.9-7.500 2.800-9 5.500-9 11-9 13 0 0 9Z"/>',
  D: '<path d="M0-10.500 7.500 0 0 10.500-7.500 0Z"/>',
  S: '<path d="M0-10C3-5 9.500-2 9.500 3.200 9.500 7 4.800 8 1.700 5.200L3.400 10H-3.400L-1.700 5.200C-4.800 8-9.500 7-9.500 3.200-9.500-2-3-5 0-10Z"/>',
  C: '<circle cy="-5" r="4.700"/><circle cx="-5" cy="2.200" r="4.700"/><circle cx="5" cy="2.200" r="4.700"/><path d="M0-3 3.600 10H-3.600Z"/>'
};
// Büste in einem Feld von etwa 20–80 × 24–114; c, d = helle und dunkle Kleiderfarbe
export const FACE = (r, c, d) => {
  const body = `<path d="M22 112C23 90 34 84 50 84S77 90 78 112Z" fill="${c}"/><path d="M50 84C66 84 77 90 78 112H50Z" fill="${d}"/><path d="M41 84 50 98 59 84Z" fill="#FFF3DC"/><path d="M50 98V112" stroke="#FFC247" stroke-width="4"/>`;
  const head = '<path d="M36 54H64V68C64 80 57 86 50 86S36 80 36 68Z" fill="#F4C9A4"/><path d="M50 54H64V68C64 80 57 86 50 86Z" fill="#E3AF86"/><path d="M43 66h.1M57 66h.1" stroke="#23131C" stroke-width="4" stroke-linecap="round"/>';
  if (r === 'K') return `${body}${head}<path d="M35 68C36 88 43 94 50 94S64 88 65 68C60 75 56 73 50 73S40 75 35 68Z" fill="#7A4A2A"/><path d="M45 79Q50 82 55 79" stroke="#F4C9A4" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M31 56 29 32 40 42 50 27 60 42 71 32 69 56Z" fill="#FFC247"/><path d="M50 27 60 42 71 32 69 56H50Z" fill="#E69A1F"/><circle cx="50" cy="48" r="3.500" fill="${c}"/>`;
  if (r === 'D') return `<path d="M31 62C28 40 40 36 50 36S72 40 69 62C70 80 74 88 72 96H28C26 88 30 80 31 62Z" fill="#8A3B22"/>${body}${head}<path d="M36 62C36 50 44 48 50 48S64 50 64 62C58 60 54 56 50 52 46 56 42 60 36 62Z" fill="#8A3B22"/><path d="M46 78Q50 81 54 78" stroke="#B3343F" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 46 33 32 42 39 50 29 58 39 67 32 66 46Q50 39 34 46Z" fill="#FFC247"/><circle cx="50" cy="31" r="3" fill="#fff"/>`;
  return `${body}<path d="M33 60C32 48 40 46 50 46S68 48 67 60L68 78H61V60H39V78H32Z" fill="#D98A2B"/>${head}<path d="M45 78Q50 82 55 78" stroke="#8E4B3A" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M30 55C30 42 40 38 52 38 64 38 71 45 71 55Q50 48 30 55Z" fill="${c}"/><path d="M52 38C64 38 71 45 71 55Q61 51 50 51Z" fill="${d}"/><path d="M60 42C64 28 76 24 82 27 80 38 72 44 60 46Z" fill="#FFF3DC"/>`;
};
