// ------------------------------------------------------------
// Kategorien für Kategorienblitz – in Pakete sortiert.
// Das Haupthandy wählt vor dem Spiel aus, welche Pakete mitspielen.
// adult: true = 18+ (wird deutlich markiert und ist anfangs aus)
// Einfach Kategorien anhängen oder neue Pakete ergänzen.
// ------------------------------------------------------------
export const PAKETE = [
  { id: 'klassiker', name: 'Klassiker', desc: 'Stadt, Land, Fluss & Co.', kat: [
    'Tiere', 'Städte', 'Länder', 'Vornamen', 'Berufe', 'Flüsse, Seen & Meere', 'Pflanzen', 'Farben', 'Körperteile', 'Kleidung', 'Hobbys', 'Werkzeuge',
    'Hauptstädte', 'Nachnamen', 'Berge & Gebirge', 'Inseln', 'Hunderassen', 'Vögel', 'Tiere im Zoo', 'Tiere auf dem Bauernhof', 'Meerestiere', 'Insekten & Krabbeltiere',
    'Bäume', 'Blumen', 'Schulfächer', 'Sprachen'] },
  { id: 'essen', name: 'Essen & Trinken', desc: 'Vom Frühstück bis zum Absacker', kat: [
    'Obst & Gemüse', 'Lebensmittel', 'Getränke', 'Gerichte', 'Süßigkeiten', 'Gewürze & Kräuter', 'Käsesorten', 'Dinge vom Grill', 'Frühstück', 'Fast Food', 'Backwaren', 'Dinge im Supermarkt',
    'Pizzabeläge', 'Eissorten', 'Wurstsorten', 'Nudelsorten', 'Suppen & Eintöpfe', 'Kuchen & Torten', 'Soßen & Dips', 'Brotaufstriche', 'Dinge im Salat',
    'Dinge im Kühlschrank', 'Alkoholfreie Getränke', 'Dinge, die süß schmecken', 'Dinge, die scharf oder sauer schmecken', 'Italienisches Essen'] },
  { id: 'unterhaltung', name: 'Film, Musik & TV', desc: 'Promis, Serien, Songs', kat: [
    'Filme', 'Serien', 'Songs', 'Musiker & Bands', 'Promis', 'Comicfiguren', 'Disney-Figuren', 'Superhelden', 'Schauspieler', 'Videospiele', 'Fernsehsendungen', 'Instrumente',
    'Zeichentrickserien', 'Kinderfilme', 'Moderatoren & Showmaster', 'Komiker & Kabarettisten', 'Schlagerstars', 'Rapper', 'Songs aus den 80ern oder 90ern',
    'Weihnachtslieder', 'Musikrichtungen', 'Märchen & Märchenfiguren', 'Bösewichte aus Filmen', 'Bücher'] },
  { id: 'sport', name: 'Sport & Freizeit', desc: 'Vereine, Sportarten, Spiele', kat: [
    'Sportarten', 'Fußballvereine', 'Fußballspieler', 'Sportgeräte', 'Brett- und Kartenspiele', 'Freizeitparks & Ausflugsziele', 'Urlaubsziele', 'Dinge im Schwimmbad', 'Olympische Disziplinen', 'Wintersport',
    'Fußballbegriffe', 'Ballsportarten', 'Wassersport', 'Sportler, die keine Fußballer sind', 'Dinge im Fitnessstudio', 'Dinge beim Camping', 'Spiele für draußen',
    'Dinge im Fußballstadion', 'Dinge am Strand', 'Tanzstile'] },
  { id: 'alltag', name: 'Alltag & Zuhause', desc: 'Haushalt, Büro, Marken', kat: [
    'Dinge im Haushalt', 'Dinge im Badezimmer', 'Dinge in der Küche', 'Marken', 'Automarken', 'Fortbewegungsmittel', 'Dinge im Büro', 'Dinge, die man verschenkt', 'Dinge aus Holz', 'Dinge, die fliegen', 'Dinge im Auto', 'Apps',
    'Möbel', 'Dinge im Kinderzimmer', 'Dinge im Garten', 'Dinge in der Garage', 'Dinge in der Handtasche', 'Dinge im Keller', 'Elektrogeräte',
    'Dinge mit Akku oder Batterie', 'Dinge aus Metall', 'Dinge aus Glas', 'Dinge aus Papier', 'Geschäfte & Läden', 'Dinge auf dem Schreibtisch',
    'Dinge, die man putzen muss'] },
  { id: 'sprache', name: 'Wörter & Sprache', desc: 'Für Wortakrobaten', kat: [
    'Adjektive', 'Verben', 'Dinge, die man auf einer Party findet', 'Schimpfwörter (harmlos)', 'Ausreden', 'Dinge, die man nicht anfassen sollte', 'Dinge, die stinken', 'Dinge, die laut sind', 'Dinge, die rund sind', 'Dinge, die man zählt',
    'Zusammengesetzte Wörter', 'Wörter mit Doppelbuchstaben', 'Wörter mit mindestens zehn Buchstaben', 'Englische Wörter', 'Dinge, die weich sind',
    'Dinge, die heiß sind', 'Dinge, die kalt sind', 'Dinge, die gelb sind', 'Dinge, die rot sind', 'Dinge, die grün sind', 'Dinge, die weiß sind',
    'Dinge, die klein sind', 'Dinge, die schwer sind', 'Dinge, die Räder haben', 'Dinge mit Löchern', 'Gefühle'] },
  { id: 'reise', name: 'Reise & Welt', desc: 'Urlaub, Orte, Sehenswürdigkeiten', kat: [
    'Sehenswürdigkeiten', 'Länder in Europa', 'Länder außerhalb Europas', 'Städte in Deutschland', 'Städte in Italien oder Spanien', 'Dinge im Koffer',
    'Dinge am Flughafen', 'Dinge im Hotel', 'Dinge auf dem Campingplatz', 'Dinge am Bahnhof', 'Dinge auf dem Kreuzfahrtschiff', 'Dinge auf der Autobahn', 'Souvenirs',
    'Dinge in den Bergen', 'Dinge in der Stadt', 'Dinge auf dem Land', 'Fluglinien, Reiseanbieter & Hotelketten', 'Dinge, die im Urlaub schiefgehen',
    'Gerichte aus anderen Ländern', 'Dinge in der Wüste oder im Dschungel'] },
  { id: 'veranstaltung', name: 'Feiern & Events', desc: 'Hochzeit, Bühne, Technik', kat: [
    'Dinge auf einer Hochzeit', 'Dinge auf einem Festival', 'Dinge auf dem Kindergeburtstag', 'Dinge an Weihnachten', 'Dinge an Silvester', 'Dinge an Fasching',
    'Kostüme & Verkleidungen', 'Dinge bei einem DJ', 'Dinge auf einer Bühne', 'Dinge am Buffet', 'Partyspiele', 'Lieder, die jeder mitsingt', 'Deko für eine Feier',
    'Dinge auf dem Flohmarkt', 'Dinge im Zirkus', 'Dinge im Kino', 'Geschenke zur Hochzeit', 'Gründe zum Feiern'] },
  { id: 'zeit', name: 'Früher & Heute', desc: 'Kindheit, Schule, Technik', kat: [
    'Dinge aus der Kindheit', 'Spielzeug', 'Dinge im Schulranzen', 'Dinge im Klassenzimmer', 'Dinge, die es früher nicht gab', 'Dinge, die es heute kaum noch gibt',
    'Dinge aus dem Mittelalter', 'Dinge auf dem Handy', 'Webseiten & Onlineshops', 'Erfindungen', 'Berühmte Personen aus der Geschichte', 'Dinge am Computer',
    'Handy- und Technikmarken', 'Dinge im Museum', 'Dinge bei Oma & Opa', 'Alte Vornamen'] },
  { id: 'beruf', name: 'Arbeit & Unterwegs', desc: 'Werkstatt, Baustelle, Notruf', kat: [
    'Dinge auf der Baustelle', 'Dinge im Krankenhaus', 'Dinge beim Arzt', 'Dinge beim Friseur', 'Dinge in der Werkstatt', 'Dinge bei der Feuerwehr',
    'Dinge bei der Polizei', 'Dinge im Restaurant', 'Dinge auf dem Bauernhof', 'Dinge, die der Chef sagt', 'Berufe mit Uniform oder Arbeitskleidung', 'Handwerksberufe',
    'Autoteile', 'Automodelle', 'Dinge an der Tankstelle', 'Ausreden fürs Zuspätkommen'] },
  { id: 'schraeg', name: 'Verrückt & Kreativ', desc: 'Hier wird es lustig', kat: [
    'Dinge, die man nicht im Bett haben will', 'Dinge, die man auf eine einsame Insel mitnimmt', 'Dinge, die man nie leiht', 'Dinge, die nerven',
    'Dinge, vor denen man Angst hat', 'Dinge, die man sich mit einem Lottogewinn kauft', 'Dinge, die man vergisst', 'Dinge, die man verliert', 'Dinge, die kaputtgehen',
    'Dinge, die platzen können', 'Dinge, die man sammeln kann', 'Dinge, die man im Regen braucht', 'Dinge, die man werfen kann', 'Dinge, die man falten kann',
    'Dinge, die man aufmachen kann', 'Dinge, die leuchten', 'Dinge, die Kinder sagen', 'Dinge, die man nicht zum Bewerbungsgespräch mitbringt', 'Namen für ein Haustier',
    'Namen für eine Band', 'Superkräfte', 'Dinge im Weltall', 'Dinge in einem Spukhaus', 'Dinge auf einem Piratenschiff', 'Dinge in einem Krimi', 'Dinge, die teuer sind',
    'Dinge, die nichts kosten', 'Dinge, die Glück bringen'] },
  { id: 'franken', name: 'Franken & Bayern', desc: 'Heimatkunde', kat: [
    'Städte und Dörfer in Franken', 'Fränkische Gerichte', 'Biersorten', 'Dinge auf der Kirchweih', 'Dinge auf dem Weihnachtsmarkt', 'Dialektwörter', 'Dinge auf dem Oktoberfest', 'Brauereien',
    'Fränkische Vornamen & Spitznamen', 'Sehenswürdigkeiten in Bayern', 'Dinge in Rothenburg', 'Flüsse & Seen in Bayern', 'Dinge auf dem Weinfest', 'Bayerische Promis',
    'Dinge im Biergarten', 'Dinge beim Schlachtschüsselessen'] },
  { id: 'party18', name: 'Partynacht 18+', desc: 'Alkohol, Club und Kater', adult: true, kat: [
    'Cocktails', 'Schnapssorten', 'Trinkspiele', 'Dinge im Club', 'Gründe für einen Kater', 'Peinliche Dinge auf Partys', 'Ausreden, warum man zu spät heimkommt', 'Dinge, die man betrunken macht', 'Dinge, die man am nächsten Morgen bereut', 'Partysongs',
    'Sprüche beim Anstoßen', 'Dinge, die gegen Kater helfen', 'Orte zum Vorglühen', 'Mottos für eine Party', 'Dinge beim Junggesellenabschied', 'Dinge auf der Theke',
    'Dinge, die nachts um drei passieren'] },
  { id: 'flirt18', name: 'Flirt & Liebe 18+', desc: 'Dates, Beziehung, Schlafzimmer', adult: true, kat: [
    'Dinge im Schlafzimmer', 'Kosenamen', 'Anmachsprüche-Wörter', 'Dinge bei einem ersten Date', 'Gründe für eine Trennung', 'Dinge in einem Sexshop', 'Romantische Orte', 'Dinge, die man nicht beim ersten Date sagt', 'Unterwäsche', 'Verführerische Dinge',
    'Orte für ein heimliches Treffen', 'Dinge, die unsexy sind', 'Dinge in einem Tinder-Profil', 'Berühmte Liebespaare', 'Ausreden, um ein Date zu beenden',
    'Dinge, die eifersüchtig machen'] },
  { id: 'frech18', name: 'Frech & Schräg 18+', desc: 'Nichts für Omas Geburtstag', adult: true, kat: [
    'Schimpfwörter', 'Dinge, die man heimlich macht', 'Peinliche Krankheiten', 'Dinge, die man nicht googeln sollte', 'Körperflüssigkeiten', 'Dinge, die man im Urlaub nicht erzählt', 'Verbotene Dinge', 'Dinge, für die man sich schämt',
    'Wörter für das stille Örtchen', 'Spitznamen für den Chef', 'Dinge, die man nackt nicht tun sollte', 'Dinge, die Schwiegermütter sagen',
    'Dinge, die man im Dunkeln macht', 'Schlechte Orte zum Einschlafen'] }
];
export const STANDARD = ['klassiker', 'essen', 'unterhaltung', 'sport', 'alltag', 'sprache', 'reise', 'veranstaltung', 'zeit', 'beruf', 'schraeg'];
