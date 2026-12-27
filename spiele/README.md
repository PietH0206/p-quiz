# Partyabend (Partyspiele)

Hauptmenü mit allen Partyspielen: `pieth0206.github.io/p-quiz/spiele/`
Das P-Quiz bleibt unter `pieth0206.github.io/p-quiz/` und hat seinen eigenen Warteraum.

Zum Ausprobieren ohne Datenbank: `…/spiele/?demo` (mehrere Tabs im selben Browser spielen miteinander).

## Aufbau
```
spiele/
├── index.html
├── css/style.css        Aussehen (dunkel, Gold)
├── js/config.js         Firebase (vom P-Quiz), Admin-PIN, Einstellungen
├── js/backend.js        Datenbank: Firebase oder Demo
├── js/room.js           Räume erstellen, beitreten, Spiel starten/beenden
├── js/games.js          Liste im Hauptmenü (bots: true = Computer kann mitspielen)
├── js/covers.js         gezeichnete Titelbilder
├── js/bots.js           Computerspieler (Haupthandy zieht für sie, Spiel liefert bot())
├── js/app.js            Bildschirme: Start, Beitreten, Lobby
├── games/astro3d.js     3D-Weltraum für Cosmic Clash (three.js 0.188, nur benötigte Teile gebündelt in games/lib/three.min.js)
└── games/               test.js, slots.js (Walzenduell), klau.js (Kartenklau, Regeln in klau-regeln.js), letzte.js (Letzte Karte, Regeln in letzte-regeln.js), tisch.js (3D-Kartentisch für beide), pasch.js (Fünferpasch, Regeln in pasch-regeln.js, 3D-Würfel mit Physik in wuerfel3d.js), klug.js (Sechsmalklug, Regeln und Brett in klug-regeln.js, 600 Fragen in klug-fragen.js, 3D in brett3d.js), jule.js (Jule/Schocken, Regeln in jule-regeln.js, 3D-Kneipentisch in becher3d.js), turm.js (Turmzauber, Regeln in turm-regeln.js, 3D-Türme in tuerme3d.js), karten.js (Kartenmotive für Kartenklau und Turmzauber), imposter.js, geo.js, geo-data.js
```

## Firebase-Regeln (einmalig)
Die Partyspiele speichern alles unter `party/` in der Datenbank vom P-Quiz.
In der Firebase-Konsole → Realtime Database → Regeln innerhalb von `"rules": { … }` ergänzen:
```json
"party": {
  ".read": "auth != null",
  ".write": "auth != null"
}
```
