// ------------------------------------------------------------
// Einstellungen für die Partyspiele
// ------------------------------------------------------------

// Firebase: dieselbe Datenbank wie das P-Quiz.
// Die Partyspiele speichern alles im eigenen Bereich "party/",
// damit sie den Räumen vom Musikquiz nicht in die Quere kommen.
export const firebaseConfig = {
  apiKey: 'AIzaSyAJHtqb_KdxoSl1x2bry106rGD1vg0V7i8',
  authDomain: 'p-quiz-3569d.firebaseapp.com',
  databaseURL: 'https://p-quiz-3569d-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'p-quiz-3569d',
  storageBucket: 'p-quiz-3569d.firebasestorage.app',
  messagingSenderId: '1095371246512',
  appId: '1:1095371246512:web:afad1826fb1ad83a8aa475'
};
export const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/12.12.0/';
export const DB_ROOT = 'party';

// Demo-Modus zum Ausprobieren ohne Internet-Datenbank: Adresse mit ?demo öffnen.
// Dann bleibt alles im eigenen Browser, mehrere Tabs spielen miteinander.
const params = new URLSearchParams(location.search);
export const DEMO = params.has('demo');
// Büro-Vorschau: mehrere Handys auf einer Seite, jedes bekommt eine eigene Nummer
export const PHONE = (params.get('phone') || '').replace(/[^a-z0-9]/gi, '');
export const KEY_SUFFIX = PHONE ? '-' + PHONE : '';

export const MAX_PLAYERS = 16;
export const ROOM_MAX_AGE_HOURS = 12;

// Admin-PIN: damit lassen sich Highscores löschen.
// Steht im Quelltext, ist also kein echter Schutz – für den Spieleabend reicht das.
export const ADMIN_PIN = '2468';

// Passwort zum Eröffnen eines Raums. Gespeichert ist nur der Prüfwert (SHA-256 von 'partyabend:' + Passwort),
// damit es nicht im Klartext im Quelltext steht. Neues Passwort: Prüfwert neu berechnen und hier eintragen.
export const ROOM_PASSWORD_HASH = '3505ebe15875f1fe151ae28d9573c4fa7158fd8cf6bbcea6f414ce9001e169ff';

// Adresse vom Musikquiz (liegt eine Ebene höher im selben Repo)
export const PQUIZ_URL = '../';

// GIPHY-Schlüssel für die GIF-Pakete im Meme-Duell (kostenlos auf developers.giphy.com).
// Leer = GIF-Pakete ausgegraut, Klassiker und eigene Bilder gehen trotzdem.
export const GIPHY_KEY = '';
