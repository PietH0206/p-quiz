// ------------------------------------------------------------
// Kategorien für Kategorienblitz – in Pakete sortiert.
// Das Haupthandy wählt vor dem Spiel aus, welche Pakete mitspielen.
// adult: true = 18+ (wird deutlich markiert und ist anfangs aus)
// Einfach Kategorien anhängen oder neue Pakete ergänzen.
// ------------------------------------------------------------
export const PAKETE = [
  { id: 'klassiker', name: 'Klassiker', desc: 'Stadt, Land, Fluss & Co.', kat: [
    'Tiere', 'Städte', 'Länder', 'Vornamen', 'Berufe', 'Flüsse, Seen & Meere', 'Pflanzen', 'Farben', 'Körperteile', 'Kleidung', 'Hobbys', 'Werkzeuge'] },
  { id: 'essen', name: 'Essen & Trinken', desc: 'Vom Frühstück bis zum Absacker', kat: [
    'Obst & Gemüse', 'Lebensmittel', 'Getränke', 'Gerichte', 'Süßigkeiten', 'Gewürze & Kräuter', 'Käsesorten', 'Dinge vom Grill', 'Frühstück', 'Fast Food', 'Backwaren', 'Dinge im Supermarkt'] },
  { id: 'unterhaltung', name: 'Film, Musik & TV', desc: 'Promis, Serien, Songs', kat: [
    'Filme', 'Serien', 'Songs', 'Musiker & Bands', 'Promis', 'Comicfiguren', 'Disney-Figuren', 'Superhelden', 'Schauspieler', 'Videospiele', 'Fernsehsendungen', 'Instrumente'] },
  { id: 'sport', name: 'Sport & Freizeit', desc: 'Vereine, Sportarten, Spiele', kat: [
    'Sportarten', 'Fußballvereine', 'Fußballspieler', 'Sportgeräte', 'Brett- und Kartenspiele', 'Freizeitparks & Ausflugsziele', 'Urlaubsziele', 'Dinge im Schwimmbad', 'Olympische Disziplinen', 'Wintersport'] },
  { id: 'alltag', name: 'Alltag & Zuhause', desc: 'Haushalt, Büro, Marken', kat: [
    'Dinge im Haushalt', 'Dinge im Badezimmer', 'Dinge in der Küche', 'Marken', 'Automarken', 'Fortbewegungsmittel', 'Dinge im Büro', 'Dinge, die man verschenkt', 'Dinge aus Holz', 'Dinge, die fliegen', 'Dinge im Auto', 'Apps'] },
  { id: 'sprache', name: 'Wörter & Sprache', desc: 'Für Wortakrobaten', kat: [
    'Adjektive', 'Verben', 'Dinge, die man auf einer Party findet', 'Schimpfwörter (harmlos)', 'Ausreden', 'Dinge, die man nicht anfassen sollte', 'Dinge, die stinken', 'Dinge, die laut sind', 'Dinge, die rund sind', 'Dinge, die man zählt'] },
  { id: 'franken', name: 'Franken & Bayern', desc: 'Heimatkunde', kat: [
    'Städte und Dörfer in Franken', 'Fränkische Gerichte', 'Biersorten', 'Dinge auf der Kirchweih', 'Dinge auf dem Weihnachtsmarkt', 'Dialektwörter', 'Dinge auf dem Oktoberfest', 'Brauereien'] },
  { id: 'party18', name: 'Partynacht 18+', desc: 'Alkohol, Club und Kater', adult: true, kat: [
    'Cocktails', 'Schnapssorten', 'Trinkspiele', 'Dinge im Club', 'Gründe für einen Kater', 'Peinliche Dinge auf Partys', 'Ausreden, warum man zu spät heimkommt', 'Dinge, die man betrunken macht', 'Dinge, die man am nächsten Morgen bereut', 'Partysongs'] },
  { id: 'flirt18', name: 'Flirt & Liebe 18+', desc: 'Dates, Beziehung, Schlafzimmer', adult: true, kat: [
    'Dinge im Schlafzimmer', 'Kosenamen', 'Anmachsprüche-Wörter', 'Dinge bei einem ersten Date', 'Gründe für eine Trennung', 'Dinge in einem Sexshop', 'Romantische Orte', 'Dinge, die man nicht beim ersten Date sagt', 'Unterwäsche', 'Verführerische Dinge'] },
  { id: 'frech18', name: 'Frech & Schräg 18+', desc: 'Nichts für Omas Geburtstag', adult: true, kat: [
    'Schimpfwörter', 'Dinge, die man heimlich macht', 'Peinliche Krankheiten', 'Dinge, die man nicht googeln sollte', 'Körperflüssigkeiten', 'Dinge, die man im Urlaub nicht erzählt', 'Verbotene Dinge', 'Dinge, für die man sich schämt'] }
];
export const STANDARD = ['klassiker', 'essen', 'unterhaltung', 'sport', 'alltag', 'sprache'];
