// ------------------------------------------------------------
// IMPOSTER
// Alle bekommen geheim dasselbe Wort, nur eine Person nicht.
// Reihum sagt jeder ein passendes Wort, dann wird abgestimmt.
//
// Ablauf (Phasen in gameData.phase):
//   setup  → Haupthandy wählt, ob 18+ Begriffe mitspielen
//   reveal → jeder sieht seine Rolle auf dem eigenen Handy
//   vote   → alle stimmen ab, wer der Imposter ist
//   result → Auflösung + Punkte
//
// Punkte: Wer auf den Imposter tippt, bekommt 1 Punkt.
//         Wird der Imposter nicht (allein) am häufigsten gewählt, bekommt er 2.
//
// Das Haupthandy entscheidet über alles (Wort, Imposter, Auflösung),
// die Spielerhandys schreiben nur ihre Stimme.
// ------------------------------------------------------------

const WORDS = [
  ['Essen', [
    'Pizza', 'Döner', 'Spaghetti', 'Sushi', 'Bratwurst', 'Pommes', 'Schnitzel', 'Brezel', 'Lebkuchen', 'Käsespätzle', 'Pfannkuchen', 'Burger', 'Lasagne',
    'Currywurst', 'Kartoffelsalat', 'Gulasch', 'Tacos', 'Fondue', 'Raclette', 'Rührei', 'Popcorn', 'Zuckerwatte', 'Apfelstrudel', 'Sauerkraut', 'Knödel',
    'Leberkäse', 'Croissant', 'Müsli', 'Gummibärchen', 'Waffel', 'Hotdog', 'Schäufele', 'Erdbeerkuchen', 'Salzstangen'
  ]],
  ['Getränke', [
    'Kaffee', 'Tee', 'Bier', 'Wein', 'Sekt', 'Glühwein', 'Cola', 'Apfelschorle', 'Limonade', 'Milchshake', 'Kakao', 'Smoothie', 'Cocktail',
    'Mineralwasser', 'Energydrink', 'Eistee', 'Radler', 'Espresso'
  ]],
  ['Orte', [
    'Strand', 'Flughafen', 'Krankenhaus', 'Kino', 'Supermarkt', 'Schwimmbad', 'Bahnhof', 'Zahnarzt', 'Bibliothek', 'Fitnessstudio', 'Zoo', 'Tankstelle',
    'Friedhof', 'Kirche', 'Museum', 'Freizeitpark', 'Bäckerei', 'Gefängnis', 'Rathaus', 'Baumarkt', 'Tiefgarage', 'Hotel', 'Disco', 'Spielplatz',
    'Bauernhof', 'Campingplatz', 'Waschanlage', 'Wartezimmer', 'Fußballstadion', 'Sauna'
  ]],
  ['Tiere', [
    'Pinguin', 'Giraffe', 'Hamster', 'Krokodil', 'Eichhörnchen', 'Delfin', 'Kuh', 'Elefant', 'Spinne', 'Papagei', 'Igel', 'Hai', 'Katze', 'Hund', 'Pferd',
    'Kamel', 'Känguru', 'Koala', 'Schildkröte', 'Fledermaus', 'Eule', 'Flamingo', 'Zebra', 'Löwe', 'Affe', 'Schlange', 'Biene', 'Schnecke', 'Wal',
    'Oktopus', 'Faultier', 'Maulwurf'
  ]],
  ['Freizeit & Feiern', [
    'Oktoberfest', 'Weihnachtsmarkt', 'Fußballspiel', 'Hochzeit', 'Camping', 'Karaoke', 'Skifahren', 'Festival', 'Grillabend', 'Escape Room', 'Kirchweih',
    'Bowling', 'Geburtstag', 'Junggesellenabschied', 'Silvester', 'Fasching', 'Kindergeburtstag', 'Picknick', 'Spieleabend', 'Konzert', 'Flohmarkt',
    'Minigolf', 'Kreuzfahrt', 'Weinfest', 'Public Viewing', 'Firmenfeier'
  ]],
  ['Gegenstände', [
    'Regenschirm', 'Zahnbürste', 'Fernbedienung', 'Kühlschrank', 'Sonnenbrille', 'Kopfhörer', 'Staubsauger', 'Toaster', 'Rucksack', 'Kerze', 'Schlüssel',
    'Wecker', 'Spiegel', 'Brille', 'Feuerzeug', 'Taschenlampe', 'Schere', 'Kissen', 'Koffer', 'Geldbeutel', 'Handtuch', 'Armbanduhr', 'Gießkanne',
    'Leiter', 'Hammer', 'Klebeband', 'Luftballon', 'Bilderrahmen', 'Kalender', 'Zollstock'
  ]],
  ['Berufe', [
    'Feuerwehr', 'Pilot', 'Friseur', 'Lehrer', 'Bäcker', 'Polizei', 'Koch', 'Tierarzt', 'Gärtner', 'Astronaut', 'Zauberer', 'DJ', 'Arzt',
    'Krankenpfleger', 'Bauarbeiter', 'Mechaniker', 'Postbote', 'Kellner', 'Richter', 'Detektiv', 'Schornsteinfeger', 'Clown', 'Fotograf', 'Busfahrer',
    'Metzger', 'Imker', 'Tätowierer', 'Controller', 'Hausmeister', 'Bademeister'
  ]],
  ['Sport', [
    'Fußball', 'Tennis', 'Basketball', 'Volleyball', 'Golf', 'Boxen', 'Schwimmen', 'Marathon', 'Yoga', 'Klettern', 'Surfen', 'Reiten', 'Eishockey',
    'Handball', 'Darts', 'Billard', 'Tischtennis', 'Formel 1', 'Skispringen', 'Snowboard', 'Rudern', 'Fechten', 'Bogenschießen', 'Tauchen', 'Kegeln',
    'Sumo'
  ]],
  ['Fahrzeuge', [
    'Fahrrad', 'Motorrad', 'Traktor', 'Feuerwehrauto', 'Krankenwagen', 'Taxi', 'U-Bahn', 'Straßenbahn', 'Hubschrauber', 'Heißluftballon', 'Segelboot',
    'Kreuzfahrtschiff', 'Wohnmobil', 'Bagger', 'Tretroller', 'Rakete', 'Zeppelin', 'Seilbahn', 'Müllauto', 'Limousine'
  ]],
  ['Kleidung', [
    'Jeans', 'Hoodie', 'Krawatte', 'Badehose', 'Bikini', 'Gummistiefel', 'Schal', 'Mütze', 'Handschuhe', 'Lederhose', 'Dirndl', 'Anzug', 'Schlafanzug',
    'Socken', 'Turnschuhe', 'Regenjacke', 'Cowboyhut', 'Bademantel', 'Hochzeitskleid', 'Hosenträger'
  ]],
  ['Natur & Wetter', [
    'Gewitter', 'Regenbogen', 'Vulkan', 'Wasserfall', 'Wüste', 'Gletscher', 'Insel', 'Wald', 'Höhle', 'Schneemann', 'Tornado', 'Sonnenuntergang', 'Nebel',
    'Hagel', 'Erdbeben', 'Lagerfeuer', 'Vollmond', 'Sternschnuppe', 'Kaktus', 'Sonnenblume', 'Weinberg', 'Polarlicht'
  ]],
  ['Zuhause', [
    'Mikrowelle', 'Waschmaschine', 'Bügeleisen', 'Kochtopf', 'Bratpfanne', 'Mixer', 'Kaffeemaschine', 'Spülmaschine', 'Wäscheständer', 'Besen',
    'Mülleimer', 'Badewanne', 'Dusche', 'Sofa', 'Hängematte', 'Kamin', 'Teppich', 'Vorhang', 'Nudelholz', 'Thermoskanne', 'Kühltruhe', 'Gartenzwerg'
  ]],
  ['Technik', [
    'Handy', 'Laptop', 'Drucker', 'Fernseher', 'Spielkonsole', 'Drohne', 'Smartwatch', 'Lautsprecher', 'Kamera', 'Ladekabel', 'Powerbank', 'Router',
    'Tastatur', 'Navi', 'Roboter', 'Taschenrechner', 'Mikrofon', 'Beamer', 'Kassette', 'Schallplatte', 'Lichterkette', 'Nebelmaschine'
  ]],
  ['Musik', [
    'Gitarre', 'Klavier', 'Schlagzeug', 'Geige', 'Trompete', 'Mundharmonika', 'Dudelsack', 'Blockflöte', 'Saxofon', 'Akkordeon', 'Triangel', 'Harfe',
    'Chor', 'Blaskapelle', 'Rockband', 'Oper', 'Mischpult', 'Kopfhörerparty'
  ]],
  ['Märchen & Fantasy', [
    'Drache', 'Einhorn', 'Hexe', 'Vampir', 'Zwerg', 'Riese', 'Prinzessin', 'Ritter', 'Pirat', 'Geist', 'Meerjungfrau', 'Zauberstab', 'Schatzkarte',
    'Rotkäppchen', 'Weihnachtsmann', 'Osterhase', 'Zahnfee', 'Werwolf', 'Alien', 'Schneewittchen', 'Superheld', 'Mumie'
  ]],
  ['Spiele & Spielzeug', [
    'Lego', 'Puzzle', 'Schach', 'Monopoly', 'Kartenspiel', 'Würfel', 'Teddybär', 'Puppe', 'Murmeln', 'Kreisel', 'Jo-Jo', 'Seifenblasen', 'Trampolin',
    'Rutsche', 'Schaukel', 'Sandkasten', 'Bobbycar', 'Wasserpistole', 'Memory', 'Flipper', 'Bällebad', 'Tischkicker'
  ]],
  ['Reise & Urlaub', [
    'Reisepass', 'Sonnencreme', 'Strandkorb', 'Hotelbuffet', 'Souvenir', 'Postkarte', 'Liegestuhl', 'Schnorchel', 'Luftmatratze', 'Zelt', 'Wanderung',
    'Stau', 'Handgepäck', 'Jetlag', 'Ferienwohnung', 'Sandburg', 'Leuchtturm', 'Autobahn', 'Raststätte', 'Gondel'
  ]],
  ['Schule & Büro', [
    'Tafel', 'Kreide', 'Radiergummi', 'Spitzer', 'Füller', 'Schulranzen', 'Zeugnis', 'Hausaufgaben', 'Pausenhof', 'Klassenfahrt', 'Kopierer',
    'Kaffeeküche', 'Meeting', 'Excel', 'Büroklammer', 'Tacker', 'Textmarker', 'Haftnotiz', 'Feierabend', 'Videokonferenz'
  ]],
  ['Körper & Gesundheit', [
    'Schluckauf', 'Muskelkater', 'Sonnenbrand', 'Zahnspange', 'Gips', 'Pflaster', 'Niesen', 'Sommersprossen', 'Gänsehaut', 'Kater', 'Tattoo', 'Massage'
  ]]
];
// 18+ Begriffe – nur wenn das Haupthandy sie in den Voreinstellungen einschaltet
const WORDS_18 = [
  ['Party 18+', [
    'Tequila', 'Wodka-Shot', 'Bierpong', 'Flunkyball', 'Trinkspiel', 'Kater', 'Filmriss', 'Afterparty', 'Türsteher', 'Stripclub', 'Junggesellenabschied',
    'Flaschendrehen', 'Wahrheit oder Pflicht', 'Strip-Poker', 'Walk of Shame', 'Kotzen', 'Schnapsleiche', 'Absacker', 'Pfeffi', 'Jägermeister', 'Ballermann', 'Saufen']],
  ['Liebe & Dating 18+', [
    'One-Night-Stand', 'Tinder', 'Knutschfleck', 'Dessous', 'Handschellen', 'Kondom', 'Swingerclub', 'Sexshop', 'Quickie', 'Affäre', 'Seitensprung',
    'Ex-Freundin', 'Friends with Benefits', 'Dirty Talk', 'Sexting', 'Augenbinde', 'Massageöl', 'Rotlichtviertel', 'Liebesschaukel', 'Nacktbaden',
    'Flirt', 'Booty Call', 'Kuschelsex', 'Erotikfilm', 'Striptease', 'Bettgeflüster']],
  ['Peinlich 18+', [
    'Furz', 'Hämorrhoiden', 'Achselschweiß', 'Bierbauch', 'Bauarbeiterdekolleté', 'Mundgeruch', 'Fußpilz', 'Hangover-Selfie', 'Ausrutscher', 'Peinliche Nachricht',
    'Unterhose', 'Nacktfoto', 'Klo-Gespräch', 'Rasur', 'Beichte']]
];
// Nachschub: hängt in ALL ganz hinten, damit laufende Spiele ihre benutzten Begriffe behalten
const WORDS_NEU = [
  ['Essen', [
    'Maultaschen', 'Kartoffelpuffer', 'Pudding', 'Eisbecher', 'Marmelade', 'Honig', 'Butterbrot', 'Chips', 'Donut', 'Lachs', 'Kaviar', 'Knoblauch',
    'Wassermelone', 'Banane', 'Ananas', 'Kürbis', 'Spargel', 'Ketchup', 'Senf', 'Schokolade', 'Spiegelei', 'Hähnchen', 'Leberwurst', 'Weißwurst',
    'Kaugummi', 'Lutscher', 'Marshmallow', 'Kaiserschmarrn', 'Grillkäse', 'Zwiebel', 'Chili', 'Mozzarella'
  ]],
  ['Getränke', [
    'Buttermilch', 'Tomatensaft', 'Orangensaft', 'Cappuccino', 'Whisky', 'Eierlikör', 'Spezi', 'Weizenbier', 'Tonic Water', 'Aperol Spritz'
  ]],
  ['Orte', [
    'Apotheke', 'Bank', 'Eisdiele', 'Autowerkstatt', 'Möbelhaus', 'Standesamt', 'Kindergarten', 'Fahrschule', 'Bergwerk', 'Schrebergarten',
    'Aussichtsturm', 'Biergarten', 'Casino', 'Theater', 'Zirkus', 'Parkhaus', 'Fischmarkt', 'Dachboden', 'Keller', 'Weinkeller', 'Almhütte', 'Burg',
    'Kreisverkehr', 'Fußgängerzone', 'Freibad', 'Fahrstuhl', 'Gewächshaus', 'Klärwerk'
  ]],
  ['Tiere', [
    'Wildschwein', 'Fuchs', 'Waschbär', 'Biber', 'Storch', 'Hahn', 'Gans', 'Esel', 'Ziege', 'Schaf', 'Frosch', 'Ameise', 'Wespe', 'Mücke',
    'Schmetterling', 'Marienkäfer', 'Seehund', 'Eisbär', 'Panda', 'Gorilla', 'Nashorn', 'Nilpferd', 'Strauß', 'Pfau', 'Specht', 'Goldfisch', 'Qualle',
    'Krebs', 'Chamäleon', 'Stinktier', 'Lama', 'Dackel'
  ]],
  ['Freizeit & Feiern', [
    'Taufe', 'Klassentreffen', 'Polterabend', 'Halloween', 'Maibaum', 'Erntedank', 'Schnitzeljagd', 'Pubquiz', 'Weinprobe', 'Kochkurs', 'Tanzkurs',
    'Lasertag', 'Paintball', 'Freilichtkino', 'Ostereiersuche', 'Adventskalender', 'Feuerwerk', 'Richtfest', 'Angeln', 'Pilze sammeln', 'Stricken',
    'Töpfern'
  ]],
  ['Gegenstände', [
    'Lupe', 'Kompass', 'Sanduhr', 'Thermometer', 'Maßband', 'Schraubenzieher', 'Bohrmaschine', 'Säge', 'Axt', 'Schaufel', 'Schubkarre',
    'Gartenschlauch', 'Rasenmäher', 'Wäscheklammer', 'Sicherheitsnadel', 'Korkenzieher', 'Dosenöffner', 'Schneebesen', 'Backblech', 'Tischdecke',
    'Serviette', 'Strohhalm', 'Lippenstift', 'Nagellack', 'Rasierer', 'Föhn', 'Kamm', 'Parfüm', 'Ehering', 'Kerzenständer', 'Briefkasten',
    'Warnweste', 'Feuerlöscher'
  ]],
  ['Berufe', [
    'Anwalt', 'Architekt', 'Schreiner', 'Dachdecker', 'Elektriker', 'Klempner', 'Maler', 'Landwirt', 'Winzer', 'Förster', 'Fahrlehrer', 'Pfarrer',
    'Bestatter', 'Hebamme', 'Apotheker', 'Model', 'Schauspieler', 'Politiker', 'Journalist', 'Schiedsrichter', 'Fußballtrainer', 'Personenschützer',
    'Müllmann', 'Lokführer', 'Taxifahrer', 'Stewardess', 'Barkeeper', 'Wahrsager', 'Gerichtsvollzieher', 'Steuerberater'
  ]],
  ['Sport', [
    'Judo', 'Karate', 'Badminton', 'Squash', 'Turnen', 'Hochsprung', 'Weitsprung', 'Kugelstoßen', 'Speerwurf', 'Hürdenlauf', 'Triathlon', 'Biathlon',
    'Langlauf', 'Bobfahren', 'Eiskunstlauf', 'Curling', 'Wasserball', 'Rugby', 'American Football', 'Baseball', 'Skateboard', 'Fallschirmspringen',
    'Bungee-Jumping', 'Tauziehen', 'Armdrücken', 'Seilspringen', 'Wandern', 'Radrennen'
  ]],
  ['Fahrzeuge', [
    'E-Scooter', 'Quad', 'Reisebus', 'Lastwagen', 'Gabelstapler', 'Mähdrescher', 'Schneemobil', 'Pferdekutsche', 'Schlauchboot', 'U-Boot', 'Fähre',
    'Segelflugzeug', 'Polizeiauto', 'Einkaufswagen', 'Kinderwagen', 'Rollstuhl', 'Schlitten', 'Kettcar', 'Oldtimer'
  ]],
  ['Kleidung', [
    'Minirock', 'Trenchcoat', 'Strumpfhose', 'Fliege', 'Smoking', 'Stöckelschuhe', 'Sandalen', 'Hausschuhe', 'Gürtel', 'Weste', 'Latzhose', 'Poncho',
    'Zylinder', 'Sonnenhut', 'Weihnachtspullover'
  ]],
  ['Natur & Wetter', [
    'Lawine', 'Überschwemmung', 'Glatteis', 'Eiszapfen', 'Hitzewelle', 'Ebbe', 'Sonnenfinsternis', 'Moor', 'Dschungel', 'Klippe', 'Bach', 'Teich',
    'Palme', 'Tanne', 'Rose', 'Löwenzahn', 'Brennnessel', 'Pusteblume', 'Maisfeld', 'Tropfsteinhöhle'
  ]],
  ['Zuhause', [
    'Klobürste', 'Waschbecken', 'Bettdecke', 'Kleiderschrank', 'Nachttisch', 'Türklingel', 'Fußmatte', 'Rauchmelder', 'Heizung', 'Rollladen',
    'Bücherregal', 'Sparschwein', 'Wärmflasche', 'Schnuller', 'Fliegengitter', 'Couchtisch', 'Garage', 'Gartenschere', 'Vogelhäuschen'
  ]],
  ['Technik', [
    'Fernglas', 'Satellit', 'Windrad', 'Solaranlage', 'Wärmepumpe', 'Glühbirne', 'Batterie', 'USB-Stick', 'Faxgerät', 'Telefonzelle', 'Selfiestick',
    'Saugroboter', 'Mähroboter', 'Hörgerät', '3D-Drucker', 'Blitzer', 'Metalldetektor', 'Geldautomat', 'Snackautomat', 'Pfandautomat'
  ]],
  ['Musik', [
    'Kontrabass', 'Tuba', 'Posaune', 'Banjo', 'Xylofon', 'Tamburin', 'Panflöte', 'Orgel', 'Dirigent', 'Ohrwurm', 'Kinderlied', 'Nationalhymne',
    'Plattenspieler', 'Discokugel'
  ]],
  ['Märchen & Fantasy', [
    'Aschenputtel', 'Rapunzel', 'Froschkönig', 'Hänsel und Gretel', 'Rumpelstilzchen', 'Frau Holle', 'Kobold', 'Elfe', 'Zombie', 'Skelett',
    'Flaschengeist', 'Fliegender Teppich', 'Kristallkugel', 'Zeitmaschine', 'Zaubertrank'
  ]],
  ['Spiele & Spielzeug', [
    'Schiffe versenken', 'Verstecken', 'Topfschlagen', 'Blinde Kuh', 'Reise nach Jerusalem', 'Drachen steigen lassen', 'Knete', 'Kuscheltier',
    'Modelleisenbahn', 'Steckenpferd', 'Hüpfburg', 'Rubbellos', 'Lotto', 'Poker', 'Roulette', 'Domino'
  ]],
  ['Reise & Urlaub', [
    'Safari', 'Reiseführer', 'Stadtrundfahrt', 'Zollkontrolle', 'Bordkarte', 'Kofferband', 'Skilift', 'Jugendherberge', 'Wohnwagen', 'Strandbar',
    'Sprachkurs', 'Heimweh', 'Geldwechsel', 'Mietwagen'
  ]],
  ['Schule & Büro', [
    'Spickzettel', 'Schultüte', 'Lineal', 'Zirkel', 'Nachsitzen', 'Elternabend', 'Abschlussball', 'Bewerbung', 'Gehaltserhöhung', 'Kündigung',
    'Stempel', 'Aktenordner', 'Aktenvernichter', 'Homeoffice', 'Betriebsausflug'
  ]],
  ['Körper & Gesundheit', [
    'Spritze', 'Krücken', 'Fieberthermometer', 'Nasenspray', 'Allergie', 'Blinddarm', 'Bauchnabel', 'Weisheitszahn', 'Schnurrbart', 'Glatze',
    'Schnarchen', 'Gähnen', 'Kitzeln', 'Impfung', 'Kontaktlinsen', 'Blutspende', 'Hexenschuss'
  ]],
  ['Alltag & Gefühle', [
    'Lampenfieber', 'Langeweile', 'Liebeskummer', 'Schadenfreude', 'Notlüge', 'Ausrede', 'Umzug', 'Steuererklärung', 'Mittagsschlaf', 'Albtraum',
    'Schlange stehen', 'Strafzettel', 'Pfandflasche', 'Führerschein', 'Geburtstagsgeschenk', 'Flitterwochen', 'Streich', 'Trinkgeld', 'Schulden',
    'Geheimnis', 'Wette', 'Frühjahrsputz', 'Nachbarschaftsstreit', 'Funkloch'
  ]]
];
const LIST = WORDS.flatMap(([cat, words]) => words.map((word) => ({ cat, word })));
const LIST_18 = WORDS_18.flatMap(([cat, words]) => words.map((word) => ({ cat, word, adult: true })));
const LIST_NEU = WORDS_NEU.flatMap(([cat, words]) => words.map((word) => ({ cat, word })));
const ALL = [...LIST, ...LIST_18, ...LIST_NEU];
// welche Begriffe dürfen gezogen werden? 'ohne' | 'mit' | 'nur'
const poolFor = (mode) => ALL.map((w, i) => [w, i]).filter(([w]) => (mode === 'nur' ? w.adult : mode === 'mit' ? true : !w.adult)).map(([, i]) => i);

