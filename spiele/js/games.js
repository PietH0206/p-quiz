// ------------------------------------------------------------
// Spiele im Hauptmenü
//   module:   Datei des Spiels (spielt im Partyspiele-Warteraum)
//   external: eigene Seite mit eigenem Warteraum (P-Quiz)
//   soon:     erscheint ausgegraut als „bald“
// ------------------------------------------------------------
import { PQUIZ_URL } from './config.js';

export const GAMES = [
  { id: 'pquiz',   letter: 'P', color: '#FF4F97', name: 'P-Quiz',          meta: 'Musikquiz · eigener Warteraum',       external: PQUIZ_URL },
  { id: 'walzen',  letter: 'W', color: '#D6B46A', name: 'Walzenduell',     meta: '1–12 Spieler · ca. 10 Min',           min: 1, max: 12, module: '../games/slots.js' },
  { id: 'imposter',letter: 'I', color: '#F2666E', name: 'Imposter',        meta: '3–12 Spieler · Wer kennt das Wort nicht?', min: 3, max: 12, module: '../games/imposter.js' },
  { id: 'geo',     letter: 'G', color: '#7BE0C3', name: 'Geografie-Quiz',  meta: 'Flaggen · Hauptstädte · Umrisse',     min: 1, max: 12, module: '../games/geo.js' },
  { id: 'schiffe', letter: 'S', color: '#8FB8FF', name: 'Schiffe versenken', meta: '2–6 Spieler · reihum, alle sehen mit', min: 2, max: 6, module: '../games/schiffe.js' },
  { id: 'meme',    letter: 'M', color: '#FF9F8A', name: 'Meme-Duell',      meta: '2–12 Spieler · Bilder beschriften, abstimmen', min: 2, max: 12, module: '../games/meme.js' },
  { id: 'schaetz', letter: 'S', color: '#F5C26B', name: 'Schätzduell',     meta: '2–16 Spieler · Wer liegt am nächsten?', min: 2, max: 16, module: '../games/schaetz.js' },
  { id: 'zeit',    letter: 'Z', color: '#9AD0F5', name: 'Zeitstrahl',      meta: '2–16 Spieler · Ereignisse sortieren',  min: 2, max: 16, module: '../games/zeitstrahl.js' },
  { id: 'zeichnen',letter: 'Z', color: '#B7E36A', name: 'Zeichenchaos',    meta: '3–12 Spieler · zeichnen und raten',    min: 3, max: 12, module: '../games/zeichnen.js' },
  { id: 'luegen',  letter: 'L', color: '#E58CF2', name: 'Lügenlabor',      meta: '3–12 Spieler · bluffen und entlarven', min: 3, max: 12, module: '../games/luegen.js' },
  { id: 'gedanken',letter: 'G', color: '#6ED6A0', name: 'Gedankengleich',  meta: '3–16 Spieler · dasselbe denken',       min: 3, max: 16, module: '../games/gedanken.js' },
  { id: 'kategorien',letter: 'K', color: '#FFB07A', name: 'Kategorienblitz', meta: '2–16 Spieler · Begriff sagen, Bombe weitergeben', min: 2, max: 16, module: '../games/kategorien.js' },
  { id: 'blackjack', letter: 'B', color: '#2FB36A', name: 'Blackjack', meta: '1–7 Spieler + Bank · Casino-Tisch', min: 1, max: 8, module: '../games/blackjack.js' },
  { id: 'astro', letter: 'C', color: '#7B5CFF', name: 'Cosmic Clash', meta: '2–6 Spieler · Mensch ärgere dich nicht im Weltall', min: 2, max: 6, module: '../games/astro.js' },
  { id: 'eher',    letter: 'E', color: '#C9A7FF', name: 'Wer würde eher …', meta: '3–12 Spieler',                      soon: true },
  { id: 'test',    letter: 'T', color: '#5C5C64', name: 'Verbindungstest', meta: 'Prüft, ob alle Handys verbunden sind', min: 1, max: 16, module: '../games/test.js' }
];

export const gameById = (id) => GAMES.find((g) => g.id === id);
