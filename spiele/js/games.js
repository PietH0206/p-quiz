// ------------------------------------------------------------
// Spiele im Hauptmenü
//   group:    Regal, unter dem das Spiel auftaucht (siehe GROUPS)
//   hue:      Farbton der Fläche im Spiel · sat: Sättigung (1 = normal)
//   accent:   [Farbton, Sättigung, Helligkeit] der Knöpfe im Spiel
//   module:   Datei des Spiels (spielt im Partyspiele-Warteraum)
//   bots:     Computerspieler können mitspielen (das Spiel bringt bot() mit, siehe bots.js)
//   external: eigene Seite mit eigenem Warteraum (P-Quiz)
//   soon:     erscheint ausgegraut als „bald“
// Das Titelbild steht in covers.js unter derselben id.
// ------------------------------------------------------------
import { PQUIZ_URL } from './config.js';

export const GROUPS = [['alle', 'Alle'], ['wissen', 'Wissen'], ['kreativ', 'Kreativ'], ['bluff', 'Bluffen'], ['tisch', 'Brett & Casino']];

export const GAMES = [
  { id: 'pquiz', group: 'wissen', name: 'P-Quiz', meta: 'Musikquiz mit Spotify. Öffnet sich mit eigenem Warteraum.', external: PQUIZ_URL },
  { id: 'imposter', group: 'bluff', name: 'Imposter', meta: 'Einer kennt das Wort nicht', min: 3, max: 12, hue: 12, sat: 1.15, accent: [72, .15, .84], module: '../games/imposter.js' },
  { id: 'kategorien', group: 'kreativ', name: 'Kategorienblitz', meta: 'Begriff sagen, Bombe weitergeben', min: 2, max: 16, hue: 38, sat: 1, accent: [58, .165, .8], module: '../games/kategorien.js' },
  { id: 'meme', group: 'kreativ', name: 'Meme-Duell', meta: 'Bilder beschriften und abstimmen', min: 2, max: 12, hue: 28, sat: 1.05, accent: [195, .12, .84], module: '../games/meme.js' },
  { id: 'schiffe', group: 'tisch', name: 'Schiffe versenken', meta: 'Reihum feuern, alle sehen mit', min: 2, max: 6, bots: true, hue: 248, sat: 1.1, accent: [85, .155, .85], module: '../games/schiffe.js' },
  { id: 'astro', group: 'tisch', name: 'Cosmic Clash', meta: 'Mensch ärgere dich nicht im Weltall', min: 2, max: 6, bots: true, hue: 285, sat: 1.35, accent: [290, .14, .76], module: '../games/astro.js' },
  { id: 'blackjack', group: 'tisch', name: 'Blackjack', meta: 'Casino-Tisch mit Chips und Bank', min: 1, max: 8, bots: true, hue: 160, sat: .95, accent: [88, .13, .83], module: '../games/blackjack.js' },
  { id: 'klau', group: 'tisch', name: 'Kartenklau', meta: 'Hoch legen oder opfern? Einer klaut alles', min: 2, max: 8, bots: true, hue: 212, sat: .95, accent: [42, .165, .77], module: '../games/klau.js' },
  { id: 'letzte', group: 'tisch', name: 'Letzte Karte', meta: 'Rot, Grün, Blau, Gelb und fiese +4', min: 2, max: 10, bots: true, hue: 275, sat: .95, accent: [88, .165, .85], module: '../games/letzte.js' },
  { id: 'pasch', group: 'tisch', name: 'Fünferpasch', meta: 'Drei Würfe, 13 Felder, 50 für fünf Gleiche', min: 1, max: 8, bots: true, hue: 2, sat: .95, accent: [80, .14, .85], module: '../games/pasch.js' },
  { id: 'jule', group: 'tisch', name: 'Jule', meta: 'Kneipenwürfeln: Becher hoch, Deckel kassieren', min: 2, max: 8, bots: true, hue: 118, sat: .85, accent: [78, .16, .84], module: '../games/jule.js' },
  { id: 'turm', group: 'tisch', name: 'Turmzauber', meta: 'Drei Kartentürme, 10 Runden, immer schneller', min: 1, max: 12, bots: true, hue: 338, sat: 1.05, accent: [186, .125, .87], module: '../games/turm.js' },
  { id: 'walzen', group: 'tisch', name: 'Walzenduell', meta: 'Walzen ziehen, Bilder sichern', min: 1, max: 12, bots: true, hue: 62, sat: .85, accent: [82, .155, .84], module: '../games/slots.js' },
  { id: 'luegen', group: 'bluff', name: 'Lügenlabor', meta: 'Antworten erfinden, Lügen entlarven', min: 3, max: 12, hue: 315, sat: 1.15, accent: [138, .19, .85], module: '../games/luegen.js' },
  { id: 'zeichnen', group: 'kreativ', name: 'Zeichenchaos', meta: 'Einer zeichnet, alle raten', min: 3, max: 12, hue: 138, sat: .95, accent: [85, .155, .86], module: '../games/zeichnen.js' },
  { id: 'gedanken', group: 'kreativ', name: 'Gedankengleich', meta: 'Dasselbe denken wie die anderen', min: 3, max: 16, hue: 162, sat: 1, accent: [155, .15, .84], module: '../games/gedanken.js' },
  { id: 'klug', group: 'wissen', name: 'Sechsmalklug', meta: 'Quer durchs Wissen: würfeln, antworten, Steine holen', min: 1, max: 8, bots: true, hue: 290, sat: .62, accent: [80, .155, .85], module: '../games/klug.js' },
  { id: 'schaetz', group: 'wissen', name: 'Schätzduell', meta: 'Wer liegt am nächsten dran?', min: 2, max: 16, bots: true, hue: 50, sat: .95, accent: [68, .155, .82], module: '../games/schaetz.js' },
  { id: 'zeit', group: 'wissen', name: 'Zeitstrahl', meta: 'Ereignisse in Reihenfolge bringen', min: 2, max: 16, bots: true, hue: 235, sat: 1, accent: [225, .125, .83], module: '../games/zeitstrahl.js' },
  { id: 'geo', group: 'wissen', name: 'Geografie-Quiz', meta: 'Flaggen, Hauptstädte und Umrisse', min: 1, max: 12, bots: true, hue: 192, sat: .95, accent: [178, .13, .85], module: '../games/geo.js' },
  { id: 'eher', group: 'bluff', name: 'Wer würde eher …', meta: 'Kommt bald', soon: true },
  { id: 'test', name: 'Verbindungstest', meta: 'Prüft, ob alle Handys verbunden sind', min: 1, max: 16, hue: 250, sat: .5, accent: [178, .13, .85], module: '../games/test.js' }
];

export const gameById = (id) => GAMES.find((g) => g.id === id);