const CSS = `
.imp-pill { font-size: 12px; font-weight: 600; color: var(--muted); background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 6px 12px; }
.imp-card { border-radius: 24px; padding: 32px 20px; min-height: 220px; text-align: center; display: flex; flex-direction: column; gap: 10px; align-items: center; justify-content: center; width: 100%; background: var(--surface); border: 1px solid var(--line); color: var(--text); }
.imp-card.imposter { background: var(--danger); border-color: var(--danger); color: var(--bg); }
.imp-card.imposter .label { color: var(--bg); }
.imp-card.covered { border: 2px dashed var(--line); }
.imp-word { font-size: 48px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.05; overflow-wrap: anywhere; }
.imp-q { font-size: 28px; font-weight: 800; line-height: 1.15; letter-spacing: -0.01em; margin: 0; }
.imp-vote { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.imp-vote button { min-height: 60px; border-radius: 16px; background: var(--surface); border: 2px solid var(--line); display: flex; align-items: center; gap: 10px; padding: 0 12px; font-size: 16px; font-weight: 600; text-align: left; overflow: hidden; }
.imp-vote button[aria-pressed="true"] { border-color: var(--accent); background: var(--surface-hi); }
.imp-pills { display: grid; grid-template-columns: repeat(3, 1fr); background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 3px; }
.imp-pills button { min-height: 44px; border-radius: 9px; background: transparent; border: 0; font: inherit; font-weight: 600; font-size: 14px; color: var(--muted); }
.imp-pills button[aria-pressed="true"] { background: var(--surface-hi); color: var(--text); box-shadow: inset 0 0 0 1px var(--line-2); }
.imp-pills button.adult[aria-pressed="true"] { background: #3A141A; color: #FF8A93; box-shadow: inset 0 0 0 1px #D6404A; }
.imp-center { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; }
`;

