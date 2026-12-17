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
  { id: 'eher',    letter: 'E', color: '#C9A7FF', name: 'Wer würde eher …', meta: '3–12 Spieler',                      soon: true },
  { id: 'test',    letter: 'T', color: '#5C5C64', name: 'Verbindungstest', meta: 'Prüft, ob alle Handys verbunden sind', min: 1, max: 12, module: '../games/test.js' }
];

export const gameById = (id) => GAMES.find((g) => g.id === id);