function injectCss() {
  if (document.getElementById('imp-css')) return;
  const s = document.createElement('style');
  s.id = 'imp-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function mount(ctx) {
  injectCss();
  const { esc } = ctx;
  let players = ctx.players;
  let g = null;                 // aktueller Spielstand
  let revealed = false;         // Karte aufgedeckt (nur lokal)
  let choice = null;            // ausgewählte Stimme (nur lokal)
  let lastRound = null;
  let busy = false;             // Haupthandy schreibt gerade

  // ---------- Haupthandy: Spiel steuern ----------
  function hostLogic() {
    if (busy) return;
    if (!g?.phase) {
      let saved = null; try { saved = JSON.parse(localStorage.getItem('ps-imposter')); } catch { /* egal */ }
      busy = true;
      ctx.db.update(ctx.path, { phase: 'setup', settings: { adult: 'ohne', ...(saved || {}) } }).finally(() => { busy = false; });
      return;
    }
    if (g.phase === 'vote') {
      const votes = g.votes || {};
      const active = players.filter((p) => p.online !== false);
      if (active.length && active.every((p) => votes[p.id])) resolve();
    }
  }

  async function newRound() {
    if (players.length < 3) return;
    busy = true;
    const pool = poolFor(g?.settings?.adult || 'ohne');
    let used = g?.used || [];
    let free = pool.filter((i) => !used.includes(i));
    if (!free.length) { used = []; free = pool; }
    const idx = pick(free);
    await ctx.db.update(ctx.path, {
      phase: 'reveal',
      round: (g?.round || 0) + 1,
      word: ALL[idx].word,
      category: ALL[idx].cat,
      imposter: pick(players).id,
      starter: pick(players).id,
      votes: null,
      result: null,
      used: [...used, idx]
    });
    busy = false;
  }

  async function resolve() {
    busy = true;
    const votes = g.votes || {};
    const tally = {};
    for (const target of Object.values(votes)) tally[target] = (tally[target] || 0) + 1;
    const max = Math.max(0, ...Object.values(tally));
    const top = Object.keys(tally).filter((id) => tally[id] === max);
    const caught = max > 0 && top.length === 1 && top[0] === g.imposter;

    const scores = { ...(g.scores || {}) };
    for (const [voter, target] of Object.entries(votes)) {
      if (target === g.imposter && voter !== g.imposter) scores[voter] = (scores[voter] || 0) + 1;
    }
    if (!caught) scores[g.imposter] = (scores[g.imposter] || 0) + 2;

    await ctx.db.update(ctx.path, { phase: 'result', result: { tally, caught }, scores });
    busy = false;
  }

  // ---------- Klicks ----------
  function onClick(e) {
    const el = e.target.closest('[data-a]');
    if (!el) return;
    const a = el.dataset.a;
    if (a === 'toggle') { revealed = !revealed; draw(); }
    if (a === 'choose') { choice = el.dataset.id; draw(); }
    if (a === 'vote' && choice) ctx.db.set(`${ctx.path}/votes/${ctx.me}`, choice);
    if (a === 'start-vote') ctx.db.update(ctx.path, { phase: 'vote' });
    if (a === 'resolve') resolve();
    if (a === 'next') newRound();
    if (a === 'adult' && ctx.isHost) {
      const settings = { ...(g.settings || {}), adult: el.dataset.v };
      try { localStorage.setItem('ps-imposter', JSON.stringify(settings)); } catch { /* egal */ }
      ctx.db.update(ctx.path, { settings });
    }
    if (a === 'start') newRound();
    if (a === 'settings' && ctx.isHost) ctx.db.update(ctx.path, { phase: 'setup' });
    if (a === 'end') ctx.endGame();
  }

  // ---------- Darstellung ----------
  const byId = (id) => players.find((p) => p.id === id) || { name: '?', color: '#6B6582' };
  const avatar = (p, cls = '') => `<span class="avatar ${cls}" style="background:${esc(p.color)}">${esc(p.name[0])}</span>`;
  const chip = (p) => `<span class="chip">${avatar(p)}${esc(p.name)}</span>`;
  const pill = (t) => `<span class="imp-pill">${esc(t)}</span>`;

  function draw() {
    if (!g?.phase) {
      ctx.root.innerHTML = `<div class="grow"></div><p class="muted" style="text-align:center">${
        players.length < 3 ? 'Imposter braucht mindestens 3 Spieler.' : 'Runde wird vorbereitet …'}</p><div class="grow"></div>
        ${ctx.isHost ? '<button class="btn secondary" data-a="end">Zurück zum Menü</button>' : ''}`;
      return;
    }
    const view = { setup: viewSetup, reveal: viewReveal, vote: viewVote, result: viewResult }[g.phase];
    ctx.root.innerHTML = view();
  }

  // Phase 0: Voreinstellungen
  function viewSetup() {
    const mode = g.settings?.adult || 'ohne';
    const n = poolFor(mode).length;
    const rules = `<div class="card stack" style="gap:6px"><span class="label">So geht’s</span><span class="small" style="line-height:1.45">Alle bekommen geheim dasselbe Wort – nur der Imposter nicht.
      Reihum sagt jeder ein passendes Wort, dann wird abgestimmt, wer der Imposter ist.</span></div>`;
    if (!ctx.isHost) return `<div class="grow"></div><div class="imp-center"><h1 class="imp-q">Gleich geht’s los</h1><p class="muted" style="margin:0">Das Haupthandy stellt das Spiel ein.</p></div><div class="grow"></div>${rules}`;
    return `${rules}
      <div class="stack"><span class="label">Begriffe</span>
        <div class="imp-pills">${[['ohne', 'Ohne 18+'], ['mit', 'Mit 18+'], ['nur', 'Nur 18+']].map(([v, l]) => `<button data-a="adult" data-v="${v}" aria-pressed="${mode === v}" class="${v !== 'ohne' ? 'adult' : ''}">${l}</button>`).join('')}</div>
        <span class="muted small">${n} Begriffe im Topf${mode !== 'ohne' ? ' · inklusive Partys, Dating und Peinliches für Erwachsene' : ''}</span></div>
      <div class="grow"></div>
      <button class="btn" data-a="start" ${players.length < 3 ? 'disabled' : ''}>${players.length < 3 ? 'Mindestens 3 Spieler' : 'Spiel starten'}</button>
      <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
  }

  // Phase 1: Rollen
  function viewReveal() {
    const starter = byId(g.starter);
    const isImp = g.imposter === ctx.me;
    let html = `<div class="row between">${pill(`Runde ${g.round}`)}${ctx.isPlayer ? chip(byId(ctx.me)) : ''}</div>`;

    if (ctx.isPlayer) {
      html += `<div class="grow"></div>`;
      if (!revealed) {
        html += `<button class="imp-card covered" data-a="toggle">
            <span class="label">Deine Rolle</span>
            <span style="font-size:22px;font-weight:800">Tippen zum Aufdecken</span>
            <span class="muted small">Achte darauf, dass niemand mitschaut.</span>
          </button>`;
      } else if (isImp) {
        html += `<button class="imp-card imposter" data-a="toggle">
            <span class="label">Deine Rolle</span>
            <span class="imp-word">Du bist der Imposter</span>
            <span class="small" style="font-weight:600">Kategorie: ${esc(g.category)} · Tippen zum Verdecken</span>
          </button>
          <p class="muted" style="text-align:center;margin:0">Du kennst das Wort nicht. Hör gut zu und sag etwas Passendes.</p>`;
      } else {
        html += `<button class="imp-card" data-a="toggle">
            <span class="label">Dein Wort</span>
            <span class="imp-word">${esc(g.word)}</span>
            <span class="muted small">Tippen zum Verdecken</span>
          </button>
          <p class="muted" style="text-align:center;margin:0">Sag reihum ein Wort dazu, ohne es zu verraten. Einer von euch kennt es nicht.</p>`;
      }
      html += `<div class="grow"></div>`;
    }

    if (ctx.isHost) {
      html += `
        ${ctx.isPlayer ? '' : `
          <div class="grow"></div>
          <div class="imp-center">
            ${avatar(starter, 'big')}
            <h1 class="imp-q">${esc(starter.name)} beginnt</h1>
            <p class="muted" style="margin:0;max-width:300px">Jeder schaut auf sein Handy. Dann sagt reihum jeder ein Wort, das zum geheimen Begriff passt.</p>
          </div>
          <div class="grow"></div>`}
        <button class="btn" data-a="start-vote">Abstimmung starten</button>
        <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    } else {
      html += `<div class="card row between"><span class="muted small">Es beginnt</span>${chip(starter)}</div>`;
    }
    return html;
  }

  // Phase 2: Abstimmung
  function viewVote() {
    const votes = g.votes || {};
    const done = players.filter((p) => votes[p.id]).length;
    let html = `<div class="row between">${pill('Imposter · Abstimmung')}<span class="muted small">${done} / ${players.length}</span></div>`;

    if (ctx.isPlayer) {
      const mine = votes[ctx.me];
      if (mine) {
        html += `<div class="grow"></div>
          <div class="imp-center">
            ${avatar(byId(mine), 'big')}
            <h1 class="imp-q">Stimme für ${esc(byId(mine).name)}</h1>
            <p class="muted" style="margin:0">Warte, bis alle abgestimmt haben.</p>
            <div class="dots" aria-hidden="true"><span></span><span></span><span></span></div>
          </div>
          <div class="grow"></div>`;
      } else {
        html += `<h1 class="imp-q">Wer ist der Imposter?</h1>
          <div class="imp-vote">
            ${players.filter((p) => p.id !== ctx.me).map((p) => `
              <button data-a="choose" data-id="${esc(p.id)}" aria-pressed="${choice === p.id}">${avatar(p)}${esc(p.name)}</button>`).join('')}
          </div>
          <div class="grow"></div>
          <button class="btn" data-a="vote" ${choice ? '' : 'disabled'}>Stimme abgeben</button>`;
      }
    }

    if (ctx.isHost) {
      if (!ctx.isPlayer) {
        html += `<h1 class="imp-q">Wer ist der Imposter?</h1>
          <p class="muted" style="margin:0">Alle stimmen auf ihrem Handy ab. Sobald alle fertig sind, wird automatisch aufgelöst.</p>
          <div class="card stack">
            ${players.map((p) => `<div class="row">${avatar(p)}<span class="grow">${esc(p.name)}</span><span>${votes[p.id] ? '✔' : '…'}</span></div>`).join('')}
          </div>
          <div class="grow"></div>`;
      }
      html += `<button class="btn secondary" data-a="resolve">Jetzt auflösen</button>`;
    }
    return html;
  }

  // Phase 3: Auflösung
  function viewResult() {
    const imp = byId(g.imposter);
    const { tally = {}, caught } = g.result || {};
    const scores = g.scores || {};
    const ranked = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
    const votesForImp = tally[g.imposter] || 0;

    let html = `
      <div class="row between">${pill(`Runde ${g.round}`)}</div>
      <div class="imp-center" style="margin-top:8px">
        ${avatar(imp, 'big')}
        <h1 class="imp-q">${esc(imp.name)} war der Imposter!</h1>
        <p class="muted" style="margin:0">Das Wort war <b style="color:var(--text)">${esc(g.word)}</b>.
          ${caught ? `Erwischt mit ${votesForImp} Stimme${votesForImp === 1 ? '' : 'n'}.` : 'Davongekommen – 2 Punkte für den Imposter.'}</p>
      </div>
      <div class="card stack">
        <div class="row"><span class="label grow">Spieler</span>
          <span class="label" style="width:72px;text-align:center">Stimmen</span>
          <span class="label" style="width:56px;text-align:right">Punkte</span></div>
        ${ranked.map((p) => `
          <div class="row">${avatar(p)}<span class="grow">${esc(p.name)}${p.id === g.imposter ? ' <span class="muted small">(Imposter)</span>' : ''}</span>
            <span class="muted" style="width:72px;text-align:center">${tally[p.id] || 0}</span>
            <b style="width:56px;text-align:right">${scores[p.id] || 0}</b></div>`).join('')}
      </div>
      <div class="grow"></div>`;

    if (ctx.isHost) {
      html += `<button class="btn" data-a="next" ${players.length < 3 ? 'disabled' : ''}>Nächste Runde</button>
        <button class="btn secondary" data-a="settings">Einstellungen</button>
        <button class="btn secondary" data-a="end">Zurück zum Menü</button>`;
    } else {
      html += `<p class="muted small" style="text-align:center;margin:0">Das Haupthandy startet die nächste Runde.</p>`;
    }
    return html;
  }

  // ---------- Start: erst jetzt Spielstand abonnieren (alle Funktionen sind definiert) ----------
  ctx.root.addEventListener('click', onClick);
  const stop = ctx.db.listen(ctx.path, (v) => {
    g = v;
    if (g?.round !== lastRound) { lastRound = g?.round; revealed = false; choice = null; }
    if (ctx.isHost) hostLogic();
    draw();
  });

  return {
    update(room) {
      players = room.playersList;
      if (ctx.isHost) hostLogic();
      draw();
    },
    unmount() {
      stop();
      ctx.root.removeEventListener('click', onClick);
    }
  };
}