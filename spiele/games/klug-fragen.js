// ------------------------------------------------------------
// Fragen für Sechsmalklug: 6 Kategorien mit je über 500 Fragen
// Zeile: Stufe (1 leicht, 2 mittel, 3 schwer) | Frage | richtig | falsch | falsch | falsch
// Neue Fragen einfach als Zeile dazuschreiben. Die Reihenfolge der Antworten mischt das Spiel.
// ------------------------------------------------------------
const T = [];

// ---------- Welt & Reisen ----------
T[0] = `
1|Wie heißt die Hauptstadt von Australien?|Canberra|Sydney|Melbourne|Perth
1|Welcher Fluss fließt durch Paris?|Seine|Loire|Rhône|Themse
1|In welchem Land liegt Marrakesch?|Marokko|Tunesien|Ägypten|Algerien
1|Welches ist das flächenmäßig größte Land der Erde?|Russland|Kanada|China|USA
1|Wie heißt der höchste Berg Deutschlands?|Zugspitze|Watzmann|Feldberg|Brocken
1|Welches Meer liegt zwischen Europa und Afrika?|Mittelmeer|Schwarzes Meer|Rotes Meer|Kaspisches Meer
1|In welcher Stadt steht die Freiheitsstatue?|New York|Washington|Boston|Chicago
1|Welche Stadt ist die Hauptstadt von Kanada?|Ottawa|Toronto|Vancouver|Montreal
1|Zu welchem Land gehört die Insel Kreta?|Griechenland|Italien|Türkei|Zypern
1|In welchem Bundesland liegt Rothenburg ob der Tauber?|Bayern|Baden-Württemberg|Hessen|Thüringen
1|Welches Land hat die Form eines Stiefels?|Italien|Portugal|Norwegen|Kroatien
1|Auf welchem Kontinent liegt die Sahara?|Afrika|Asien|Australien|Südamerika
1|Wie heißt die Hauptstadt von Spanien?|Madrid|Barcelona|Sevilla|Valencia
1|In welcher Stadt steht das Kolosseum?|Rom|Athen|Neapel|Mailand
1|Welcher Ozean liegt zwischen Europa und Amerika?|Atlantik|Pazifik|Indischer Ozean|Arktischer Ozean
1|Wie heißt die Hauptstadt der Türkei?|Ankara|Istanbul|Izmir|Antalya
1|Welche Stadt nennt man „Mainhattan“?|Frankfurt|Würzburg|Mainz|Offenbach
1|In welchem Land steht der Schiefe Turm von Pisa?|Italien|Spanien|Frankreich|Griechenland
1|Wie viele Bundesländer hat Deutschland?|16|14|15|18
1|Welches Land liegt direkt nördlich der USA?|Kanada|Mexiko|Grönland|Kuba
2|Wie heißt die Hauptstadt von Neuseeland?|Wellington|Auckland|Christchurch|Dunedin
2|Welcher ist der längste Fluss, der durch Deutschland fließt?|Donau|Rhein|Elbe|Weser
2|In welchem Land liegt die Inkastadt Machu Picchu?|Peru|Chile|Bolivien|Ecuador
2|Wie heißt die Hauptstadt von Brasilien?|Brasília|Rio de Janeiro|São Paulo|Salvador
2|Welche Meerenge trennt Europa und Asien in Istanbul?|Bosporus|Straße von Gibraltar|Ärmelkanal|Öresund
2|Welches ist der kleinste Staat der Welt?|Vatikanstadt|Monaco|San Marino|Liechtenstein
2|In welchem Land liegt der Vulkan Ätna?|Italien|Griechenland|Island|Spanien
2|Wie heißt der höchste Berg Afrikas?|Kilimandscharo|Mount Kenya|Tafelberg|Atlas
2|In welchem Land liegt die Stadt Bergen mit den Hansehäusern von Bryggen?|Norwegen|Schweden|Dänemark|Finnland
2|Welche Stadt liegt an der Mündung der Weser in die Nordsee?|Bremerhaven|Hamburg|Cuxhaven|Kiel
2|Welches Land grenzt nicht an Deutschland?|Italien|Dänemark|Polen|Luxemburg
2|Wie viele Nachbarländer hat Deutschland?|9|7|8|10
2|In welcher Stadt steht die Kathedrale Sagrada Família?|Barcelona|Madrid|Lissabon|Valencia
2|Welches ist das bevölkerungsreichste Bundesland?|Nordrhein-Westfalen|Bayern|Baden-Württemberg|Niedersachsen
2|Wie heißt die Hauptstadt von Portugal?|Lissabon|Porto|Faro|Braga
2|Welche Wüste liegt vor allem in der Mongolei und in China?|Gobi|Kalahari|Atacama|Namib
2|An welchem Fluss liegt Dresden?|Elbe|Oder|Spree|Saale
2|Welcher Fluss fließt durch Würzburg?|Main|Neckar|Tauber|Donau
2|Wie heißt die Hauptstadt von Marokko?|Rabat|Casablanca|Marrakesch|Fès
2|In welchem Land liegen die Tempel von Angkor?|Kambodscha|Thailand|Vietnam|Indien
2|Welches Gebirge trennt Spanien und Frankreich?|Pyrenäen|Alpen|Karpaten|Vogesen
2|Welche Insel gehört zu den Balearen?|Ibiza|Teneriffa|Sardinien|Korsika
2|Wie heißt die Hauptstadt von Norwegen?|Oslo|Bergen|Stockholm|Trondheim
2|Welche Farben hat die Flagge von Irland?|Grün, Weiß, Orange|Grün, Weiß, Rot|Grün, Gelb, Rot|Grün, Weiß, Blau
2|In welchem Land liegt das Taj Mahal?|Indien|Pakistan|Iran|Bangladesch
2|Welcher See ist der größte in Deutschland?|Bodensee|Müritz|Chiemsee|Starnberger See
2|Welche Stadt ist für ihre Karlsbrücke bekannt?|Prag|Budapest|Wien|Krakau
2|Wie heißt die Währung der Schweiz?|Franken|Krone|Euro|Gulden
2|In welchem Land liegt die Stadt Dubrovnik?|Kroatien|Slowenien|Albanien|Montenegro
2|Welche Stadt liegt auf zwei Kontinenten?|Istanbul|Athen|Kairo|Moskau
2|Welches Land besitzt die Osterinsel?|Chile|Peru|Ecuador|Neuseeland
2|Wie heißt die größte Insel der Welt?|Grönland|Madagaskar|Borneo|Neuguinea
2|Wie heißt die Hauptstadt von Island?|Reykjavík|Akureyri|Tórshavn|Nuuk
2|Welche Stadt ist die Hauptstadt von Thüringen?|Erfurt|Weimar|Jena|Gera
2|Welche deutsche Stadt hat die Postleitzahlen ab 80331?|München|Nürnberg|Stuttgart|Augsburg
2|Zu welchem Land gehören die Azoren?|Portugal|Spanien|Frankreich|Italien
2|Wie heißt die Wasserstraße, die Mittelmeer und Rotes Meer verbindet?|Suezkanal|Panamakanal|Kanal von Korinth|Bosporus
2|In welchem Bundesland liegt der Harzer Berg Brocken?|Sachsen-Anhalt|Niedersachsen|Thüringen|Sachsen
2|Welche Stadt wird „Venedig des Nordens“ genannt?|Stockholm|Riga|Tallinn|Göteborg
2|Welcher Staat hat einen Drachen auf der Flagge?|Bhutan|Nepal|Vietnam|Sri Lanka
3|Wie heißt die Hauptstadt von Kasachstan?|Astana|Almaty|Taschkent|Bischkek
3|Welcher See ist der tiefste der Erde?|Baikalsee|Tanganjikasee|Kaspisches Meer|Oberer See
3|Welches ist das flächenmäßig größte Land Afrikas?|Algerien|Sudan|Kongo|Libyen
3|Welcher Staat ist komplett von Südafrika umschlossen?|Lesotho|Eswatini|Botswana|Simbabwe
3|Wie heißt die Hauptstadt von Myanmar?|Naypyidaw|Rangun|Mandalay|Vientiane
3|In welchem Land liegt die Stadt Timbuktu?|Mali|Niger|Mauretanien|Tschad
3|Wie heißt der höchste Berg Südamerikas?|Aconcagua|Chimborazo|Cotopaxi|Huascarán
3|Welches Land hat eine Flagge, die nicht rechteckig ist?|Nepal|Bhutan|Katar|Laos
3|Wie heißt die Hauptstadt der Malediven?|Malé|Colombo|Victoria|Port Louis
3|Welche Wüste gilt als die trockenste der Erde außerhalb der Polargebiete?|Atacama|Sahara|Gobi|Mojave
3|An welchem Meer liegt Odessa?|Schwarzes Meer|Ostsee|Kaspisches Meer|Adria
3|In welchem Staat der USA liegt der Mount Rushmore?|South Dakota|Montana|Wyoming|Colorado
3|Welche Stadt ist die Hauptstadt des US-Staates Kalifornien?|Sacramento|Los Angeles|San Francisco|San Diego
3|Welcher Fluss mündet in das Kaspische Meer?|Wolga|Don|Dnepr|Donau
3|Wie heißt die Hauptstadt von Albanien?|Tirana|Pristina|Podgorica|Skopje
3|Wie heißt die Hauptstadt der Färöer?|Tórshavn|Nuuk|Mariehamn|Longyearbyen
3|Welches Land hieß früher Ceylon?|Sri Lanka|Myanmar|Thailand|Malaysia
3|Welcher Staat hieß früher Obervolta?|Burkina Faso|Benin|Ghana|Togo
3|Wie heißt die Hauptstadt von Slowenien?|Ljubljana|Bratislava|Zagreb|Maribor
3|Welche Inselgruppe gehört zu Ecuador?|Galápagosinseln|Falklandinseln|Bahamas|Osterinsel
3|In welche See oder welches Meer mündet die Oder?|Ostsee|Nordsee|Schwarzes Meer|Adria
3|In welchen Fluss mündet die Tauber?|Main|Neckar|Donau|Jagst
3|Welcher Staat liegt zwischen Frankreich und Spanien?|Andorra|Monaco|San Marino|Luxemburg
3|Wie viele Zeitzonen hat China offiziell?|1|3|5|7
3|Wie heißt die Hauptstadt von Bulgarien?|Sofia|Bukarest|Varna|Skopje
2|Welche deutsche Insel ist die größte?|Rügen|Usedom|Sylt|Fehmarn
2|Welche Stadt ist die Hauptstadt von Schottland?|Edinburgh|Glasgow|Aberdeen|Dundee
2|Wie heißt die Hauptstadt von Ungarn?|Budapest|Bukarest|Belgrad|Debrecen
1|Welches Land ist für Tulpen und Windmühlen bekannt?|Niederlande|Belgien|Schweden|Polen
1|In welchem Land liegt der Fuji?|Japan|China|Südkorea|Indonesien
1|Wie heißt die Hauptstadt von Österreich?|Wien|Salzburg|Graz|Linz
2|Welcher Wasserfall liegt an der Grenze von Sambia und Simbabwe?|Victoriafälle|Niagarafälle|Iguazú-Fälle|Salto Ángel
2|Welche Stadt hat ein Wahrzeichen namens „Kleine Meerjungfrau“?|Kopenhagen|Oslo|Helsinki|Amsterdam
2|In welchem Land liegt das Schloss Bran, das „Dracula-Schloss“?|Rumänien|Ungarn|Bulgarien|Slowakei
2|Wo steht das Schloss Neuschwanstein?|Bei Füssen|Bei Garmisch|Bei Berchtesgaden|Bei Rosenheim
3|Wie heißt die Meerenge zwischen Kopenhagen und Malmö?|Öresund|Bosporus|Ärmelkanal|Beringstraße
3|Welches Land hat mehr Pyramiden als Ägypten?|Sudan|Libyen|Marokko|Griechenland
2|Welches Land hat die längste Küste der Welt?|Kanada|Australien|Russland|Norwegen
1|Welche Stadt ist die Hauptstadt von Japan?|Tokio|Osaka|Kyoto|Hiroshima
2|Wie heißt der Fluss, der durch London fließt?|Themse|Severn|Mersey|Avon
1|Wie heißt die Hauptstadt von Frankreich?|Paris|Rom|Stockholm|Athen
1|Wie heißt die Hauptstadt von Italien?|Rom|Paris|Kopenhagen|Warschau
1|Wie heißt die Hauptstadt von Griechenland?|Athen|Kopenhagen|Rom|Warschau
1|Wie heißt die Hauptstadt von Polen?|Warschau|Rom|Athen|Stockholm
1|Wie heißt die Hauptstadt von Dänemark?|Kopenhagen|Warschau|Athen|Paris
1|Wie heißt die Hauptstadt von Schweden?|Stockholm|Paris|Athen|Kopenhagen
1|Wie heißt die Hauptstadt von England?|London|Brüssel|Prag|Helsinki
1|Wie heißt die Hauptstadt von Irland?|Dublin|London|Brüssel|Helsinki
1|Wie heißt die Hauptstadt von Belgien?|Brüssel|Moskau|Helsinki|Dublin
1|Wie heißt die Hauptstadt von Finnland?|Helsinki|Brüssel|London|Moskau
1|Wie heißt die Hauptstadt von Russland?|Moskau|London|Dublin|Brüssel
1|Wie heißt die Hauptstadt von Tschechien?|Prag|Moskau|Dublin|Brüssel
2|Wie heißt die Hauptstadt von Kroatien?|Zagreb|Bratislava|Pristina|Bukarest
2|Wie heißt die Hauptstadt von Serbien?|Belgrad|Skopje|Bukarest|Zagreb
2|Wie heißt die Hauptstadt von Rumänien?|Bukarest|Podgorica|Skopje|Sarajevo
2|Wie heißt die Hauptstadt von Slowakei?|Bratislava|Sarajevo|Zagreb|Skopje
2|Wie heißt die Hauptstadt von Bosnien und Herzegowina?|Sarajevo|Bukarest|Podgorica|Skopje
2|Wie heißt die Hauptstadt von Nordmazedonien?|Skopje|Pristina|Bukarest|Podgorica
2|Wie heißt die Hauptstadt von Montenegro?|Podgorica|Zagreb|Bratislava|Pristina
2|Wie heißt die Hauptstadt von Kosovo?|Pristina|Podgorica|Skopje|Bratislava
2|Wie heißt die Hauptstadt von Estland?|Tallinn|Vilnius|Kiew|Minsk
2|Wie heißt die Hauptstadt von Lettland?|Riga|Vilnius|Minsk|Chișinău
2|Wie heißt die Hauptstadt von Litauen?|Vilnius|Kiew|Chișinău|Tallinn
2|Wie heißt die Hauptstadt von Belarus?|Minsk|Vilnius|Tallinn|Chișinău
2|Wie heißt die Hauptstadt von Ukraine?|Kiew|Chișinău|Vilnius|Riga
2|Wie heißt die Hauptstadt von Moldau?|Chișinău|Riga|Tallinn|Vilnius
2|Wie heißt die Hauptstadt von Ägypten?|Kairo|Khartum|Tripolis|Tunis
2|Wie heißt die Hauptstadt von Tunesien?|Tunis|Algier|Khartum|Kairo
2|Wie heißt die Hauptstadt von Algerien?|Algier|Khartum|Kairo|Tripolis
2|Wie heißt die Hauptstadt von Libyen?|Tripolis|Kairo|Algier|Khartum
2|Wie heißt die Hauptstadt von Sudan?|Khartum|Tripolis|Tunis|Kairo
2|Wie heißt die Hauptstadt von China?|Peking|Neu-Delhi|Bangkok|Seoul
2|Wie heißt die Hauptstadt von Südkorea?|Seoul|Pjöngjang|Hanoi|Peking
2|Wie heißt die Hauptstadt von Thailand?|Bangkok|Pjöngjang|Hanoi|Seoul
2|Wie heißt die Hauptstadt von Indien?|Neu-Delhi|Pjöngjang|Bangkok|Peking
2|Wie heißt die Hauptstadt von Vietnam?|Hanoi|Pjöngjang|Peking|Neu-Delhi
2|Wie heißt die Hauptstadt von Nordkorea?|Pjöngjang|Bangkok|Neu-Delhi|Peking
2|Wie heißt die Hauptstadt von Iran?|Teheran|Doha|Amman|Riad
2|Wie heißt die Hauptstadt von Irak?|Bagdad|Doha|Amman|Teheran
2|Wie heißt die Hauptstadt von Syrien?|Damaskus|Beirut|Teheran|Amman
2|Wie heißt die Hauptstadt von Libanon?|Beirut|Teheran|Riad|Amman
2|Wie heißt die Hauptstadt von Jordanien?|Amman|Riad|Damaskus|Doha
2|Wie heißt die Hauptstadt von Saudi-Arabien?|Riad|Amman|Teheran|Beirut
2|Wie heißt die Hauptstadt von Katar?|Doha|Bagdad|Beirut|Amman
2|Wie heißt die Hauptstadt von Argentinien?|Buenos Aires|Lima|Bogotá|Santiago
2|Wie heißt die Hauptstadt von Peru?|Lima|Bogotá|Buenos Aires|Quito
2|Wie heißt die Hauptstadt von Chile?|Santiago|Quito|Bogotá|Buenos Aires
2|Wie heißt die Hauptstadt von Kolumbien?|Bogotá|Santiago|Buenos Aires|Caracas
2|Wie heißt die Hauptstadt von Venezuela?|Caracas|Bogotá|Lima|Santiago
2|Wie heißt die Hauptstadt von Uruguay?|Montevideo|Bogotá|Lima|Caracas
2|Wie heißt die Hauptstadt von Ecuador?|Quito|Caracas|Montevideo|Buenos Aires
2|Wie heißt die Hauptstadt von Kuba?|Havanna|Santo Domingo|Port-au-Prince|Kingston
2|Wie heißt die Hauptstadt von Jamaika?|Kingston|Havanna|Santo Domingo|Port-au-Prince
2|Wie heißt die Hauptstadt von Mexiko?|Mexiko-Stadt|Port-au-Prince|Santo Domingo|Kingston
2|Wie heißt die Hauptstadt von Haiti?|Port-au-Prince|Mexiko-Stadt|Havanna|Santo Domingo
2|Wie heißt die Hauptstadt von Dominikanische Republik?|Santo Domingo|Mexiko-Stadt|Havanna|Port-au-Prince
3|Wie heißt die Hauptstadt von Kenia?|Nairobi|Kigali|Kampala|Addis Abeba
3|Wie heißt die Hauptstadt von Uganda?|Kampala|Nairobi|Mogadischu|Lusaka
3|Wie heißt die Hauptstadt von Äthiopien?|Addis Abeba|Kampala|Nairobi|Harare
3|Wie heißt die Hauptstadt von Somalia?|Mogadischu|Addis Abeba|Kigali|Harare
3|Wie heißt die Hauptstadt von Ruanda?|Kigali|Lusaka|Harare|Nairobi
3|Wie heißt die Hauptstadt von Sambia?|Lusaka|Kigali|Harare|Nairobi
3|Wie heißt die Hauptstadt von Simbabwe?|Harare|Mogadischu|Kampala|Lusaka
3|Wie heißt die Hauptstadt von Nigeria?|Abuja|Accra|Luanda|Antananarivo
3|Wie heißt die Hauptstadt von Ghana?|Accra|Dakar|Luanda|Maputo
3|Wie heißt die Hauptstadt von Senegal?|Dakar|Antananarivo|Abuja|Windhoek
3|Wie heißt die Hauptstadt von Angola?|Luanda|Antananarivo|Dakar|Abuja
3|Wie heißt die Hauptstadt von Namibia?|Windhoek|Abuja|Accra|Luanda
3|Wie heißt die Hauptstadt von Madagaskar?|Antananarivo|Maputo|Dakar|Abuja
3|Wie heißt die Hauptstadt von Mosambik?|Maputo|Antananarivo|Windhoek|Accra
3|Wie heißt die Hauptstadt von Georgien?|Tiflis|Baku|Taschkent|Jerewan
3|Wie heißt die Hauptstadt von Armenien?|Jerewan|Baku|Tiflis|Kabul
3|Wie heißt die Hauptstadt von Aserbaidschan?|Baku|Ulaanbaatar|Jerewan|Kabul
3|Wie heißt die Hauptstadt von Usbekistan?|Taschkent|Kabul|Baku|Tiflis
3|Wie heißt die Hauptstadt von Mongolei?|Ulaanbaatar|Jerewan|Tiflis|Baku
3|Wie heißt die Hauptstadt von Afghanistan?|Kabul|Baku|Ulaanbaatar|Tiflis
3|Wie heißt die Hauptstadt von Nepal?|Kathmandu|Vientiane|Phnom Penh|Islamabad
3|Wie heißt die Hauptstadt von Pakistan?|Islamabad|Phnom Penh|Kuala Lumpur|Dhaka
3|Wie heißt die Hauptstadt von Bangladesch?|Dhaka|Islamabad|Kuala Lumpur|Phnom Penh
3|Wie heißt die Hauptstadt von Laos?|Vientiane|Kathmandu|Phnom Penh|Dhaka
3|Wie heißt die Hauptstadt von Kambodscha?|Phnom Penh|Manila|Kuala Lumpur|Dhaka
3|Wie heißt die Hauptstadt von Philippinen?|Manila|Kathmandu|Phnom Penh|Vientiane
3|Wie heißt die Hauptstadt von Malaysia?|Kuala Lumpur|Phnom Penh|Dhaka|Manila
3|Wie heißt die Hauptstadt von Costa Rica?|San José|Managua|San Salvador|Asunción
3|Wie heißt die Hauptstadt von Nicaragua?|Managua|San Salvador|San José|Paramaribo
3|Wie heißt die Hauptstadt von Honduras?|Tegucigalpa|Asunción|San José|Georgetown
3|Wie heißt die Hauptstadt von Paraguay?|Asunción|Georgetown|San Salvador|San José
3|Wie heißt die Hauptstadt von Suriname?|Paramaribo|San Salvador|San José|Georgetown
3|Wie heißt die Hauptstadt von Guyana?|Georgetown|Managua|Paramaribo|San José
3|Wie heißt die Hauptstadt von Zypern?|Nikosia|Vaduz|Valletta|Port Moresby
3|Wie heißt die Hauptstadt von Malta?|Valletta|Suva|Nikosia|Vaduz
3|Wie heißt die Hauptstadt von Liechtenstein?|Vaduz|Port Moresby|Valletta|Suva
3|Wie heißt die Hauptstadt von Fidschi?|Suva|Valletta|Port Moresby|Nikosia
3|Wie heißt die Hauptstadt von Papua-Neuguinea?|Port Moresby|Nikosia|Suva|Valletta
1|In welchem Land liegt die Stadt Barcelona?|Spanien|Italien|Frankreich|Deutschland
1|In welchem Land liegt die Stadt Venedig?|Italien|Niederlande|Frankreich|Deutschland
1|In welchem Land liegt die Stadt Hamburg?|Deutschland|Frankreich|Italien|Spanien
1|In welchem Land liegt die Stadt Marseille?|Frankreich|Italien|Schweiz|Niederlande
1|In welchem Land liegt die Stadt Rotterdam?|Niederlande|Italien|Schweiz|Deutschland
1|In welchem Land liegt die Stadt Zürich?|Schweiz|Frankreich|Spanien|Niederlande
2|In welchem Land liegt die Stadt Krakau?|Polen|Belgien|Tschechien|Österreich
2|In welchem Land liegt die Stadt Brünn?|Tschechien|Schweden|Polen|Belgien
2|In welchem Land liegt die Stadt Antwerpen?|Belgien|Schweden|Finnland|Österreich
2|In welchem Land liegt die Stadt Göteborg?|Schweden|Dänemark|Polen|Finnland
2|In welchem Land liegt die Stadt Aarhus?|Dänemark|Österreich|Schweden|Finnland
2|In welchem Land liegt die Stadt Tampere?|Finnland|Schweden|Dänemark|Polen
2|In welchem Land liegt die Stadt Innsbruck?|Österreich|Finnland|Schweden|Dänemark
2|In welchem Land liegt die Stadt Porto?|Portugal|Griechenland|Türkei|Irland
2|In welchem Land liegt die Stadt Thessaloniki?|Griechenland|Türkei|Portugal|Irland
2|In welchem Land liegt die Stadt Antalya?|Türkei|Kroatien|England|Portugal
2|In welchem Land liegt die Stadt Split?|Kroatien|Griechenland|Portugal|Türkei
2|In welchem Land liegt die Stadt Cork?|Irland|England|Kroatien|Portugal
2|In welchem Land liegt die Stadt Manchester?|England|Irland|Portugal|Kroatien
2|In welchem Land liegt die Stadt Shanghai?|China|Pakistan|Indien|Thailand
2|In welchem Land liegt die Stadt Osaka?|Japan|Südkorea|Indien|Thailand
2|In welchem Land liegt die Stadt Mumbai?|Indien|China|Thailand|Südkorea
2|In welchem Land liegt die Stadt Busan?|Südkorea|Thailand|Pakistan|China
2|In welchem Land liegt die Stadt Chiang Mai?|Thailand|Südkorea|Pakistan|Indien
2|In welchem Land liegt die Stadt Karatschi?|Pakistan|Japan|Thailand|Südkorea
2|In welchem Land liegt die Stadt Casablanca?|Marokko|Südafrika|Ägypten|Nigeria
2|In welchem Land liegt die Stadt Kapstadt?|Südafrika|Marokko|Ägypten|Nigeria
2|In welchem Land liegt die Stadt Lagos?|Nigeria|Südafrika|Ägypten|Kenia
2|In welchem Land liegt die Stadt Alexandria?|Ägypten|Nigeria|Kenia|Südafrika
2|In welchem Land liegt die Stadt Mombasa?|Kenia|Ägypten|Südafrika|Marokko
2|In welchem Land liegt die Stadt São Paulo?|Brasilien|Chile|Peru|Argentinien
2|In welchem Land liegt die Stadt Cusco?|Peru|Kolumbien|Argentinien|Brasilien
2|In welchem Land liegt die Stadt Medellín?|Kolumbien|Argentinien|Chile|Peru
2|In welchem Land liegt die Stadt Rosario?|Argentinien|Chile|Kolumbien|Brasilien
2|In welchem Land liegt die Stadt Valparaíso?|Chile|Argentinien|Kolumbien|Brasilien
2|In welchem Land liegt die Stadt Vancouver?|Kanada|USA|Neuseeland|Vereinigte Arabische Emirate
2|In welchem Land liegt die Stadt Houston?|USA|Vereinigte Arabische Emirate|Neuseeland|Kanada
2|In welchem Land liegt die Stadt Cancún?|Mexiko|Vereinigte Arabische Emirate|USA|Australien
2|In welchem Land liegt die Stadt Brisbane?|Australien|USA|Kanada|Neuseeland
2|In welchem Land liegt die Stadt Auckland?|Neuseeland|Mexiko|Kanada|Vereinigte Arabische Emirate
2|In welchem Land liegt die Stadt Dubai?|Vereinigte Arabische Emirate|Kanada|Mexiko|Australien
3|In welchem Land liegt die Stadt Plowdiw?|Bulgarien|Ungarn|Litauen|Ukraine
3|In welchem Land liegt die Stadt Cluj?|Rumänien|Slowakei|Ungarn|Bulgarien
3|In welchem Land liegt die Stadt Maribor?|Slowenien|Ungarn|Rumänien|Ukraine
3|In welchem Land liegt die Stadt Košice?|Slowakei|Slowenien|Ungarn|Bulgarien
3|In welchem Land liegt die Stadt Debrecen?|Ungarn|Ukraine|Rumänien|Slowakei
3|In welchem Land liegt die Stadt Lwiw?|Ukraine|Slowenien|Ungarn|Litauen
3|In welchem Land liegt die Stadt Kaunas?|Litauen|Ukraine|Rumänien|Slowakei
3|In welchem Land liegt die Stadt Jeddah?|Saudi-Arabien|Irak|Usbekistan|Israel
3|In welchem Land liegt die Stadt Isfahan?|Iran|Israel|Syrien|Saudi-Arabien
3|In welchem Land liegt die Stadt Basra?|Irak|Usbekistan|Iran|Syrien
3|In welchem Land liegt die Stadt Aleppo?|Syrien|Iran|Saudi-Arabien|Usbekistan
3|In welchem Land liegt die Stadt Haifa?|Israel|Usbekistan|Syrien|Iran
3|In welchem Land liegt die Stadt Samarkand?|Usbekistan|Israel|Syrien|Irak
3|In welchem Land liegt die Stadt Dar es Salaam?|Tansania|Namibia|Tunesien|Ghana
3|In welchem Land liegt die Stadt Kumasi?|Ghana|Namibia|Tunesien|Algerien
3|In welchem Land liegt die Stadt Bulawayo?|Simbabwe|Algerien|Namibia|Tansania
3|In welchem Land liegt die Stadt Swakopmund?|Namibia|Tansania|Algerien|Ghana
3|In welchem Land liegt die Stadt Oran?|Algerien|Namibia|Tansania|Ghana
3|In welchem Land liegt die Stadt Sfax?|Tunesien|Tansania|Ghana|Algerien
3|In welchem Land liegt die Stadt Surabaya?|Indonesien|Myanmar|Philippinen|Bangladesch
3|In welchem Land liegt die Stadt Cebu?|Philippinen|Myanmar|Vietnam|Sri Lanka
3|In welchem Land liegt die Stadt Da Nang?|Vietnam|Philippinen|Sri Lanka|Bangladesch
3|In welchem Land liegt die Stadt Mandalay?|Myanmar|Vietnam|Bangladesch|Indonesien
3|In welchem Land liegt die Stadt Kandy?|Sri Lanka|Vietnam|Philippinen|Indonesien
3|In welchem Land liegt die Stadt Chittagong?|Bangladesch|Vietnam|Sri Lanka|Philippinen
3|In welchem Land liegt die Stadt Guayaquil?|Ecuador|Uruguay|Venezuela|Paraguay
3|In welchem Land liegt die Stadt Maracaibo?|Venezuela|Paraguay|Uruguay|Ecuador
3|In welchem Land liegt die Stadt Santa Cruz de la Sierra?|Bolivien|Ecuador|Venezuela|Paraguay
3|In welchem Land liegt die Stadt Punta del Este?|Uruguay|Bolivien|Venezuela|Paraguay
3|In welchem Land liegt die Stadt Ciudad del Este?|Paraguay|Venezuela|Ecuador|Bolivien
1|An welchem Fluss liegt Köln?|Rhein|Main|Weser|Donau
1|An welchem Fluss liegt Hamburg?|Elbe|Main|Donau|Rhein
1|An welchem Fluss liegt Passau?|Donau|Main|Rhein|Weser
1|An welchem Fluss liegt Frankfurt?|Main|Rhein|Elbe|Donau
1|An welchem Fluss liegt Bremen?|Weser|Donau|Main|Rhein
2|An welchem Fluss liegt Heidelberg?|Neckar|Lech|Spree|Pegnitz
2|An welchem Fluss liegt Trier?|Mosel|Isar|Neckar|Spree
2|An welchem Fluss liegt Berlin?|Spree|Isar|Pegnitz|Mosel
2|An welchem Fluss liegt München?|Isar|Pegnitz|Mosel|Neckar
2|An welchem Fluss liegt Augsburg?|Lech|Neckar|Pegnitz|Mosel
2|An welchem Fluss liegt Nürnberg?|Pegnitz|Neckar|Spree|Lech
2|An welchem Fluss liegt Leipzig?|Weiße Elster|Fulda|Leine|Saale
2|An welchem Fluss liegt Hannover?|Leine|Saale|Fulda|Gera
2|An welchem Fluss liegt Kassel?|Fulda|Leine|Lahn|Weiße Elster
2|An welchem Fluss liegt Marburg?|Lahn|Saale|Leine|Fulda
2|An welchem Fluss liegt Erfurt?|Gera|Lahn|Fulda|Leine
2|An welchem Fluss liegt Halle?|Saale|Gera|Lahn|Leine
3|An welchem Fluss liegt Bamberg?|Regnitz|Inn|Tauber|Emscher
3|An welchem Fluss liegt Rothenburg?|Tauber|Inn|Emscher|Aller
3|An welchem Fluss liegt Rosenheim?|Inn|Tauber|Ruhr|Emscher
3|An welchem Fluss liegt Dortmund?|Emscher|Regnitz|Tauber|Aller
3|An welchem Fluss liegt Essen?|Ruhr|Regnitz|Aller|Emscher
3|An welchem Fluss liegt Celle?|Aller|Ruhr|Emscher|Tauber
2|An welchem Fluss liegt Wien?|Donau|Guadalquivir|Tiber|Moldau
2|An welchem Fluss liegt Prag?|Moldau|Arno|Donau|Rhône
2|An welchem Fluss liegt Rom?|Tiber|Weichsel|Rhône|Donau
2|An welchem Fluss liegt Florenz?|Arno|Rhône|Donau|Tiber
2|An welchem Fluss liegt Warschau?|Weichsel|Rhône|Arno|Moldau
2|An welchem Fluss liegt Lyon?|Rhône|Moldau|Donau|Tiber
2|An welchem Fluss liegt Sevilla?|Guadalquivir|Rhône|Weichsel|Arno
3|An welchem Fluss liegt Turin?|Po|Maas|Limmat|Inn
3|An welchem Fluss liegt Verona?|Etsch|Maas|Po|Salzach
3|An welchem Fluss liegt Zürich?|Limmat|Po|Maas|Salzach
3|An welchem Fluss liegt Innsbruck?|Inn|Limmat|Salzach|Maas
3|An welchem Fluss liegt Salzburg?|Salzach|Etsch|Po|Garonne
3|An welchem Fluss liegt Lüttich?|Maas|Inn|Etsch|Loire
3|An welchem Fluss liegt Bordeaux?|Garonne|Po|Maas|Loire
3|An welchem Fluss liegt Tours?|Loire|Garonne|Inn|Maas
3|An welchem Fluss liegt Kairo?|Nil|Huangpu|Chao Phraya|Moskwa
3|An welchem Fluss liegt Bagdad?|Tigris|Mississippi|Moskwa|Nil
3|An welchem Fluss liegt Shanghai?|Huangpu|Newa|Moskwa|Nil
3|An welchem Fluss liegt New Orleans?|Mississippi|Chao Phraya|Nil|Newa
3|An welchem Fluss liegt Moskau?|Moskwa|Tigris|Newa|Mississippi
3|An welchem Fluss liegt Bangkok?|Chao Phraya|Nil|Tigris|Newa
3|An welchem Fluss liegt Sankt Petersburg?|Newa|Huangpu|Mississippi|Tigris
1|In welcher Stadt ist der Eiffelturm?|Paris|Berlin|Rom|London
1|In welcher Stadt ist das Brandenburger Tor?|Berlin|Rom|London|Paris
1|In welcher Stadt ist der Big Ben?|London|Athen|Berlin|Paris
1|In welcher Stadt ist der Petersdom?|Rom|Athen|Berlin|Paris
1|In welcher Stadt ist die Akropolis?|Athen|London|Berlin|Rom
1|In welcher Stadt ist der Zwinger?|Dresden|Hamburg|Trier|Köln
1|In welcher Stadt ist die Elbphilharmonie?|Hamburg|Trier|Dresden|München
1|In welcher Stadt ist der Dom mit den Heiligen Drei Königen?|Köln|Trier|Hamburg|München
1|In welcher Stadt ist die Porta Nigra?|Trier|Köln|Dresden|München
1|In welcher Stadt ist das Hofbräuhaus?|München|Dresden|Hamburg|Trier
2|In welcher Stadt ist der Stephansdom?|Wien|Moskau|Venedig|Istanbul
2|In welcher Stadt ist die Blaue Moschee?|Istanbul|Brüssel|Barcelona|Moskau
2|In welcher Stadt ist das Atomium?|Brüssel|Barcelona|Moskau|Wien
2|In welcher Stadt ist der Kreml?|Moskau|Wien|Istanbul|Barcelona
2|In welcher Stadt ist der Parque Güell?|Barcelona|Wien|Brüssel|Moskau
2|In welcher Stadt ist die Rialtobrücke?|Venedig|Barcelona|Istanbul|Wien
2|In welcher Stadt ist die Golden Gate Bridge?|San Francisco|Chicago|New York|Washington
2|In welcher Stadt ist das Weiße Haus?|Washington|Philadelphia|Chicago|New York
2|In welcher Stadt ist das Empire State Building?|New York|Washington|San Francisco|Chicago
2|In welcher Stadt ist die Freiheitsglocke?|Philadelphia|Washington|San Francisco|New York
2|In welcher Stadt ist der Willis Tower?|Chicago|San Francisco|Washington|New York
2|In welcher Stadt ist die Alhambra?|Granada|Florenz|Lissabon|Madrid
2|In welcher Stadt ist der Prado?|Madrid|Mailand|Lissabon|Granada
2|In welcher Stadt ist die Uffizien?|Florenz|Mailand|Madrid|Lissabon
2|In welcher Stadt ist die Scala?|Mailand|Lissabon|Madrid|Florenz
2|In welcher Stadt ist der Turm von Belém?|Lissabon|Florenz|Granada|Mailand
2|In welcher Stadt ist das Goldene Dachl?|Innsbruck|Luzern|Budapest|Salzburg
2|In welcher Stadt ist Mozarts Geburtshaus?|Salzburg|Luzern|Innsbruck|Krakau
2|In welcher Stadt ist die Kapellbrücke?|Luzern|Krakau|Innsbruck|Salzburg
2|In welcher Stadt ist die Fischerbastei?|Budapest|Luzern|Innsbruck|Salzburg
2|In welcher Stadt ist das Wawel-Schloss?|Krakau|Luzern|Innsbruck|Salzburg
2|In welcher Stadt ist das Holstentor?|Lübeck|Bremen|Leipzig|Potsdam
2|In welcher Stadt ist der Roland am Marktplatz?|Bremen|Lübeck|Potsdam|Leipzig
2|In welcher Stadt ist die Wartburg?|Eisenach|Leipzig|Potsdam|Bremen
2|In welcher Stadt ist das Völkerschlachtdenkmal?|Leipzig|Potsdam|Eisenach|Lübeck
2|In welcher Stadt ist das Schloss Sanssouci?|Potsdam|Leipzig|Bremen|Eisenach
3|In welcher Stadt ist die Zeche Zollverein?|Essen|Heidelberg|Hannover|Ulm
3|In welcher Stadt ist das Ulmer Münster?|Ulm|Essen|Heidelberg|Koblenz
3|In welcher Stadt ist das Schloss mit dem Großen Fass?|Heidelberg|Hannover|Koblenz|Ulm
3|In welcher Stadt ist das Schloss Herrenhausen?|Hannover|Ulm|Heidelberg|Koblenz
3|In welcher Stadt ist das Deutsche Eck?|Koblenz|Ulm|Hannover|Essen
2|In welcher Stadt ist die Oper mit den Muschelschalen?|Sydney|Peking|Dubai|Kuala Lumpur
2|In welcher Stadt ist der Burj Khalifa?|Dubai|Singapur|Kuala Lumpur|Sydney
2|In welcher Stadt ist die Verbotene Stadt?|Peking|Sydney|Dubai|Kuala Lumpur
2|In welcher Stadt ist die Petronas Towers?|Kuala Lumpur|Dubai|Peking|Sydney
2|In welcher Stadt ist die Marina Bay Sands?|Singapur|Kuala Lumpur|Peking|Dubai
3|In welcher Stadt ist die Christusstatue Cristo Redentor?|Rio de Janeiro|Istanbul|Jerusalem|Bangkok
3|In welcher Stadt ist der Wat Arun?|Bangkok|Istanbul|Jerusalem|Moskau
3|In welcher Stadt ist der Rote Platz?|Moskau|Istanbul|Jerusalem|Bangkok
3|In welcher Stadt ist die Hagia Sophia?|Istanbul|Bangkok|Moskau|Rio de Janeiro
3|In welcher Stadt ist die Klagemauer?|Jerusalem|Bangkok|Istanbul|Moskau
3|In welcher Stadt ist das Vasa-Museum?|Stockholm|Kopenhagen|Dublin|Amsterdam
3|In welcher Stadt ist das Rijksmuseum?|Amsterdam|Stockholm|Oslo|Kopenhagen
3|In welcher Stadt ist das Schloss Amalienborg?|Kopenhagen|Stockholm|Oslo|Amsterdam
3|In welcher Stadt ist das Munch-Museum?|Oslo|Dublin|Kopenhagen|Amsterdam
3|In welcher Stadt ist das Guinness Storehouse?|Dublin|Stockholm|Amsterdam|Kopenhagen
1|In welchem Bundesland liegt Stuttgart?|Baden-Württemberg|Bayern|Nordrhein-Westfalen|Sachsen
1|In welchem Bundesland liegt Dortmund?|Nordrhein-Westfalen|Hessen|Bayern|Baden-Württemberg
1|In welchem Bundesland liegt Dresden?|Sachsen|Bayern|Hessen|Baden-Württemberg
1|In welchem Bundesland liegt Nürnberg?|Bayern|Baden-Württemberg|Sachsen|Hessen
1|In welchem Bundesland liegt Wiesbaden?|Hessen|Baden-Württemberg|Nordrhein-Westfalen|Sachsen
2|In welchem Bundesland liegt Rostock?|Mecklenburg-Vorpommern|Sachsen-Anhalt|Thüringen|Niedersachsen
2|In welchem Bundesland liegt Lübeck?|Schleswig-Holstein|Niedersachsen|Mecklenburg-Vorpommern|Sachsen-Anhalt
2|In welchem Bundesland liegt Jena?|Thüringen|Brandenburg|Mecklenburg-Vorpommern|Niedersachsen
2|In welchem Bundesland liegt Cottbus?|Brandenburg|Niedersachsen|Mecklenburg-Vorpommern|Sachsen-Anhalt
2|In welchem Bundesland liegt Halle an der Saale?|Sachsen-Anhalt|Brandenburg|Mecklenburg-Vorpommern|Thüringen
2|In welchem Bundesland liegt Göttingen?|Niedersachsen|Sachsen-Anhalt|Thüringen|Mecklenburg-Vorpommern
2|In welchem Bundesland liegt Trier?|Rheinland-Pfalz|Nordrhein-Westfalen|Sachsen|Saarland
2|In welchem Bundesland liegt Kassel?|Hessen|Rheinland-Pfalz|Saarland|Sachsen
2|In welchem Bundesland liegt Saarlouis?|Saarland|Rheinland-Pfalz|Hessen|Baden-Württemberg
2|In welchem Bundesland liegt Freiburg?|Baden-Württemberg|Saarland|Nordrhein-Westfalen|Rheinland-Pfalz
2|In welchem Bundesland liegt Bielefeld?|Nordrhein-Westfalen|Hessen|Sachsen|Saarland
2|In welchem Bundesland liegt Chemnitz?|Sachsen|Hessen|Baden-Württemberg|Nordrhein-Westfalen
2|In welchem Bundesland liegt Würzburg?|Bayern|Thüringen|Mecklenburg-Vorpommern|Schleswig-Holstein
2|In welchem Bundesland liegt Flensburg?|Schleswig-Holstein|Mecklenburg-Vorpommern|Thüringen|Bayern
2|In welchem Bundesland liegt Weimar?|Thüringen|Schleswig-Holstein|Mecklenburg-Vorpommern|Niedersachsen
2|In welchem Bundesland liegt Wolfsburg?|Niedersachsen|Bayern|Rheinland-Pfalz|Schleswig-Holstein
2|In welchem Bundesland liegt Koblenz?|Rheinland-Pfalz|Bayern|Niedersachsen|Schleswig-Holstein
2|In welchem Bundesland liegt Schwerin?|Mecklenburg-Vorpommern|Rheinland-Pfalz|Schleswig-Holstein|Bayern
3|In welchem Bundesland liegt Wittenberg?|Sachsen-Anhalt|Saarland|Hessen|Sachsen
3|In welchem Bundesland liegt Görlitz?|Sachsen|Hessen|Sachsen-Anhalt|Brandenburg
3|In welchem Bundesland liegt Fulda?|Hessen|Saarland|Sachsen-Anhalt|Brandenburg
3|In welchem Bundesland liegt Bad Mergentheim?|Baden-Württemberg|Sachsen-Anhalt|Saarland|Brandenburg
3|In welchem Bundesland liegt Eberswalde?|Brandenburg|Baden-Württemberg|Saarland|Sachsen
3|In welchem Bundesland liegt Neunkirchen an der Saar?|Saarland|Baden-Württemberg|Brandenburg|Sachsen
3|In welchem Bundesland liegt Stralsund?|Mecklenburg-Vorpommern|Schleswig-Holstein|Thüringen|Niedersachsen
3|In welchem Bundesland liegt Suhl?|Thüringen|Rheinland-Pfalz|Nordrhein-Westfalen|Mecklenburg-Vorpommern
3|In welchem Bundesland liegt Worms?|Rheinland-Pfalz|Mecklenburg-Vorpommern|Niedersachsen|Thüringen
3|In welchem Bundesland liegt Husum?|Schleswig-Holstein|Mecklenburg-Vorpommern|Niedersachsen|Thüringen
3|In welchem Bundesland liegt Emden?|Niedersachsen|Schleswig-Holstein|Thüringen|Nordrhein-Westfalen
3|In welchem Bundesland liegt Siegen?|Nordrhein-Westfalen|Niedersachsen|Mecklenburg-Vorpommern|Rheinland-Pfalz
2|Welche Stadt ist die Landeshauptstadt von Hessen?|Wiesbaden|Stuttgart|Düsseldorf|Mainz
2|Welche Stadt ist die Landeshauptstadt von Sachsen?|Dresden|Mainz|Düsseldorf|Wiesbaden
2|Welche Stadt ist die Landeshauptstadt von Rheinland-Pfalz?|Mainz|Stuttgart|Wiesbaden|Düsseldorf
2|Welche Stadt ist die Landeshauptstadt von Baden-Württemberg?|Stuttgart|Dresden|Düsseldorf|Mainz
2|Welche Stadt ist die Landeshauptstadt von Nordrhein-Westfalen?|Düsseldorf|Mainz|Stuttgart|Wiesbaden
2|Welche Stadt ist die Landeshauptstadt von Schleswig-Holstein?|Kiel|Saarbrücken|Hannover|Potsdam
2|Welche Stadt ist die Landeshauptstadt von Mecklenburg-Vorpommern?|Schwerin|Magdeburg|Hannover|Kiel
2|Welche Stadt ist die Landeshauptstadt von Brandenburg?|Potsdam|Hannover|Kiel|Schwerin
2|Welche Stadt ist die Landeshauptstadt von Sachsen-Anhalt?|Magdeburg|Hannover|Saarbrücken|Schwerin
2|Welche Stadt ist die Landeshauptstadt von Niedersachsen?|Hannover|Potsdam|Kiel|Saarbrücken
2|Welche Stadt ist die Landeshauptstadt von Saarland?|Saarbrücken|Magdeburg|Hannover|Kiel
3|Welche Stadt ist die Landeshauptstadt von Tirol?|Innsbruck|Linz|Klagenfurt|Graz
3|Welche Stadt ist die Landeshauptstadt von Kärnten?|Klagenfurt|Innsbruck|Linz|Bregenz
3|Welche Stadt ist die Landeshauptstadt von Steiermark?|Graz|Innsbruck|Klagenfurt|Linz
3|Welche Stadt ist die Landeshauptstadt von Vorarlberg?|Bregenz|Eisenstadt|Linz|Innsbruck
3|Welche Stadt ist die Landeshauptstadt von Oberösterreich?|Linz|Graz|Klagenfurt|Innsbruck
3|Welche Stadt ist die Landeshauptstadt von Burgenland?|Eisenstadt|Klagenfurt|Graz|Linz
1|Wofür steht das Autokennzeichen „M“?|München|Stuttgart|Köln|Frankfurt
1|Wofür steht das Autokennzeichen „B“?|Berlin|München|Stuttgart|Frankfurt
1|Wofür steht das Autokennzeichen „K“?|Köln|München|Frankfurt|Stuttgart
1|Wofür steht das Autokennzeichen „S“?|Stuttgart|Frankfurt|Berlin|München
1|Wofür steht das Autokennzeichen „F“?|Frankfurt|Köln|München|Berlin
2|Wofür steht das Autokennzeichen „WÜ“?|Würzburg|Ansbach|Schweinfurt|Bayreuth
2|Wofür steht das Autokennzeichen „AN“?|Ansbach|Aschaffenburg|Würzburg|Schweinfurt
2|Wofür steht das Autokennzeichen „N“?|Nürnberg|Bayreuth|Aschaffenburg|Würzburg
2|Wofür steht das Autokennzeichen „BA“?|Bamberg|Aschaffenburg|Würzburg|Schweinfurt
2|Wofür steht das Autokennzeichen „BT“?|Bayreuth|Nürnberg|Aschaffenburg|Bamberg
2|Wofür steht das Autokennzeichen „SW“?|Schweinfurt|Ansbach|Würzburg|Aschaffenburg
2|Wofür steht das Autokennzeichen „AB“?|Aschaffenburg|Bayreuth|Bamberg|Würzburg
2|Wofür steht das Autokennzeichen „HH“?|Hamburg|Hannover|Kiel|Rostock
2|Wofür steht das Autokennzeichen „HB“?|Bremen|Kiel|Hamburg|Rostock
2|Wofür steht das Autokennzeichen „HL“?|Lübeck|Hannover|Rostock|Bremen
2|Wofür steht das Autokennzeichen „HRO“?|Rostock|Lübeck|Hannover|Hamburg
2|Wofür steht das Autokennzeichen „H“?|Hannover|Bremen|Lübeck|Kiel
2|Wofür steht das Autokennzeichen „KI“?|Kiel|Rostock|Hannover|Lübeck
2|Wofür steht das Autokennzeichen „DD“?|Dresden|Erfurt|Magdeburg|Chemnitz
2|Wofür steht das Autokennzeichen „L“?|Leipzig|Magdeburg|Potsdam|Erfurt
2|Wofür steht das Autokennzeichen „C“?|Chemnitz|Magdeburg|Erfurt|Potsdam
2|Wofür steht das Autokennzeichen „EF“?|Erfurt|Magdeburg|Leipzig|Potsdam
2|Wofür steht das Autokennzeichen „MD“?|Magdeburg|Leipzig|Dresden|Chemnitz
2|Wofür steht das Autokennzeichen „P“?|Potsdam|Leipzig|Dresden|Chemnitz
2|Wofür steht das Autokennzeichen „AA“?|Aalen im Ostalbkreis|Mannheim|Karlsruhe|Freiburg
2|Wofür steht das Autokennzeichen „HN“?|Heilbronn|Konstanz|Freiburg|Mannheim
2|Wofür steht das Autokennzeichen „KA“?|Karlsruhe|Ulm|Konstanz|Mannheim
2|Wofür steht das Autokennzeichen „MA“?|Mannheim|Heilbronn|Aalen im Ostalbkreis|Ulm
2|Wofür steht das Autokennzeichen „UL“?|Ulm|Konstanz|Heilbronn|Karlsruhe
2|Wofür steht das Autokennzeichen „FR“?|Freiburg|Heilbronn|Mannheim|Konstanz
2|Wofür steht das Autokennzeichen „KN“?|Konstanz|Ulm|Heilbronn|Mannheim
2|Wofür steht das Autokennzeichen „D“?|Düsseldorf|Dortmund|Essen|Bonn
2|Wofür steht das Autokennzeichen „E“?|Essen|Münster|Dortmund|Bonn
2|Wofür steht das Autokennzeichen „DO“?|Dortmund|Bochum|Bonn|Düsseldorf
2|Wofür steht das Autokennzeichen „BO“?|Bochum|Dortmund|Bonn|Düsseldorf
2|Wofür steht das Autokennzeichen „W“?|Wuppertal|Düsseldorf|Münster|Bonn
2|Wofür steht das Autokennzeichen „BN“?|Bonn|Bochum|Essen|Münster
2|Wofür steht das Autokennzeichen „MS“?|Münster|Düsseldorf|Bonn|Bochum
3|Wofür steht das Autokennzeichen „TBB“?|Tauberbischofsheim|Kitzingen|Weißenburg-Gunzenhausen|Neustadt an der Aisch
3|Wofür steht das Autokennzeichen „NEA“?|Neustadt an der Aisch|Weißenburg-Gunzenhausen|Künzelsau|Schwäbisch Hall
3|Wofür steht das Autokennzeichen „KT“?|Kitzingen|Tauberbischofsheim|Neustadt an der Aisch|Künzelsau
3|Wofür steht das Autokennzeichen „SHA“?|Schwäbisch Hall|Künzelsau|Kitzingen|Tauberbischofsheim
3|Wofür steht das Autokennzeichen „KÜN“?|Künzelsau|Weißenburg-Gunzenhausen|Neustadt an der Aisch|Tauberbischofsheim
3|Wofür steht das Autokennzeichen „WUG“?|Weißenburg-Gunzenhausen|Schwäbisch Hall|Künzelsau|Tauberbischofsheim
3|Wofür steht das Autokennzeichen „GAP“?|Garmisch-Partenkirchen|Pfaffenhofen|Fürstenfeldbruck|Traunstein
3|Wofür steht das Autokennzeichen „FFB“?|Fürstenfeldbruck|Garmisch-Partenkirchen|Traunstein|Rosenheim
3|Wofür steht das Autokennzeichen „PAF“?|Pfaffenhofen|Traunstein|Garmisch-Partenkirchen|Rosenheim
3|Wofür steht das Autokennzeichen „RO“?|Rosenheim|Miesbach|Fürstenfeldbruck|Pfaffenhofen
3|Wofür steht das Autokennzeichen „TS“?|Traunstein|Miesbach|Rosenheim|Garmisch-Partenkirchen
3|Wofür steht das Autokennzeichen „MB“?|Miesbach|Pfaffenhofen|Garmisch-Partenkirchen|Traunstein
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Lira?|Italien|Portugal|Österreich|Spanien
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Pesete?|Spanien|Österreich|Portugal|Italien
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Drachme?|Griechenland|Portugal|Österreich|Finnland
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Schilling?|Österreich|Spanien|Portugal|Finnland
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Escudo?|Portugal|Österreich|Italien|Spanien
2|Welches Land bezahlt oder bezahlte vor dem Euro mit Markka?|Finnland|Italien|Spanien|Portugal
2|Wie heißt die Währung von Polen?|Złoty|Yen|Baht|Pfund
2|Wie heißt die Währung von Ungarn?|Forint|Rubel|Złoty|Baht
2|Wie heißt die Währung von Großbritannien?|Pfund|Rubel|Yen|Forint
2|Wie heißt die Währung von Russland?|Rubel|Baht|Forint|Złoty
2|Wie heißt die Währung von Japan?|Yen|Pfund|Rubel|Forint
2|Wie heißt die Währung von Indien?|Rupie|Pfund|Forint|Yen
2|Wie heißt die Währung von Thailand?|Baht|Rupie|Forint|Rubel
3|Wie heißt die Währung von China?|Yuan|Schekel|Won|Real
3|Wie heißt die Währung von Südafrika?|Rand|Dong|Real|Yuan
3|Wie heißt die Währung von Brasilien?|Real|Schekel|Yuan|Dong
3|Wie heißt die Währung von Südkorea?|Won|Real|Rand|Schekel
3|Wie heißt die Währung von Vietnam?|Dong|Yuan|Real|Tugrik
3|Wie heißt die Währung von Israel?|Schekel|Real|Won|Dong
3|Wie heißt die Währung von Mongolei?|Tugrik|Real|Won|Dong
2|In welchem Land liegt der Großglockner?|Österreich|Schweiz|Griechenland|Polen
2|In welchem Land liegt der Ort Zermatt am Matterhorn?|Schweiz|Österreich|Slowenien|Polen
2|In welchem Land liegt der Berg Ararat?|Türkei|Österreich|Slowenien|Schweiz
2|In welchem Land liegt der Olymp?|Griechenland|Österreich|Polen|Schweiz
2|In welchem Land liegt der Bergort Zakopane?|Polen|Türkei|Griechenland|Schweiz
2|In welchem Land liegt der Triglav?|Slowenien|Österreich|Türkei|Polen
2|In welchem Land liegt der Uluru (Ayers Rock)?|Australien|Südafrika|China|Vietnam
2|In welchem Land liegt der Tafelberg?|Südafrika|USA|Vietnam|Jordanien
2|In welchem Land liegt der Grand Canyon?|USA|China|Australien|Südafrika
2|In welchem Land liegt die Halong-Bucht?|Vietnam|Südafrika|China|Jordanien
2|In welchem Land liegt die Felsenstadt Petra?|Jordanien|Australien|USA|China
2|In welchem Land liegt die Chinesische Mauer?|China|Südafrika|USA|Australien
2|In welchem Land liegt der Ben Nevis?|Schottland|Deutschland|Kroatien|Norwegen
2|In welchem Land liegt der Geirangerfjord?|Norwegen|Deutschland|Finnland|Schottland
2|In welchem Land liegt die Finnische Seenplatte?|Finnland|Schottland|Island|Deutschland
2|In welchem Land liegt der Geysir Strokkur?|Island|Finnland|Norwegen|Deutschland
2|In welchem Land liegt der Plitvicer Nationalpark?|Kroatien|Norwegen|Deutschland|Island
2|In welchem Land liegt die Mecklenburgische Seenplatte?|Deutschland|Island|Schottland|Kroatien
3|In welchem Land liegt der Popocatépetl?|Mexiko|Bolivien|Chile|Argentinien
3|In welchem Land liegt der Cotopaxi?|Ecuador|Brasilien|Chile|Bolivien
3|In welchem Land liegt der Salar de Uyuni?|Bolivien|Chile|Mexiko|Brasilien
3|In welchem Land liegt der Zuckerhut?|Brasilien|Mexiko|Chile|Ecuador
3|In welchem Land liegt der Perito-Moreno-Gletscher?|Argentinien|Mexiko|Bolivien|Ecuador
3|In welchem Land liegt der Ort San Pedro de Atacama?|Chile|Ecuador|Argentinien|Mexiko
3|In welchem Land liegt die Serengeti?|Tansania|Ägypten|Botswana|Kenia
3|In welchem Land liegt der Berg Toubkal?|Marokko|Kenia|Namibia|Ägypten
3|In welchem Land liegt das Okavangodelta?|Botswana|Marokko|Tansania|Kenia
3|In welchem Land liegt die Tempel von Abu Simbel?|Ägypten|Kenia|Botswana|Marokko
3|In welchem Land liegt die Düne Sossusvlei?|Namibia|Kenia|Ägypten|Marokko
3|In welchem Land liegt die Masai Mara?|Kenia|Marokko|Ägypten|Namibia
3|In welchem Land liegt der Krakatau?|Indonesien|Sri Lanka|Philippinen|Nepal
3|In welchem Land liegt der Pinatubo?|Philippinen|Myanmar|Nepal|Indonesien
3|In welchem Land liegt der Berg Annapurna?|Nepal|Sri Lanka|Philippinen|Myanmar
3|In welchem Land liegt die Sigiriya-Felsenfestung?|Sri Lanka|Philippinen|Myanmar|Nepal
3|In welchem Land liegt die Tempelstadt Bagan?|Myanmar|Nepal|Thailand|Sri Lanka
3|In welchem Land liegt die Khao-San-Straße?|Thailand|Myanmar|Philippinen|Indonesien
1|Zu welchem Land gehört Mallorca?|Spanien|Griechenland|Deutschland|Italien
1|Zu welchem Land gehört Sizilien?|Italien|Spanien|Deutschland|Griechenland
1|Zu welchem Land gehört Sylt?|Deutschland|Frankreich|Italien|Spanien
1|Zu welchem Land gehört Rhodos?|Griechenland|Spanien|Deutschland|Italien
1|Zu welchem Land gehört Korsika?|Frankreich|Spanien|Deutschland|Italien
2|Zu welchem Land gehört Madeira?|Portugal|Schweden|Niederlande|Dänemark
2|Zu welchem Land gehört Bornholm?|Dänemark|Kroatien|Schweden|Großbritannien
2|Zu welchem Land gehört Gotland?|Schweden|Portugal|Dänemark|Niederlande
2|Zu welchem Land gehört die Insel Krk?|Kroatien|Großbritannien|Portugal|Schweden
2|Zu welchem Land gehört die Insel Texel?|Niederlande|Portugal|Dänemark|Kroatien
2|Zu welchem Land gehört die Isle of Wight?|Großbritannien|Kroatien|Niederlande|Dänemark
2|Zu welchem Land gehört Bali?|Indonesien|Thailand|Australien|USA
2|Zu welchem Land gehört Tasmanien?|Australien|Japan|Indonesien|USA
2|Zu welchem Land gehört Hokkaido?|Japan|Indonesien|Australien|China
2|Zu welchem Land gehört Phuket?|Thailand|Indonesien|USA|China
2|Zu welchem Land gehört Hawaii?|USA|Australien|China|Thailand
2|Zu welchem Land gehört Hainan?|China|Indonesien|Thailand|USA
3|Zu welchem Land gehört Sansibar?|Tansania|Finnland|Malta|Estland
3|Zu welchem Land gehört Djerba?|Tunesien|Malta|Tansania|Estland
3|Zu welchem Land gehört Saaremaa?|Estland|Malta|Finnland|Norwegen
3|Zu welchem Land gehört Spitzbergen?|Norwegen|Finnland|Estland|Tansania
3|Zu welchem Land gehört die Åland-Inseln?|Finnland|Tunesien|Malta|Norwegen
3|Zu welchem Land gehört Gozo?|Malta|Tunesien|Estland|Tansania
3|Zu welchem Land gehört Réunion?|Frankreich|Niederlande|Südkorea|Großbritannien
3|Zu welchem Land gehört Curaçao?|Niederlande|Malaysia|Philippinen|Großbritannien
3|Zu welchem Land gehört die Falklandinseln?|Großbritannien|Philippinen|Frankreich|Malaysia
3|Zu welchem Land gehört Boracay?|Philippinen|Niederlande|Südkorea|Frankreich
3|Zu welchem Land gehört Langkawi?|Malaysia|Philippinen|Niederlande|Südkorea
3|Zu welchem Land gehört Jeju?|Südkorea|Philippinen|Malaysia|Frankreich
2|Welches Land hat die Internetendung .at?|Österreich|Frankreich|Polen|Spanien
2|Welches Land hat die Internetendung .ch?|Schweiz|Belgien|Niederlande|Polen
2|Welches Land hat die Internetendung .es?|Spanien|Schweiz|Österreich|Frankreich
2|Welches Land hat die Internetendung .fr?|Frankreich|Spanien|Niederlande|Österreich
2|Welches Land hat die Internetendung .pl?|Polen|Österreich|Schweiz|Niederlande
2|Welches Land hat die Internetendung .nl?|Niederlande|Schweiz|Österreich|Polen
2|Welches Land hat die Internetendung .be?|Belgien|Spanien|Niederlande|Polen
3|Welches Land hat die Internetendung .hr?|Kroatien|Island|Tschechien|Dänemark
3|Welches Land hat die Internetendung .ee?|Estland|Kroatien|Irland|Dänemark
3|Welches Land hat die Internetendung .ie?|Irland|Estland|Dänemark|Schweden
3|Welches Land hat die Internetendung .is?|Island|Tschechien|Estland|Kroatien
3|Welches Land hat die Internetendung .se?|Schweden|Irland|Island|Kroatien
3|Welches Land hat die Internetendung .dk?|Dänemark|Tschechien|Irland|Schweden
3|Welches Land hat die Internetendung .cz?|Tschechien|Irland|Dänemark|Estland
3|Welches Land hat die Internetendung .za?|Südafrika|Marokko|Australien|Tuvalu
3|Welches Land hat die Internetendung .au?|Australien|Tuvalu|Kanada|Brasilien
3|Welches Land hat die Internetendung .ca?|Kanada|Japan|Brasilien|Marokko
3|Welches Land hat die Internetendung .br?|Brasilien|Südafrika|Australien|Marokko
3|Welches Land hat die Internetendung .jp?|Japan|Kanada|Tuvalu|Australien
3|Welches Land hat die Internetendung .tv?|Tuvalu|Brasilien|Australien|Südafrika
3|Welches Land hat die Internetendung .ma?|Marokko|Brasilien|Kanada|Tuvalu
1|Welche Sprache spricht man vor allem in Mexiko?|Spanisch|Englisch|Portugiesisch|Arabisch
1|Welche Sprache spricht man vor allem in Österreich?|Deutsch|Spanisch|Englisch|Portugiesisch
1|Welche Sprache spricht man vor allem in Australien?|Englisch|Deutsch|Arabisch|Spanisch
1|Welche Sprache spricht man vor allem in Ägypten?|Arabisch|Englisch|Deutsch|Portugiesisch
3|Welche Sprache spricht man vor allem in Iran?|Persisch|Hebräisch|Khmer|Filipino
3|Welche Sprache spricht man vor allem in Israel?|Hebräisch|Niederländisch|Khmer|Filipino
3|Welche Sprache spricht man vor allem in Kambodscha?|Khmer|Niederländisch|Hebräisch|Persisch
3|Welche Sprache spricht man vor allem in den Philippinen?|Filipino|Niederländisch|Persisch|Hebräisch
3|Welche Sprache spricht man vor allem in Äthiopien?|Amharisch|Persisch|Khmer|Niederländisch
3|Welche Sprache spricht man vor allem in Flandern?|Niederländisch|Filipino|Khmer|Hebräisch
2|Zu welcher Stadt gehört der Flughafen Heathrow?|London|Rom|Amsterdam|Brüssel
2|Zu welcher Stadt gehört der Flughafen Charles de Gaulle?|Paris|Rom|Madrid|Brüssel
2|Zu welcher Stadt gehört der Flughafen Schiphol?|Amsterdam|Rom|London|Paris
2|Zu welcher Stadt gehört der Flughafen Barajas?|Madrid|Amsterdam|Rom|Brüssel
2|Zu welcher Stadt gehört der Flughafen Fiumicino?|Rom|Madrid|London|Amsterdam
2|Zu welcher Stadt gehört der Flughafen Zaventem?|Brüssel|London|Rom|Amsterdam
3|Zu welcher Stadt gehört der Flughafen O’Hare?|Chicago|Kopenhagen|Stockholm|Mailand
3|Zu welcher Stadt gehört der Flughafen JFK?|New York|Mailand|Wien|Kopenhagen
3|Zu welcher Stadt gehört der Flughafen Schwechat?|Wien|Tel Aviv|Mailand|Kopenhagen
3|Zu welcher Stadt gehört der Flughafen Kastrup?|Kopenhagen|Tel Aviv|New York|Chicago
3|Zu welcher Stadt gehört der Flughafen Arlanda?|Stockholm|Chicago|Wien|Mailand
3|Zu welcher Stadt gehört der Flughafen Malpensa?|Mailand|Stockholm|Tel Aviv|Kopenhagen
3|Zu welcher Stadt gehört der Flughafen Ben Gurion?|Tel Aviv|Stockholm|Kopenhagen|New York
3|Wie heißt die Hauptstadt des US-Bundesstaates Texas?|Austin|Boston|Atlanta|Denver
3|Wie heißt die Hauptstadt des US-Bundesstaates Florida?|Tallahassee|Phoenix|Austin|Atlanta
3|Wie heißt die Hauptstadt des US-Bundesstaates Hawaii?|Honolulu|Austin|Denver|Atlanta
3|Wie heißt die Hauptstadt des US-Bundesstaates Massachusetts?|Boston|Phoenix|Denver|Austin
3|Wie heißt die Hauptstadt des US-Bundesstaates Arizona?|Phoenix|Denver|Tallahassee|Atlanta
3|Wie heißt die Hauptstadt des US-Bundesstaates Colorado?|Denver|Austin|Boston|Atlanta
3|Wie heißt die Hauptstadt des US-Bundesstaates Georgia?|Atlanta|Tallahassee|Denver|Honolulu
3|Wie heißt die Hauptstadt des US-Bundesstaates New York?|Albany|Springfield|Baton Rouge|Nashville
3|Wie heißt die Hauptstadt des US-Bundesstaates Illinois?|Springfield|Juneau|Nashville|Baton Rouge
3|Wie heißt die Hauptstadt des US-Bundesstaates Nevada?|Carson City|Juneau|Springfield|Nashville
3|Wie heißt die Hauptstadt des US-Bundesstaates Alaska?|Juneau|Nashville|Springfield|Carson City
3|Wie heißt die Hauptstadt des US-Bundesstaates Louisiana?|Baton Rouge|Springfield|Albany|Juneau
3|Wie heißt die Hauptstadt des US-Bundesstaates Tennessee?|Nashville|Juneau|Carson City|Springfield
2|In welchem US-Bundesstaat liegt Las Vegas?|Nevada|Kalifornien|Texas|Washington
2|In welchem US-Bundesstaat liegt Miami?|Florida|Nevada|Texas|Kalifornien
2|In welchem US-Bundesstaat liegt Los Angeles?|Kalifornien|Illinois|Florida|Texas
2|In welchem US-Bundesstaat liegt Dallas?|Texas|Nevada|Florida|Kalifornien
2|In welchem US-Bundesstaat liegt Chicago?|Illinois|Kalifornien|Washington|Florida
2|In welchem US-Bundesstaat liegt Seattle?|Washington|Nevada|Florida|Illinois
3|In welchem US-Bundesstaat liegt Detroit?|Michigan|Pennsylvania|Minnesota|Louisiana
3|In welchem US-Bundesstaat liegt New Orleans?|Louisiana|Utah|Tennessee|Minnesota
3|In welchem US-Bundesstaat liegt Memphis?|Tennessee|Minnesota|Michigan|Pennsylvania
3|In welchem US-Bundesstaat liegt Philadelphia?|Pennsylvania|Louisiana|Utah|Michigan
3|In welchem US-Bundesstaat liegt Salt Lake City?|Utah|Tennessee|Michigan|Louisiana
3|In welchem US-Bundesstaat liegt Minneapolis?|Minnesota|Michigan|Pennsylvania|Tennessee
3|Wohin mündet der Rhein?|Nordsee|Ostsee|Golf von Bengalen|Adria
3|Wohin mündet die Weichsel?|Ostsee|Atlantik|Golf von Bengalen|Schwarzes Meer
3|Wohin mündet der Nil?|Mittelmeer|Nordsee|Golf von Bengalen|Schwarzes Meer
3|Wohin mündet die Donau?|Schwarzes Meer|Ostsee|Atlantik|Nordsee
3|Wohin mündet der Po?|Adria|Golf von Bengalen|Schwarzes Meer|Nordsee
3|Wohin mündet der Amazonas?|Atlantik|Mittelmeer|Nordsee|Adria
3|Wohin mündet der Ganges?|Golf von Bengalen|Nordsee|Schwarzes Meer|Adria
2|Welche Stadt trägt den Beinamen „Ewige Stadt“?|Rom|Chicago|Paris|New York
2|Welche Stadt trägt den Beinamen „Stadt der Liebe“?|Paris|Chicago|New York|Prag
2|Welche Stadt trägt den Beinamen „Big Apple“?|New York|Rom|Prag|Chicago
2|Welche Stadt trägt den Beinamen „Goldene Stadt“?|Prag|Chicago|New York|Paris
2|Welche Stadt trägt den Beinamen „Windy City“?|Chicago|Paris|Rom|New York
3|Welche Stadt trägt den Beinamen „Elbflorenz“?|Dresden|Berlin|Solingen|Weimar
3|Welche Stadt trägt den Beinamen „Spreeathen“?|Berlin|Köln|Augsburg|Dresden
3|Welche Stadt trägt den Beinamen „Fuggerstadt“?|Augsburg|Berlin|Dresden|Weimar
3|Welche Stadt trägt den Beinamen „Goethestadt an der Ilm“?|Weimar|Berlin|Dresden|Köln
3|Welche Stadt trägt den Beinamen „Klingenstadt“?|Solingen|Dresden|Augsburg|Weimar
3|Welche Stadt trägt den Beinamen „Domstadt am Rhein“?|Köln|Solingen|Weimar|Berlin
3|Welche Region ist für Trüffeln und Barolo bekannt?|Piemont|Venetien|Normandie|Provence
3|Welche Region ist für Bouillabaisse und Lavendel bekannt?|Provence|Venetien|Normandie|Piemont
3|Welche Region ist für Calvados und Camembert bekannt?|Normandie|Piemont|Provence|Schottische Highlands
3|Welche Region ist für Gondeln und Prosecco bekannt?|Venetien|Provence|Schottische Highlands|Normandie
3|Welche Region ist für Whisky und Hochmooren bekannt?|Schottische Highlands|Provence|Piemont|Normandie
`;

// ---------- Film & Musik ----------
T[1] = `
1|Welche Band sang „Yellow Submarine“?|The Beatles|The Rolling Stones|Queen|ABBA
1|Aus welchem Land kommt die Band ABBA?|Schweden|Norwegen|Dänemark|Niederlande
1|Wie heißt der Zauberschüler mit der Blitznarbe?|Harry Potter|Ron Weasley|Frodo Beutlin|Percy Jackson
1|Welcher Film handelt von einem gesunkenen Luxusdampfer und Jack und Rose?|Titanic|Avatar|Poseidon|Das Boot
1|Welcher Sänger wurde „King of Pop“ genannt?|Michael Jackson|Elvis Presley|Prince|Freddie Mercury
1|Wer sang „Atemlos durch die Nacht“?|Helene Fischer|Andrea Berg|Beatrice Egli|Vanessa Mai
1|Welchen kleinen Clownfisch sucht sein Vater im Pixar-Film?|Nemo|Flipper|Arielle|Fabius
1|Wie viele Saiten hat eine normale Gitarre?|6|4|5|8
1|Wer spielte in vielen Filmen den Terminator?|Arnold Schwarzenegger|Sylvester Stallone|Bruce Willis|Dolph Lundgren
1|Welcher Geheimagent hat die Nummer 007?|James Bond|Jason Bourne|Ethan Hunt|Jack Ryan
1|Welches Instrument hat schwarze und weiße Tasten?|Klavier|Geige|Trompete|Harfe
1|Wer war der Frontmann von Queen?|Freddie Mercury|Mick Jagger|David Bowie|Bono
1|In welcher Serie leben Homer, Marge, Bart, Lisa und Maggie?|Die Simpsons|Family Guy|South Park|Futurama
1|Welche Band sang „99 Luftballons“?|Nena|Alphaville|Ideal|Spider Murphy Gang
1|Wer sang „99 Problems“?|Jay-Z|Eminem|50 Cent|Snoop Dogg
1|Wie heißt der grüne Oger im Animationsfilm von 2001?|Shrek|Hulk|Grinch|Yoda
1|Wer sang „Männer“ und „Bochum“?|Herbert Grönemeyer|Udo Lindenberg|Marius Müller-Westernhagen|Peter Maffay
1|Wie heißt der Löwe, der König wird, im Disney-Film?|Simba|Mufasa|Scar|Balu
1|Welche Sängerin hat die Hits „Umbrella“ und „Diamonds“?|Rihanna|Beyoncé|Katy Perry|Lady Gaga
1|Welche Farbe haben die Schlümpfe?|Blau|Grün|Gelb|Rot
2|Wer führte Regie bei „E.T.“ und „Jurassic Park“?|Steven Spielberg|George Lucas|James Cameron|Ridley Scott
2|Wer komponierte „Die Zauberflöte“?|Wolfgang Amadeus Mozart|Ludwig van Beethoven|Johann Sebastian Bach|Joseph Haydn
2|Welche Band sang „Smells Like Teen Spirit“?|Nirvana|Pearl Jam|Soundgarden|Foo Fighters
2|Wer spielte Jack Sparrow in „Fluch der Karibik“?|Johnny Depp|Orlando Bloom|Brad Pitt|Tom Cruise
2|Wer gewann 2010 für Deutschland den Eurovision Song Contest?|Lena|Nicole|Roman Lob|Max Mutzke
2|Mit welchem Lied gewann Nicole 1982 den Grand Prix?|Ein bißchen Frieden|Satellite|Dschinghis Khan|Theater
2|Wer singt den Titelsong „Skyfall“?|Adele|Sam Smith|Billie Eilish|Shirley Bassey
2|Welche Band hat einen Albumklassiker namens „The Dark Side of the Moon“?|Pink Floyd|Led Zeppelin|Genesis|Deep Purple
2|Welche deutsche Band kommt mit „Wind of Change“ aus Hannover?|Scorpions|Rammstein|Die Toten Hosen|Accept
2|Aus welcher Stadt kommen Die Toten Hosen?|Düsseldorf|Berlin|Köln|Hamburg
2|Aus welcher Stadt kommen Die Ärzte?|Berlin|München|Düsseldorf|Leipzig
2|Wer spielte Forrest Gump?|Tom Hanks|Kevin Costner|Robin Williams|Bill Murray
2|Wie heißt die Hauptfigur in „Der Herr der Ringe“, die den Ring trägt?|Frodo|Sam|Pippin|Bilbo
2|Wer spielte die weibliche Hauptrolle in „Pretty Woman“?|Julia Roberts|Meg Ryan|Sandra Bullock|Demi Moore
2|Von wem ist der Welthit „Thriller“?|Michael Jackson|Stevie Wonder|Lionel Richie|Prince
2|Wie heißt der Chemielehrer in „Breaking Bad“?|Walter White|Saul Goodman|Jesse Pinkman|Hank Schrader
2|In welcher Stadt steht bei „Game of Thrones“ der Eiserne Thron?|Königsmund|Winterfell|Braavos|Meereen
2|Wer komponierte „Für Elise“?|Ludwig van Beethoven|Franz Schubert|Frédéric Chopin|Robert Schumann
2|Wer sang „Major Tom (Völlig losgelöst)“?|Peter Schilling|Falco|Peter Maffay|Joachim Witt
2|Wer sang „Rock Me Amadeus“?|Falco|Udo Jürgens|Rainhard Fendrich|Peter Schilling
2|Aus welchem Land stammte Falco?|Österreich|Deutschland|Schweiz|Niederlande
2|Wer war der langjährige Moderator von „Wetten, dass..“?|Thomas Gottschalk|Günther Jauch|Rudi Carrell|Harald Schmidt
2|Wer moderierte in Deutschland ab 1999 „Wer wird Millionär“?|Günther Jauch|Jörg Pilawa|Kai Pflaume|Oliver Geissen
2|Wie heißt der Kommissar mit Trenchcoat und Zigarre aus Los Angeles?|Columbo|Kojak|Monk|Derrick
2|Welche Serie spielt im Café „Central Perk“?|Friends|How I Met Your Mother|Seinfeld|Scrubs
2|Welche Band spielte „Bohemian Rhapsody“?|Queen|The Who|Led Zeppelin|Genesis
2|Welcher Schauspieler spielte Iron Man?|Robert Downey Jr.|Chris Evans|Chris Hemsworth|Mark Ruffalo
2|Wie heißt das Raumschiff von Han Solo?|Millennium Falke|Enterprise|Discovery|Nostromo
2|Wer singt „Shape of You“?|Ed Sheeran|Justin Bieber|Shawn Mendes|Bruno Mars
2|Welche Sängerin veröffentlichte 2008 das Album „Fearless“?|Taylor Swift|Miley Cyrus|Kelly Clarkson|Avril Lavigne
2|Wie heißt der böse Lord bei Harry Potter?|Voldemort|Sauron|Vader|Malfoy
2|Welches Musical spielt in Bochum auf Rollschuhen?|Starlight Express|Cats|Tanz der Vampire|Mamma Mia!
2|Wer schrieb die Musik zu „Star Wars“?|John Williams|Hans Zimmer|Ennio Morricone|Danny Elfman
2|Wer sang „Über den Wolken“?|Reinhard Mey|Hannes Wader|Konstantin Wecker|Udo Jürgens
2|Wer sang „Griechischer Wein“?|Udo Jürgens|Costa Cordalis|Roland Kaiser|Rex Gildo
2|Welcher DJ war mit „Titanium“ und „When Love Takes Over“ erfolgreich?|David Guetta|Avicii|Calvin Harris|Tiësto
2|Welcher DJ veröffentlichte 2013 „Wake Me Up“?|Avicii|David Guetta|Robin Schulz|Martin Garrix
2|Welches Tier ist Balu im „Dschungelbuch“?|Bär|Panther|Tiger|Affe
2|Welcher Film gewann 1998 elf Oscars?|Titanic|Braveheart|Gladiator|Der englische Patient
2|Wie heißt die Eiskönigin in Disneys „Die Eiskönigin“?|Elsa|Anna|Aurora|Belle
2|Wer spielte die Hauptrolle in „Gladiator“ (2000)?|Russell Crowe|Mel Gibson|Brad Pitt|Gerard Butler
2|Wer führte Regie bei „Pulp Fiction“?|Quentin Tarantino|Martin Scorsese|David Fincher|Guy Ritchie
2|Welcher Musiker wird „The Boss“ genannt?|Bruce Springsteen|Bob Dylan|Tom Petty|Neil Young
2|Wie heißt der Hund von Tim aus den Comics von Hergé?|Struppi|Idefix|Rantanplan|Snoopy
2|In welcher Stadt ermitteln Thiel und Boerne im „Tatort“?|Münster|Köln|Dortmund|Kiel
3|Wer führte Regie bei „Das Boot“ (1981)?|Wolfgang Petersen|Roland Emmerich|Volker Schlöndorff|Bernd Eichinger
3|Wer führte Regie bei „Psycho“?|Alfred Hitchcock|Stanley Kubrick|Orson Welles|Billy Wilder
3|Wer komponierte „Die vier Jahreszeiten“?|Antonio Vivaldi|Giuseppe Verdi|Georg Friedrich Händel|Joseph Haydn
3|Wer komponierte die Oper „Carmen“?|Georges Bizet|Giuseppe Verdi|Giacomo Puccini|Richard Wagner
3|In welcher Stadt finden die Richard-Wagner-Festspiele statt?|Bayreuth|Salzburg|Bregenz|Leipzig
3|Welches war der erste abendfüllende Zeichentrickfilm von Disney?|Schneewittchen|Pinocchio|Bambi|Dumbo
3|Wie viele Sinfonien vollendete Beethoven?|9|5|7|12
3|Wer spielte in „Two and a Half Men“ anfangs den älteren Bruder von Alan?|Charlie Sheen|Ashton Kutcher|Matthew Perry|Ted Danson
3|Welche Band wurde 1970 in Düsseldorf gegründet und prägte die elektronische Musik?|Kraftwerk|Tangerine Dream|Can|Neu!
3|Wer sang 1979 „I Will Survive“ an die Spitze der US-Charts?|Gloria Gaynor|Donna Summer|Diana Ross|Chaka Khan
3|Wie hieß der erste „James Bond“-Kinofilm mit Sean Connery?|Dr. No|Goldfinger|Feuerball|Liebesgrüße aus Moskau
3|Wer spielte den Joker in „The Dark Knight“?|Heath Ledger|Joaquin Phoenix|Jack Nicholson|Jared Leto
3|Welches Musikinstrument spielte Louis Armstrong?|Trompete|Saxofon|Klarinette|Posaune
3|Wie viele Tasten hat ein modernes Klavier normalerweise?|88|76|84|96
3|Welcher deutsche Film gewann 2007 den Oscar als bester fremdsprachiger Film?|Das Leben der Anderen|Good Bye, Lenin!|Der Untergang|Sophie Scholl
3|Wer sang das Lied „Lili Marleen“ zuerst auf Schallplatte?|Lale Andersen|Marlene Dietrich|Zarah Leander|Hildegard Knef
3|Welche Band veröffentlichte 1991 „Losing My Religion“?|R.E.M.|U2|The Cure|Depeche Mode
3|Wer führte Regie bei „2001: Odyssee im Weltraum“?|Stanley Kubrick|Ridley Scott|George Lucas|Andrei Tarkowski
3|In welchem Film sagt ein Kind: „Ich sehe tote Menschen“?|The Sixth Sense|Poltergeist|The Others|Das Omen
3|Wie heißt das Hotel im Film „Shining“?|Overlook|Bates|Grand Budapest|Continental
3|Welcher Musiker kommt aus der Band The Police?|Sting|Phil Collins|Peter Gabriel|Bryan Ferry
3|Was bedeutet „Allegro“ in der Musik?|Schnell und heiter|Sehr langsam|Leise|Gehend
3|Was bedeutet „piano“ in Noten?|Leise|Laut|Schnell|Langsam
2|Wie viele Musiker hat ein Quartett?|4|3|5|6
2|Wofür steht die Abkürzung BPM bei Musik?|Schläge pro Minute|Bässe pro Melodie|Lautstärke in Prozent|Takte pro Musikstück
2|Welche Band sang „Highway to Hell“?|AC/DC|Metallica|Iron Maiden|Kiss
2|Aus welchem Land kommt die Band U2?|Irland|Schottland|England|USA
2|Wer sang den Partyhit „Hulapalu“?|Andreas Gabalier|DJ Ötzi|Mickie Krause|Peter Wackel
1|Wer sang „Ein Stern (… der deinen Namen trägt)“ mit Nik P.?|DJ Ötzi|Wolfgang Petry|Jürgen Drews|Matthias Reim
1|Wer sang „Verdammt, ich lieb’ dich“?|Matthias Reim|Wolfgang Petry|Roland Kaiser|Howard Carpendale
1|Wer sang „Wahnsinn“ mit dem Ruf „Hölle, Hölle, Hölle“?|Wolfgang Petry|Matthias Reim|Jürgen Drews|Roland Kaiser
2|Wer sang das Duett „Warum hast du nicht nein gesagt“ mit Maite Kelly?|Roland Kaiser|Howard Carpendale|Semino Rossi|Udo Jürgens
1|Wie heißt der Schwamm, der in einer Ananas wohnt?|SpongeBob|Patrick|Thaddäus|Plankton
2|Welche Band sang „Rebell“ und „Westerland“?|Die Ärzte|Die Toten Hosen|Sportfreunde Stiller|Wir sind Helden
1|Welches Blasinstrument aus Holz spielt man traditionell in den Alpen?|Alphorn|Tuba|Dudelsack|Didgeridoo
1|Wer sang „Dancing Queen“?|ABBA|Queen|The Beatles|Bee Gees
1|Wer sang „We Will Rock You“?|Queen|The Rolling Stones|The Beatles|Bee Gees
1|Wer sang „Hey Jude“?|The Beatles|ABBA|The Rolling Stones|Queen
1|Wer sang „Satisfaction“?|The Rolling Stones|Queen|The Beatles|ABBA
1|Wer sang „Stayin’ Alive“?|Bee Gees|Queen|The Beatles|ABBA
1|Wer sang „Billie Jean“?|Michael Jackson|Elton John|Prince|Madonna
1|Wer sang „Like a Virgin“?|Madonna|Britney Spears|Prince|Elton John
1|Wer sang „Purple Rain“?|Prince|Michael Jackson|Britney Spears|Elton John
1|Wer sang „Rocket Man“?|Elton John|Britney Spears|Madonna|Michael Jackson
1|Wer sang „Baby One More Time“?|Britney Spears|Elton John|Prince|Michael Jackson
1|Wer sang „Poker Face“?|Lady Gaga|Miley Cyrus|Taylor Swift|Beyoncé
1|Wer sang „Hello“?|Adele|Beyoncé|Miley Cyrus|Lady Gaga
1|Wer sang „Single Ladies“?|Beyoncé|Lady Gaga|Adele|Katy Perry
1|Wer sang „Firework“?|Katy Perry|Lady Gaga|Miley Cyrus|Adele
1|Wer sang „Wrecking Ball“?|Miley Cyrus|Adele|Lady Gaga|Beyoncé
1|Wer sang „Shake It Off“?|Taylor Swift|Beyoncé|Lady Gaga|Miley Cyrus
2|Wer sang „Take On Me“?|a-ha|Eurythmics|Soft Cell|Frankie Goes to Hollywood
2|Wer sang „The Final Countdown“?|Europe|Eurythmics|Soft Cell|Frankie Goes to Hollywood
2|Wer sang „Enjoy the Silence“?|Depeche Mode|Soft Cell|Frankie Goes to Hollywood|a-ha
2|Wer sang „Sweet Dreams“?|Eurythmics|a-ha|Soft Cell|Depeche Mode
2|Wer sang „Relax“?|Frankie Goes to Hollywood|a-ha|Eurythmics|Europe
2|Wer sang „Tainted Love“?|Soft Cell|Europe|Frankie Goes to Hollywood|Eurythmics
2|Wer sang „Nothing Else Matters“?|Metallica|Iron Maiden|Black Sabbath|Bon Jovi
2|Wer sang „Paradise City“?|Guns N’ Roses|Iron Maiden|Bon Jovi|Metallica
2|Wer sang „Livin’ on a Prayer“?|Bon Jovi|Motörhead|Black Sabbath|Iron Maiden
2|Wer sang „The Trooper“?|Iron Maiden|Guns N’ Roses|Black Sabbath|Motörhead
2|Wer sang „Ace of Spades“?|Motörhead|Iron Maiden|Metallica|Guns N’ Roses
2|Wer sang „Paranoid“?|Black Sabbath|Bon Jovi|Iron Maiden|Motörhead
2|Wer sang „Wonderwall“?|Oasis|Coldplay|The Verve|The Cranberries
2|Wer sang „Song 2“?|Blur|The Verve|The Cranberries|Radiohead
2|Wer sang „Creep“?|Radiohead|The Cranberries|Coldplay|The Verve
2|Wer sang „Yellow“?|Coldplay|Oasis|The Verve|Blur
2|Wer sang „Zombie“?|The Cranberries|Oasis|Blur|The Verve
2|Wer sang „Bitter Sweet Symphony“?|The Verve|The Cranberries|Oasis|Coldplay
2|Wer sang „Basket Case“?|Green Day|Foo Fighters|The White Stripes|Red Hot Chili Peppers
2|Wer sang „Californication“?|Red Hot Chili Peppers|Linkin Park|Foo Fighters|The Offspring
2|Wer sang „In the End“?|Linkin Park|Red Hot Chili Peppers|The White Stripes|Foo Fighters
2|Wer sang „Pretty Fly“?|The Offspring|Foo Fighters|Green Day|The White Stripes
2|Wer sang „Everlong“?|Foo Fighters|Red Hot Chili Peppers|Linkin Park|Green Day
2|Wer sang „Seven Nation Army“?|The White Stripes|The Offspring|Foo Fighters|Red Hot Chili Peppers
2|Wer sang „With or Without You“?|U2|Dire Straits|Journey|Boston
2|Wer sang „Every Breath You Take“?|The Police|Dire Straits|Boston|U2
2|Wer sang „Money for Nothing“?|Dire Straits|Toto|Boston|U2
2|Wer sang „Africa“?|Toto|Dire Straits|U2|Journey
2|Wer sang „Don’t Stop Believin’“?|Journey|The Police|U2|Toto
2|Wer sang „More Than a Feeling“?|Boston|U2|The Police|Toto
2|Wer sang „Let’s Dance“?|David Bowie|Billy Idol|Phil Collins|UB40
2|Wer sang „In the Air Tonight“?|Phil Collins|David Bowie|UB40|Billy Idol
2|Wer sang „Careless Whisper“?|George Michael|Phil Collins|Billy Idol|UB40
2|Wer sang „Red Red Wine“?|UB40|Peter Gabriel|Phil Collins|Billy Idol
2|Wer sang „Sledgehammer“?|Peter Gabriel|George Michael|UB40|Billy Idol
2|Wer sang „Rebel Yell“?|Billy Idol|George Michael|David Bowie|UB40
2|Wer sang „No Woman, No Cry“?|Bob Marley|Chuck Berry|Louis Armstrong|Elvis Presley
2|Wer sang „Imagine“?|John Lennon|Louis Armstrong|Elvis Presley|Frank Sinatra
2|Wer sang „My Way“?|Frank Sinatra|Bob Marley|Louis Armstrong|John Lennon
2|Wer sang „Jailhouse Rock“?|Elvis Presley|Bob Marley|John Lennon|Chuck Berry
2|Wer sang „What a Wonderful World“?|Louis Armstrong|Elvis Presley|Bob Marley|Frank Sinatra
2|Wer sang „Johnny B. Goode“?|Chuck Berry|John Lennon|Bob Marley|Frank Sinatra
2|Wer sang „Girls Just Want to Have Fun“?|Cyndi Lauper|Tina Turner|Bonnie Tyler|Whitney Houston
2|Wer sang „Simply the Best“?|Tina Turner|Cher|Bonnie Tyler|Céline Dion
2|Wer sang „I Will Always Love You“ im Film „Bodyguard“?|Whitney Houston|Cyndi Lauper|Tina Turner|Céline Dion
2|Wer sang „My Heart Will Go On“?|Céline Dion|Tina Turner|Bonnie Tyler|Cyndi Lauper
2|Wer sang „Believe“?|Cher|Céline Dion|Tina Turner|Cyndi Lauper
2|Wer sang „Total Eclipse of the Heart“?|Bonnie Tyler|Céline Dion|Whitney Houston|Cyndi Lauper
2|Wer sang „Lose Yourself“?|Eminem|Coolio|Kanye West|50 Cent
2|Wer sang „In da Club“?|50 Cent|Kendrick Lamar|Coolio|Eminem
2|Wer sang „Gangsta’s Paradise“?|Coolio|50 Cent|Kendrick Lamar|Eminem
2|Wer sang „Hotline Bling“?|Drake|Kanye West|Kendrick Lamar|Coolio
2|Wer sang „HUMBLE.“?|Kendrick Lamar|Eminem|Drake|50 Cent
2|Wer sang „Gold Digger“?|Kanye West|Kendrick Lamar|Eminem|50 Cent
2|Wer sang „Uptown Funk“ mit Mark Ronson?|Bruno Mars|Pharrell Williams|OneRepublic|Justin Bieber
2|Wer sang „Blinding Lights“?|The Weeknd|Bruno Mars|Imagine Dragons|Justin Bieber
2|Wer sang „Sorry“?|Justin Bieber|Imagine Dragons|OneRepublic|Bruno Mars
2|Wer sang „Happy“?|Pharrell Williams|Justin Bieber|The Weeknd|Imagine Dragons
2|Wer sang „Counting Stars“?|OneRepublic|Bruno Mars|Pharrell Williams|The Weeknd
2|Wer sang „Radioactive“?|Imagine Dragons|Pharrell Williams|OneRepublic|Bruno Mars
2|Wer sang „Despacito“?|Luis Fonsi|Los del Río|Enrique Iglesias|Ritchie Valens
2|Wer sang „Hips Don’t Lie“?|Shakira|Luis Fonsi|Ritchie Valens|Enrique Iglesias
2|Wer sang „Macarena“?|Los del Río|Enrique Iglesias|Ritchie Valens|Luis Fonsi
2|Wer sang „La Bamba“?|Ritchie Valens|Enrique Iglesias|Luis Fonsi|Los del Río
2|Wer sang „Livin’ la Vida Loca“?|Ricky Martin|Los del Río|Luis Fonsi|Ritchie Valens
2|Wer sang „Bailando“?|Enrique Iglesias|Shakira|Ricky Martin|Luis Fonsi
2|Wer sang „Get Lucky“?|Daft Punk|Eiffel 65|Avicii|Robin Schulz
2|Wer sang „Sonnentanz“?|Klangkarussell|Avicii|Robin Schulz|Daft Punk
2|Wer sang „Around the World (La La La La La)“?|ATC|Robin Schulz|Eiffel 65|Daft Punk
2|Wer sang „Blue (Da Ba Dee)“?|Eiffel 65|Avicii|Daft Punk|ATC
2|Wer sang „Levels“?|Avicii|Daft Punk|Eiffel 65|Klangkarussell
2|Wer sang „Prayer in C“ als Remix?|Robin Schulz|Klangkarussell|Avicii|Daft Punk
2|Wer sang „Wannabe“?|Spice Girls|*NSYNC|Take That|Destiny’s Child
2|Wer sang „Bye Bye Bye“?|*NSYNC|Backstreet Boys|TLC|Spice Girls
2|Wer sang „Back for Good“?|Take That|TLC|Spice Girls|Destiny’s Child
2|Wer sang „No Scrubs“?|TLC|Spice Girls|Destiny’s Child|Take That
2|Wer sang „Say My Name“?|Destiny’s Child|*NSYNC|Take That|Spice Girls
3|Wer sang „Smoke on the Water“?|Deep Purple|Eagles|Fleetwood Mac|The Doors
3|Wer sang „Stairway to Heaven“?|Led Zeppelin|The Doors|The Who|Eagles
3|Wer sang „Hotel California“?|Eagles|The Doors|Deep Purple|Fleetwood Mac
3|Wer sang „Light My Fire“?|The Doors|Deep Purple|Fleetwood Mac|The Who
3|Wer sang „Pinball Wizard“?|The Who|Led Zeppelin|The Doors|Deep Purple
3|Wer sang „Go Your Own Way“?|Fleetwood Mac|Led Zeppelin|The Who|Deep Purple
3|Wer sang „Superstition“?|Stevie Wonder|Earth, Wind & Fire|Aretha Franklin|Kool & the Gang
3|Wer sang „Respect“ in der berühmtesten Version?|Aretha Franklin|Stevie Wonder|Earth, Wind & Fire|Chic
3|Wer sang „September“?|Earth, Wind & Fire|Aretha Franklin|Village People|Chic
3|Wer sang „Le Freak“?|Chic|Stevie Wonder|Village People|Aretha Franklin
3|Wer sang „Y.M.C.A.“?|Village People|Stevie Wonder|Earth, Wind & Fire|Aretha Franklin
3|Wer sang „Celebration“?|Kool & the Gang|Earth, Wind & Fire|Stevie Wonder|Chic
3|Wer sang „Just Can’t Get Enough“?|Depeche Mode|The Human League|Spandau Ballet|Duran Duran
3|Wer sang „Don’t You Want Me“?|The Human League|Duran Duran|Spandau Ballet|Talk Talk
3|Wer sang „Such a Shame“?|Talk Talk|New Order|The Human League|Depeche Mode
3|Wer sang „Girls on Film“?|Duran Duran|Talk Talk|The Human League|Depeche Mode
3|Wer sang „Gold“?|Spandau Ballet|Depeche Mode|The Human League|Duran Duran
3|Wer sang „Blue Monday“?|New Order|Duran Duran|Spandau Ballet|Depeche Mode
1|Wer sang „Bad Guy“?|Billie Eilish|Harry Styles|Miley Cyrus|Dua Lipa
1|Wer sang „As It Was“?|Harry Styles|Miley Cyrus|Dua Lipa|Billie Eilish
1|Wer sang „Flowers“?|Miley Cyrus|Harry Styles|Billie Eilish|Dua Lipa
1|Wer sang „Someone Like You“?|Adele|Billie Eilish|Miley Cyrus|Harry Styles
1|Wer sang „Levitating“?|Dua Lipa|Harry Styles|Billie Eilish|Adele
1|Von wem ist der deutsche Titel „Tage wie diese“?|Die Toten Hosen|Sportfreunde Stiller|Die Ärzte|Tokio Hotel
1|Von wem ist der deutsche Titel „Schrei nach Liebe“?|Die Ärzte|Rammstein|Die Toten Hosen|Sportfreunde Stiller
1|Von wem ist der deutsche Titel „Du hast“?|Rammstein|Sportfreunde Stiller|Tokio Hotel|Die Toten Hosen
1|Von wem ist der deutsche Titel „Ein Kompliment“?|Sportfreunde Stiller|Rammstein|Die Ärzte|Die Toten Hosen
1|Von wem ist der deutsche Titel „Durch den Monsun“?|Tokio Hotel|Rammstein|Die Ärzte|Sportfreunde Stiller
1|Von wem ist der deutsche Titel „Auf uns“?|Andreas Bourani|Revolverheld|Namika|Max Giesinger
1|Von wem ist der deutsche Titel „80 Millionen“?|Max Giesinger|Namika|Revolverheld|Mark Forster
1|Von wem ist der deutsche Titel „Chöre“?|Mark Forster|Namika|Andreas Bourani|Max Giesinger
1|Von wem ist der deutsche Titel „Lieblingsmensch“?|Namika|Mark Forster|Revolverheld|Max Giesinger
1|Von wem ist der deutsche Titel „Ich lass für dich das Licht an“?|Revolverheld|Namika|Mark Forster|Andreas Bourani
1|Von wem ist der deutsche Titel „Sonderzug nach Pankow“?|Udo Lindenberg|Peter Maffay|Marius Müller-Westernhagen|Xavier Naidoo
1|Von wem ist der deutsche Titel „Über sieben Brücken“ in der westdeutschen Version?|Peter Maffay|Udo Lindenberg|Xavier Naidoo|Herbert Grönemeyer
1|Von wem ist der deutsche Titel „Freiheit“?|Marius Müller-Westernhagen|Xavier Naidoo|Udo Lindenberg|Herbert Grönemeyer
1|Von wem ist der deutsche Titel „Mensch“?|Herbert Grönemeyer|Marius Müller-Westernhagen|Udo Lindenberg|Xavier Naidoo
1|Von wem ist der deutsche Titel „Dieser Weg“?|Xavier Naidoo|Udo Lindenberg|Herbert Grönemeyer|Marius Müller-Westernhagen
2|Von wem ist der deutsche Titel „Haus am See“?|Peter Fox|Die Fantastischen Vier|Marteria|Bonez MC
2|Von wem ist der deutsche Titel „Traum“?|Cro|Marteria|Peter Fox|Die Fantastischen Vier
2|Von wem ist der deutsche Titel „MfG“?|Die Fantastischen Vier|Bonez MC|Marteria|Cro
2|Von wem ist der deutsche Titel „Lila Wolken“ mit Yasha und Miss Platnum?|Marteria|Fettes Brot|Cro|Bonez MC
2|Von wem ist der deutsche Titel „Ohne mein Team“ mit RAF Camora?|Bonez MC|Cro|Peter Fox|Die Fantastischen Vier
2|Von wem ist der deutsche Titel „Jein“?|Fettes Brot|Cro|Bonez MC|Marteria
2|Von wem ist der deutsche Titel „Skandal im Sperrbezirk“?|Spider Murphy Gang|Extrabreit|Die Ärzte|Peter Schilling
2|Von wem ist der deutsche Titel „Die Wüste lebt“?|Peter Schilling|Markus|Die Ärzte|Trio
2|Von wem ist der deutsche Titel „Ich will Spaß“?|Markus|Die Ärzte|Peter Schilling|Extrabreit
2|Von wem ist der deutsche Titel „Da Da Da“?|Trio|Spider Murphy Gang|Peter Schilling|Extrabreit
2|Von wem ist der deutsche Titel „Hurra, hurra, die Schule brennt“?|Extrabreit|Peter Schilling|Die Ärzte|Trio
2|Von wem ist der deutsche Titel „Perfekte Welle“?|Juli|Cro|Silbermond|Wir sind Helden
2|Von wem ist der deutsche Titel „Symphonie“?|Silbermond|Wir sind Helden|Cro|Juli
2|Von wem ist der deutsche Titel „Nur ein Wort“?|Wir sind Helden|Sportfreunde Stiller|Cro|Ich + Ich
2|Von wem ist der deutsche Titel „So soll es bleiben“?|Ich + Ich|Cro|Sportfreunde Stiller|Juli
2|Von wem ist der deutsche Titel „Rote Lippen soll man küssen“?|Cliff Richard|Marianne Rosenberg|Drafi Deutscher|Rex Gildo
2|Von wem ist der deutsche Titel „Marmor, Stein und Eisen bricht“?|Drafi Deutscher|Cliff Richard|Tony Marshall|Marianne Rosenberg
2|Von wem ist der deutsche Titel „Er gehört zu mir“?|Marianne Rosenberg|Tony Marshall|Drafi Deutscher|Cliff Richard
2|Von wem ist der deutsche Titel „Fiesta Mexicana“?|Rex Gildo|Marianne Rosenberg|Tony Marshall|Drafi Deutscher
2|Von wem ist der deutsche Titel „Schöne Maid“?|Tony Marshall|Drafi Deutscher|Cliff Richard|Marianne Rosenberg
2|Von wem ist der deutsche Titel „Santa Maria“?|Roland Kaiser|Howard Carpendale|Jürgen Drews|Bata Illic
2|Von wem ist der deutsche Titel „Ein Bett im Kornfeld“?|Jürgen Drews|Howard Carpendale|Chris Roberts|Roland Kaiser
2|Von wem ist der deutsche Titel „Hello Again“?|Howard Carpendale|Bata Illic|Roland Kaiser|Jürgen Drews
2|Von wem ist der deutsche Titel „Michaela“?|Bata Illic|Howard Carpendale|Chris Roberts|Jürgen Drews
2|Von wem ist der deutsche Titel „Du kannst nicht immer 17 sein“?|Chris Roberts|Roland Kaiser|Jürgen Drews|Bata Illic
2|Von wem ist der deutsche Titel „Aber bitte mit Sahne“?|Udo Jürgens|DJ Ötzi|Kerstin Ott|Dschinghis Khan
2|Von wem ist der deutsche Titel „Moskau“?|Dschinghis Khan|DJ Ötzi|Udo Jürgens|Gottlieb Wendehals
2|Von wem ist der deutsche Titel „Polonäse Blankenese“?|Gottlieb Wendehals|Kerstin Ott|DJ Ötzi|Dschinghis Khan
2|Von wem ist der deutsche Titel „Anton aus Tirol“?|DJ Ötzi|Udo Jürgens|Kerstin Ott|Gottlieb Wendehals
2|Von wem ist der deutsche Titel „Die immer lacht“?|Kerstin Ott|Gottlieb Wendehals|Udo Jürgens|Dschinghis Khan
2|Von wem ist der deutsche Titel „Der Kommissar“?|Falco|Fehlfarben|Hubert Kah|Nena
2|Von wem ist der deutsche Titel „Irgendwie, irgendwo, irgendwann“?|Nena|Fehlfarben|Hubert Kah|Falco
2|Von wem ist der deutsche Titel „Eisbär“?|Grauzone|Falco|Hubert Kah|Nena
2|Von wem ist der deutsche Titel „Ein Jahr (Es geht voran)“?|Fehlfarben|Nena|Hubert Kah|Grauzone
2|Von wem ist der deutsche Titel „Sternenhimmel“?|Hubert Kah|Fehlfarben|Nena|Grauzone
2|Von wem ist der deutsche Titel „I Am from Austria“?|Rainhard Fendrich|Seiler und Speer|Erste Allgemeine Verunsicherung|Wolfgang Ambros
2|Von wem ist der deutsche Titel „Fürstenfeld“?|S.T.S.|Erste Allgemeine Verunsicherung|Rainhard Fendrich|Seiler und Speer
2|Von wem ist der deutsche Titel „Ba-Ba-Banküberfall“?|Erste Allgemeine Verunsicherung|Wolfgang Ambros|Rainhard Fendrich|Seiler und Speer
2|Von wem ist der deutsche Titel „Weus’d a Herz hast wia a Bergwerk“?|Wolfgang Ambros|Seiler und Speer|Rainhard Fendrich|S.T.S.
2|Von wem ist der deutsche Titel „Ham kummst“?|Seiler und Speer|Erste Allgemeine Verunsicherung|Rainhard Fendrich|Wolfgang Ambros
2|Von wem ist der deutsche Titel „Leiser“?|Lea|Peter Fox|Nina Chuba|Udo Lindenberg
2|Von wem ist der deutsche Titel „Roller“?|Apache 207|Namika|Udo Lindenberg|Nina Chuba
2|Von wem ist der deutsche Titel „Komet“ mit Apache 207?|Udo Lindenberg|Lea|Nina Chuba|Peter Fox
2|Von wem ist der deutsche Titel „Zukunft Pink“?|Peter Fox|Apache 207|Udo Lindenberg|Lea
2|Von wem ist der deutsche Titel „Wildberry Lillet“?|Nina Chuba|Apache 207|Udo Lindenberg|Peter Fox
3|Von wem ist der deutsche Titel „Warum“?|Tic Tac Toe|Die Fantastischen Vier|Rio Reiser|Echt
3|Von wem ist der deutsche Titel „Du trägst keine Liebe in dir“?|Echt|Die Fantastischen Vier|Fettes Brot|Tic Tac Toe
3|Von wem ist der deutsche Titel „Junimond“?|Rio Reiser|Tic Tac Toe|Die Fantastischen Vier|Echt
2|Wer führte Regie bei „Avatar“?|James Cameron|Steven Spielberg|Peter Jackson|Ridley Scott
2|Wer führte Regie bei „Star Wars“ von 1977?|George Lucas|Steven Spielberg|Peter Jackson|Ridley Scott
2|Wer führte Regie bei „Schindlers Liste“?|Steven Spielberg|George Lucas|Ridley Scott|Peter Jackson
2|Wer führte Regie bei „Der Herr der Ringe“?|Peter Jackson|Steven Spielberg|Ridley Scott|James Cameron
2|Wer führte Regie bei „Gladiator“?|Ridley Scott|Steven Spielberg|Peter Jackson|James Cameron
2|Wer führte Regie bei „Inception“?|Christopher Nolan|Martin Scorsese|Tim Burton|David Fincher
2|Wer führte Regie bei „Kill Bill“?|Quentin Tarantino|David Fincher|Martin Scorsese|Tim Burton
2|Wer führte Regie bei „Fight Club“?|David Fincher|Christopher Nolan|Quentin Tarantino|Martin Scorsese
2|Wer führte Regie bei „The Wolf of Wall Street“?|Martin Scorsese|Christopher Nolan|Tim Burton|Quentin Tarantino
2|Wer führte Regie bei „Edward mit den Scherenhänden“?|Tim Burton|Quentin Tarantino|Christopher Nolan|Martin Scorsese
2|Wer führte Regie bei „Der Schuh des Manitu“?|Michael Herbig|Wolfgang Becker|Bora Dağtekin|Til Schweiger
2|Wer führte Regie bei „Keinohrhasen“?|Til Schweiger|Wolfgang Becker|Tom Tykwer|Michael Herbig
2|Wer führte Regie bei „Fack ju Göhte“?|Bora Dağtekin|Tom Tykwer|Wolfgang Becker|Til Schweiger
2|Wer führte Regie bei „Lola rennt“?|Tom Tykwer|Bora Dağtekin|Wolfgang Becker|Til Schweiger
2|Wer führte Regie bei „Good Bye, Lenin!“?|Wolfgang Becker|Bora Dağtekin|Michael Herbig|Til Schweiger
2|Wer führte Regie bei „Independence Day“?|Roland Emmerich|Volker Schlöndorff|Wolfgang Petersen|Florian Henckel von Donnersmarck
2|Wer führte Regie bei „Der Untergang“?|Oliver Hirschbiegel|Wolfgang Petersen|Volker Schlöndorff|Roland Emmerich
2|Wer führte Regie bei „Die unendliche Geschichte“?|Wolfgang Petersen|Volker Schlöndorff|Roland Emmerich|Florian Henckel von Donnersmarck
2|Wer führte Regie bei „Die Blechtrommel“?|Volker Schlöndorff|Oliver Hirschbiegel|Florian Henckel von Donnersmarck|Roland Emmerich
2|Wer führte Regie bei „Das Leben der Anderen“?|Florian Henckel von Donnersmarck|Wolfgang Petersen|Roland Emmerich|Oliver Hirschbiegel
3|Wer führte Regie bei „Der Pate“?|Francis Ford Coppola|Stanley Kubrick|Roman Polański|Alfred Hitchcock
3|Wer führte Regie bei „Taxi Driver“?|Martin Scorsese|Francis Ford Coppola|Stanley Kubrick|Roman Polański
3|Wer führte Regie bei „Shining“?|Stanley Kubrick|Martin Scorsese|Alfred Hitchcock|Francis Ford Coppola
3|Wer führte Regie bei „Die Vögel“?|Alfred Hitchcock|Roman Polański|Francis Ford Coppola|Stanley Kubrick
3|Wer führte Regie bei „Chinatown“?|Roman Polański|Alfred Hitchcock|Francis Ford Coppola|Martin Scorsese
3|Wer führte Regie bei „Metropolis“?|Fritz Lang|Friedrich Wilhelm Murnau|Orson Welles|Sergei Eisenstein
3|Wer führte Regie bei „Nosferatu“ von 1922?|Friedrich Wilhelm Murnau|Orson Welles|Fritz Lang|Charlie Chaplin
3|Wer führte Regie bei „Panzerkreuzer Potemkin“?|Sergei Eisenstein|Orson Welles|Friedrich Wilhelm Murnau|Charlie Chaplin
3|Wer führte Regie bei „Moderne Zeiten“?|Charlie Chaplin|Sergei Eisenstein|Friedrich Wilhelm Murnau|Orson Welles
3|Wer führte Regie bei „Citizen Kane“?|Orson Welles|Sergei Eisenstein|Fritz Lang|Friedrich Wilhelm Murnau
3|Wer führte Regie bei „Manche mögen’s heiß“?|Billy Wilder|Victor Fleming|Sergio Leone|Michael Curtiz
3|Wer führte Regie bei „Spiel mir das Lied vom Tod“?|Sergio Leone|Victor Fleming|Federico Fellini|Billy Wilder
3|Wer führte Regie bei „Vom Winde verweht“?|Victor Fleming|Sergio Leone|Billy Wilder|Michael Curtiz
3|Wer führte Regie bei „Casablanca“?|Michael Curtiz|Sergio Leone|Victor Fleming|Billy Wilder
3|Wer führte Regie bei „Das süße Leben“?|Federico Fellini|Victor Fleming|Billy Wilder|Sergio Leone
3|Wer führte Regie bei „Alien“?|Ridley Scott|Woody Allen|Robert Zemeckis|Oliver Stone
3|Wer führte Regie bei „Halloween“?|John Carpenter|Robert Zemeckis|Ridley Scott|Woody Allen
3|Wer führte Regie bei „Platoon“?|Oliver Stone|John Carpenter|Woody Allen|David Lynch
3|Wer führte Regie bei „Blue Velvet“?|David Lynch|Oliver Stone|Woody Allen|John Carpenter
3|Wer führte Regie bei „Zurück in die Zukunft“?|Robert Zemeckis|Woody Allen|Ridley Scott|John Carpenter
3|Wer führte Regie bei „Manhattan“?|Woody Allen|David Lynch|Robert Zemeckis|John Carpenter
1|Welcher Star spielte Indiana Jones?|Harrison Ford|Sylvester Stallone|Bruce Willis|Tom Cruise
1|Welcher Star spielte Rocky?|Sylvester Stallone|Harrison Ford|Keanu Reeves|Tom Cruise
1|Welcher Star spielte Neo in „Matrix“?|Keanu Reeves|Sylvester Stallone|Harrison Ford|Tom Cruise
1|Welcher Star spielte John McClane in „Stirb langsam“?|Bruce Willis|Tom Cruise|Sylvester Stallone|Harrison Ford
1|Welcher Star spielte Ethan Hunt in „Mission: Impossible“?|Tom Cruise|Harrison Ford|Bruce Willis|Keanu Reeves
1|Welcher Star spielte Harry Potter?|Daniel Radcliffe|Tobey Maguire|Elijah Wood|Hugh Jackman
1|Welcher Star spielte Frodo in „Der Herr der Ringe“?|Elijah Wood|Tobey Maguire|Josh Hutcherson|Hugh Jackman
1|Welcher Star spielte Spider-Man ab 2002?|Tobey Maguire|Josh Hutcherson|Daniel Radcliffe|Elijah Wood
1|Welcher Star spielte Wolverine?|Hugh Jackman|Josh Hutcherson|Tobey Maguire|Elijah Wood
1|Welcher Star spielte Katniss’ Freund Peeta?|Josh Hutcherson|Elijah Wood|Tobey Maguire|Daniel Radcliffe
2|Welcher Star spielte Hermine Granger?|Emma Watson|Kristen Stewart|Scarlett Johansson|Angelina Jolie
2|Welcher Star spielte Katniss Everdeen?|Jennifer Lawrence|Kristen Stewart|Scarlett Johansson|Emma Watson
2|Welcher Star spielte Bella in „Twilight“?|Kristen Stewart|Scarlett Johansson|Jennifer Lawrence|Angelina Jolie
2|Welcher Star spielte Lara Croft im Kino ab 2001?|Angelina Jolie|Kristen Stewart|Scarlett Johansson|Emma Watson
2|Welcher Star spielte Black Widow?|Scarlett Johansson|Kristen Stewart|Jennifer Lawrence|Angelina Jolie
2|Welcher Star spielte Gandalf?|Ian McKellen|Christopher Lee|Anthony Hopkins|Alan Rickman
2|Welcher Star spielte Dumbledore ab dem dritten Teil?|Michael Gambon|Ian McKellen|Christopher Lee|Alan Rickman
2|Welcher Star spielte Snape?|Alan Rickman|Christopher Lee|Ian McKellen|Michael Gambon
2|Welcher Star spielte Hannibal Lecter in „Das Schweigen der Lämmer“?|Anthony Hopkins|Alan Rickman|Michael Gambon|Ian McKellen
2|Welcher Star spielte Saruman?|Christopher Lee|Michael Gambon|Alan Rickman|Ian McKellen
2|Welcher Star spielte Rose in „Titanic“?|Kate Winslet|Sigourney Weaver|Uma Thurman|Sandra Bullock
2|Welcher Star spielte die Hauptrolle in „Speed“ neben Keanu Reeves?|Sandra Bullock|Kate Winslet|Sigourney Weaver|Uma Thurman
2|Welcher Star spielte Trinity in „Matrix“?|Carrie-Anne Moss|Uma Thurman|Sandra Bullock|Kate Winslet
2|Welcher Star spielte die Braut in „Kill Bill“?|Uma Thurman|Sigourney Weaver|Kate Winslet|Sandra Bullock
2|Welcher Star spielte Ripley in „Alien“?|Sigourney Weaver|Sandra Bullock|Carrie-Anne Moss|Uma Thurman
2|Welcher Star spielte James Bond in „Casino Royale“ (2006)?|Daniel Craig|Pierce Brosnan|Roger Moore|Sean Connery
2|Welcher Star spielte James Bond in „GoldenEye“?|Pierce Brosnan|Sean Connery|Timothy Dalton|Roger Moore
2|Welcher Star spielte James Bond in „Goldfinger“?|Sean Connery|Daniel Craig|Timothy Dalton|Roger Moore
2|Welcher Star spielte James Bond in „Octopussy“?|Roger Moore|Pierce Brosnan|Timothy Dalton|Sean Connery
2|Welcher Star spielte James Bond in „Lizenz zum Töten“?|Timothy Dalton|Pierce Brosnan|Roger Moore|Daniel Craig
2|Welcher Star spielte Winnetou in den Filmen der 1960er?|Pierre Brice|Lex Barker|Terence Hill|Fernandel
2|Welcher Star spielte Old Shatterhand in den Filmen der 1960er?|Lex Barker|Fernandel|Pierre Brice|Terence Hill
2|Welcher Star spielte Don Camillo?|Fernandel|Terence Hill|Pierre Brice|Lex Barker
2|Welcher Star spielte den Cowboy in „Mein Name ist Nobody“?|Terence Hill|Pierre Brice|Fernandel|Lex Barker
2|Welcher Star spielte Mr. Bean?|Rowan Atkinson|Mike Myers|Jim Carrey|Sacha Baron Cohen
2|Welcher Star spielte Ace Ventura?|Jim Carrey|Robin Williams|Mike Myers|Sacha Baron Cohen
2|Welcher Star spielte Austin Powers?|Mike Myers|Jim Carrey|Rowan Atkinson|Sacha Baron Cohen
2|Welcher Star spielte Borat?|Sacha Baron Cohen|Rowan Atkinson|Jim Carrey|Robin Williams
2|Welcher Star spielte Mrs. Doubtfire?|Robin Williams|Jim Carrey|Mike Myers|Rowan Atkinson
2|Welcher Star spielte Dr. House?|Hugh Laurie|Benedict Cumberbatch|Neil Patrick Harris|Matt LeBlanc
2|Welcher Star spielte Sherlock in der BBC-Serie ab 2010?|Benedict Cumberbatch|Hugh Laurie|Neil Patrick Harris|Matt LeBlanc
2|Welcher Star spielte Sheldon in „The Big Bang Theory“?|Jim Parsons|Neil Patrick Harris|Benedict Cumberbatch|Hugh Laurie
2|Welcher Star spielte Barney in „How I Met Your Mother“?|Neil Patrick Harris|Hugh Laurie|Jim Parsons|Matt LeBlanc
2|Welcher Star spielte Joey in „Friends“?|Matt LeBlanc|Neil Patrick Harris|Jim Parsons|Benedict Cumberbatch
3|Welcher Star spielte Vito Corleone in „Der Pate“?|Marlon Brando|Robert De Niro|Al Pacino|Jack Nicholson
3|Welcher Star spielte Travis Bickle in „Taxi Driver“?|Robert De Niro|Jack Nicholson|Humphrey Bogart|Al Pacino
3|Welcher Star spielte Tony Montana in „Scarface“?|Al Pacino|Marlon Brando|Robert De Niro|Jack Nicholson
3|Welcher Star spielte Jack Torrance in „Shining“?|Jack Nicholson|Marlon Brando|Al Pacino|Robert De Niro
3|Welcher Star spielte Rick in „Casablanca“?|Humphrey Bogart|Robert De Niro|Marlon Brando|Jack Nicholson
3|Welcher Star spielte Holly in „Frühstück bei Tiffany“?|Audrey Hepburn|Vivien Leigh|Romy Schneider|Marilyn Monroe
3|Welcher Star spielte Sugar in „Manche mögen’s heiß“?|Marilyn Monroe|Marlene Dietrich|Audrey Hepburn|Vivien Leigh
3|Welcher Star spielte Sissi?|Romy Schneider|Audrey Hepburn|Vivien Leigh|Marlene Dietrich
3|Welcher Star spielte Lola in „Der blaue Engel“?|Marlene Dietrich|Audrey Hepburn|Romy Schneider|Vivien Leigh
3|Welcher Star spielte Scarlett O’Hara?|Vivien Leigh|Marlene Dietrich|Romy Schneider|Audrey Hepburn
1|Wer komponierte „Eine kleine Nachtmusik“?|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Johann Strauss (Sohn)|Richard Wagner
1|Wer komponierte „die „Ode an die Freude“ in der 9. Sinfonie“?|Ludwig van Beethoven|Johann Sebastian Bach|Johann Strauss (Sohn)|Wolfgang Amadeus Mozart
1|Wer komponierte „An der schönen blauen Donau“?|Johann Strauss (Sohn)|Johann Sebastian Bach|Ludwig van Beethoven|Richard Wagner
1|Wer komponierte „die Brandenburgischen Konzerte“?|Johann Sebastian Bach|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Richard Wagner
1|Wer komponierte „Der Ring des Nibelungen“?|Richard Wagner|Johann Strauss (Sohn)|Ludwig van Beethoven|Wolfgang Amadeus Mozart
2|Wer komponierte „Aida“?|Giuseppe Verdi|Vincenzo Bellini|Gaetano Donizetti|Gioachino Rossini
2|Wer komponierte „Tosca“?|Giacomo Puccini|Gioachino Rossini|Gaetano Donizetti|Vincenzo Bellini
2|Wer komponierte „Der Barbier von Sevilla“?|Gioachino Rossini|Giacomo Puccini|Gaetano Donizetti|Giuseppe Verdi
2|Wer komponierte „Norma“?|Vincenzo Bellini|Giuseppe Verdi|Gaetano Donizetti|Gioachino Rossini
2|Wer komponierte „Der Liebestrank“?|Gaetano Donizetti|Giacomo Puccini|Vincenzo Bellini|Giuseppe Verdi
2|Wer komponierte „Der Nussknacker“?|Pjotr Tschaikowski|Igor Strawinsky|Sergei Prokofjew|Modest Mussorgski
2|Wer komponierte „Bilder einer Ausstellung“?|Modest Mussorgski|Pjotr Tschaikowski|Nikolai Rimski-Korsakow|Igor Strawinsky
2|Wer komponierte „Der Hummelflug“?|Nikolai Rimski-Korsakow|Sergei Prokofjew|Modest Mussorgski|Igor Strawinsky
2|Wer komponierte „Der Feuervogel“?|Igor Strawinsky|Modest Mussorgski|Pjotr Tschaikowski|Nikolai Rimski-Korsakow
2|Wer komponierte „Peter und der Wolf“?|Sergei Prokofjew|Pjotr Tschaikowski|Igor Strawinsky|Nikolai Rimski-Korsakow
2|Wer komponierte „Die Moldau“?|Bedřich Smetana|Jean Sibelius|Antonín Dvořák|Maurice Ravel
2|Wer komponierte „die Sinfonie „Aus der Neuen Welt““?|Antonín Dvořák|Maurice Ravel|Jean Sibelius|Edvard Grieg
2|Wer komponierte „Peer Gynt“?|Edvard Grieg|Maurice Ravel|Jean Sibelius|Antonín Dvořák
2|Wer komponierte „Finlandia“?|Jean Sibelius|Antonín Dvořák|Maurice Ravel|Edvard Grieg
2|Wer komponierte „Boléro“?|Maurice Ravel|Jean Sibelius|Antonín Dvořák|Edvard Grieg
3|Wer komponierte „Messias“?|Georg Friedrich Händel|Carl Maria von Weber|Engelbert Humperdinck|Franz Schubert
3|Wer komponierte „Die Schöpfung“?|Joseph Haydn|Engelbert Humperdinck|Franz Schubert|Georg Friedrich Händel
3|Wer komponierte „Der Freischütz“?|Carl Maria von Weber|Georg Friedrich Händel|Engelbert Humperdinck|Joseph Haydn
3|Wer komponierte „Die Winterreise“?|Franz Schubert|Engelbert Humperdinck|Joseph Haydn|Carl Maria von Weber
3|Wer komponierte „Hänsel und Gretel“?|Engelbert Humperdinck|Georg Friedrich Händel|Carl Maria von Weber|Franz Schubert
3|Wer komponierte „Die Fledermaus“?|Johann Strauss (Sohn)|Carl Zeller|Franz Lehár|Carl Millöcker
3|Wer komponierte „Die lustige Witwe“?|Franz Lehár|Jacques Offenbach|Johann Strauss (Sohn)|Carl Zeller
3|Wer komponierte „Orpheus in der Unterwelt“?|Jacques Offenbach|Carl Zeller|Franz Lehár|Johann Strauss (Sohn)
3|Wer komponierte „Der Bettelstudent“?|Carl Millöcker|Franz Lehár|Carl Zeller|Johann Strauss (Sohn)
3|Wer komponierte „Der Vogelhändler“?|Carl Zeller|Carl Millöcker|Johann Strauss (Sohn)|Franz Lehár
3|Wer komponierte „Rhapsody in Blue“?|George Gershwin|Edward Elgar|Leonard Bernstein|Gustav Holst
3|Wer komponierte „West Side Story“?|Leonard Bernstein|Andrew Lloyd Webber|George Gershwin|Edward Elgar
3|Wer komponierte „Das Phantom der Oper“?|Andrew Lloyd Webber|Leonard Bernstein|George Gershwin|Gustav Holst
3|Wer komponierte „Die Planeten“?|Gustav Holst|Edward Elgar|Leonard Bernstein|Andrew Lloyd Webber
3|Wer komponierte „Pomp and Circumstance“?|Edward Elgar|George Gershwin|Andrew Lloyd Webber|Gustav Holst
3|Wer komponierte „La Traviata“?|Giuseppe Verdi|Richard Strauss|Johannes Brahms|Camille Saint-Saëns
3|Wer komponierte „Salome“?|Richard Strauss|Camille Saint-Saëns|Giuseppe Verdi|Claude Debussy
3|Wer komponierte „Clair de Lune“?|Claude Debussy|Franz Liszt|Camille Saint-Saëns|Richard Strauss
3|Wer komponierte „Ungarische Rhapsodien“?|Franz Liszt|Giuseppe Verdi|Camille Saint-Saëns|Claude Debussy
3|Wer komponierte „Ein deutsches Requiem“?|Johannes Brahms|Franz Liszt|Richard Strauss|Camille Saint-Saëns
3|Wer komponierte „Der Karneval der Tiere“?|Camille Saint-Saëns|Richard Strauss|Franz Liszt|Giuseppe Verdi
2|In welcher Band sang oder singt Mick Jagger?|The Rolling Stones|U2|Guns N’ Roses|Coldplay
2|In welcher Band sang oder singt Bono?|U2|Oasis|Guns N’ Roses|The Rolling Stones
2|In welcher Band sang oder singt Chris Martin?|Coldplay|The Rolling Stones|Nirvana|Oasis
2|In welcher Band sang oder singt Kurt Cobain?|Nirvana|U2|Oasis|The Rolling Stones
2|In welcher Band sang oder singt Liam Gallagher?|Oasis|U2|The Rolling Stones|Guns N’ Roses
2|In welcher Band sang oder singt Axl Rose?|Guns N’ Roses|Nirvana|Oasis|Coldplay
2|In welcher Band sang oder singt Till Lindemann?|Rammstein|Silbermond|Tokio Hotel|Scorpions
2|In welcher Band sang oder singt Campino?|Die Toten Hosen|Silbermond|Scorpions|Tokio Hotel
2|In welcher Band sang oder singt Klaus Meine?|Scorpions|Rammstein|Die Toten Hosen|Die Ärzte
2|In welcher Band sang oder singt Bill Kaulitz?|Tokio Hotel|Die Toten Hosen|Scorpions|Silbermond
2|In welcher Band sang oder singt Stefanie Kloß?|Silbermond|Die Ärzte|Tokio Hotel|Die Toten Hosen
2|In welcher Band sang oder singt Farin Urlaub?|Die Ärzte|Rammstein|Scorpions|Die Toten Hosen
2|In welcher Band sang oder singt Robert Plant?|Led Zeppelin|Depeche Mode|Black Sabbath|AC/DC
2|In welcher Band sang oder singt Jim Morrison?|The Doors|AC/DC|The Cure|Led Zeppelin
2|In welcher Band sang oder singt Ozzy Osbourne?|Black Sabbath|The Doors|Depeche Mode|The Cure
2|In welcher Band sang oder singt Robert Smith?|The Cure|The Doors|Led Zeppelin|Depeche Mode
2|In welcher Band sang oder singt Dave Gahan?|Depeche Mode|Led Zeppelin|The Cure|The Doors
2|In welcher Band sang oder singt Brian Johnson?|AC/DC|Depeche Mode|The Cure|Black Sabbath
2|In welcher Band sang oder singt Robbie Williams?|Take That|One Direction|Backstreet Boys|*NSYNC
2|In welcher Band sang oder singt Harry Styles?|One Direction|Backstreet Boys|*NSYNC|Spice Girls
2|In welcher Band sang oder singt Justin Timberlake?|*NSYNC|Spice Girls|Backstreet Boys|Take That
2|In welcher Band sang oder singt Nick Carter?|Backstreet Boys|Spice Girls|Take That|One Direction
2|In welcher Band sang oder singt Victoria Beckham?|Spice Girls|*NSYNC|Take That|Destiny’s Child
2|In welcher Band sang oder singt Beyoncé?|Destiny’s Child|Spice Girls|*NSYNC|One Direction
3|In welcher Band sang oder singt Debbie Harry?|Blondie|Evanescence|The Cranberries|Fleetwood Mac
3|In welcher Band sang oder singt Annie Lennox?|Eurythmics|Evanescence|Fleetwood Mac|The Cranberries
3|In welcher Band sang oder singt Stevie Nicks?|Fleetwood Mac|Eurythmics|No Doubt|Blondie
3|In welcher Band sang oder singt Dolores O’Riordan?|The Cranberries|Evanescence|No Doubt|Eurythmics
3|In welcher Band sang oder singt Gwen Stefani?|No Doubt|Fleetwood Mac|Eurythmics|Blondie
3|In welcher Band sang oder singt Amy Lee?|Evanescence|Fleetwood Mac|Eurythmics|Blondie
3|In welcher Band sang oder singt Anthony Kiedis?|Red Hot Chili Peppers|Linkin Park|Pearl Jam|The Killers
3|In welcher Band sang oder singt Chester Bennington?|Linkin Park|Green Day|Pearl Jam|The Killers
3|In welcher Band sang oder singt Eddie Vedder?|Pearl Jam|The Killers|Radiohead|Green Day
3|In welcher Band sang oder singt Thom Yorke?|Radiohead|Green Day|The Killers|Pearl Jam
3|In welcher Band sang oder singt Brandon Flowers?|The Killers|Radiohead|Red Hot Chili Peppers|Green Day
3|In welcher Band sang oder singt Billie Joe Armstrong?|Green Day|Pearl Jam|The Killers|Linkin Park
2|Aus welchem Land kommt a-ha?|Norwegen|Barbados|Schweden|Australien
2|Aus welchem Land kommt die Band AC/DC?|Australien|Kolumbien|Norwegen|Schweden
2|Aus welchem Land kommt Shakira?|Kolumbien|Kanada|Australien|Schweden
2|Aus welchem Land kommt Céline Dion?|Kanada|Barbados|Kolumbien|Schweden
2|Aus welchem Land kommt Rihanna?|Barbados|Kolumbien|Australien|Norwegen
3|Aus welchem Land kommt Björk?|Island|Dänemark|Niederlande|Frankreich
3|Aus welchem Land kommt DJ Tiësto?|Niederlande|Finnland|Frankreich|Island
3|Aus welchem Land kommt das Duo Daft Punk?|Frankreich|Niederlande|Finnland|Dänemark
3|Aus welchem Land kommt die Band Nightwish?|Finnland|Niederlande|Frankreich|Island
3|Aus welchem Land kommt die Band Volbeat?|Dänemark|Italien|Frankreich|Finnland
3|Aus welchem Land kommt Andrea Bocelli?|Italien|Island|Niederlande|Dänemark
1|In welcher Serie kommt Sheldon Cooper vor?|The Big Bang Theory|Game of Thrones|Breaking Bad|How I Met Your Mother
1|In welcher Serie kommt Jon Schnee vor?|Game of Thrones|Stranger Things|How I Met Your Mother|Breaking Bad
1|In welcher Serie kommt Eleven, genannt Elfi, vor?|Stranger Things|The Big Bang Theory|Breaking Bad|How I Met Your Mother
1|In welcher Serie kommt Jesse Pinkman vor?|Breaking Bad|Game of Thrones|Stranger Things|How I Met Your Mother
1|In welcher Serie kommt Barney Stinson vor?|How I Met Your Mother|Game of Thrones|The Big Bang Theory|Stranger Things
1|In welcher Serie kommt Homer Simpson vor?|Die Simpsons|South Park|Family Guy|SpongeBob Schwammkopf
1|In welcher Serie kommt Eric Cartman vor?|South Park|SpongeBob Schwammkopf|Futurama|Die Simpsons
1|In welcher Serie kommt Peter Griffin vor?|Family Guy|South Park|Futurama|SpongeBob Schwammkopf
1|In welcher Serie kommt Bender vor?|Futurama|South Park|Die Simpsons|SpongeBob Schwammkopf
1|In welcher Serie kommt Patrick Star vor?|SpongeBob Schwammkopf|Die Simpsons|South Park|Futurama
2|In welcher Serie kommt Dr. Meredith Grey vor?|Grey’s Anatomy|Für alle Fälle Stefanie|Scrubs|Emergency Room
2|In welcher Serie kommt Professor Brinkmann vor?|Die Schwarzwaldklinik|Scrubs|Für alle Fälle Stefanie|Emergency Room
2|In welcher Serie kommt Dr. Doug Ross vor?|Emergency Room|Scrubs|Die Schwarzwaldklinik|Grey’s Anatomy
2|In welcher Serie kommt Dr. Kelso vor?|Scrubs|Für alle Fälle Stefanie|Emergency Room|Grey’s Anatomy
2|In welcher Serie kommt Al Bundy vor?|Eine schrecklich nette Familie|Der Prinz von Bel-Air|Hör mal, wer da hämmert|King of Queens
2|In welcher Serie kommt Doug Heffernan vor?|King of Queens|Der Prinz von Bel-Air|Hör mal, wer da hämmert|Alle unter einem Dach
2|In welcher Serie kommt Will Smith als Neffe in Bel-Air vor?|Der Prinz von Bel-Air|Eine schrecklich nette Familie|King of Queens|Alle unter einem Dach
2|In welcher Serie kommt Steve Urkel vor?|Alle unter einem Dach|Eine schrecklich nette Familie|King of Queens|Hör mal, wer da hämmert
2|In welcher Serie kommt Tim Taylor vor?|Hör mal, wer da hämmert|Alle unter einem Dach|King of Queens|Eine schrecklich nette Familie
2|In welcher Serie kommt Captain Kirk vor?|Raumschiff Enterprise|Das A-Team|Akte X|Knight Rider
2|In welcher Serie kommt das Auto K.I.T.T. vor?|Knight Rider|Das A-Team|Akte X|Ein Colt für alle Fälle
2|In welcher Serie kommt Hannibal Smith vor?|Das A-Team|Raumschiff Enterprise|Knight Rider|Akte X
2|In welcher Serie kommt Colt Seavers vor?|Ein Colt für alle Fälle|Das A-Team|Knight Rider|Raumschiff Enterprise
2|In welcher Serie kommt Mulder und Scully vor?|Akte X|Das A-Team|Raumschiff Enterprise|Ein Colt für alle Fälle
2|In welcher Serie kommt Michael Scott vor?|The Office|House of Cards|Die Sopranos|Mad Men
2|In welcher Serie kommt Tony Soprano vor?|Die Sopranos|Peaky Blinders|Mad Men|House of Cards
2|In welcher Serie kommt Frank Underwood vor?|House of Cards|Mad Men|Die Sopranos|The Office
2|In welcher Serie kommt Don Draper vor?|Mad Men|Peaky Blinders|The Walking Dead|House of Cards
2|In welcher Serie kommt Rick Grimes vor?|The Walking Dead|The Office|Mad Men|House of Cards
2|In welcher Serie kommt Thomas Shelby vor?|Peaky Blinders|House of Cards|Mad Men|The Walking Dead
2|In welcher Serie kommt die Familie Beimer vor?|Lindenstraße|Dark|Stromberg|Tatort
2|In welcher Serie kommt Jonas und das Kernkraftwerk Winden vor?|Dark|Stromberg|Babylon Berlin|Tatort
2|In welcher Serie kommt Charlotte Ritter vor?|Babylon Berlin|Dark|Lindenstraße|Stromberg
2|In welcher Serie kommt Schimanski vor?|Tatort|Babylon Berlin|Lindenstraße|Dark
3|In welcher Serie kommt Carrie Bradshaw vor?|Sex and the City|Buffy|Gossip Girl|Gilmore Girls
3|In welcher Serie kommt Lorelai und Rory vor?|Gilmore Girls|Buffy|Sex and the City|Desperate Housewives
3|In welcher Serie kommt Bree Van de Kamp vor?|Desperate Housewives|Buffy|Gossip Girl|Gilmore Girls
3|In welcher Serie kommt Blair Waldorf vor?|Gossip Girl|Buffy|Desperate Housewives|Sex and the City
1|Aus welchem Film stammt die Figur Buzz Lightyear?|Toy Story|Das Dschungelbuch|Findet Nemo|Die Eiskönigin
1|Aus welchem Film stammt die Figur Olaf der Schneemann?|Die Eiskönigin|Das Dschungelbuch|Toy Story|Findet Nemo
1|Aus welchem Film stammt die Figur Mogli?|Das Dschungelbuch|Die Eiskönigin|Findet Nemo|Toy Story
1|Aus welchem Film stammt die Figur Bruce der Hai?|Findet Nemo|Cars|Toy Story|Das Dschungelbuch
1|Aus welchem Film stammt die Figur Lightning McQueen?|Cars|Das Dschungelbuch|Toy Story|Die Eiskönigin
1|Aus welchem Film stammt die Figur Timon und Pumbaa?|Der König der Löwen|Ratatouille|Ich – Einfach unverbesserlich|Shrek
1|Aus welchem Film stammt die Figur der sprechende Esel?|Shrek|Ratatouille|Ich – Einfach unverbesserlich|Ice Age
1|Aus welchem Film stammt die Figur Remy die Ratte?|Ratatouille|Ice Age|Ich – Einfach unverbesserlich|Shrek
1|Aus welchem Film stammt die Figur die Minions?|Ich – Einfach unverbesserlich|Ice Age|Der König der Löwen|Ratatouille
1|Aus welchem Film stammt die Figur das Faultier Sid?|Ice Age|Shrek|Ratatouille|Der König der Löwen
2|Aus welchem Film stammt die Figur Captain Barbossa?|Fluch der Karibik|Zurück in die Zukunft|Ghostbusters|Madagascar
2|Aus welchem Film stammt die Figur Biff Tannen?|Zurück in die Zukunft|Madagascar|Ghostbusters|Dirty Dancing
2|Aus welchem Film stammt die Figur Dr. Peter Venkman?|Ghostbusters|Fluch der Karibik|Zurück in die Zukunft|Madagascar
2|Aus welchem Film stammt die Figur Marty das Zebra?|Madagascar|Zurück in die Zukunft|Dirty Dancing|Fluch der Karibik
2|Aus welchem Film stammt die Figur „Baby“ Houseman?|Dirty Dancing|Zurück in die Zukunft|Madagascar|Ghostbusters
2|Aus welchem Film stammt die Figur der Androide T-800?|Terminator|Avatar|Der Herr der Ringe|Matrix
2|Aus welchem Film stammt die Figur Darth Vader?|Star Wars|Terminator|Matrix|Der Herr der Ringe
2|Aus welchem Film stammt die Figur Morpheus?|Matrix|Der Herr der Ringe|Terminator|Star Wars
2|Aus welchem Film stammt die Figur Jake Sully?|Avatar|Star Wars|Der Herr der Ringe|Terminator
2|Aus welchem Film stammt die Figur Gollum?|Der Herr der Ringe|Star Wars|Matrix|Avatar
2|Aus welchem Film stammt die Figur Danny Zuko?|Grease|Fight Club|Saturday Night Fever|Jurassic Park
2|Aus welchem Film stammt die Figur Tony Manero?|Saturday Night Fever|Grease|Top Gun|Pulp Fiction
2|Aus welchem Film stammt die Figur Maverick?|Top Gun|Saturday Night Fever|Jurassic Park|Fight Club
2|Aus welchem Film stammt die Figur John Hammond?|Jurassic Park|Top Gun|Fight Club|Grease
2|Aus welchem Film stammt die Figur Vincent Vega?|Pulp Fiction|Grease|Jurassic Park|Saturday Night Fever
2|Aus welchem Film stammt die Figur Tyler Durden?|Fight Club|Top Gun|Pulp Fiction|Grease
3|Aus welchem Film stammt die Figur Norman Bates?|Psycho|Titanic|Die üblichen Verdächtigen|Braveheart
3|Aus welchem Film stammt die Figur Rose DeWitt Bukater?|Titanic|Die Verurteilten|Gladiator|Psycho
3|Aus welchem Film stammt die Figur Maximus Decimus Meridius?|Gladiator|Die üblichen Verdächtigen|Braveheart|Titanic
3|Aus welchem Film stammt die Figur Andy Dufresne?|Die Verurteilten|Gladiator|Die üblichen Verdächtigen|Psycho
3|Aus welchem Film stammt die Figur William Wallace?|Braveheart|Gladiator|Titanic|Die Verurteilten
3|Aus welchem Film stammt die Figur Keyser Söze?|Die üblichen Verdächtigen|Titanic|Gladiator|Braveheart
2|Zu welcher Instrumentengruppe gehört die Bratsche?|Streichinstrumente|Holzblasinstrumente|Blechblasinstrumente|Schlaginstrumente
2|Zu welcher Instrumentengruppe gehört die Pauke?|Schlaginstrumente|Blechblasinstrumente|Holzblasinstrumente|Streichinstrumente
2|Zu welcher Instrumentengruppe gehört die Klarinette?|Holzblasinstrumente|Streichinstrumente|Blechblasinstrumente|Schlaginstrumente
2|Zu welcher Instrumentengruppe gehört die Posaune?|Blechblasinstrumente|Streichinstrumente|Schlaginstrumente|Holzblasinstrumente
3|Zu welcher Instrumentengruppe gehört das Saxofon?|Holzblasinstrumente|Blechblasinstrumente|Schlaginstrumente|Streichinstrumente
3|Zu welcher Instrumentengruppe gehört das Horn?|Blechblasinstrumente|Schlaginstrumente|Holzblasinstrumente|Streichinstrumente
3|Zu welcher Instrumentengruppe gehört das Cello?|Streichinstrumente|Schlaginstrumente|Holzblasinstrumente|Blechblasinstrumente
3|Zu welcher Instrumentengruppe gehört das Xylofon?|Schlaginstrumente|Blechblasinstrumente|Holzblasinstrumente|Streichinstrumente
3|Welcher Film gewann 1995 den Oscar als bester Film?|Forrest Gump|Schindlers Liste|Das Schweigen der Lämmer|American Beauty
3|Welcher Film gewann 1994 den Oscar als bester Film?|Schindlers Liste|American Beauty|Der Herr der Ringe – Die Rückkehr des Königs|Forrest Gump
3|Welcher Film gewann 2000 den Oscar als bester Film?|American Beauty|Der Herr der Ringe – Die Rückkehr des Königs|Schindlers Liste|Gladiator
3|Welcher Film gewann 2001 den Oscar als bester Film?|Gladiator|Das Schweigen der Lämmer|Schindlers Liste|Der Herr der Ringe – Die Rückkehr des Königs
3|Welcher Film gewann 2004 den Oscar als bester Film?|Der Herr der Ringe – Die Rückkehr des Königs|Das Schweigen der Lämmer|Forrest Gump|American Beauty
3|Welcher Film gewann 1992 den Oscar als bester Film?|Das Schweigen der Lämmer|American Beauty|Der Herr der Ringe – Die Rückkehr des Königs|Schindlers Liste
3|Welcher Film gewann 2009 den Oscar als bester Film?|Slumdog Millionär|Oppenheimer|The King’s Speech|Parasite
3|Welcher Film gewann 2011 den Oscar als bester Film?|The King’s Speech|The Artist|12 Years a Slave|Parasite
3|Welcher Film gewann 2012 den Oscar als bester Film?|The Artist|Oppenheimer|Parasite|The King’s Speech
3|Welcher Film gewann 2020 den Oscar als bester Film?|Parasite|Oppenheimer|The King’s Speech|12 Years a Slave
3|Welcher Film gewann 2024 den Oscar als bester Film?|Oppenheimer|The Artist|12 Years a Slave|The King’s Speech
3|Welcher Film gewann 2014 den Oscar als bester Film?|12 Years a Slave|Oppenheimer|The Artist|Slumdog Millionär
3|Unter welchem Künstlernamen wurde Farrokh Bulsara bekannt?|Freddie Mercury|Elton John|Bono|Bob Dylan
3|Unter welchem Künstlernamen wurde Reginald Dwight bekannt?|Elton John|Bono|Freddie Mercury|Bob Dylan
3|Unter welchem Künstlernamen wurde Gordon Sumner bekannt?|Sting|Freddie Mercury|Elton John|Bono
3|Unter welchem Künstlernamen wurde Robert Zimmerman bekannt?|Bob Dylan|Freddie Mercury|Elton John|Bono
3|Unter welchem Künstlernamen wurde Paul Hewson bekannt?|Bono|Elton John|Sting|Freddie Mercury
3|Unter welchem Künstlernamen wurde Stefani Germanotta bekannt?|Lady Gaga|Snoop Dogg|Tina Turner|Eminem
3|Unter welchem Künstlernamen wurde Anna Mae Bullock bekannt?|Tina Turner|Lady Gaga|Marilyn Monroe|Snoop Dogg
3|Unter welchem Künstlernamen wurde Norma Jeane Baker bekannt?|Marilyn Monroe|Tina Turner|Lady Gaga|Eminem
3|Unter welchem Künstlernamen wurde Marshall Mathers bekannt?|Eminem|Tina Turner|Marilyn Monroe|Snoop Dogg
3|Unter welchem Künstlernamen wurde Calvin Broadus bekannt?|Snoop Dogg|Tina Turner|Lady Gaga|Eminem
3|Unter welchem Künstlernamen wurde Johann Hölzel bekannt?|Falco|Udo Jürgens|Roland Kaiser|Freddy Quinn
3|Unter welchem Künstlernamen wurde Gerry Friedle bekannt?|DJ Ötzi|Falco|Freddy Quinn|Udo Jürgens
3|Unter welchem Künstlernamen wurde Jürgen Bockelmann bekannt?|Udo Jürgens|Falco|Freddy Quinn|Roland Kaiser
3|Unter welchem Künstlernamen wurde Ronald Keiler bekannt?|Roland Kaiser|Udo Jürgens|Falco|DJ Ötzi
3|Unter welchem Künstlernamen wurde Franz Eugen Helmuth Manfred Nidl bekannt?|Freddy Quinn|Falco|Udo Jürgens|Roland Kaiser
2|In welchem Jahr lief „Titanic“ in den deutschen Kinos an?|1998|2000|2003|1993
2|In welchem Jahr erschien Michael Jacksons Album „Thriller“?|1982|1985|1978|1989
2|In welchem Jahr gewann ABBA mit „Waterloo“ den Grand Prix?|1974|1968|1972|1977
2|In welchem Jahr fand das Woodstock-Festival statt?|1969|1971|1974|1964
2|In welchem Jahr starb Elvis Presley?|1977|1971|1975|1980
2|In welchem Jahr starb Freddie Mercury?|1991|1988|1993|1997
2|In welchem Jahr wurde John Lennon erschossen?|1980|1983|1976|1987
2|In welchem Jahr starb Michael Jackson?|2009|2011|2014|2004
2|In welchem Jahr starb Kurt Cobain?|1994|1997|1990|2001
3|In welchem Jahr startete MTV in den USA?|1981|1978|1983|1987
3|In welchem Jahr kam der erste „Star Wars“-Film in die US-Kinos?|1977|1980|1973|1984
3|In welchem Jahr fand das Live-Aid-Konzert statt?|1985|1982|1987|1991
3|In welchem Jahr lief die erste Folge „Tatort“?|1970|1964|1968|1973
3|In welchem Jahr startete „Wetten, dass..“?|1981|1983|1986|1976
2|Wie heißt die Kneipe, in der Homer Simpson Bier trinkt?|Moe’s Taverne|Central Perk|MacLaren’s|Paddy’s Pub
2|Welche Farbe hat die Pille, die Neo in „Matrix“ nimmt?|Rot|Blau|Grün|Gelb
2|Auf welchem Gleis fährt der Zug nach Hogwarts ab?|9¾|7½|13|10¼
1|Welche Farbe hat das Lichtschwert von Darth Vader?|Rot|Blau|Grün|Lila
2|Welches Auto dient in „Zurück in die Zukunft“ als Zeitmaschine?|DeLorean|Porsche|Ferrari|Mustang
2|Wie heißt die Insel in „King Kong“?|Skull Island|Isla Nublar|Tortuga|Shutter Island
2|Welcher ist der wichtigste Filmpreis der USA?|Oscar|Bambi|Grammy|Emmy
2|Welcher Preis wird in den USA für Musik verliehen?|Grammy|Emmy|Tony|Oscar
2|Welches Tier brüllt im Logo des Filmstudios MGM?|Löwe|Tiger|Bär|Panther
2|Welcher Filmpreis wird auf der Berlinale vergeben?|Goldener Bär|Goldene Palme|Goldener Löwe|Goldenes Lamm
3|Welcher Filmpreis wird in Cannes vergeben?|Goldene Palme|Goldener Bär|Goldener Löwe|Goldene Muschel
3|Welcher Filmpreis wird in Venedig vergeben?|Goldener Löwe|Goldene Palme|Goldener Bär|Silberner Schwan
1|Wie viele Musiker bilden ein Duo?|2|3|4|1
2|Was bedeutet „forte“ in der Musik?|Laut|Leise|Langsam|Schnell
2|Welcher Notenschlüssel steht meist für hohe Töne?|Violinschlüssel|Bassschlüssel|Altschlüssel|Tenorschlüssel
2|Wie viele Linien hat ein Notensystem?|5|4|6|7
3|Wie viele Halbtöne hat eine Oktave?|12|8|7|10
2|Wie viele Schläge hat ein Walzertakt?|3|4|2|6
2|Welcher Tanz kommt aus Argentinien?|Tango|Samba|Walzer|Flamenco
2|Welcher Tanz ist typisch für Andalusien?|Flamenco|Tango|Polka|Foxtrott
2|Wer sind die Moderatoren von „Joko gegen …“ neben Joko Winterscheidt?|Klaas Heufer-Umlauf|Stefan Raab|Elton|Olli Schulz
2|Wer erfand die Show „Schlag den Raab“?|Stefan Raab|Harald Schmidt|Günther Jauch|Oliver Pocher
2|Welcher Komiker spielte den Vagabunden mit Hut und Stock?|Charlie Chaplin|Buster Keaton|Oliver Hardy|Harold Lloyd
2|Wie heißen „Dick und Doof“ richtig?|Laurel und Hardy|Abbott und Costello|Lewis und Martin|Hill und Spencer
2|Welcher Komiker schuf „Pappa ante Portas“?|Loriot|Heinz Erhardt|Otto Waalkes|Karl Valentin
2|Welcher Komiker ist für seine Ottifanten bekannt?|Otto Waalkes|Loriot|Mike Krüger|Dieter Hallervorden
2|Wer spielte die Hauptrolle in den „Eberhofer“-Krimis?|Sebastian Bezzel|Simon Schwarz|Christian Tramitz|Elyas M’Barek
2|Wer spielte den Lehrer Zeki Müller in „Fack ju Göhte“?|Elyas M’Barek|Matthias Schweighöfer|Til Schweiger|Florian David Fitz
2|Welcher Film spielt fast nur in einem U-Boot im Zweiten Weltkrieg?|Das Boot|Titanic|Der Untergang|Poseidon
`;

// ---------- Geschichte ----------
T[2] = `
1|In welchem Jahr fiel die Berliner Mauer?|1989|1985|1990|1991
1|Wer war der erste Bundeskanzler der Bundesrepublik?|Konrad Adenauer|Willy Brandt|Ludwig Erhard|Helmut Schmidt
1|Wer betrat als erster Mensch den Mond?|Neil Armstrong|Buzz Aldrin|Juri Gagarin|Michael Collins
1|In welchem Jahr endete der Zweite Weltkrieg?|1945|1939|1943|1949
1|In welchem Jahr begann der Erste Weltkrieg?|1914|1912|1916|1918
1|Welcher Seefahrer erreichte 1492 Amerika?|Christoph Kolumbus|Vasco da Gama|Ferdinand Magellan|James Cook
1|Welches Volk baute die Pyramiden von Gizeh?|Ägypter|Römer|Griechen|Perser
1|Wer war der erste Präsident der USA?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
1|Welcher Kaiser krönte sich 1804 in Paris?|Napoleon|Karl der Große|Ludwig XIV.|Wilhelm II.
1|Wie hieß der ostdeutsche Staat bis 1990?|DDR|BRD|UdSSR|ČSSR
1|Welches Schiff sank 1912 nach dem Zusammenstoß mit einem Eisberg?|Titanic|Lusitania|Bismarck|Gustloff
1|Wer erfand in Mainz den Buchdruck mit beweglichen Lettern?|Johannes Gutenberg|Martin Luther|Albrecht Dürer|Leonardo da Vinci
1|Womit löste Martin Luther 1517 die Reformation aus?|95 Thesen|Zehn Geboten|Einer Bibel|Einem Lied
1|Wie hieß die ägyptische Königin, die Caesar und Marcus Antonius liebte?|Kleopatra|Nofretete|Hatschepsut|Isis
1|In welchem Jahr wurde der Euro als Bargeld eingeführt?|2002|1999|2000|2004
1|Welcher US-Präsident wurde 1963 in Dallas erschossen?|John F. Kennedy|Abraham Lincoln|Richard Nixon|Ronald Reagan
1|Wie heißt der Wassergürtel rund um viele Burgen?|Burggraben|Zugbrücke|Zinne|Bergfried
1|Welche Kämpfer traten im Kolosseum auf?|Gladiatoren|Samurai|Ritter|Musketiere
1|Wer war der langjährige „Kanzler der Einheit“?|Helmut Kohl|Willy Brandt|Gerhard Schröder|Helmut Schmidt
1|Woher kamen die Wikinger?|Skandinavien|Italien|Russland|Spanien
2|In welchem Jahr wurde Deutschland wiedervereinigt?|1990|1989|1991|1992
2|In welcher Stadt wurde 1949 das Grundgesetz verkündet?|Bonn|Berlin|Frankfurt|München
2|Wie lange dauerte der Krieg, der 1648 mit dem Westfälischen Frieden endete?|30 Jahre|7 Jahre|100 Jahre|12 Jahre
2|Welcher König wurde der „Sonnenkönig“ genannt?|Ludwig XIV.|Ludwig XVI.|Heinrich VIII.|Friedrich II.
2|Welcher englische König hatte sechs Ehefrauen?|Heinrich VIII.|Richard Löwenherz|Karl I.|Georg III.
2|In welchem Jahr begann die Französische Revolution?|1789|1776|1804|1815
2|Wo erlitt Napoleon 1815 seine endgültige Niederlage?|Waterloo|Leipzig|Austerlitz|Trafalgar
2|Wer wurde im Jahr 800 in Rom zum Kaiser gekrönt?|Karl der Große|Otto der Große|Friedrich Barbarossa|Chlodwig
2|Wer war der erste Mensch im Weltall?|Juri Gagarin|Neil Armstrong|John Glenn|Alan Shepard
2|Wer führte Indien gewaltlos in die Unabhängigkeit?|Mahatma Gandhi|Nelson Mandela|Indira Gandhi|Dalai Lama
2|Welcher Politiker war der „Eiserne Kanzler“?|Otto von Bismarck|Paul von Hindenburg|Gustav Stresemann|Friedrich Ebert
2|Wer war von 1969 bis 1974 Bundeskanzler?|Willy Brandt|Ludwig Erhard|Kurt Georg Kiesinger|Helmut Schmidt
2|In welchem Jahr wurde die Berliner Mauer gebaut?|1961|1949|1953|1968
2|Welches Unglück geschah 1986 in der Sowjetunion?|Reaktorunfall in Tschernobyl|Absturz der Hindenburg|Untergang der Kursk|Challenger-Explosion
2|Welche Stadt wurde im Jahr 79 vom Vesuv verschüttet?|Pompeji|Karthago|Troja|Syrakus
2|Wie nannte man die Handelsgemeinschaft norddeutscher Kaufleute im Mittelalter?|Hanse|Zunft|Gilde|Zollverein
2|Wer war 27 Jahre in Haft und wurde dann Präsident Südafrikas?|Nelson Mandela|Desmond Tutu|Kofi Annan|Robert Mugabe
2|Wie hieß die Geheimpolizei der DDR im Volksmund?|Stasi|Gestapo|KGB|Vopo
2|Welches Volk belagerte 1683 Wien?|Osmanen|Hunnen|Mongolen|Schweden
2|Wer war Königin von Großbritannien von 1952 bis 2022?|Elisabeth II.|Victoria|Anne|Maria II.
2|Welcher Bau sollte China vor Angriffen aus dem Norden schützen?|Chinesische Mauer|Verbotene Stadt|Kaiserkanal|Terrakotta-Armee
2|Wie hieß die deutsche Republik von 1918 bis 1933?|Weimarer Republik|Bonner Republik|Deutscher Bund|Norddeutscher Bund
2|Welche Krankheit nannte man im Mittelalter den „Schwarzen Tod“?|Pest|Pocken|Cholera|Lepra
2|Wer überquerte mit Elefanten die Alpen?|Hannibal|Alexander der Große|Caesar|Spartacus
2|Welcher Feldherr sagte „Ich kam, sah und siegte“?|Julius Caesar|Augustus|Hannibal|Nero
2|Welcher US-Präsident sagte 1963 „Ich bin ein Berliner“?|John F. Kennedy|Ronald Reagan|Dwight D. Eisenhower|Richard Nixon
2|Welcher Staat verkaufte 1867 Alaska an die USA?|Russland|Kanada|Großbritannien|Frankreich
2|Wer schickte die Mondmission Apollo 11 ins All?|NASA|ESA|Roskosmos|DLR
2|Welches Land gehörte im Zweiten Weltkrieg zu den Alliierten?|Großbritannien|Japan|Ungarn|Bulgarien
2|Wie heißt der Tag, an dem die Alliierten 1944 in der Normandie landeten?|D-Day|VE-Day|Black Friday|Tag X
2|Womit begann am 1. September 1939 der Zweite Weltkrieg?|Überfall auf Polen|Überfall auf Frankreich|Angriff auf Pearl Harbor|Anschluss Österreichs
2|Wer war letzter Staatspräsident der Sowjetunion?|Michail Gorbatschow|Boris Jelzin|Leonid Breschnew|Nikita Chruschtschow
2|Welche Frau war die erste Bundeskanzlerin?|Angela Merkel|Rita Süssmuth|Hannelore Kraft|Ursula von der Leyen
2|Womit wurde Westberlin 1948/49 versorgt?|Luftbrücke|Eisenbahn|Schiffen|Lkw-Kolonnen
2|Wie viele Jahre stand die Berliner Mauer ungefähr?|28|18|35|44
2|Wer meldete 1886 seinen „Motorwagen“ zum Patent an?|Carl Benz|Henry Ford|Rudolf Diesel|Ferdinand Porsche
2|Womit bezahlte man in Deutschland direkt vor dem Euro?|D-Mark|Reichsmark|Taler|Gulden
2|Welche Stadt war im Mittelalter für die Goldene Bulle und später für Reichsparteitage bekannt?|Nürnberg|Würzburg|Augsburg|Regensburg
2|Wer rettete der Sage nach Rothenburg ob der Tauber mit dem „Meistertrunk“?|Altbürgermeister Nusch|Götz von Berlichingen|Florian Geyer|Tilman Riemenschneider
3|In welchem Krieg spielt die Sage vom Rothenburger Meistertrunk?|Dreißigjähriger Krieg|Bauernkrieg|Siebenjähriger Krieg|Napoleonische Kriege
3|In welchem Jahr endete das Weströmische Reich nach üblicher Zählung?|476|312|800|1066
3|Welche Schlacht fand 1066 statt?|Schlacht bei Hastings|Schlacht bei Azincourt|Schlacht im Teutoburger Wald|Schlacht bei Tannenberg
3|Wer besiegte die Römer in der Varusschlacht?|Arminius|Attila|Vercingetorix|Marbod
3|In welchem Jahr war die Varusschlacht?|9 nach Christus|44 vor Christus|79 nach Christus|313 nach Christus
3|Wer war der erste Reichspräsident der Weimarer Republik?|Friedrich Ebert|Paul von Hindenburg|Philipp Scheidemann|Gustav Stresemann
3|In welchem Jahr wurde das Deutsche Reich gegründet?|1871|1848|1866|1888
3|In welchem Schloss wurde Wilhelm I. 1871 zum Kaiser ausgerufen?|Versailles|Sanssouci|Charlottenburg|Hohenzollern
3|Wo tagte 1848 das erste gesamtdeutsche Parlament?|Paulskirche in Frankfurt|Reichstag in Berlin|Hambacher Schloss|Kölner Dom
3|Welcher Vertrag beendete 1919 den Krieg mit Deutschland?|Versailler Vertrag|Vertrag von Locarno|Vertrag von Rapallo|Wiener Vertrag
3|Wer war der Anführer der Hunnen im 5. Jahrhundert?|Attila|Dschingis Khan|Alarich|Theoderich
3|Welcher Herrscher gründete das Mongolische Reich?|Dschingis Khan|Kublai Khan|Tamerlan|Attila
3|Wie hieß die Frau von Ludwig XVI.?|Marie-Antoinette|Joséphine|Katharina de Medici|Madame Pompadour
3|Welches Dokument unterschrieb der englische König Johann 1215?|Magna Carta|Bill of Rights|Goldene Bulle|Edikt von Nantes
3|In welchem Jahr wurde die Unabhängigkeitserklärung der USA beschlossen?|1776|1765|1789|1812
3|Welches Bauwerk stand laut Legende in Alexandria und zählte zu den Weltwundern?|Leuchtturm|Koloss|Hängende Gärten|Mausoleum
3|Wer war der Nachfolger von John F. Kennedy?|Lyndon B. Johnson|Richard Nixon|Gerald Ford|Dwight D. Eisenhower
3|Welcher Skandal führte 1974 zum Rücktritt von Richard Nixon?|Watergate|Iran-Contra|Lockheed|Whitewater
3|Welcher Kanzler folgte auf Willy Brandt?|Helmut Schmidt|Helmut Kohl|Walter Scheel|Ludwig Erhard
3|Wer war der erste Bundespräsident?|Theodor Heuss|Heinrich Lübke|Gustav Heinemann|Konrad Adenauer
3|In welchem Jahr traten die USA in den Zweiten Weltkrieg ein?|1941|1939|1942|1944
3|Wie hieß das Schiff, mit dem die Pilgerväter 1620 nach Amerika segelten?|Mayflower|Santa Maria|Beagle|Endeavour
3|Welcher Europäer umsegelte 1488 als Erster das Kap der Guten Hoffnung?|Bartolomeu Dias|Vasco da Gama|Francis Drake|Amerigo Vespucci
3|Welche Königin regierte England zur Zeit Shakespeares bis 1603?|Elisabeth I.|Victoria|Maria Stuart|Anne
3|Welcher Aufstand fand am 17. Juni 1953 statt?|Volksaufstand in der DDR|Ungarischer Volksaufstand|Prager Frühling|Warschauer Aufstand
3|Welches Reich regierte der Sultan Süleyman der Prächtige?|Osmanisches Reich|Persisches Reich|Mogulreich|Byzantinisches Reich
3|Wer entdeckte 1922 das Grab des Tutanchamun?|Howard Carter|Heinrich Schliemann|Arthur Evans|Robert Koldewey
3|Wer begann um 1870 mit den Ausgrabungen von Troja?|Heinrich Schliemann|Howard Carter|Robert Koldewey|Johann Winckelmann
2|Welche Gewaltherrschaft endete in Deutschland am 8. Mai 1945?|Nationalsozialismus|Kaiserreich|DDR|Weimarer Republik
2|Wer schrieb ein Tagebuch im Amsterdamer Versteck?|Anne Frank|Sophie Scholl|Edith Stein|Astrid Lindgren
2|Wie hieß die Widerstandsgruppe der Geschwister Scholl?|Weiße Rose|Rote Kapelle|Edelweißpiraten|Kreisauer Kreis
2|Wer verübte das Attentat vom 20. Juli 1944 auf Hitler?|Claus von Stauffenberg|Georg Elser|Erwin Rommel|Ludwig Beck
2|Zu welchem Jahrhundert gehört das Jahr 1750?|18. Jahrhundert|17. Jahrhundert|16. Jahrhundert|19. Jahrhundert
1|Welche Religion hatten die alten Römer vor dem Christentum?|Glaube an viele Götter|Buddhismus|Islam|Hinduismus
1|Welche Waffe war typisch für Ritter?|Schwert|Muskete|Bumerang|Blasrohr
2|Welches Tier führte in der Sage zum Fall Trojas?|Pferd aus Holz|Goldener Löwe|Weißer Stier|Schwarze Schlange
1|Wie hieß der letzte deutsche Kaiser?|Wilhelm II.|Friedrich III.|Franz Joseph I.|Ludwig II.
1|Welcher bayerische König ließ Neuschwanstein bauen?|Ludwig II.|Maximilian I.|Ludwig I.|Otto I.
2|Was wurde am 9. November 1918 in Berlin ausgerufen?|Die Republik|Das Kaiserreich|Der Krieg|Die Monarchie
2|Wie hieß der erste künstliche Satellit im All von 1957?|Sputnik|Apollo|Wostok|Explorer
1|Welches Volk hatte Legionen und baute den Limes?|Römer|Kelten|Wikinger|Griechen
1|In welchem Jahr begann der Zweite Weltkrieg?|1939|1941|1944|1934
1|In welchem Jahr endete der Erste Weltkrieg?|1918|1915|1920|1924
1|In welchem Jahr betrat der erste Mensch den Mond?|1969|1972|1965|1976
1|In welchem Jahr sank die Titanic?|1912|1915|1908|1919
2|In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?|1949|1952|1945|1956
2|In welchem Jahr wurde Angela Merkel Kanzlerin?|2005|1997|2001|2004
2|In welchem Jahr wurde Helmut Kohl Kanzler?|1982|1979|1984|1988
2|In welchem Jahr explodierte das Atomkraftwerk in Tschernobyl?|1986|1980|1984|1989
2|In welchem Jahr geschahen die Anschläge vom 11. September in New York?|2001|1993|1997|2000
2|In welchem Jahr wurde Nelson Mandela Präsident Südafrikas?|1994|1991|1996|2000
2|In welchem Jahr zerfiel die Sowjetunion endgültig?|1991|1983|1987|1990
2|In welchem Jahr wurde John F. Kennedy ermordet?|1963|1966|1959|1970
2|In welchem Jahr kamen die Nationalsozialisten in Deutschland an die Macht?|1933|1936|1929|1940
2|In welchem Jahr wurde der Reichstag von Christo verhüllt?|1995|1987|1991|1994
2|In welchem Jahr wurde die Fußball-Nationalelf im „Wunder von Bern“ Weltmeister?|1954|1951|1956|1960
2|In welchem Jahr endete die Berliner Luftbrücke?|1949|1951|1954|1944
2|In welchem Jahr flog Juri Gagarin als erster Mensch ins All?|1961|1955|1959|1964
2|In welchem Jahr explodierte die Raumfähre Challenger?|1986|1989|1982|1993
2|In welchem Jahr startete der Satellit Sputnik?|1957|1959|1962|1952
2|In welchem Jahr ereignete sich die Reaktorkatastrophe von Fukushima?|2011|2008|2013|2017
2|In welchem Jahr wurde Barack Obama zum ersten Mal zum US-Präsidenten gewählt?|2008|2010|2013|2003
2|In welchem Jahr starb Prinzessin Diana?|1997|1991|1995|2000
2|In welchem Jahr starb Königin Elisabeth II.?|2022|2014|2018|2021
2|In welchem Jahr heirateten Prinz Charles und Diana?|1981|1973|1977|1980
2|In welchem Jahr erhielten Frauen in Deutschland das Wahlrecht?|1918|1920|1923|1913
2|In welchem Jahr kam es zur Hyperinflation in Deutschland?|1923|1914|1919|1928
2|In welchem Jahr begann an der Wall Street der große Börsenkrach?|1929|1931|1934|1924
2|In welchem Jahr fand die Währungsreform mit der D-Mark statt?|1948|1950|1953|1943
3|In welchem Jahr wurde Mahatma Gandhi ermordet?|1948|1942|1946|1951
3|In welchem Jahr begann der Koreakrieg?|1950|1947|1952|1956
3|In welchem Jahr begann die Kubakrise?|1962|1959|1964|1968
3|In welchem Jahr schlugen Truppen den Prager Frühling nieder?|1968|1971|1964|1975
3|In welchem Jahr kam es zum Volksaufstand in Ungarn?|1956|1958|1961|1951
3|In welchem Jahr trat Willy Brandt als Kanzler zurück?|1974|1977|1970|1981
3|In welchem Jahr kniete Willy Brandt in Warschau?|1970|1967|1972|1976
3|In welchem Jahr war das Olympia-Attentat in München?|1972|1964|1968|1971
3|In welchem Jahr war der „Deutsche Herbst“ der RAF?|1977|1979|1982|1972
3|In welchem Jahr wurde Solidarność in Polen gegründet?|1980|1974|1978|1983
3|In welchem Jahr erhielt Willy Brandt den Friedensnobelpreis?|1971|1973|1976|1966
3|In welchem Jahr endete der Vietnamkrieg mit dem Fall Saigons?|1975|1967|1971|1974
3|In welchem Jahr kam es im Iran zur Islamischen Revolution?|1979|1976|1981|1985
3|In welchem Jahr begann der Falklandkrieg?|1982|1985|1978|1989
3|In welchem Jahr begann der Golfkrieg um Kuwait mit dem Einmarsch des Irak?|1990|1987|1992|1996
3|In welchem Jahr wurde die NATO gegründet?|1949|1940|1945|1954
3|In welchem Jahr wurden die Römischen Verträge unterzeichnet?|1957|1949|1953|1956
3|In welchem Jahr trat die Bundesrepublik der NATO bei?|1955|1947|1951|1954
3|In welchem Jahr wurden die Vereinten Nationen gegründet?|1945|1948|1941|1952
3|In welchem Jahr trat Großbritannien aus der EU aus?|2020|2022|2014|2015
3|In welchem Jahr öffnete der Panamakanal?|1914|1908|1912|1917
3|In welchem Jahr wurde der Suezkanal eröffnet?|1869|1863|1873|1881
3|In welchem Jahr fuhr die erste Eisenbahn von Nürnberg nach Fürth?|1835|1839|1845|1825
3|In welchem Jahr wurde der Eiffelturm fertig?|1889|1895|1881|1903
3|In welchem Jahr wurde das Empire State Building eröffnet?|1931|1922|1927|1936
3|In welchem Jahr krönte sich Napoleon zum Kaiser?|1804|1786|1796|1814
3|In welchem Jahr war die Völkerschlacht bei Leipzig?|1813|1795|1805|1823
3|In welchem Jahr endete der Wiener Kongress?|1815|1821|1807|1829
3|In welchem Jahr begann die Märzrevolution in Deutschland?|1848|1830|1840|1858
3|In welchem Jahr wurde Ludwig XVI. hingerichtet?|1793|1787|1797|1805
3|In welchem Jahr begann der Dreißigjährige Krieg?|1618|1630|1648|1588
3|In welchem Jahr endete der Dreißigjährige Krieg?|1648|1666|1624|1690
3|In welchem Jahr begann der Deutsche Bauernkrieg?|1524|1470|1500|1554
3|In welchem Jahr erreichte Vasco da Gama Indien?|1498|1444|1474|1528
3|In welchem Jahr wurde Konstantinopel von den Osmanen erobert?|1453|1417|1441|1471
3|In welchem Jahr wurde Karl der Große zum Kaiser gekrönt?|800|665|740|875
3|In welchem Jahr war der Gang nach Canossa?|1077|1059|1089|1113
3|In welchem Jahr eroberten die Kreuzfahrer Jerusalem im ersten Kreuzzug?|1099|1117|1075|1141
3|In welchem Jahr starb Friedrich Barbarossa?|1190|1172|1202|1226
3|In welchem Jahr kam Marco Polo in Venedig zur Welt?|1254|1272|1230|1296
3|In welchem Jahr wurde Abraham Lincoln erschossen?|1865|1853|1861|1871
3|In welchem Jahr begann der Amerikanische Bürgerkrieg?|1861|1843|1853|1871
3|In welchem Jahr war der große Brand von London?|1666|1684|1642|1708
3|In welchem Jahr bebte in Lissabon die Erde besonders schwer?|1755|1759|1765|1745
3|In welchem Jahr siegte die Oktoberrevolution in Russland?|1917|1914|1919|1923
2|In welchem Jahr wurde das Rauchen in Bayerns Gaststätten per Volksentscheid verboten?|2010|2013|2006|2017
2|In welchem Jahr fand die EXPO in Hannover statt?|2000|2002|2005|1995
2|In welchem Jahr fand die Fußball-WM als „Sommermärchen“ in Deutschland statt?|2006|2009|2002|2013
2|In welchem Jahr wurde der Bundestag wieder nach Berlin verlegt?|1999|2002|1995|2006
2|In welchem Jahr kam das erste iPhone auf den Markt?|2007|2010|2003|2014
2|In welchem Jahr ging Facebook online?|2004|2001|2006|2010
2|In welchem Jahr wurde Google gegründet?|1998|1992|1996|2001
2|In welchem Jahr ging YouTube online?|2005|1999|2003|2008
2|In welchem Jahr erschien Windows 95?|1995|1992|1997|2001
1|Wer war der erste Mensch auf dem Mond?|Neil Armstrong|Juri Gagarin|Buzz Aldrin|Sigmund Jähn
1|Wer war der erste Mensch im All?|Juri Gagarin|Sigmund Jähn|Buzz Aldrin|Neil Armstrong
1|Wer war der zweite Mensch auf dem Mond?|Buzz Aldrin|Sigmund Jähn|Juri Gagarin|Neil Armstrong
1|Wer war der erste Deutsche im All?|Sigmund Jähn|Juri Gagarin|Buzz Aldrin|Neil Armstrong
2|Wer war der erste Westdeutsche im All?|Ulf Merbold|Walentina Tereschkowa|Michael Collins|John Glenn
2|Wer war die erste Frau im All?|Walentina Tereschkowa|Ulf Merbold|Michael Collins|John Glenn
2|Wer war der dritte Astronaut bei Apollo 11?|Michael Collins|Ulf Merbold|John Glenn|Walentina Tereschkowa
2|Wer war der erste US-Amerikaner in einer Erdumlaufbahn?|John Glenn|Walentina Tereschkowa|Ulf Merbold|Michael Collins
2|Wer war der Anführer des Sklavenaufstands gegen Rom?|Spartacus|Augustus|Brutus|Nero
2|Wer war der erste römische Kaiser?|Augustus|Spartacus|Brutus|Nero
2|Wer war der Kaiser beim Brand Roms im Jahr 64?|Nero|Spartacus|Augustus|Brutus
2|Wer war der Erbauer des Grenzwalls in Nordengland?|Hadrian|Brutus|Spartacus|Nero
2|Wer war der Mörder Caesars, „Auch du, …“?|Brutus|Hadrian|Nero|Augustus
2|Wer war der makedonische König, der bis Indien zog?|Alexander der Große|Xerxes|Sokrates|Aristoteles
2|Wer war der Philosoph, der den Schierlingsbecher trank?|Sokrates|Alexander der Große|Aristoteles|Xerxes
2|Wer war der Lehrer Alexanders des Großen?|Aristoteles|Xerxes|Sokrates|Alexander der Große
2|Wer war der König der Perser bei Salamis?|Xerxes|Aristoteles|Alexander der Große|Sokrates
2|Wer war der böhmische Reformator, der 1415 verbrannt wurde?|Jan Hus|Philipp Melanchthon|Ulrich Zwingli|Johannes Calvin
2|Wer war der Reformator in Zürich?|Ulrich Zwingli|Jan Hus|Johannes Calvin|Philipp Melanchthon
2|Wer war der Reformator in Genf?|Johannes Calvin|Jan Hus|Ulrich Zwingli|Philipp Melanchthon
2|Wer war der Mitstreiter Luthers in Wittenberg?|Philipp Melanchthon|Ulrich Zwingli|Jan Hus|Johannes Calvin
2|Wer war die Nationalheldin Frankreichs, die 1431 verbrannt wurde?|Jeanne d’Arc|Elisabeth|Maria Theresia|Katharina die Große
2|Wer war die russische Zarin aus Zerbst?|Katharina die Große|Elisabeth|Jeanne d’Arc|Maria Theresia
2|Wer war die österreichische Kaiserin, die „Sisi“ hieß?|Elisabeth|Jeanne d’Arc|Maria Theresia|Katharina die Große
2|Wer war die Mutter von Marie-Antoinette?|Maria Theresia|Jeanne d’Arc|Katharina die Große|Elisabeth
2|Wer war der „Alte Fritz“?|Friedrich der Große|Friedrich Wilhelm I.|Ludwig II. von Bayern|Friedrich III.
2|Wer war der „Soldatenkönig“?|Friedrich Wilhelm I.|Ludwig II. von Bayern|Friedrich der Große|Friedrich III.
2|Wer war der Kaiser im „Dreikaiserjahr“ mit nur 99 Tagen?|Friedrich III.|Friedrich der Große|Friedrich Wilhelm I.|Ludwig II. von Bayern
2|Wer war der „Märchenkönig“?|Ludwig II. von Bayern|Friedrich III.|Friedrich Wilhelm I.|Friedrich der Große
2|Wer war der britische Premierminister im Zweiten Weltkrieg?|Winston Churchill|Josef Stalin|Charles de Gaulle|Benito Mussolini
2|Wer war der US-Präsident beim Kriegseintritt 1941?|Franklin D. Roosevelt|Winston Churchill|Charles de Gaulle|Benito Mussolini
2|Wer war der sowjetische Diktator im Zweiten Weltkrieg?|Josef Stalin|Franklin D. Roosevelt|Winston Churchill|Charles de Gaulle
2|Wer war der Anführer des Freien Frankreich?|Charles de Gaulle|Benito Mussolini|Franklin D. Roosevelt|Josef Stalin
2|Wer war der faschistische Diktator Italiens?|Benito Mussolini|Charles de Gaulle|Franklin D. Roosevelt|Josef Stalin
2|Wer war der Führer der Oktoberrevolution?|Wladimir Lenin|Peter der Große|Nikolaus II.|Iwan IV.
2|Wer war der letzte Zar Russlands?|Nikolaus II.|Peter der Große|Iwan IV.|Wladimir Lenin
2|Wer war der Zar mit dem Beinamen „der Schreckliche“?|Iwan IV.|Peter der Große|Nikolaus II.|Wladimir Lenin
2|Wer war der Führer der Kubanischen Revolution?|Fidel Castro|Mao Zedong|Ho Chi Minh|Che Guevara
2|Wer war der argentinische Arzt und Revolutionär auf vielen T-Shirts?|Che Guevara|Fidel Castro|Mao Zedong|Ho Chi Minh
2|Wer war der Gründer der Volksrepublik China?|Mao Zedong|Ho Chi Minh|Che Guevara|Fidel Castro
2|Wer war der Führer Nordvietnams, nach dem Saigon heißt?|Ho Chi Minh|Che Guevara|Mao Zedong|Fidel Castro
2|Wer war der Bürgerrechtler mit der Rede „I have a dream“?|Martin Luther King|Rosa Parks|Malcolm X|Abraham Lincoln
2|Wer war die Frau, die ihren Busplatz in Montgomery nicht aufgab?|Rosa Parks|Martin Luther King|Abraham Lincoln|Malcolm X
2|Wer war der US-Präsident im Bürgerkrieg?|Abraham Lincoln|Rosa Parks|Malcolm X|Martin Luther King
2|Wer war der Bürgerrechtler der Black Muslims?|Malcolm X|Rosa Parks|Abraham Lincoln|Martin Luther King
3|Wer war der Gründer der SPD-Vorläuferpartei ADAV?|Ferdinand Lassalle|Philipp Scheidemann|Rosa Luxemburg|Gustav Stresemann
3|Wer war die Mitgründerin der KPD, ermordet 1919?|Rosa Luxemburg|Ferdinand Lassalle|Philipp Scheidemann|Gustav Stresemann
3|Wer war der Mann, der am 9. November 1918 die Republik ausrief?|Philipp Scheidemann|Rosa Luxemburg|Ferdinand Lassalle|Gustav Stresemann
3|Wer war der Außenminister mit Friedensnobelpreis 1926?|Gustav Stresemann|Philipp Scheidemann|Rosa Luxemburg|Ferdinand Lassalle
3|Wer war der Staatschef der DDR von 1976 bis 1989?|Erich Honecker|Walter Ulbricht|Lothar de Maizière|Günter Schabowski
3|Wer war der SED-Chef beim Mauerbau?|Walter Ulbricht|Erich Honecker|Günter Schabowski|Lothar de Maizière
3|Wer war der Politiker mit dem Zettel zur Maueröffnung?|Günter Schabowski|Lothar de Maizière|Walter Ulbricht|Erich Honecker
3|Wer war der einzige frei gewählte Ministerpräsident der DDR?|Lothar de Maizière|Walter Ulbricht|Erich Honecker|Günter Schabowski
3|Wer war der Tischler, der 1939 Hitler im Bürgerbräukeller töten wollte?|Georg Elser|Dietrich Bonhoeffer|Oskar Schindler|Erwin Rommel
3|Wer war der „Wüstenfuchs“?|Erwin Rommel|Oskar Schindler|Dietrich Bonhoeffer|Georg Elser
3|Wer war der Industrielle, der über 1.000 Juden rettete?|Oskar Schindler|Georg Elser|Dietrich Bonhoeffer|Erwin Rommel
3|Wer war der Theologe, der 1945 in Flossenbürg starb?|Dietrich Bonhoeffer|Georg Elser|Oskar Schindler|Erwin Rommel
3|Wer war der Normannenherzog, der 1066 England eroberte?|Wilhelm der Eroberer|Heinrich der Löwe|Friedrich Barbarossa|Richard I.
3|Wer war der Staufer, der im Kyffhäuser schlafen soll?|Friedrich Barbarossa|Heinrich der Löwe|Richard I.|Wilhelm der Eroberer
3|Wer war der Welfenherzog, der Braunschweig ausbaute?|Heinrich der Löwe|Wilhelm der Eroberer|Friedrich Barbarossa|Richard I.
3|Wer war der König mit dem Beinamen „Löwenherz“?|Richard I.|Wilhelm der Eroberer|Heinrich der Löwe|Friedrich Barbarossa
3|Wer war der Feldherr der Katholischen Liga, der 1631 Rothenburg einnahm?|Tilly|Götz von Berlichingen|Gustav Adolf|Wallenstein
3|Wer war der kaiserliche Feldherr, der 1634 in Eger ermordet wurde?|Wallenstein|Gustav Adolf|Götz von Berlichingen|Tilly
3|Wer war der Schwedenkönig, der 1632 bei Lützen fiel?|Gustav Adolf|Wallenstein|Götz von Berlichingen|Tilly
3|Wer war der Ritter mit der eisernen Hand?|Götz von Berlichingen|Tilly|Gustav Adolf|Wallenstein
3|Wer war der spanische Eroberer des Aztekenreichs?|Hernán Cortés|Moctezuma II.|Francisco Pizarro|Atahualpa
3|Wer war der spanische Eroberer des Inkareichs?|Francisco Pizarro|Moctezuma II.|Atahualpa|Hernán Cortés
3|Wer war der letzte Herrscher der Azteken bei Ankunft der Spanier?|Moctezuma II.|Hernán Cortés|Francisco Pizarro|Atahualpa
3|Wer war der Inkaherrscher, den die Spanier gefangen nahmen?|Atahualpa|Hernán Cortés|Francisco Pizarro|Moctezuma II.
2|Welcher Kanzler regierte von 1949 bis 1963?|Konrad Adenauer|Helmut Schmidt|Gerhard Schröder|Ludwig Erhard
2|Welcher Kanzler regierte von 1963 bis 1966?|Ludwig Erhard|Helmut Kohl|Kurt Georg Kiesinger|Konrad Adenauer
2|Welcher Kanzler regierte von 1966 bis 1969?|Kurt Georg Kiesinger|Helmut Kohl|Ludwig Erhard|Konrad Adenauer
2|Welcher Kanzler regierte von 1974 bis 1982?|Helmut Schmidt|Helmut Kohl|Kurt Georg Kiesinger|Konrad Adenauer
2|Welcher Kanzler regierte von 1998 bis 2005?|Gerhard Schröder|Kurt Georg Kiesinger|Helmut Kohl|Konrad Adenauer
2|Welcher Kanzler regierte von 1982 bis 1998?|Helmut Kohl|Kurt Georg Kiesinger|Ludwig Erhard|Gerhard Schröder
3|Wer war Bundespräsident von 1984 bis 1994?|Richard von Weizsäcker|Christian Wulff|Roman Herzog|Joachim Gauck
3|Wer war Bundespräsident von 1994 bis 1999?|Roman Herzog|Joachim Gauck|Johannes Rau|Christian Wulff
3|Wer war Bundespräsident von 1999 bis 2004?|Johannes Rau|Christian Wulff|Roman Herzog|Richard von Weizsäcker
3|Wer war Bundespräsident von 2004 bis 2010?|Horst Köhler|Christian Wulff|Joachim Gauck|Richard von Weizsäcker
3|Wer war Bundespräsident von 2010 bis 2012?|Christian Wulff|Johannes Rau|Richard von Weizsäcker|Roman Herzog
3|Wer war Bundespräsident von 2012 bis 2017?|Joachim Gauck|Johannes Rau|Roman Herzog|Richard von Weizsäcker
3|Welcher US-Präsident regierte von 1981 bis 1989?|Ronald Reagan|George Bush senior|Dwight D. Eisenhower|Bill Clinton
3|Welcher US-Präsident regierte von 1977 bis 1981?|Jimmy Carter|George Bush senior|Harry S. Truman|Dwight D. Eisenhower
3|Welcher US-Präsident regierte von 1993 bis 2001?|Bill Clinton|Dwight D. Eisenhower|Ronald Reagan|Jimmy Carter
3|Welcher US-Präsident regierte von 2001 bis 2009?|George W. Bush|Dwight D. Eisenhower|Bill Clinton|Harry S. Truman
3|Welcher US-Präsident regierte von 1989 bis 1993?|George Bush senior|Harry S. Truman|Bill Clinton|George W. Bush
3|Welcher US-Präsident regierte von 1953 bis 1961?|Dwight D. Eisenhower|George Bush senior|Ronald Reagan|Harry S. Truman
3|Welcher US-Präsident regierte von 1945 bis 1953?|Harry S. Truman|Dwight D. Eisenhower|Jimmy Carter|George Bush senior
2|Wer erfand das Telefon und bekam 1876 das Patent?|Alexander Graham Bell|Alfred Nobel|Nikolaus Otto|Rudolf Diesel
2|Wer erfand das Dynamit?|Alfred Nobel|Alexander Graham Bell|Rudolf Diesel|Nikolaus Otto
2|Wer erfand den Viertaktmotor?|Nikolaus Otto|Alexander Graham Bell|Thomas Edison|Alfred Nobel
2|Wer erfand die moderne Glühlampe für den Massenmarkt?|Thomas Edison|Nikolaus Otto|Alexander Graham Bell|Rudolf Diesel
2|Wer erfand die Jeans mit Nieten?|Levi Strauss|Ferdinand von Zeppelin|Otto Lilienthal|Orville Wright
2|Wer erfand das Starrluftschiff?|Ferdinand von Zeppelin|Levi Strauss|Otto Lilienthal|Orville Wright
2|Wer erfand das erste Motorflugzeug mit seinem Bruder?|Orville Wright|Levi Strauss|Ferdinand von Zeppelin|Henry Ford
2|Wer erfand die Fließbandproduktion des „Model T“?|Henry Ford|Orville Wright|Levi Strauss|Ferdinand von Zeppelin
2|Wer erfand den Gleitflug mit eigenen Flugapparaten?|Otto Lilienthal|Levi Strauss|Orville Wright|Ferdinand von Zeppelin
2|Wer erfand den Blitzableiter?|Benjamin Franklin|Samuel Morse|Emil Berliner|Auguste Lumière
2|Wer erfand das World Wide Web?|Tim Berners-Lee|Emil Berliner|Auguste Lumière|Samuel Morse
2|Wer erfand den ersten Kinematografen mit seinem Bruder?|Auguste Lumière|Emil Berliner|Samuel Morse|Benjamin Franklin
2|Wer erfand das Grammofon?|Emil Berliner|Benjamin Franklin|Auguste Lumière|Tim Berners-Lee
2|Wer erfand die Kuscheltiere mit Knopf im Ohr?|Margarete Steiff|James Watt|Alessandro Volta|Melitta Bentz
2|Wer erfand den Kaffeefilter aus Papier?|Melitta Bentz|Alessandro Volta|Margarete Steiff|James Watt
2|Wer erfand die Batterie?|Alessandro Volta|Melitta Bentz|James Watt|Margarete Steiff
2|Wer erfand die verbesserte Dampfmaschine?|James Watt|Alessandro Volta|Margarete Steiff|Melitta Bentz
3|Wer erfand den Kreiskolbenmotor?|Felix Wankel|René Laënnec|Johann Friedrich Böttger|Edward Jenner
3|Wer erfand das erste Porzellan Europas in Meißen?|Johann Friedrich Böttger|René Laënnec|Karl Drais|Felix Wankel
3|Wer erfand das Hörrohr für Ärzte?|René Laënnec|Edward Jenner|Felix Wankel|Johann Friedrich Böttger
3|Wer erfand das Laufrad als Vorläufer des Fahrrads?|Karl Drais|Felix Wankel|Edward Jenner|René Laënnec
3|Wer erfand die Pockenimpfung?|Edward Jenner|Felix Wankel|René Laënnec|Karl Drais
2|Welche griechische Gottheit steht für Blitz und Donner als oberster Gott?|Zeus|Dionysos|Hephaistos|Hades
2|Welche griechische Gottheit steht für das Meer?|Poseidon|Ares|Dionysos|Zeus
2|Welche griechische Gottheit steht für die Unterwelt?|Hades|Ares|Dionysos|Hephaistos
2|Welche griechische Gottheit steht für den Krieg?|Ares|Poseidon|Zeus|Hades
2|Welche griechische Gottheit steht für den Wein?|Dionysos|Ares|Zeus|Hades
2|Welche griechische Gottheit steht für die Schmiede?|Hephaistos|Poseidon|Dionysos|Zeus
2|Welche griechische Gottheit steht für die Liebe?|Aphrodite|Hera|Demeter|Artemis
2|Welche griechische Gottheit steht für die Weisheit?|Athene|Hera|Aphrodite|Demeter
2|Welche griechische Gottheit steht für die Jagd?|Artemis|Hera|Demeter|Nike
2|Welche griechische Gottheit steht für die Ehe als Frau des Göttervaters?|Hera|Demeter|Athene|Aphrodite
2|Welche griechische Gottheit steht für die Ernte?|Demeter|Athene|Artemis|Aphrodite
2|Welche griechische Gottheit steht für den Sieg?|Nike|Demeter|Aphrodite|Athene
3|Wie hieß die griechische Gottheit Zeus bei den Römern?|Jupiter|Mars|Merkur|Vulcanus
3|Wie hieß die griechische Gottheit Poseidon bei den Römern?|Neptun|Vulcanus|Bacchus|Merkur
3|Wie hieß die griechische Gottheit Ares bei den Römern?|Mars|Neptun|Vulcanus|Merkur
3|Wie hieß die griechische Gottheit Hermes bei den Römern?|Merkur|Mars|Neptun|Jupiter
3|Wie hieß die griechische Gottheit Dionysos bei den Römern?|Bacchus|Neptun|Vulcanus|Mars
3|Wie hieß die griechische Gottheit Hephaistos bei den Römern?|Vulcanus|Mars|Jupiter|Neptun
3|Wie hieß die griechische Gottheit Aphrodite bei den Römern?|Venus|Minerva|Ceres|Diana
3|Wie hieß die griechische Gottheit Athene bei den Römern?|Minerva|Ceres|Juno|Venus
3|Wie hieß die griechische Gottheit Artemis bei den Römern?|Diana|Ceres|Minerva|Juno
3|Wie hieß die griechische Gottheit Hera bei den Römern?|Juno|Vesta|Diana|Minerva
3|Wie hieß die griechische Gottheit Demeter bei den Römern?|Ceres|Juno|Minerva|Venus
3|Wie hieß die griechische Gottheit Hestia bei den Römern?|Vesta|Ceres|Minerva|Diana
2|Wer war in der Sagenwelt der Held mit der verwundbaren Ferse?|Achilles|Odysseus|Narziss|Ikarus
2|Wer war in der Sagenwelt der Bezwinger der zwölf Aufgaben?|Herakles|Odysseus|Achilles|Narziss
2|Wer war in der Sagenwelt der Mann, der der Sonne zu nahe kam?|Ikarus|Achilles|Herakles|Narziss
2|Wer war in der Sagenwelt der Heimkehrer nach zehn Jahren Irrfahrt?|Odysseus|Herakles|Narziss|Ikarus
2|Wer war in der Sagenwelt der Jüngling, der sein Spiegelbild liebte?|Narziss|Herakles|Odysseus|Achilles
2|Wer war in der Sagenwelt das Ungeheuer mit dem Stierkopf im Labyrinth?|Minotaurus|Polyphem|Pegasus|Medusa
2|Wer war in der Sagenwelt der dreiköpfige Höllenhund?|Zerberus|Pegasus|Polyphem|Minotaurus
2|Wer war in der Sagenwelt das geflügelte Pferd?|Pegasus|Polyphem|Minotaurus|Medusa
2|Wer war in der Sagenwelt die Frau mit Schlangenhaaren?|Medusa|Pegasus|Zerberus|Minotaurus
2|Wer war in der Sagenwelt der einäugige Riese?|Polyphem|Pegasus|Minotaurus|Zerberus
2|Wer war in der Sagenwelt der Drachentöter der Nibelungen?|Siegfried|Odin|Hagen|Loki
2|Wer war in der Sagenwelt der Mörder Siegfrieds?|Hagen|Thor|Siegfried|Odin
2|Wer war in der Sagenwelt der oberste Gott der Germanen?|Odin|Loki|Thor|Hagen
2|Wer war in der Sagenwelt der germanische Gott mit dem Hammer?|Thor|Hagen|Loki|Odin
2|Wer war in der Sagenwelt der listige Gott der nordischen Sagen?|Loki|Thor|Odin|Siegfried
2|Wer war in der Sagenwelt der König mit dem Schwert Excalibur?|Artus|Merlin|Rattenfänger von Hameln|Robin Hood
2|Wer war in der Sagenwelt der Zauberer am Hof von König Artus?|Merlin|Wilhelm Tell|Artus|Robin Hood
2|Wer war in der Sagenwelt der Räuber im Sherwood Forest?|Robin Hood|Wilhelm Tell|Merlin|Rattenfänger von Hameln
2|Wer war in der Sagenwelt der Schweizer mit Apfelschuss und Armbrust?|Wilhelm Tell|Rattenfänger von Hameln|Artus|Merlin
2|Wer war in der Sagenwelt der Rattenvertreiber, der Kinder entführte?|Rattenfänger von Hameln|Artus|Robin Hood|Merlin
2|Was war früher ein Herold?|Verkünder und Bote|Dichter von Liebesliedern|Verwalter eines Herrn|Gehilfe eines Ritters
2|Was war früher ein Knappe?|Gehilfe eines Ritters|Verkünder und Bote|Verwalter eines Herrn|Unfreier Bauer
2|Was war früher ein Vogt?|Verwalter eines Herrn|Verkünder und Bote|Dichter von Liebesliedern|Gehilfe eines Ritters
2|Was war früher ein Leibeigener?|Unfreier Bauer|Verwalter eines Herrn|Verkünder und Bote|Gehilfe eines Ritters
2|Was war früher ein Minnesänger?|Dichter von Liebesliedern|Unfreier Bauer|Verwalter eines Herrn|Gehilfe eines Ritters
2|Was war früher ein Bergfried?|Hauptturm einer Burg|Beheizbarer Wohnraum|Kerker|Vorbau zum Abwehren von Angreifern
2|Was war früher eine Kemenate?|Beheizbarer Wohnraum|Hauptturm einer Burg|Vorbau zum Abwehren von Angreifern|Kerker
2|Was war früher eine Pechnase?|Vorbau zum Abwehren von Angreifern|Gezackter Mauerabschluss|Beheizbarer Wohnraum|Kerker
2|Was war früher eine Zinne?|Gezackter Mauerabschluss|Kerker|Vorbau zum Abwehren von Angreifern|Beheizbarer Wohnraum
2|Was war früher ein Verlies?|Kerker|Hauptturm einer Burg|Beheizbarer Wohnraum|Vorbau zum Abwehren von Angreifern
2|Was war früher der Zehnt?|Abgabe an Kirche oder Herren|Nachlass von Sündenstrafen|Verliehenes Land|Ort der öffentlichen Bestrafung
2|Was war früher eine Zunft?|Vereinigung von Handwerkern|Nachlass von Sündenstrafen|Abgabe an Kirche oder Herren|Ort der öffentlichen Bestrafung
2|Was war früher ein Lehen?|Verliehenes Land|Ort der öffentlichen Bestrafung|Nachlass von Sündenstrafen|Vereinigung von Handwerkern
2|Was war früher der Pranger?|Ort der öffentlichen Bestrafung|Verliehenes Land|Abgabe an Kirche oder Herren|Vereinigung von Handwerkern
2|Was war früher der Ablass?|Nachlass von Sündenstrafen|Ort der öffentlichen Bestrafung|Abgabe an Kirche oder Herren|Vereinigung von Handwerkern
3|Was war früher das Konklave?|Versammlung zur Papstwahl|Bußgang eines Königs zum Papst|Kirchliches Gericht gegen Ketzer|Vertrag zwischen Katholiken und Protestanten
3|Was war früher der Kniefall von Canossa?|Bußgang eines Königs zum Papst|Versammlung zur Papstwahl|Vertrag zwischen Katholiken und Protestanten|Kirchliches Gericht gegen Ketzer
3|Was war früher der Augsburger Religionsfrieden?|Vertrag zwischen Katholiken und Protestanten|Kirchliches Gericht gegen Ketzer|Versammlung zur Papstwahl|Bußgang eines Königs zum Papst
3|Was war früher die Inquisition?|Kirchliches Gericht gegen Ketzer|Bußgang eines Königs zum Papst|Vertrag zwischen Katholiken und Protestanten|Versammlung zur Papstwahl
3|Was war früher eine Trireme?|Ruderkriegsschiff|Griechischer Schwerbewaffneter|Gewand der Römer|Höchster Beamter in Rom
3|Was war früher ein Pharao?|Herrscher Ägyptens|Griechischer Schwerbewaffneter|Ruderkriegsschiff|Höchster Beamter in Rom
3|Was war früher ein Konsul?|Höchster Beamter in Rom|Ruderkriegsschiff|Herrscher Ägyptens|Griechischer Schwerbewaffneter
3|Was war früher ein Hoplit?|Griechischer Schwerbewaffneter|Gewand der Römer|Ruderkriegsschiff|Höchster Beamter in Rom
3|Was war früher eine Toga?|Gewand der Römer|Herrscher Ägyptens|Griechischer Schwerbewaffneter|Ruderkriegsschiff
3|Was war früher der Limes?|Römische Grenzanlage|Platz im Zentrum Roms|Römisches Militärlager|Römisches Badehaus
3|Was war früher das Forum Romanum?|Platz im Zentrum Roms|Römisches Badehaus|Wasserleitung auf Bögen|Römische Grenzanlage
3|Was war früher ein Aquädukt?|Wasserleitung auf Bögen|Platz im Zentrum Roms|Römisches Badehaus|Römisches Militärlager
3|Was war früher eine Therme?|Römisches Badehaus|Römische Grenzanlage|Platz im Zentrum Roms|Römisches Militärlager
3|Was war früher ein Kastell?|Römisches Militärlager|Römische Grenzanlage|Wasserleitung auf Bögen|Platz im Zentrum Roms
3|Welches Land war Heimat der Herrscherfamilie Habsburg?|Österreich|Preußen|Russland|Frankreich
3|Welches Land war Heimat der Herrscherfamilie Tudor?|England|Österreich|Russland|Frankreich
3|Welches Land war Heimat der Herrscherfamilie Bourbon vor 1789?|Frankreich|Österreich|Russland|England
3|Welches Land war Heimat der Herrscherfamilie Romanow?|Russland|Florenz|England|Preußen
3|Welches Land war Heimat der Herrscherfamilie Hohenzollern ab 1701?|Preußen|Russland|Frankreich|Florenz
3|Welches Land war Heimat der Herrscherfamilie Medici?|Florenz|England|Frankreich|Preußen
2|Welches Volk baute Machu Picchu?|Inka|Maya|Chinesen|Azteken
2|Welches Volk gründete Tenochtitlán?|Azteken|Rapanui|Inka|Maya
2|Welches Volk baute die Pyramiden von Chichén Itzá?|Maya|Inka|Azteken|Rapanui
2|Welches Volk schuf die Terrakotta-Armee?|Chinesen|Inka|Maya|Azteken
2|Welches Volk stellte die Moai-Statuen auf?|Rapanui|Inka|Azteken|Chinesen
2|Welches Volk gründete Karthago?|Phönizier|Griechen|Sumerer|Wikinger
2|Welches Volk erfand die Keilschrift?|Sumerer|Etrusker|Phönizier|Wikinger
2|Welches Volk lebte vor den Römern in der Toskana?|Etrusker|Griechen|Sumerer|Wikinger
2|Welches Volk segelte mit Drachenbooten nach Vinland?|Wikinger|Etrusker|Griechen|Phönizier
2|Welches Volk baute den Parthenon?|Griechen|Etrusker|Phönizier|Wikinger
2|In welcher Stadt fielen 1914 die Schüsse auf Franz Ferdinand?|Sarajevo|Nürnberg|Hiroshima|Paris
2|In welcher Stadt fiel 1945 die erste Atombombe auf eine Stadt?|Hiroshima|Paris|Sarajevo|Nürnberg
2|In welcher Stadt fanden ab 1945 die Hauptkriegsverbrecherprozesse statt?|Nürnberg|Sarajevo|Paris|Hiroshima
2|In welcher Stadt landete 1927 Charles Lindbergh nach dem Atlantikflug?|Paris|Sarajevo|Hiroshima|Nürnberg
2|In welcher Stadt begann 1989 die große Montagsdemonstration?|Leipzig|Wittenberg|Osnabrück|Worms
2|In welcher Stadt wurde 1919 die erste deutsche Demokratie verfasst?|Weimar|Wittenberg|Worms|Osnabrück
2|In welcher Stadt schlug Luther die Thesen an?|Wittenberg|Weimar|Osnabrück|Worms
2|In welcher Stadt stand Luther 1521 vor dem Kaiser?|Worms|Osnabrück|Weimar|Wittenberg
2|In welcher Stadt wurde 1648 neben Münster der Frieden geschlossen?|Osnabrück|Leipzig|Weimar|Wittenberg
3|In welcher Stadt unterschrieben die Verbündeten 1955 den Pakt des Ostblocks?|Warschau|Rom|Potsdam|Wien
3|In welcher Stadt tagte 1814/15 der große Kongress nach Napoleon?|Wien|Warschau|Maastricht|Potsdam
3|In welcher Stadt wurde 1957 der EWG-Vertrag unterzeichnet?|Rom|Warschau|Maastricht|Potsdam
3|In welcher Stadt wurde 1992 der EU-Vertrag unterzeichnet?|Maastricht|Warschau|Wien|Rom
3|In welcher Stadt trafen sich 1945 Truman, Stalin und Churchill?|Potsdam|Rom|Warschau|Wien
3|Welche Epoche folgte auf die Steinzeit?|Bronzezeit|Eisenzeit|Mittelalter|Neuzeit
3|Welche Epoche folgte auf die Bronzezeit?|Eisenzeit|Mittelalter|Bronzezeit|Neuzeit
3|Welche Epoche folgte auf die Antike?|Mittelalter|Eisenzeit|Neuzeit|Bronzezeit
3|Welche Epoche folgte auf das Mittelalter?|Neuzeit|Mittelalter|Eisenzeit|Bronzezeit
2|Welches der sieben Weltwunder der Antike steht noch heute?|Pyramiden von Gizeh|Koloss von Rhodos|Hängende Gärten|Leuchtturm von Alexandria
3|Wo stand die Zeusstatue, die zu den Weltwundern zählte?|Olympia|Athen|Delphi|Sparta
3|Wo standen laut Überlieferung die Hängenden Gärten?|Babylon|Persepolis|Ninive|Ur
2|Wie hieß das Geheimdienst-Kürzel der Sowjetunion?|KGB|CIA|MI6|BND
2|Wie hieß die Währung der DDR zuletzt?|Mark der DDR|Rubel|D-Mark|Ostkrone
2|Welches Auto war in der DDR am weitesten verbreitet?|Trabant|Käfer|Lada|Ente
2|Wie hieß die Jugendorganisation der DDR mit blauen Hemden?|FDJ|Pfadfinder|Falken|JU
2|Wie hieß der Grenzübergang für Alliierte an der Berliner Friedrichstraße?|Checkpoint Charlie|Checkpoint Alpha|Glienicker Brücke|Bornholmer Straße
3|Welche Partei regierte in der DDR?|SED|SPD|CDU|KPD
2|Wie nannte man die Flugzeuge der Berliner Luftbrücke?|Rosinenbomber|Zuckerflieger|Brotkörbe|Milchkannen
2|Welches Gebäude in Berlin brannte im Februar 1933?|Reichstag|Schloss|Dom|Rathaus
2|Wie hieß das Schiff, mit dem Kolumbus als Flaggschiff segelte?|Santa Maria|Mayflower|Victoria|Golden Hind
2|Welches Land schenkte den USA die Freiheitsstatue?|Frankreich|Großbritannien|Spanien|Italien
2|Welche Farbe hatte das Trikot der Garibaldi-Freiwilligen?|Rot|Blau|Grün|Weiß
2|Wie hieß die Schreibschrift der alten Ägypter mit Bildzeichen?|Hieroglyphen|Runen|Keilschrift|Kyrillisch
2|Welcher Stein half, die Hieroglyphen zu entziffern?|Stein von Rosette|Stein der Weisen|Schwarzer Stein|Stein von Jelling
2|Welche Schriftzeichen nutzten die Germanen?|Runen|Hieroglyphen|Keilschrift|Knotenschnüre
2|Wie heißt die Gletschermumie aus den Ötztaler Alpen?|Ötzi|Lucy|Tutanchamun|Neandertaler
2|Nach welchem Tal ist ein Urmensch aus der Nähe von Düsseldorf benannt?|Neandertal|Ahrtal|Rheintal|Taubertal
3|Welche beiden Städte kämpften im Peloponnesischen Krieg gegeneinander?|Athen und Sparta|Rom und Karthago|Troja und Mykene|Theben und Korinth
3|Welche beiden Mächte führten die Punischen Kriege?|Rom und Karthago|Athen und Sparta|Ägypten und Persien|Rom und Gallien
2|Welcher Gallier ergab sich Caesar bei Alesia?|Vercingetorix|Majestix|Arminius|Ambiorix
2|Wer regierte bis 1917 Russland?|Der Zar|Der König|Der Sultan|Der Schah
2|Wie hieß der Herrscher des Iran bis 1979?|Schah|Zar|Khan|Emir
2|Wie nannte man die japanischen Krieger im Dienst eines Fürsten?|Samurai|Ninja|Sumo|Geisha
2|In welchem Land regierten Pharaonen?|Ägypten|Griechenland|Persien|Indien
2|Wie viele Jahre hat ein Jahrtausend?|1.000|100|10.000|500
2|Womit wurden Könige in Frankreich 1793 hingerichtet?|Guillotine|Schwert|Strick|Gift
2|Welches Gefängnis stürmten die Pariser am 14. Juli 1789?|Bastille|Tower|Alcatraz|Conciergerie
2|Auf welche Insel wurde Napoleon zuletzt verbannt?|St. Helena|Elba|Korsika|Malta
2|Auf welcher Insel wurde Napoleon geboren?|Korsika|Elba|Sardinien|Sizilien
3|Welcher Papst rief 1095 zum ersten Kreuzzug auf?|Urban II.|Gregor VII.|Innozenz III.|Leo X.
3|Welcher deutsche Papst wurde 2005 gewählt?|Benedikt XVI.|Johannes Paul II.|Franziskus|Paul VI.
2|Aus welchem Land kam Papst Johannes Paul II.?|Polen|Italien|Deutschland|Spanien
2|Aus welchem Land kam Papst Franziskus?|Argentinien|Brasilien|Spanien|Italien
2|Wie nannte man die Grenze durch Europa im Kalten Krieg?|Eiserner Vorhang|Limes|Maginot-Linie|Westwall
2|Wie hieß das US-Hilfsprogramm für Europa nach 1945?|Marshallplan|New Deal|Morgenthau-Plan|Dawes-Plan
2|Wie hieß die Reformpolitik von Gorbatschow für „Umbau“?|Perestroika|Glasnost|Sojus|Prawda
2|Welche Luftfahrtkatastrophe geschah 1937 in Lakehurst?|Brand der Hindenburg|Absturz der Concorde|Unfall von Ramstein|Absturz der Challenger
3|Welche Stadt war von 1949 bis 1990 Regierungssitz der Bundesrepublik?|Bonn|Berlin|Frankfurt|Köln
3|Wer war erster gemeinsamer Bundeskanzler nach der Einheit?|Helmut Kohl|Gerhard Schröder|Helmut Schmidt|Hans-Dietrich Genscher
3|Welcher Außenminister sprach 1989 auf dem Balkon der Prager Botschaft?|Hans-Dietrich Genscher|Klaus Kinkel|Walter Scheel|Joschka Fischer
2|Welche Stadt hieß von 1953 bis 1990 Karl-Marx-Stadt?|Chemnitz|Leipzig|Zwickau|Gera
2|Welche Stadt hieß früher Leningrad?|Sankt Petersburg|Moskau|Wolgograd|Kasan
3|Welche Stadt hieß früher Stalingrad?|Wolgograd|Sankt Petersburg|Jekaterinburg|Kiew
2|Wie hieß Istanbul vor der osmanischen Zeit?|Konstantinopel|Troja|Ephesos|Antiochia
3|Welche Stadt hieß bei den Römern Colonia Agrippina?|Köln|Trier|Mainz|Augsburg
3|Welche Stadt hieß bei den Römern Augusta Treverorum?|Trier|Augsburg|Köln|Worms
3|Welche Stadt hieß bei den Römern Lutetia?|Paris|London|Lyon|Wien
2|Zu welchem Bund gehörten Lübeck, Hamburg und Bremen im Mittelalter?|Hanse|Rheinbund|Deutscher Orden|Schwäbischer Bund
2|Wie hieß die rebellische Teeaktion der Amerikaner 1773?|Boston Tea Party|Bostoner Massaker|Tea Time|Whiskey-Rebellion
2|Welcher Stamm oder welche Gruppe siegte 1876 am Little Bighorn gegen Custer?|Lakota und Cheyenne|Apachen|Irokesen|Cherokee
3|Wer gab den Anstoß zur Gründung des Roten Kreuzes?|Henry Dunant|Florence Nightingale|Albert Schweitzer|Alfred Nobel
2|Welche Krankenschwester nannte man „Dame mit der Lampe“?|Florence Nightingale|Mutter Teresa|Clara Barton|Marie Curie
2|Wer half in Kalkutta den Armen und erhielt 1979 den Friedensnobelpreis?|Mutter Teresa|Indira Gandhi|Bertha von Suttner|Aung San Suu Kyi
2|Welche Pflanze kam erst nach Kolumbus nach Europa?|Kartoffel|Weizen|Apfel|Kohl
3|Wie hieß die Ehefrau oder Partnerin von Napoleon in erster Ehe?|Joséphine|Beatrix von Burgund|Katharina von Bora|Elisabeth
3|Wie hieß die Ehefrau oder Partnerin von Kaiser Franz Joseph?|Elisabeth|Marie-Antoinette|Beatrix von Burgund|Katharina von Bora
3|Wie hieß die Ehefrau oder Partnerin von Friedrich Barbarossa?|Beatrix von Burgund|Marie-Antoinette|Katharina von Bora|Joséphine
3|Wie hieß die Ehefrau oder Partnerin von Martin Luther?|Katharina von Bora|Beatrix von Burgund|Marie-Antoinette|Elisabeth
3|Wie hieß die Ehefrau oder Partnerin von König Ludwig XVI.?|Marie-Antoinette|Katharina von Bora|Elisabeth|Beatrix von Burgund
2|Aus welchem Land kam Christoph Kolumbus gebürtig?|Italien|Frankreich|Norwegen|England
2|Aus welchem Land kam Ferdinand Magellan?|Portugal|Norwegen|England|Frankreich
2|Aus welchem Land kam James Cook?|England|Italien|Frankreich|Portugal
2|Aus welchem Land kam Roald Amundsen?|Norwegen|Frankreich|England|Portugal
2|Aus welchem Land kam Jacques Cartier?|Frankreich|Italien|England|Portugal
2|Aus welchem Land kam Leonidas?|Griechenland|Karthago|Venezuela|Italien
2|Aus welchem Land kam Hannibal?|Karthago|Osmanisches Reich, später Türkei|Italien|Griechenland
2|Aus welchem Land kam Simón Bolívar?|Venezuela|Italien|Griechenland|Karthago
2|Aus welchem Land kam Garibaldi?|Italien|Griechenland|Venezuela|Osmanisches Reich, später Türkei
2|Aus welchem Land kam Atatürk?|Osmanisches Reich, später Türkei|Italien|Venezuela|Karthago
2|Welcher Entdecker erreichte 1911 als Erster den Südpol?|Roald Amundsen|Alexander von Humboldt|Edmund Hillary|Robert Falcon Scott
2|Welcher Entdecker starb 1912 auf dem Rückweg vom Südpol?|Robert Falcon Scott|Alexander von Humboldt|Roald Amundsen|Edmund Hillary
2|Welcher Entdecker bestieg 1953 mit Tenzing Norgay den Mount Everest?|Edmund Hillary|James Cook|Alexander von Humboldt|Roald Amundsen
2|Welcher Entdecker erforschte Südamerika und den Chimborazo?|Alexander von Humboldt|Edmund Hillary|Roald Amundsen|James Cook
2|Welcher Entdecker kartierte Neuseeland und Ostaustralien?|James Cook|Roald Amundsen|Edmund Hillary|Robert Falcon Scott
3|Welcher Entdecker gab Amerika den Namen?|Amerigo Vespucci|Leif Eriksson|Vasco da Gama|Marco Polo
3|Welcher Entdecker fand den Seeweg nach Indien?|Vasco da Gama|Marco Polo|Leif Eriksson|Amerigo Vespucci
3|Welcher Entdecker begann die erste Weltumsegelung?|Ferdinand Magellan|Leif Eriksson|Marco Polo|Amerigo Vespucci
3|Welcher Entdecker reiste im 13. Jahrhundert nach China?|Marco Polo|Vasco da Gama|Amerigo Vespucci|Ferdinand Magellan
3|Welcher Entdecker erreichte um 1000 Nordamerika?|Leif Eriksson|Amerigo Vespucci|Vasco da Gama|Marco Polo
2|Welches Ereignis verbindet man mit dem Datum 9. November 1989?|Fall der Berliner Mauer|Attentat auf Hitler|Deutsche Wiedervereinigung|Kriegsende in Europa
2|Welches Ereignis verbindet man mit dem Datum 3. Oktober 1990?|Deutsche Wiedervereinigung|Fall der Berliner Mauer|Anschläge in New York|Attentat auf Hitler
2|Welches Ereignis verbindet man mit dem Datum 11. September 2001?|Anschläge in New York|Fall der Berliner Mauer|Kriegsende in Europa|Attentat auf Hitler
2|Welches Ereignis verbindet man mit dem Datum 8. Mai 1945?|Kriegsende in Europa|Fall der Berliner Mauer|Volksaufstand in der DDR|Anschläge in New York
2|Welches Ereignis verbindet man mit dem Datum 20. Juli 1944?|Attentat auf Hitler|Deutsche Wiedervereinigung|Kriegsende in Europa|Volksaufstand in der DDR
2|Welches Ereignis verbindet man mit dem Datum 17. Juni 1953?|Volksaufstand in der DDR|Deutsche Wiedervereinigung|Kriegsende in Europa|Attentat auf Hitler
2|Welches Ereignis verbindet man mit dem Datum 14. Juli 1789?|Sturm auf die Bastille|Landung in der Normandie|Überfall auf Polen|Thesenanschlag Luthers
2|Welches Ereignis verbindet man mit dem Datum 31. Oktober 1517?|Thesenanschlag Luthers|Sturm auf die Bastille|Unabhängigkeitserklärung der USA|Überfall auf Polen
2|Welches Ereignis verbindet man mit dem Datum 4. Juli 1776?|Unabhängigkeitserklärung der USA|Beginn des Mauerbaus|Thesenanschlag Luthers|Sturm auf die Bastille
2|Welches Ereignis verbindet man mit dem Datum 13. August 1961?|Beginn des Mauerbaus|Unabhängigkeitserklärung der USA|Überfall auf Polen|Landung in der Normandie
2|Welches Ereignis verbindet man mit dem Datum 6. Juni 1944?|Landung in der Normandie|Beginn des Mauerbaus|Unabhängigkeitserklärung der USA|Thesenanschlag Luthers
2|Welches Ereignis verbindet man mit dem Datum 1. September 1939?|Überfall auf Polen|Unabhängigkeitserklärung der USA|Landung in der Normandie|Sturm auf die Bastille
2|Wofür steht die Abkürzung DDR?|Deutsche Demokratische Republik|Nationale Volksarmee|Handelsorganisation|Sozialistische Einheitspartei Deutschlands
2|Wofür steht die Abkürzung NVA?|Nationale Volksarmee|Sozialistische Einheitspartei Deutschlands|Handelsorganisation|Deutsche Demokratische Republik
2|Wofür steht die Abkürzung SED?|Sozialistische Einheitspartei Deutschlands|Freie Deutsche Jugend|Handelsorganisation|Nationale Volksarmee
2|Wofür steht die Abkürzung FDJ?|Freie Deutsche Jugend|Nationale Volksarmee|Sozialistische Einheitspartei Deutschlands|Deutsche Demokratische Republik
2|Wofür steht die Abkürzung HO?|Handelsorganisation|Nationale Volksarmee|Freie Deutsche Jugend|Sozialistische Einheitspartei Deutschlands
3|Wofür steht die Abkürzung RAF?|Rote Armee Fraktion|Außerparlamentarische Opposition|Konzentrationslager|Konferenz über Sicherheit in Europa
3|Wofür steht die Abkürzung KZ?|Konzentrationslager|Außerparlamentarische Opposition|Konferenz über Sicherheit in Europa|Union der Sozialistischen Sowjetrepubliken
3|Wofür steht die Abkürzung APO?|Außerparlamentarische Opposition|Union der Sozialistischen Sowjetrepubliken|Konferenz über Sicherheit in Europa|Rote Armee Fraktion
3|Wofür steht die Abkürzung UdSSR?|Union der Sozialistischen Sowjetrepubliken|Außerparlamentarische Opposition|Konzentrationslager|Konferenz über Sicherheit in Europa
3|Wofür steht die Abkürzung KSZE?|Konferenz über Sicherheit in Europa|Union der Sozialistischen Sowjetrepubliken|Rote Armee Fraktion|Konzentrationslager
`;

// ---------- Kunst & Sprache ----------
T[3] = `
1|Wer malte die „Mona Lisa“?|Leonardo da Vinci|Michelangelo|Raffael|Vincent van Gogh
1|Wer schrieb „Faust“?|Johann Wolfgang von Goethe|Friedrich Schiller|Heinrich Heine|Thomas Mann
1|Wer schrieb „Romeo und Julia“?|William Shakespeare|Charles Dickens|Oscar Wilde|Molière
1|Welches Märchenkind trägt eine rote Kappe?|Rotkäppchen|Schneewittchen|Gretel|Aschenputtel
1|Wer schrieb „Pippi Langstrumpf“?|Astrid Lindgren|Enid Blyton|Erich Kästner|Cornelia Funke
1|Wie viele Zwerge leben mit Schneewittchen?|7|5|6|12
1|Welche Brüder sammelten deutsche Märchen?|Brüder Grimm|Brüder Humboldt|Brüder Mann|Brüder Wright
1|Welcher Maler schnitt sich ein Stück vom Ohr ab?|Vincent van Gogh|Pablo Picasso|Claude Monet|Paul Gauguin
1|Was bedeutet das englische Wort „butterfly“?|Schmetterling|Butterbrot|Libelle|Fliege
1|Welche Farbe entsteht aus Blau und Gelb?|Grün|Orange|Violett|Braun
1|Was heißt „Danke“ auf Italienisch?|Grazie|Gracias|Merci|Obrigado
1|Was heißt „Guten Tag“ auf Französisch?|Bonjour|Buongiorno|Bonsoir|Buenos días
1|Wer schrieb die „Harry Potter“-Bücher?|J. K. Rowling|J. R. R. Tolkien|Stephen King|Suzanne Collins
1|Was wird im Märchen aus dem geküssten Frosch?|Ein Prinz|Ein Drache|Ein Zwerg|Ein Müller
1|Welche Farbe entsteht aus Rot und Weiß?|Rosa|Orange|Lila|Beige
1|Wie heißt die Puppe mit der langen Nase?|Pinocchio|Kasperl|Jim Knopf|Urmel
1|Wie viele Buchstaben hat das Alphabet ohne Umlaute und ß?|26|24|25|28
1|Wie heißt das Gegenteil von „optimistisch“?|Pessimistisch|Realistisch|Egoistisch|Idealistisch
1|Welche Sprache spricht man in Brasilien?|Portugiesisch|Spanisch|Französisch|Brasilianisch
1|Welches Holztier auf Rädern gehört bei Janosch zum kleinen Tiger?|Die Tigerente|Das Schaukelpferd|Der Dackel|Die Bärenkutsche
2|Wer malte „Guernica“?|Pablo Picasso|Salvador Dalí|Joan Miró|Francisco de Goya
2|Wer malte „Die Sternennacht“ mit wirbelndem Himmel?|Vincent van Gogh|Edvard Munch|Claude Monet|Paul Cézanne
2|Wer malte „Der Schrei“?|Edvard Munch|Gustav Klimt|Egon Schiele|Franz Marc
2|Wer malte zerfließende Uhren?|Salvador Dalí|René Magritte|Pablo Picasso|Max Ernst
2|Wer malte „Der Kuss“ mit viel Gold?|Gustav Klimt|Egon Schiele|Auguste Renoir|Henri Matisse
2|Wer schuf die Figur des David in Florenz aus Marmor?|Michelangelo|Donatello|Leonardo da Vinci|Bernini
2|Wer malte die Decke der Sixtinischen Kapelle aus?|Michelangelo|Raffael|Botticelli|Tizian
2|Welcher Künstler aus Nürnberg zeichnete den „Feldhasen“?|Albrecht Dürer|Lucas Cranach|Hans Holbein|Tilman Riemenschneider
2|Wer malte Suppendosen und Marilyn Monroe als Siebdruck?|Andy Warhol|Roy Lichtenstein|Keith Haring|Jackson Pollock
2|Wer schrieb „Die Verwandlung“, in der ein Mann als Käfer aufwacht?|Franz Kafka|Hermann Hesse|Stefan Zweig|Robert Musil
2|Wer schrieb „Der kleine Prinz“?|Antoine de Saint-Exupéry|Jules Verne|Victor Hugo|Albert Camus
2|Wer schrieb „In 80 Tagen um die Welt“?|Jules Verne|H. G. Wells|Mark Twain|Karl May
2|Wer schrieb „Winnetou“?|Karl May|Mark Twain|Jack London|James Fenimore Cooper
2|Wer schrieb „Emil und die Detektive“?|Erich Kästner|Otfried Preußler|Michael Ende|James Krüss
2|Wer schrieb „Die unendliche Geschichte“ und „Momo“?|Michael Ende|Erich Kästner|Otfried Preußler|Paul Maar
2|Wer schrieb „Der Räuber Hotzenplotz“?|Otfried Preußler|Michael Ende|Paul Maar|Janosch
2|Wer schrieb „Die Räuber“ und „Wilhelm Tell“?|Friedrich Schiller|Johann Wolfgang von Goethe|Gotthold Ephraim Lessing|Heinrich von Kleist
2|Wer schrieb „Die Blechtrommel“?|Günter Grass|Heinrich Böll|Siegfried Lenz|Martin Walser
2|Wer schrieb „1984“?|George Orwell|Aldous Huxley|Ray Bradbury|Ernest Hemingway
2|Wer schrieb „Der alte Mann und das Meer“?|Ernest Hemingway|Herman Melville|John Steinbeck|William Faulkner
2|Wie heißt der weiße Wal in dem Roman von Herman Melville?|Moby Dick|Willy|Orca|Leviathan
2|Welcher Detektiv wohnt in der Baker Street 221b?|Sherlock Holmes|Hercule Poirot|Philip Marlowe|Pater Brown
2|Wer erfand Hercule Poirot und Miss Marple?|Agatha Christie|Arthur Conan Doyle|Edgar Wallace|Dorothy L. Sayers
2|Wer schrieb „Es“ und „Friedhof der Kuscheltiere“?|Stephen King|Dean Koontz|Dan Brown|Clive Barker
2|In welchem Museum hängt die „Mona Lisa“?|Louvre|Prado|Uffizien|British Museum
2|Was ist ein Synonym?|Wort mit gleicher Bedeutung|Wort mit gegenteiliger Bedeutung|Wort aus Anfangsbuchstaben|Wort aus einer fremden Sprache
2|Was ist ein Palindrom?|Rückwärts gelesen gleich|Ein langer Satz|Ein Reimgedicht|Ein erfundenes Wort
2|Welches dieser Wörter ist ein Verb?|laufen|schnell|Läufer|unter
2|Wie viele Fälle gibt es in der deutschen Grammatik?|4|3|5|6
2|Welcher Fall antwortet auf „Wem“?|Dativ|Genitiv|Akkusativ|Nominativ
2|Aus welcher Sprache stammt das Wort „Kindergarten“ im Englischen?|Deutsch|Niederländisch|Französisch|Dänisch
2|Aus welcher Sprache kommt das Wort „Tsunami“?|Japanisch|Chinesisch|Malaiisch|Koreanisch
2|Aus welcher Sprache kommt das Wort „Ombudsmann“?|Schwedisch|Englisch|Niederländisch|Finnisch
2|Was bedeutet das lateinische „Carpe diem“?|Nutze den Tag|Bedenke den Tod|Im Wein liegt Wahrheit|Der Würfel ist gefallen
2|Was bedeutet „in vino veritas“?|Im Wein liegt Wahrheit|Wein ist Leben|Der Wein ist leer|Wein macht müde
2|Was bedeutet die Abkürzung „z. B.“?|Zum Beispiel|Zur Belehrung|Zum Besten|Zu Beginn
2|Wofür steht „LOL“ in Chats?|Laughing out loud|Lots of luck|Live online|Leave or lose
2|Wie nennt man ein japanisches Kurzgedicht aus 5, 7 und 5 Silben?|Haiku|Sonett|Manga|Origami
2|Wie heißt die japanische Kunst des Papierfaltens?|Origami|Ikebana|Bonsai|Sushi
2|Wer erfand die Blindenschrift?|Louis Braille|Samuel Morse|Johannes Gutenberg|Konrad Duden
2|Welcher Architekt entwarf die Sagrada Família?|Antoni Gaudí|Le Corbusier|Norman Foster|Gustave Eiffel
2|Welche Kunstschule gründete Walter Gropius 1919 in Weimar?|Bauhaus|Blauer Reiter|Brücke|Dada
2|Wie heißt der Hund von Obelix?|Idefix|Struppi|Rantanplan|Troubadix
2|Was wird am Ende aus der kleinen Raupe Nimmersatt?|Schmetterling|Käfer|Biene|Schnecke
2|Wer schrieb „Max und Moritz“?|Wilhelm Busch|Heinrich Hoffmann|Christian Morgenstern|Joachim Ringelnatz
3|Wer schrieb den „Struwwelpeter“?|Heinrich Hoffmann|Wilhelm Busch|Ludwig Bechstein|Wilhelm Hauff
3|Wer schrieb „Buddenbrooks“?|Thomas Mann|Heinrich Mann|Theodor Fontane|Hermann Hesse
3|Wer schrieb „Der Steppenwolf“?|Hermann Hesse|Thomas Mann|Franz Kafka|Bertolt Brecht
3|Wer schrieb „Effi Briest“?|Theodor Fontane|Theodor Storm|Gottfried Keller|Gerhart Hauptmann
3|Wer schrieb „Die Dreigroschenoper“ mit Musik von Kurt Weill?|Bertolt Brecht|Carl Zuckmayer|Frank Wedekind|Ödön von Horváth
3|Wer schrieb „Im Westen nichts Neues“?|Erich Maria Remarque|Ernst Jünger|Kurt Tucholsky|Alfred Döblin
3|Wer schrieb „Berlin Alexanderplatz“?|Alfred Döblin|Hans Fallada|Erich Kästner|Joseph Roth
3|Wer schrieb „Das Parfum“?|Patrick Süskind|Bernhard Schlink|Daniel Kehlmann|Uwe Timm
3|Wer schrieb „Krieg und Frieden“?|Leo Tolstoi|Fjodor Dostojewski|Anton Tschechow|Alexander Puschkin
3|Wer schrieb „Schuld und Sühne“?|Fjodor Dostojewski|Leo Tolstoi|Maxim Gorki|Nikolai Gogol
3|Wer schrieb „Don Quijote“?|Miguel de Cervantes|Lope de Vega|Gabriel García Márquez|Federico García Lorca
3|Wer schrieb die „Göttliche Komödie“?|Dante Alighieri|Giovanni Boccaccio|Francesco Petrarca|Umberto Eco
3|Wer malte „Das Mädchen mit dem Perlenohrgehänge“?|Jan Vermeer|Rembrandt|Frans Hals|Peter Paul Rubens
3|Wer malte „Die Nachtwache“?|Rembrandt|Jan Vermeer|Hieronymus Bosch|Pieter Bruegel
3|Wer malte „Die Geburt der Venus“?|Sandro Botticelli|Tizian|Raffael|Caravaggio
3|Wer malte „Der Wanderer über dem Nebelmeer“?|Caspar David Friedrich|Carl Spitzweg|Adolph Menzel|Franz Marc
3|Welcher Maler ist für den „Turm der blauen Pferde“ bekannt?|Franz Marc|August Macke|Paul Klee|Wassily Kandinsky
3|Wer malte immer wieder Seerosen in Giverny?|Claude Monet|Édouard Manet|Edgar Degas|Auguste Renoir
3|Wer schnitzte den Heiligblut-Altar in Rothenburg ob der Tauber?|Tilman Riemenschneider|Veit Stoß|Albrecht Dürer|Adam Kraft
3|Wer baute die Würzburger Residenz maßgeblich?|Balthasar Neumann|Karl Friedrich Schinkel|Leo von Klenze|Gottfried Semper
3|Welche Sprache gehört nicht zu den romanischen Sprachen?|Griechisch|Rumänisch|Portugiesisch|Italienisch
3|Mit welcher Sprache ist Finnisch eng verwandt?|Estnisch|Schwedisch|Russisch|Norwegisch
3|Wie nennt man das Zeichen „&“?|Et-Zeichen|Apostroph|Raute|Tilde
3|Was ist eine Alliteration?|Gleicher Anlaut mehrerer Wörter|Übertreibung|Frage ohne Antwort|Vergleich mit „wie“
3|Was ist ein Pleonasmus?|Doppelt gemoppelt, etwa „weißer Schimmel“|Ein Rechtschreibfehler|Ein Fremdwort|Eine Verkleinerung
3|Wie heißt der Plural von „Atlas“?|Atlanten|Atlassen|Atlanti|Atläser
2|Wer gilt als Verfasser der „Odyssee“?|Homer|Sophokles|Platon|Aristoteles
2|Wie hieß die Frau, die im Märchen ihr Haar vom Turm herunterlässt?|Rapunzel|Dornröschen|Goldmarie|Aschenputtel
2|Welche vier Tiere sind die Bremer Stadtmusikanten?|Esel, Hund, Katze, Hahn|Pferd, Hund, Katze, Hahn|Esel, Hund, Katze, Gans|Esel, Wolf, Katze, Hahn
2|Wer verriet im Märchen durch ein Lied seinen Namen?|Rumpelstilzchen|Rübezahl|Der gestiefelte Kater|Hans im Glück
1|Was heißt „Hund“ auf Englisch?|Dog|Cat|Duck|Horse
1|Womit schreibt man auf eine klassische Schultafel?|Kreide|Füller|Wachs|Tinte
2|Welches Wörterbuch gilt als Standard für deutsche Rechtschreibung?|Duden|Brockhaus|Langenscheidt|Pons
2|Was heißt „Prost“ auf Englisch?|Cheers|Chairs|Please|Welcome
2|Wie nennt man die Violine noch?|Geige|Bratsche|Harfe|Laute
1|Wer schrieb „Der Herr der Ringe“?|J. R. R. Tolkien|Rick Riordan|Stephenie Meyer|Cornelia Funke
1|Wer schrieb „Die Tribute von Panem“?|Suzanne Collins|Cornelia Funke|Rick Riordan|Stephenie Meyer
1|Wer schrieb „Tintenherz“?|Cornelia Funke|Suzanne Collins|J. R. R. Tolkien|Rick Riordan
1|Wer schrieb „Percy Jackson“?|Rick Riordan|Cornelia Funke|J. R. R. Tolkien|Suzanne Collins
1|Wer schrieb „Twilight“?|Stephenie Meyer|J. R. R. Tolkien|Cornelia Funke|Suzanne Collins
1|Wer schrieb „Michel aus Lönneberga“?|Astrid Lindgren|Johanna Spyri|Enid Blyton|James Matthew Barrie
1|Wer schrieb „Fünf Freunde“?|Enid Blyton|Astrid Lindgren|Johanna Spyri|Lewis Carroll
1|Wer schrieb „Heidi“?|Johanna Spyri|Astrid Lindgren|James Matthew Barrie|Enid Blyton
1|Wer schrieb „Alice im Wunderland“?|Lewis Carroll|James Matthew Barrie|Enid Blyton|Johanna Spyri
1|Wer schrieb „Peter Pan“?|James Matthew Barrie|Lewis Carroll|Johanna Spyri|Enid Blyton
2|Wer schrieb „Das Sams“?|Paul Maar|Otfried Preußler|Erich Kästner|James Krüss
2|Wer schrieb „Jim Knopf und Lukas der Lokomotivführer“?|Michael Ende|Otfried Preußler|James Krüss|Erich Kästner
2|Wer schrieb „Das doppelte Lottchen“?|Erich Kästner|James Krüss|Michael Ende|Otfried Preußler
2|Wer schrieb „Die kleine Hexe“?|Otfried Preußler|Erich Kästner|James Krüss|Paul Maar
2|Wer schrieb „Timm Thaler“?|James Krüss|Erich Kästner|Otfried Preußler|Paul Maar
2|Wer schrieb „Pinocchio“?|Carlo Collodi|Julia Donaldson|Selma Lagerlöf|A. A. Milne
2|Wer schrieb „Nils Holgersson“?|Selma Lagerlöf|Rudyard Kipling|Carlo Collodi|A. A. Milne
2|Wer schrieb „Das Dschungelbuch“?|Rudyard Kipling|Carlo Collodi|A. A. Milne|Julia Donaldson
2|Wer schrieb „Pu der Bär“?|A. A. Milne|Julia Donaldson|Rudyard Kipling|Carlo Collodi
2|Wer schrieb „Der Grüffelo“?|Julia Donaldson|A. A. Milne|Carlo Collodi|Selma Lagerlöf
2|Wer schrieb „Moby Dick“?|Herman Melville|Robert Louis Stevenson|Daniel Defoe|Mark Twain
2|Wer schrieb „Die Abenteuer des Tom Sawyer“?|Mark Twain|Herman Melville|Robert Louis Stevenson|Daniel Defoe
2|Wer schrieb „Robinson Crusoe“?|Daniel Defoe|Jonathan Swift|Jack London|Robert Louis Stevenson
2|Wer schrieb „Gullivers Reisen“?|Jonathan Swift|Herman Melville|Daniel Defoe|Mark Twain
2|Wer schrieb „Die Schatzinsel“?|Robert Louis Stevenson|Herman Melville|Daniel Defoe|Jack London
2|Wer schrieb „Der Ruf der Wildnis“?|Jack London|Herman Melville|Daniel Defoe|Mark Twain
2|Wer schrieb „Die drei Musketiere“?|Alexandre Dumas|Victor Hugo|Gustave Flaubert|Jules Verne
2|Wer schrieb „Der Glöckner von Notre-Dame“?|Victor Hugo|Gustave Flaubert|Alexandre Dumas|Jules Verne
2|Wer schrieb „20.000 Meilen unter dem Meer“?|Jules Verne|Alexandre Dumas|Victor Hugo|Gustave Flaubert
2|Wer schrieb „Der Fremde“?|Albert Camus|Alexandre Dumas|Jules Verne|Gustave Flaubert
2|Wer schrieb „Madame Bovary“?|Gustave Flaubert|Victor Hugo|Jules Verne|Albert Camus
2|Wer schrieb „Dracula“?|Bram Stoker|Robert Louis Stevenson|Arthur Conan Doyle|Oscar Wilde
2|Wer schrieb „Frankenstein“?|Mary Shelley|Oscar Wilde|Robert Louis Stevenson|Bram Stoker
2|Wer schrieb „Das Bildnis des Dorian Gray“?|Oscar Wilde|Bram Stoker|Robert Louis Stevenson|Arthur Conan Doyle
2|Wer schrieb „Der Hund von Baskerville“?|Arthur Conan Doyle|Robert Louis Stevenson|Bram Stoker|Mary Shelley
2|Wer schrieb „Dr. Jekyll und Mr. Hyde“?|Robert Louis Stevenson|Arthur Conan Doyle|Oscar Wilde|Bram Stoker
2|Wer schrieb „Oliver Twist“?|Charles Dickens|H. G. Wells|Charlotte Brontë|Emily Brontë
2|Wer schrieb „Stolz und Vorurteil“?|Jane Austen|Charlotte Brontë|Emily Brontë|H. G. Wells
2|Wer schrieb „Sturmhöhe“?|Emily Brontë|Jane Austen|Charlotte Brontë|H. G. Wells
2|Wer schrieb „Die Zeitmaschine“?|H. G. Wells|Jane Austen|Emily Brontë|Charles Dickens
2|Wer schrieb „Jane Eyre“?|Charlotte Brontë|H. G. Wells|Charles Dickens|Jane Austen
2|Wer schrieb „Hamlet“?|William Shakespeare|Heinrich von Kleist|Georg Büchner|Gotthold Ephraim Lessing
2|Wer schrieb „Nathan der Weise“?|Gotthold Ephraim Lessing|Friedrich Schiller|William Shakespeare|Heinrich von Kleist
2|Wer schrieb „Der zerbrochne Krug“?|Heinrich von Kleist|Johann Wolfgang von Goethe|Gotthold Ephraim Lessing|Georg Büchner
2|Wer schrieb „Die Leiden des jungen Werthers“?|Johann Wolfgang von Goethe|Gotthold Ephraim Lessing|Friedrich Schiller|William Shakespeare
2|Wer schrieb „Kabale und Liebe“?|Friedrich Schiller|Gotthold Ephraim Lessing|Georg Büchner|Heinrich von Kleist
2|Wer schrieb „Woyzeck“?|Georg Büchner|Johann Wolfgang von Goethe|William Shakespeare|Gotthold Ephraim Lessing
2|Wer schrieb „Der Prozess“?|Franz Kafka|Hermann Hesse|Thomas Mann|Bertolt Brecht
2|Wer schrieb „Homo Faber“?|Max Frisch|Franz Kafka|Hermann Hesse|Bertolt Brecht
2|Wer schrieb „Der Besuch der alten Dame“?|Friedrich Dürrenmatt|Bertolt Brecht|Thomas Mann|Hermann Hesse
2|Wer schrieb „Mutter Courage und ihre Kinder“?|Bertolt Brecht|Franz Kafka|Friedrich Dürrenmatt|Thomas Mann
2|Wer schrieb „Der Zauberberg“?|Thomas Mann|Bertolt Brecht|Friedrich Dürrenmatt|Hermann Hesse
2|Wer schrieb „Siddhartha“?|Hermann Hesse|Bertolt Brecht|Thomas Mann|Franz Kafka
2|Wer schrieb „Der Vorleser“?|Bernhard Schlink|Frank Schätzing|Wolfgang Herrndorf|Patrick Süskind
2|Wer schrieb „Die Vermessung der Welt“?|Daniel Kehlmann|Patrick Süskind|Hape Kerkeling|Bernhard Schlink
2|Wer schrieb „Tschick“?|Wolfgang Herrndorf|Bernhard Schlink|Daniel Kehlmann|Patrick Süskind
2|Wer schrieb „Der Schwarm“?|Frank Schätzing|Wolfgang Herrndorf|Patrick Süskind|Hape Kerkeling
2|Wer schrieb „Ich bin dann mal weg“?|Hape Kerkeling|Wolfgang Herrndorf|Bernhard Schlink|Patrick Süskind
2|Wer schrieb „Sakrileg“?|Dan Brown|Umberto Eco|Douglas Adams|Noah Gordon
2|Wer schrieb „Der Name der Rose“?|Umberto Eco|Noah Gordon|Douglas Adams|Paulo Coelho
2|Wer schrieb „Die Säulen der Erde“?|Ken Follett|Paulo Coelho|Dan Brown|Douglas Adams
2|Wer schrieb „Der Medicus“?|Noah Gordon|Dan Brown|Paulo Coelho|Douglas Adams
2|Wer schrieb „Per Anhalter durch die Galaxis“?|Douglas Adams|Noah Gordon|Paulo Coelho|Umberto Eco
2|Wer schrieb „Der Alchimist“?|Paulo Coelho|Dan Brown|Noah Gordon|Douglas Adams
2|Wer schrieb „Verblendung“?|Stieg Larsson|Thomas Harris|Agatha Christie|John Grisham
2|Wer schrieb „Mord im Orientexpress“?|Agatha Christie|John Grisham|Thomas Harris|Stephen King
2|Wer schrieb „Carrie“?|Stephen King|Agatha Christie|Thomas Harris|John Grisham
2|Wer schrieb „Das Schweigen der Lämmer“?|Thomas Harris|Stieg Larsson|Agatha Christie|Stephen King
2|Wer schrieb „Die Firma“?|John Grisham|Stieg Larsson|Thomas Harris|Stephen King
2|Wer schrieb „Schöne neue Welt“?|Aldous Huxley|George Orwell|Ray Bradbury|Harper Lee
2|Wer schrieb „Fahrenheit 451“?|Ray Bradbury|Aldous Huxley|F. Scott Fitzgerald|Harper Lee
2|Wer schrieb „Farm der Tiere“?|George Orwell|Ray Bradbury|F. Scott Fitzgerald|Harper Lee
2|Wer schrieb „Der Fänger im Roggen“?|J. D. Salinger|George Orwell|Aldous Huxley|F. Scott Fitzgerald
2|Wer schrieb „Wer die Nachtigall stört“?|Harper Lee|Ray Bradbury|F. Scott Fitzgerald|George Orwell
2|Wer schrieb „Der große Gatsby“?|F. Scott Fitzgerald|Ray Bradbury|Harper Lee|George Orwell
2|Wer schrieb „Das Lied von Eis und Feuer“?|George R. R. Martin|Terry Pratchett|Frank Herbert|C. S. Lewis
2|Wer schrieb „die Scheibenwelt-Romane“?|Terry Pratchett|Frank Herbert|C. S. Lewis|George R. R. Martin
2|Wer schrieb „Der Wüstenplanet“?|Frank Herbert|Terry Pratchett|C. S. Lewis|George R. R. Martin
2|Wer schrieb „Die Chroniken von Narnia“?|C. S. Lewis|Frank Herbert|George R. R. Martin|Terry Pratchett
2|Wer schrieb „Hiob“?|Joseph Roth|Heinrich Mann|Stefan Zweig|Carl Zuckmayer
2|Wer schrieb „Schachnovelle“?|Stefan Zweig|Carl Zuckmayer|Erich Maria Remarque|Klaus Mann
2|Wer schrieb „Professor Unrat“?|Heinrich Mann|Carl Zuckmayer|Stefan Zweig|Klaus Mann
2|Wer schrieb „Der Hauptmann von Köpenick“?|Carl Zuckmayer|Klaus Mann|Heinrich Mann|Joseph Roth
2|Wer schrieb „Mephisto“?|Klaus Mann|Erich Maria Remarque|Stefan Zweig|Heinrich Mann
3|Wer schrieb „Der Schimmelreiter“?|Theodor Storm|Wilhelm Hauff|Annette von Droste-Hülshoff|Gottfried Keller
3|Wer schrieb „Kleider machen Leute“?|Gottfried Keller|Theodor Storm|Joseph von Eichendorff|Wilhelm Hauff
3|Wer schrieb „Die Judenbuche“?|Annette von Droste-Hülshoff|E. T. A. Hoffmann|Joseph von Eichendorff|Wilhelm Hauff
3|Wer schrieb „Das kalte Herz“?|Wilhelm Hauff|Annette von Droste-Hülshoff|Gottfried Keller|E. T. A. Hoffmann
3|Wer schrieb „Der Sandmann“?|E. T. A. Hoffmann|Gottfried Keller|Wilhelm Hauff|Annette von Droste-Hülshoff
3|Wer schrieb „Aus dem Leben eines Taugenichts“?|Joseph von Eichendorff|Annette von Droste-Hülshoff|E. T. A. Hoffmann|Theodor Storm
3|Wer schrieb „Anna Karenina“?|Leo Tolstoi|Nikolai Gogol|Fjodor Dostojewski|Boris Pasternak
3|Wer schrieb „Der Idiot“?|Fjodor Dostojewski|Boris Pasternak|Leo Tolstoi|Anton Tschechow
3|Wer schrieb „Der Kirschgarten“?|Anton Tschechow|Fjodor Dostojewski|Nikolai Gogol|Alexander Solschenizyn
3|Wer schrieb „Doktor Schiwago“?|Boris Pasternak|Nikolai Gogol|Leo Tolstoi|Alexander Solschenizyn
3|Wer schrieb „Die toten Seelen“?|Nikolai Gogol|Anton Tschechow|Leo Tolstoi|Fjodor Dostojewski
3|Wer schrieb „Der Archipel Gulag“?|Alexander Solschenizyn|Boris Pasternak|Nikolai Gogol|Fjodor Dostojewski
3|Wer schrieb „Hundert Jahre Einsamkeit“?|Gabriel García Márquez|Samuel Beckett|Henrik Ibsen|Molière
3|Wer schrieb „Das Geisterhaus“?|Isabel Allende|Voltaire|Henrik Ibsen|Samuel Beckett
3|Wer schrieb „Der eingebildete Kranke“?|Molière|Samuel Beckett|Gabriel García Márquez|Isabel Allende
3|Wer schrieb „Candide“?|Voltaire|Isabel Allende|Gabriel García Márquez|Samuel Beckett
3|Wer schrieb „Nora oder Ein Puppenheim“?|Henrik Ibsen|Samuel Beckett|Isabel Allende|Molière
3|Wer schrieb „Warten auf Godot“?|Samuel Beckett|Isabel Allende|Voltaire|Molière
3|Wer schrieb „Antigone“?|Sophokles|Vergil|Euripides|Ovid
3|Wer schrieb „Metamorphosen“?|Ovid|Platon|Euripides|Vergil
3|Wer schrieb „Aeneis“?|Vergil|Euripides|Ovid|Sophokles
3|Wer schrieb „Medea“?|Euripides|Sophokles|Vergil|Ovid
3|Wer schrieb „Der Staat“?|Platon|Euripides|Vergil|Sophokles
3|Wer schrieb „Ansichten eines Clowns“?|Heinrich Böll|Christa Wolf|Siegfried Lenz|Jurek Becker
3|Wer schrieb „Deutschstunde“?|Siegfried Lenz|Uwe Timm|Jurek Becker|Christa Wolf
3|Wer schrieb „Jakob der Lügner“?|Jurek Becker|Christa Wolf|Uwe Timm|Heinrich Böll
3|Wer schrieb „Der geteilte Himmel“?|Christa Wolf|Heinrich Böll|Jurek Becker|Uwe Timm
3|Wer schrieb „Die Entdeckung der Currywurst“?|Uwe Timm|Jurek Becker|Christa Wolf|Heinrich Böll
3|Wer schrieb „Der Panther“?|Rainer Maria Rilke|Friedrich Schiller|Heinrich Heine|Joseph von Eichendorff
3|Wer schrieb „Deutschland. Ein Wintermärchen“?|Heinrich Heine|Rainer Maria Rilke|Joseph von Eichendorff|Christian Morgenstern
3|Wer schrieb „Die Glocke“?|Friedrich Schiller|Johann Wolfgang von Goethe|Joseph von Eichendorff|Rainer Maria Rilke
3|Wer schrieb „Der Zauberlehrling“?|Johann Wolfgang von Goethe|Rainer Maria Rilke|Christian Morgenstern|Heinrich Heine
3|Wer schrieb „Mondnacht“?|Joseph von Eichendorff|Friedrich Schiller|Johann Wolfgang von Goethe|Christian Morgenstern
3|Wer schrieb „Palmström“?|Christian Morgenstern|Johann Wolfgang von Goethe|Rainer Maria Rilke|Heinrich Heine
2|Wer malte „Das letzte Abendmahl“ in Mailand?|Leonardo da Vinci|Carl Spitzweg|Raffael|Vincent van Gogh
2|Wer malte „Die Sonnenblumen“?|Vincent van Gogh|Raffael|Claude Monet|Leonardo da Vinci
2|Wer malte „Impression, Sonnenaufgang“?|Claude Monet|Raffael|Leonardo da Vinci|Carl Spitzweg
2|Wer malte „Die Schule von Athen“?|Raffael|Claude Monet|Vincent van Gogh|Carl Spitzweg
2|Wer malte „Der arme Poet“?|Carl Spitzweg|Claude Monet|Leonardo da Vinci|Vincent van Gogh
2|Wer malte „Les Demoiselles d’Avignon“?|Pablo Picasso|Salvador Dalí|Piet Mondrian|Franz Marc
2|Wer malte „Komposition mit Rot, Blau und Gelb“?|Piet Mondrian|René Magritte|Franz Marc|Salvador Dalí
2|Wer malte „Dies ist keine Pfeife (Der Verrat der Bilder)“?|René Magritte|Pablo Picasso|Piet Mondrian|Salvador Dalí
2|Wer malte „Die Beständigkeit der Erinnerung“?|Salvador Dalí|Pablo Picasso|Franz Marc|Piet Mondrian
2|Wer malte „Das blaue Pferd I“?|Franz Marc|Piet Mondrian|René Magritte|Salvador Dalí
2|Wer malte „Selbstbildnis mit Dornenhalsband“?|Frida Kahlo|Grant Wood|Edward Hopper|Roy Lichtenstein
2|Wer malte „Nighthawks“?|Edward Hopper|Roy Lichtenstein|Grant Wood|Andy Warhol
2|Wer malte „American Gothic“?|Grant Wood|Frida Kahlo|Andy Warhol|Edward Hopper
2|Wer malte „Campbell’s-Suppendosen“?|Andy Warhol|Frida Kahlo|Edward Hopper|Grant Wood
2|Wer malte „Whaam!“?|Roy Lichtenstein|Frida Kahlo|Grant Wood|Edward Hopper
3|Wer malte „Der Garten der Lüste“?|Hieronymus Bosch|Rembrandt|Diego Velázquez|Jan Vermeer
3|Wer malte „Der Turmbau zu Babel“ von 1563?|Pieter Bruegel der Ältere|Rembrandt|Diego Velázquez|Hieronymus Bosch
3|Wer malte „Die Anatomie des Dr. Tulp“?|Rembrandt|Jan Vermeer|Diego Velázquez|Pieter Bruegel der Ältere
3|Wer malte „Dienstmagd mit Milchkrug“?|Jan Vermeer|Pieter Bruegel der Ältere|Diego Velázquez|Hieronymus Bosch
3|Wer malte „Las Meninas“?|Diego Velázquez|Hieronymus Bosch|Pieter Bruegel der Ältere|Jan Vermeer
3|Wer malte „Die Freiheit führt das Volk“?|Eugène Delacroix|Édouard Manet|Théodore Géricault|Paul Cézanne
3|Wer malte „Das Floß der Medusa“?|Théodore Géricault|Paul Cézanne|Jacques-Louis David|Eugène Delacroix
3|Wer malte „Das Frühstück im Grünen“?|Édouard Manet|Jacques-Louis David|Théodore Géricault|Eugène Delacroix
3|Wer malte „Der Schwur der Horatier“?|Jacques-Louis David|Édouard Manet|Paul Cézanne|Eugène Delacroix
3|Wer malte „Die Kartenspieler“?|Paul Cézanne|Théodore Géricault|Édouard Manet|Jacques-Louis David
3|Wer malte „Die nackte Maja“?|Francisco de Goya|Auguste Renoir|Adolph Menzel|Caspar David Friedrich
3|Wer malte „Der Mönch am Meer“?|Caspar David Friedrich|Adolph Menzel|Francisco de Goya|Auguste Renoir
3|Wer malte „Das Eisenwalzwerk“?|Adolph Menzel|Auguste Renoir|Francisco de Goya|Georges Seurat
3|Wer malte „Bal du moulin de la Galette“?|Auguste Renoir|Adolph Menzel|Caspar David Friedrich|Francisco de Goya
3|Wer malte „Ein Sonntagnachmittag auf der Insel La Grande Jatte“?|Georges Seurat|Auguste Renoir|Caspar David Friedrich|Francisco de Goya
3|Wer malte „Potsdamer Platz“ von 1914?|Ernst Ludwig Kirchner|Otto Dix|Gustav Klimt|Paul Klee
3|Wer malte „Adele Bloch-Bauer I“?|Gustav Klimt|Kasimir Malewitsch|Paul Klee|Ernst Ludwig Kirchner
3|Wer malte „Die Zwitscher-Maschine“?|Paul Klee|Kasimir Malewitsch|Ernst Ludwig Kirchner|Gustav Klimt
3|Wer malte „Großstadt, ein Triptychon“?|Otto Dix|Paul Klee|Ernst Ludwig Kirchner|Gustav Klimt
3|Wer malte „Das Schwarze Quadrat“?|Kasimir Malewitsch|Otto Dix|Paul Klee|Gustav Klimt
2|Welcher Künstler ist bekannt für verhüllte Gebäude?|Christo|Alexander Calder|Keith Haring|Niki de Saint Phalle
2|Welcher Künstler ist bekannt für bunte, rundliche Nana-Figuren?|Niki de Saint Phalle|Christo|Keith Haring|Alexander Calder
2|Welcher Künstler ist bekannt für Schablonen-Graffiti in Großbritannien?|Banksy|Christo|Keith Haring|Alexander Calder
2|Welcher Künstler ist bekannt für Mobiles aus Draht und Metall?|Alexander Calder|Banksy|Christo|Niki de Saint Phalle
2|Welcher Künstler ist bekannt für tanzende Strichmännchen?|Keith Haring|Christo|Alexander Calder|Niki de Saint Phalle
3|Welcher Künstler ist bekannt für Fett und Filz in der Kunst?|Joseph Beuys|Georg Baselitz|Yves Klein|Auguste Rodin
3|Welcher Künstler ist bekannt für Tropfbilder (Drip Painting)?|Jackson Pollock|Georg Baselitz|Joseph Beuys|Auguste Rodin
3|Welcher Künstler ist bekannt für blaue Bilder in einem eigenen Ultramarin?|Yves Klein|Auguste Rodin|Georg Baselitz|Joseph Beuys
3|Welcher Künstler ist bekannt für den „Denker“ aus Bronze?|Auguste Rodin|Georg Baselitz|Jackson Pollock|Yves Klein
3|Welcher Künstler ist bekannt für auf dem Kopf stehende Motive?|Georg Baselitz|Auguste Rodin|Joseph Beuys|Yves Klein
3|Welcher Künstler ist bekannt für bunte Häuser ohne gerade Linien in Wien?|Friedensreich Hundertwasser|Henri de Toulouse-Lautrec|Giuseppe Arcimboldo|Edgar Degas
3|Welcher Künstler ist bekannt für unmögliche Treppen und Muster?|M. C. Escher|Edgar Degas|Friedensreich Hundertwasser|Giuseppe Arcimboldo
3|Welcher Künstler ist bekannt für Obst- und Gemüseporträts?|Giuseppe Arcimboldo|Henri de Toulouse-Lautrec|M. C. Escher|Edgar Degas
3|Welcher Künstler ist bekannt für Tänzerinnen des Balletts?|Edgar Degas|M. C. Escher|Friedensreich Hundertwasser|Giuseppe Arcimboldo
3|Welcher Künstler ist bekannt für Plakate vom Moulin Rouge?|Henri de Toulouse-Lautrec|Giuseppe Arcimboldo|Friedensreich Hundertwasser|Edgar Degas
1|Was bedeutet das Fremdwort „marginal“?|Geringfügig|Vorübergehend|Dauerhaft|Wirksam
1|Was bedeutet das Fremdwort „temporär“?|Vorübergehend|Wirksam|Durchsichtig|Geringfügig
1|Was bedeutet das Fremdwort „permanent“?|Dauerhaft|Durchsichtig|Wirksam|Geringfügig
1|Was bedeutet das Fremdwort „transparent“?|Durchsichtig|Dauerhaft|Geringfügig|Vorübergehend
1|Was bedeutet das Fremdwort „effektiv“?|Wirksam|Dauerhaft|Vorübergehend|Geringfügig
2|Was bedeutet das Fremdwort „obsolet“?|Veraltet, überflüssig|Kurz und knapp|Üppig|Ausdrücklich
2|Was bedeutet das Fremdwort „explizit“?|Ausdrücklich|Kurz und knapp|Üppig|Zwiespältig
2|Was bedeutet das Fremdwort „ambivalent“?|Zwiespältig|Veraltet, überflüssig|Mehrfach vorhanden|Üppig
2|Was bedeutet das Fremdwort „redundant“?|Mehrfach vorhanden|Ausdrücklich|Zwiespältig|Kurz und knapp
2|Was bedeutet das Fremdwort „lapidar“?|Kurz und knapp|Ausdrücklich|Üppig|Veraltet, überflüssig
2|Was bedeutet das Fremdwort „opulent“?|Üppig|Veraltet, überflüssig|Kurz und knapp|Ausdrücklich
2|Was bedeutet das Fremdwort „eloquent“?|Redegewandt|Gutgläubig|Träge, teilnahmslos|In sich gekehrt
2|Was bedeutet das Fremdwort „arrogant“?|Überheblich|In sich gekehrt|Redegewandt|Träge, teilnahmslos
2|Was bedeutet das Fremdwort „lethargisch“?|Träge, teilnahmslos|Aufbrausend|Redegewandt|In sich gekehrt
2|Was bedeutet das Fremdwort „cholerisch“?|Aufbrausend|In sich gekehrt|Überheblich|Gutgläubig
2|Was bedeutet das Fremdwort „naiv“?|Gutgläubig|In sich gekehrt|Redegewandt|Träge, teilnahmslos
2|Was bedeutet das Fremdwort „introvertiert“?|In sich gekehrt|Überheblich|Aufbrausend|Gutgläubig
2|Was bedeutet das Fremdwort „plausibel“?|Einleuchtend|Knapp und treffend|Ungenau|Verdächtig
2|Was bedeutet das Fremdwort „suspekt“?|Verdächtig|Ungenau|Logisch zwingend|Einleuchtend
2|Was bedeutet das Fremdwort „rudimentär“?|Nur in Ansätzen vorhanden|Einleuchtend|Knapp und treffend|Ungenau
2|Was bedeutet das Fremdwort „prägnant“?|Knapp und treffend|Logisch zwingend|Einleuchtend|Verdächtig
2|Was bedeutet das Fremdwort „stringent“?|Logisch zwingend|Nur in Ansätzen vorhanden|Einleuchtend|Verdächtig
2|Was bedeutet das Fremdwort „vage“?|Ungenau|Nur in Ansätzen vorhanden|Knapp und treffend|Verdächtig
2|Was bedeutet das Fremdwort „kongruent“?|Deckungsgleich|Gleichzeitig|Annähernd|Gleichwertig
2|Was bedeutet das Fremdwort „synchron“?|Gleichzeitig|Zeitlich geordnet|Gleichwertig|Annähernd
2|Was bedeutet das Fremdwort „chronologisch“?|Zeitlich geordnet|Geradlinig|Gleichzeitig|Deckungsgleich
2|Was bedeutet das Fremdwort „linear“?|Geradlinig|Deckungsgleich|Zeitlich geordnet|Gleichwertig
2|Was bedeutet das Fremdwort „approximativ“?|Annähernd|Zeitlich geordnet|Gleichzeitig|Geradlinig
2|Was bedeutet das Fremdwort „äquivalent“?|Gleichwertig|Zeitlich geordnet|Annähernd|Gleichzeitig
2|Was bedeutet das Fremdwort „Intention“?|Absicht|Hochgefühl|Beleidigung|Zweifel
2|Was bedeutet das Fremdwort „Resilienz“?|Widerstandskraft|Beleidigung|Ausgleich durch Nachgeben|Absicht
2|Was bedeutet das Fremdwort „Kompromiss“?|Ausgleich durch Nachgeben|Zweifel|Widerstandskraft|Hochgefühl
2|Was bedeutet das Fremdwort „Affront“?|Beleidigung|Widerstandskraft|Zweifel|Hochgefühl
2|Was bedeutet das Fremdwort „Euphorie“?|Hochgefühl|Ausgleich durch Nachgeben|Absicht|Widerstandskraft
2|Was bedeutet das Fremdwort „Skepsis“?|Zweifel|Ausgleich durch Nachgeben|Absicht|Beleidigung
3|Was bedeutet das Fremdwort „Koryphäe“?|Herausragender Fachmann|Neuling|Menschenfeind|Gewaltherrscher
3|Was bedeutet das Fremdwort „Misanthrop“?|Menschenfeind|Neuling|Enthaltsam lebender Mensch|Gewaltherrscher
3|Was bedeutet das Fremdwort „Philanthrop“?|Menschenfreund|Gewaltherrscher|Herausragender Fachmann|Enthaltsam lebender Mensch
3|Was bedeutet das Fremdwort „Despot“?|Gewaltherrscher|Menschenfeind|Neuling|Menschenfreund
3|Was bedeutet das Fremdwort „Asket“?|Enthaltsam lebender Mensch|Herausragender Fachmann|Neuling|Menschenfreund
3|Was bedeutet das Fremdwort „Novize“?|Neuling|Gewaltherrscher|Menschenfreund|Menschenfeind
3|Was bedeutet das Fremdwort „lakonisch“?|Kurz und trocken|Unterwürfig|Selbstgefällig-spöttisch|Zweifelhaft
3|Was bedeutet das Fremdwort „larmoyant“?|Weinerlich|Kurz und trocken|Zweifelhaft|Widerspenstig
3|Was bedeutet das Fremdwort „süffisant“?|Selbstgefällig-spöttisch|Unterwürfig|Widerspenstig|Kurz und trocken
3|Was bedeutet das Fremdwort „renitent“?|Widerspenstig|Zweifelhaft|Unterwürfig|Weinerlich
3|Was bedeutet das Fremdwort „devot“?|Unterwürfig|Selbstgefällig-spöttisch|Kurz und trocken|Weinerlich
3|Was bedeutet das Fremdwort „dubios“?|Zweifelhaft|Weinerlich|Selbstgefällig-spöttisch|Unterwürfig
3|Was bedeutet das Fremdwort „Quintessenz“?|Das Wesentliche|Gemisch aus Verschiedenem|Laie, Stümper|Beispielgebender Fall
3|Was bedeutet das Fremdwort „Paradigma“?|Denkmuster, Vorbild|Das Wesentliche|Beispielgebender Fall|Frevel
3|Was bedeutet das Fremdwort „Präzedenzfall“?|Beispielgebender Fall|Das Wesentliche|Gemisch aus Verschiedenem|Frevel
3|Was bedeutet das Fremdwort „Dilettant“?|Laie, Stümper|Denkmuster, Vorbild|Beispielgebender Fall|Gemisch aus Verschiedenem
3|Was bedeutet das Fremdwort „Konglomerat“?|Gemisch aus Verschiedenem|Frevel|Das Wesentliche|Denkmuster, Vorbild
3|Was bedeutet das Fremdwort „Sakrileg“?|Frevel|Laie, Stümper|Das Wesentliche|Denkmuster, Vorbild
3|Was bedeutet das Fremdwort „insistieren“?|Auf etwas bestehen|Vorsichtig erkunden|Gerüchte verbreiten|Sich aufregen
3|Was bedeutet das Fremdwort „kolportieren“?|Gerüchte verbreiten|Sich aufregen|Aufgeben|Vorsichtig erkunden
3|Was bedeutet das Fremdwort „desavouieren“?|Bloßstellen|Vorsichtig erkunden|Gerüchte verbreiten|Auf etwas bestehen
3|Was bedeutet das Fremdwort „echauffieren“?|Sich aufregen|Auf etwas bestehen|Vorsichtig erkunden|Bloßstellen
3|Was bedeutet das Fremdwort „kapitulieren“?|Aufgeben|Bloßstellen|Auf etwas bestehen|Gerüchte verbreiten
3|Was bedeutet das Fremdwort „sondieren“?|Vorsichtig erkunden|Gerüchte verbreiten|Auf etwas bestehen|Bloßstellen
1|Was meint die Redensart „ins Fettnäpfchen treten“?|Jemanden ungewollt blamieren oder kränken|Zwei Dinge auf einmal erledigen|Etwas nicht verstehen|Nicht übertreiben
1|Was meint die Redensart „die Kirche im Dorf lassen“?|Nicht übertreiben|Etwas nicht verstehen|Jemanden ungewollt blamieren oder kränken|Zwei Dinge auf einmal erledigen
1|Was meint die Redensart „zwei Fliegen mit einer Klappe schlagen“?|Zwei Dinge auf einmal erledigen|Etwas nicht verstehen|Nicht übertreiben|Jemanden ungewollt blamieren oder kränken
1|Was meint die Redensart „auf dem Schlauch stehen“?|Etwas nicht verstehen|Zwei Dinge auf einmal erledigen|Jemanden ungewollt blamieren oder kränken|Nicht übertreiben
1|Was meint die Redensart „Tomaten auf den Augen haben“?|Etwas Offensichtliches übersehen|Aus Angst einen Rückzieher machen|Etwas genau richtig benennen|Nachsichtig sein
1|Was meint die Redensart „den Nagel auf den Kopf treffen“?|Etwas genau richtig benennen|Nachsichtig sein|Aus Angst einen Rückzieher machen|Etwas Offensichtliches übersehen
1|Was meint die Redensart „ein Auge zudrücken“?|Nachsichtig sein|Etwas genau richtig benennen|Aus Angst einen Rückzieher machen|Etwas Offensichtliches übersehen
1|Was meint die Redensart „kalte Füße bekommen“?|Aus Angst einen Rückzieher machen|Etwas Offensichtliches übersehen|Etwas genau richtig benennen|Nachsichtig sein
2|Was meint die Redensart „jemandem einen Bären aufbinden“?|Jemanden anschwindeln|Sterben|Glück haben|Etwas Überflüssiges tun
2|Was meint die Redensart „die Katze aus dem Sack lassen“?|Ein Geheimnis verraten|Glück haben|Jemanden anschwindeln|Etwas Überflüssiges tun
2|Was meint die Redensart „Eulen nach Athen tragen“?|Etwas Überflüssiges tun|Jemanden anschwindeln|Sterben|Glück haben
2|Was meint die Redensart „den Löffel abgeben“?|Sterben|Glück haben|Ein Geheimnis verraten|Jemanden anschwindeln
2|Was meint die Redensart „Schwein haben“?|Glück haben|Ein Geheimnis verraten|Sterben|Jemanden anschwindeln
2|Was meint die Redensart „etwas auf die lange Bank schieben“?|Etwas hinauszögern|Die Wahrheit sagen|Aufgeben|Nicht zur Sache kommen
2|Was meint die Redensart „auf großem Fuß leben“?|Verschwenderisch leben|Aufgeben|Etwas hinauszögern|Die Wahrheit sagen
2|Was meint die Redensart „das Handtuch werfen“?|Aufgeben|Verschwenderisch leben|Nicht zur Sache kommen|Etwas hinauszögern
2|Was meint die Redensart „jemandem reinen Wein einschenken“?|Die Wahrheit sagen|Etwas hinauszögern|Aufgeben|Verschwenderisch leben
2|Was meint die Redensart „um den heißen Brei reden“?|Nicht zur Sache kommen|Verschwenderisch leben|Die Wahrheit sagen|Aufgeben
2|Was meint die Redensart „Haare auf den Zähnen haben“?|Schlagfertig und angriffslustig sein|Wertvolles an Unwürdige verschwenden|Das Schlimmste heraufbeschwören|Herunterkommen
2|Was meint die Redensart „Hals über Kopf“?|Überstürzt|Das Schlimmste heraufbeschwören|Herunterkommen|Wertvolles an Unwürdige verschwenden
2|Was meint die Redensart „auf den Hund kommen“?|Herunterkommen|Schlagfertig und angriffslustig sein|Das Schlimmste heraufbeschwören|Überstürzt
2|Was meint die Redensart „Perlen vor die Säue werfen“?|Wertvolles an Unwürdige verschwenden|Herunterkommen|Schlagfertig und angriffslustig sein|Das Schlimmste heraufbeschwören
2|Was meint die Redensart „den Teufel an die Wand malen“?|Das Schlimmste heraufbeschwören|Überstürzt|Schlagfertig und angriffslustig sein|Herunterkommen
2|Was meint die Redensart „am Hungertuch nagen“?|Sehr arm sein|Der Arbeit fernbleiben|Jemanden streng ermahnen|Private Dinge erzählen
2|Was meint die Redensart „blau machen“?|Der Arbeit fernbleiben|Private Dinge erzählen|Sehr arm sein|Jemanden streng ermahnen
2|Was meint die Redensart „die Leviten lesen“?|Jemanden streng ermahnen|Private Dinge erzählen|Heimlich etwas planen|Der Arbeit fernbleiben
2|Was meint die Redensart „etwas im Schilde führen“?|Heimlich etwas planen|Jemanden streng ermahnen|Sehr arm sein|Private Dinge erzählen
2|Was meint die Redensart „aus dem Nähkästchen plaudern“?|Private Dinge erzählen|Heimlich etwas planen|Der Arbeit fernbleiben|Jemanden streng ermahnen
3|Was meint die Redensart „sich mit fremden Federn schmücken“?|Leistungen anderer als eigene ausgeben|Eine unumkehrbare Entscheidung treffen|Ständig drohende Gefahr|Kaum lösbares Problem
3|Was meint die Redensart „den Rubikon überschreiten“?|Eine unumkehrbare Entscheidung treffen|Zu teuer erkaufter Erfolg|Leistungen anderer als eigene ausgeben|Kaum lösbares Problem
3|Was meint die Redensart „ein Pyrrhussieg“?|Zu teuer erkaufter Erfolg|Eine unumkehrbare Entscheidung treffen|Kaum lösbares Problem|Leistungen anderer als eigene ausgeben
3|Was meint die Redensart „ein Damoklesschwert“?|Ständig drohende Gefahr|Leistungen anderer als eigene ausgeben|Zu teuer erkaufter Erfolg|Kaum lösbares Problem
3|Was meint die Redensart „ein gordischer Knoten“?|Kaum lösbares Problem|Leistungen anderer als eigene ausgeben|Eine unumkehrbare Entscheidung treffen|Ständig drohende Gefahr
1|Was bedeutet das englische Wort „kitchen“?|Küche|Kirche|Stuhl|Kirsche
1|Was bedeutet das englische Wort „chicken“?|Huhn|Kirsche|Küche|Stuhl
1|Was bedeutet das englische Wort „church“?|Kirche|Kirsche|Huhn|Stuhl
1|Was bedeutet das englische Wort „cherry“?|Kirsche|Küche|Stuhl|Huhn
1|Was bedeutet das englische Wort „chair“?|Stuhl|Kirsche|Kirche|Huhn
2|Was bedeutet das englische Wort „become“?|Werden|Geschenk|Turnhalle|Tapfer
2|Was bedeutet das englische Wort „gift“?|Geschenk|Werden|Tapfer|Nebel
2|Was bedeutet das englische Wort „brave“?|Tapfer|Werden|Geschenk|Nebel
2|Was bedeutet das englische Wort „gymnasium“?|Turnhalle|Werden|Geschenk|Wer
2|Was bedeutet das englische Wort „mist“?|Nebel|Tapfer|Wer|Turnhalle
2|Was bedeutet das englische Wort „who“?|Wer|Nebel|Turnhalle|Geschenk
2|Was bedeutet das englische Wort „actually“?|Eigentlich, tatsächlich|Rezept zum Kochen|Stoff|Quittung
2|Was bedeutet das englische Wort „eventually“?|Schließlich|Rezept zum Kochen|Quittung|Stoff
2|Was bedeutet das englische Wort „sensible“?|Vernünftig|Stoff|Rezept zum Kochen|Quittung
2|Was bedeutet das englische Wort „fabric“?|Stoff|Eigentlich, tatsächlich|Rezept zum Kochen|Schließlich
2|Was bedeutet das englische Wort „receipt“?|Quittung|Stoff|Rezept zum Kochen|Eigentlich, tatsächlich
2|Was bedeutet das englische Wort „recipe“?|Rezept zum Kochen|Quittung|Vernünftig|Stoff
3|Was bedeutet das englische Wort „thimble“?|Fingerhut|Löwenzahn|Igel|Rote Bete
3|Was bedeutet das englische Wort „hedgehog“?|Igel|Rote Bete|Fingerhut|Eichhörnchen
3|Was bedeutet das englische Wort „ladybird“?|Marienkäfer|Eichhörnchen|Löwenzahn|Igel
3|Was bedeutet das englische Wort „dandelion“?|Löwenzahn|Marienkäfer|Igel|Eichhörnchen
3|Was bedeutet das englische Wort „squirrel“?|Eichhörnchen|Igel|Marienkäfer|Löwenzahn
3|Was bedeutet das englische Wort „beetroot“?|Rote Bete|Löwenzahn|Fingerhut|Igel
1|Was heißt „Hallo“ auf Spanisch?|Hola|Por favor|Adiós|Gracias
1|Was heißt „Danke“ auf Spanisch?|Gracias|Sí|Adiós|Por favor
1|Was heißt „Bitte“ auf Spanisch?|Por favor|Adiós|Gracias|Sí
1|Was heißt „Tschüss“ auf Spanisch?|Adiós|Por favor|Sí|Gracias
1|Was heißt „Ja“ auf Spanisch?|Sí|Hola|Gracias|Por favor
2|Was heißt „Haus“ auf Spanisch?|Casa|Cerveza|Calle|Playa
2|Was heißt „Strand“ auf Spanisch?|Playa|Agua|Cerveza|Calle
2|Was heißt „Wasser“ auf Spanisch?|Agua|Playa|Casa|Amigo
2|Was heißt „Bier“ auf Spanisch?|Cerveza|Amigo|Agua|Playa
2|Was heißt „Freund“ auf Spanisch?|Amigo|Casa|Calle|Cerveza
2|Was heißt „Straße“ auf Spanisch?|Calle|Amigo|Cerveza|Agua
3|Was heißt „Hund“ auf Spanisch?|Perro|Rojo|Lunes|Gato
3|Was heißt „Katze“ auf Spanisch?|Gato|Rojo|Queso|Lunes
3|Was heißt „rot“ auf Spanisch?|Rojo|Perro|Llave|Gato
3|Was heißt „Montag“ auf Spanisch?|Lunes|Rojo|Queso|Gato
3|Was heißt „Schlüssel“ auf Spanisch?|Llave|Perro|Rojo|Gato
3|Was heißt „Käse“ auf Spanisch?|Queso|Gato|Rojo|Llave
2|Was heißt „Guten Tag“ auf Italienisch?|Buongiorno|Arrivederci|Buonanotte|Prego
2|Was heißt „Gute Nacht“ auf Italienisch?|Buonanotte|Buongiorno|Arrivederci|Prego
2|Was heißt „Entschuldigung“ auf Italienisch?|Scusi|Arrivederci|Buonanotte|Buongiorno
2|Was heißt „Auf Wiedersehen“ auf Italienisch?|Arrivederci|Buonanotte|Scusi|Prego
2|Was heißt „Bitte“ auf Italienisch?|Prego|Buonanotte|Scusi|Buongiorno
3|Was heißt „Erdbeere“ auf Italienisch?|Fragola|Pane|Prosciutto|Conto
3|Was heißt „Zitrone“ auf Italienisch?|Limone|Pane|Fragola|Latte
3|Was heißt „Milch“ auf Italienisch?|Latte|Conto|Pane|Prosciutto
3|Was heißt „Brot“ auf Italienisch?|Pane|Limone|Fragola|Latte
3|Was heißt „Rechnung“ auf Italienisch?|Conto|Pane|Latte|Limone
3|Was heißt „Schinken“ auf Italienisch?|Prosciutto|Limone|Pane|Fragola
2|Was heißt „Danke“ auf Französisch?|Merci|S’il vous plaît|Bonne nuit|Au revoir
2|Was heißt „Auf Wiedersehen“ auf Französisch?|Au revoir|S’il vous plaît|Bonne nuit|Merci
2|Was heißt „Bitte“ auf Französisch?|S’il vous plaît|Bonne nuit|Au revoir|Merci
2|Was heißt „Gute Nacht“ auf Französisch?|Bonne nuit|S’il vous plaît|Je t’aime|Au revoir
2|Was heißt „Ich liebe dich“ auf Französisch?|Je t’aime|Au revoir|Bonne nuit|Merci
3|Was heißt „Käse“ auf Französisch?|Fromage|Boulangerie|Pluie|Mer
3|Was heißt „Kartoffel“ auf Französisch?|Pomme de terre|Papillon|Boulangerie|Fromage
3|Was heißt „Schmetterling“ auf Französisch?|Papillon|Pluie|Fromage|Boulangerie
3|Was heißt „Meer“ auf Französisch?|Mer|Papillon|Pluie|Boulangerie
3|Was heißt „Regen“ auf Französisch?|Pluie|Mer|Fromage|Pomme de terre
3|Was heißt „Bäckerei“ auf Französisch?|Boulangerie|Fromage|Papillon|Pluie
2|In welcher Sprache sagt man „Tack“ für Danke?|Schwedisch|Portugiesisch|Niederländisch|Russisch
2|In welcher Sprache sagt man „Dziękuję“ für Danke?|Polnisch|Niederländisch|Russisch|Japanisch
2|In welcher Sprache sagt man „Spasibo“ für Danke?|Russisch|Portugiesisch|Polnisch|Japanisch
2|In welcher Sprache sagt man „Arigatō“ für Danke?|Japanisch|Polnisch|Schwedisch|Russisch
2|In welcher Sprache sagt man „Obrigado“ für Danke?|Portugiesisch|Japanisch|Polnisch|Russisch
2|In welcher Sprache sagt man „Dank je“ für Danke?|Niederländisch|Polnisch|Japanisch|Schwedisch
3|In welcher Sprache sagt man „Kiitos“ für Danke?|Finnisch|Ungarisch|Kroatisch|Griechisch
3|In welcher Sprache sagt man „Köszönöm“ für Danke?|Ungarisch|Griechisch|Kroatisch|Chinesisch
3|In welcher Sprache sagt man „Efcharistó“ für Danke?|Griechisch|Finnisch|Chinesisch|Ungarisch
3|In welcher Sprache sagt man „Teşekkürler“ für Danke?|Türkisch|Ungarisch|Kroatisch|Finnisch
3|In welcher Sprache sagt man „Hvala“ für Danke?|Kroatisch|Griechisch|Türkisch|Ungarisch
3|In welcher Sprache sagt man „Xièxie“ für Danke?|Chinesisch|Griechisch|Finnisch|Kroatisch
2|Was bedeutet der lateinische Ausdruck „Veni, vidi, vici“?|Ich kam, ich sah, ich siegte|Der Würfel ist gefallen|Ich denke, also bin ich|Bedenke, dass du stirbst
2|Was bedeutet der lateinische Ausdruck „Cogito, ergo sum“?|Ich denke, also bin ich|Der Würfel ist gefallen|Irren ist menschlich|Bedenke, dass du stirbst
2|Was bedeutet der lateinische Ausdruck „Errare humanum est“?|Irren ist menschlich|Ich denke, also bin ich|Bedenke, dass du stirbst|Der Würfel ist gefallen
2|Was bedeutet der lateinische Ausdruck „Alea iacta est“?|Der Würfel ist gefallen|Ich denke, also bin ich|Bedenke, dass du stirbst|Irren ist menschlich
2|Was bedeutet der lateinische Ausdruck „Memento mori“?|Bedenke, dass du stirbst|Ich kam, ich sah, ich siegte|Der Würfel ist gefallen|Irren ist menschlich
2|Was bedeutet der lateinische Ausdruck „ad acta“?|Zu den Akten|Gleichrangig|Aus dem Stegreif|Umgekehrt
2|Was bedeutet der lateinische Ausdruck „pro forma“?|Der Form halber|Umgekehrt|An sich|Aus dem Stegreif
2|Was bedeutet der lateinische Ausdruck „per se“?|An sich|Zu den Akten|Umgekehrt|Aus dem Stegreif
2|Was bedeutet der lateinische Ausdruck „vice versa“?|Umgekehrt|Zu den Akten|Der Form halber|An sich
2|Was bedeutet der lateinische Ausdruck „ad hoc“?|Aus dem Stegreif|Der Form halber|Gleichrangig|An sich
2|Was bedeutet der lateinische Ausdruck „ex aequo“?|Gleichrangig|Der Form halber|Umgekehrt|Aus dem Stegreif
3|Was bedeutet der lateinische Ausdruck „in flagranti“?|Auf frischer Tat|Gegenwärtiger Zustand|Wohl oder übel|Unerwünschte Person
3|Was bedeutet der lateinische Ausdruck „nolens volens“?|Wohl oder übel|Ein Teil für das Ganze|Leistung für Gegenleistung|Auf frischer Tat
3|Was bedeutet der lateinische Ausdruck „persona non grata“?|Unerwünschte Person|Leistung für Gegenleistung|Auf frischer Tat|Ein Teil für das Ganze
3|Was bedeutet der lateinische Ausdruck „quid pro quo“?|Leistung für Gegenleistung|Unerwünschte Person|Auf frischer Tat|Gegenwärtiger Zustand
3|Was bedeutet der lateinische Ausdruck „status quo“?|Gegenwärtiger Zustand|Leistung für Gegenleistung|Ein Teil für das Ganze|Unerwünschte Person
3|Was bedeutet der lateinische Ausdruck „pars pro toto“?|Ein Teil für das Ganze|Gegenwärtiger Zustand|Auf frischer Tat|Unerwünschte Person
3|Woher stammt das Wort „Alkohol“ ursprünglich?|Aus dem Arabischen|Von einem englischen Familiennamen|Aus dem Griechischen|Aus dem Japanischen
3|Woher stammt das Wort „Pyjama“ ursprünglich?|Aus dem Hindi und Persischen|Aus dem Japanischen|Aus dem Lateinischen|Von einem englischen Familiennamen
3|Woher stammt das Wort „Boykott“ ursprünglich?|Von einem englischen Familiennamen|Aus dem Griechischen|Aus dem Japanischen|Aus dem Lateinischen
3|Woher stammt das Wort „Karaoke“ ursprünglich?|Aus dem Japanischen|Aus dem Arabischen|Aus dem Hindi und Persischen|Aus dem Lateinischen
3|Woher stammt das Wort „Demokratie“ ursprünglich?|Aus dem Griechischen|Aus dem Arabischen|Aus dem Japanischen|Von einem englischen Familiennamen
3|Woher stammt das Wort „Fenster“ ursprünglich?|Aus dem Lateinischen|Aus dem Griechischen|Aus dem Japanischen|Von einem englischen Familiennamen
3|Woher stammt das Wort „Sauna“ ursprünglich?|Aus dem Finnischen|Aus dem Ungarischen|Aus dem Aztekischen|Aus dem Norwegischen
3|Woher stammt das Wort „Ski“ ursprünglich?|Aus dem Norwegischen|Aus dem Aztekischen|Aus einer Sprache Australiens|Aus dem Ungarischen
3|Woher stammt das Wort „Gulasch“ ursprünglich?|Aus dem Ungarischen|Aus einer Sprache Australiens|Aus dem Finnischen|Aus dem Norwegischen
3|Woher stammt das Wort „Roboter“ ursprünglich?|Aus dem Tschechischen|Aus einer Sprache Australiens|Aus dem Norwegischen|Aus dem Finnischen
3|Woher stammt das Wort „Känguru“ ursprünglich?|Aus einer Sprache Australiens|Aus dem Finnischen|Aus dem Aztekischen|Aus dem Tschechischen
3|Woher stammt das Wort „Schokolade“ ursprünglich?|Aus dem Aztekischen|Aus dem Ungarischen|Aus dem Tschechischen|Aus dem Norwegischen
1|In welchem Märchen kommt ein verlorener Schuh vor?|Aschenputtel|Schneewittchen|Hänsel und Gretel|Rotkäppchen
1|In welchem Märchen kommt ein Haus aus Lebkuchen vor?|Hänsel und Gretel|Aschenputtel|Schneewittchen|Dornröschen
1|In welchem Märchen kommt eine Spindel und ein hundertjähriger Schlaf vor?|Dornröschen|Rotkäppchen|Hänsel und Gretel|Schneewittchen
1|In welchem Märchen kommt ein vergifteter Apfel vor?|Schneewittchen|Dornröschen|Rotkäppchen|Aschenputtel
1|In welchem Märchen kommt eine Großmutter im Bauch des Wolfs vor?|Rotkäppchen|Dornröschen|Schneewittchen|Hänsel und Gretel
2|In welchem Märchen kommt ein Mädchen, das Betten ausschüttelt, vor?|Frau Holle|Das tapfere Schneiderlein|Die Prinzessin auf der Erbse|Die Sterntaler
2|In welchem Märchen kommt ein sehr empfindliches Mädchen auf 20 Matratzen vor?|Die Prinzessin auf der Erbse|Die Sterntaler|Frau Holle|Das tapfere Schneiderlein
2|In welchem Märchen kommt ein Mädchen, das sein letztes Hemd verschenkt, vor?|Die Sterntaler|Frau Holle|Vom Fischer und seiner Frau|Die Prinzessin auf der Erbse
2|In welchem Märchen kommt ein Butt, der Wünsche erfüllt, vor?|Vom Fischer und seiner Frau|Die Prinzessin auf der Erbse|Frau Holle|Das tapfere Schneiderlein
2|In welchem Märchen kommt ein Herrscher, der nackt durch die Stadt zieht, vor?|Des Kaisers neue Kleider|Aladin und die Wunderlampe|Hans im Glück|Das hässliche Entlein
2|In welchem Märchen kommt ein Klumpen Gold, der immer weiter eingetauscht wird, vor?|Hans im Glück|Aladin und die Wunderlampe|Das hässliche Entlein|Ali Baba und die 40 Räuber
2|In welchem Märchen kommt ein Geist in einer Öllampe vor?|Aladin und die Wunderlampe|Das hässliche Entlein|Hans im Glück|Des Kaisers neue Kleider
2|In welchem Märchen kommt der Spruch „Sesam, öffne dich!“, vor?|Ali Baba und die 40 Räuber|Hans im Glück|Aladin und die Wunderlampe|Des Kaisers neue Kleider
2|In welchem Märchen kommt ein Küken, das zum Schwan wird, vor?|Das hässliche Entlein|Des Kaisers neue Kleider|Hans im Glück|Aladin und die Wunderlampe
3|Von welchem Architekten stammt die Glaspyramide am Louvre?|I. M. Pei|Jørn Utzon|Daniel Libeskind|Norman Foster
3|Von welchem Architekten stammt das Guggenheim-Museum in Bilbao?|Frank Gehry|Norman Foster|I. M. Pei|Jørn Utzon
3|Von welchem Architekten stammt die Glaskuppel des Reichstags?|Norman Foster|Daniel Libeskind|Frank Gehry|I. M. Pei
3|Von welchem Architekten stammt die Oper von Sydney?|Jørn Utzon|Frank Gehry|Norman Foster|Daniel Libeskind
3|Von welchem Architekten stammt das Jüdische Museum in Berlin?|Daniel Libeskind|Norman Foster|I. M. Pei|Frank Gehry
3|Von welchem Architekten stammt der Einsteinturm in Potsdam?|Erich Mendelsohn|Ludwig Mies van der Rohe|Karl Friedrich Schinkel|Walter Gropius
3|Von welchem Architekten stammt das Bauhausgebäude in Dessau?|Walter Gropius|Ludwig Mies van der Rohe|Erich Mendelsohn|Günter Behnisch
3|Von welchem Architekten stammt die Neue Nationalgalerie in Berlin?|Ludwig Mies van der Rohe|Walter Gropius|Erich Mendelsohn|Günter Behnisch
3|Von welchem Architekten stammt das Olympiastadion von München mit Zeltdach?|Günter Behnisch|Walter Gropius|Ludwig Mies van der Rohe|Karl Friedrich Schinkel
3|Von welchem Architekten stammt das Alte Museum in Berlin?|Karl Friedrich Schinkel|Ludwig Mies van der Rohe|Günter Behnisch|Erich Mendelsohn
3|In welcher Stadt steht das Museum Eremitage?|Sankt Petersburg|Madrid|Paris|New York
3|In welcher Stadt steht das Museum Tate Modern?|London|Paris|Florenz|Sankt Petersburg
3|In welcher Stadt steht das Museum MoMA?|New York|Madrid|Florenz|Paris
3|In welcher Stadt steht das Museum Centre Pompidou?|Paris|Madrid|New York|Sankt Petersburg
3|In welcher Stadt steht das Museum Städel?|Frankfurt|Berlin|Nürnberg|Köln
3|In welcher Stadt steht das Museum Alte Pinakothek?|München|Dresden|Frankfurt|Berlin
3|In welcher Stadt steht das Museum Pergamonmuseum?|Berlin|München|Nürnberg|Frankfurt
3|In welcher Stadt steht das Museum Grünes Gewölbe?|Dresden|Köln|München|Frankfurt
3|In welcher Stadt steht das Museum Germanisches Nationalmuseum?|Nürnberg|Berlin|Köln|Frankfurt
3|In welcher Stadt steht das Museum Museum Ludwig?|Köln|Berlin|Dresden|Nürnberg
2|Wie lautet der Fachbegriff für ein Wort mit gegenteiliger Bedeutung?|Antonym|Synonym|Akronym|Homonym
2|Wie lautet der Fachbegriff für ein Wort mit gleicher Bedeutung?|Synonym|Homonym|Pseudonym|Antonym
2|Wie lautet der Fachbegriff für ein Wort mit mehreren Bedeutungen wie „Bank“?|Homonym|Synonym|Pseudonym|Antonym
2|Wie lautet der Fachbegriff für ein Kurzwort aus Anfangsbuchstaben?|Akronym|Pseudonym|Synonym|Homonym
2|Wie lautet der Fachbegriff für einen Decknamen eines Autors?|Pseudonym|Antonym|Akronym|Homonym
3|Wie lautet der Fachbegriff für eine Übertreibung?|Hyperbel|Onomatopoesie|Euphemismus|Anapher
3|Wie lautet der Fachbegriff für eine Beschönigung wie „entschlafen“?|Euphemismus|Onomatopoesie|Rhetorische Frage|Oxymoron
3|Wie lautet der Fachbegriff für eine Lautmalerei wie „kikeriki“?|Onomatopoesie|Anapher|Oxymoron|Rhetorische Frage
3|Wie lautet der Fachbegriff für die Wiederholung am Satzanfang?|Anapher|Rhetorische Frage|Onomatopoesie|Oxymoron
3|Wie lautet der Fachbegriff für eine Frage ohne erwartete Antwort?|Rhetorische Frage|Oxymoron|Anapher|Euphemismus
3|Wie lautet der Fachbegriff für einen Widerspruch wie „bittersüß“?|Oxymoron|Euphemismus|Onomatopoesie|Anapher
2|Wie lautet der Fachbegriff für das Hauptwort?|Substantiv|Adjektiv|Präposition|Pronomen
2|Wie lautet der Fachbegriff für das Eigenschaftswort?|Adjektiv|Präposition|Adverb|Verb
2|Wie lautet der Fachbegriff für das Umstandswort?|Adverb|Pronomen|Präposition|Adjektiv
2|Wie lautet der Fachbegriff für das Fürwort?|Pronomen|Adverb|Substantiv|Präposition
2|Wie lautet der Fachbegriff für das Verhältniswort?|Präposition|Pronomen|Adverb|Adjektiv
2|Wie lautet der Fachbegriff für das Tunwort?|Verb|Adverb|Präposition|Adjektiv
2|Wie lautet der Fachbegriff für die Vergangenheitsform „ich ging“?|Präteritum|Futur|Perfekt|Plusquamperfekt
2|Wie lautet der Fachbegriff für die Form „ich bin gegangen“?|Perfekt|Plusquamperfekt|Futur|Präteritum
2|Wie lautet der Fachbegriff für die Form „ich war gegangen“?|Plusquamperfekt|Futur|Perfekt|Präteritum
2|Wie lautet der Fachbegriff für die Form „ich werde gehen“?|Futur|Plusquamperfekt|Perfekt|Präteritum
2|Wie viele Zeilen hat ein Sonett?|14|12|10|16
2|Wie viele Zeilen hat ein Limerick?|5|4|6|8
2|Welche Fähigkeit hat ein Mensch, der mehrere Sprachen spricht?|Er ist polyglott|Er ist monoton|Er ist stoisch|Er ist autark
2|Wie nennt man kunstvolles Schönschreiben?|Kalligrafie|Stenografie|Typologie|Geografie
2|Wie nennt man Kurzschrift?|Stenografie|Kalligrafie|Kryptografie|Lexikografie
2|Wie heißt die Kunst, Blumen auf japanische Art zu stecken?|Ikebana|Origami|Kabuki|Haiku
2|Wie heißt ein Gemälde, das direkt auf frischen Putz gemalt wird?|Fresko|Aquarell|Radierung|Collage
2|Womit malt man ein Aquarell?|Wasserfarben|Ölfarben|Kohle|Wachs
2|Wie heißt ein Bild aus vielen kleinen Steinchen?|Mosaik|Fresko|Relief|Gobelin
2|Wie heißt ein Bild aus aufgeklebten Papierstücken?|Collage|Radierung|Skizze|Lithografie
2|Wie nennt man ein Bild von leblosen Dingen wie Obst und Krügen?|Stillleben|Porträt|Landschaft|Akt
2|Wie nennt man das Bild eines Künstlers von sich selbst?|Selbstporträt|Stillleben|Karikatur|Original
2|Welche drei Farben sind in der klassischen Farbenlehre die Grundfarben?|Rot, Gelb, Blau|Rot, Grün, Orange|Blau, Lila, Weiß|Schwarz, Weiß, Grau
2|Welche Farbe entsteht aus Rot und Blau?|Violett|Grün|Orange|Braun
2|Welche Farbe entsteht aus Rot und Gelb?|Orange|Grün|Violett|Rosa
2|Welche Farbe liegt im Farbkreis Rot gegenüber?|Grün|Blau|Gelb|Violett
3|Welcher Baustil hat Spitzbögen und hohe Fenster?|Gotik|Romanik|Barock|Klassizismus
3|Welcher Baustil hat Rundbögen und dicke Mauern?|Romanik|Gotik|Jugendstil|Rokoko
3|In welchem Baustil ist der Kölner Dom gebaut?|Gotik|Romanik|Barock|Renaissance
3|In welchem Stil ist die Würzburger Residenz gebaut?|Barock|Gotik|Romanik|Bauhaus
2|Welcher Dichter lebte in Weimar neben Goethe und war sein Freund?|Friedrich Schiller|Heinrich Heine|Theodor Fontane|Bertolt Brecht
2|In welcher Stadt wurde Goethe geboren?|Frankfurt am Main|Weimar|Leipzig|Marbach
3|In welcher Stadt wurde Friedrich Schiller geboren?|Marbach am Neckar|Weimar|Frankfurt am Main|Jena
2|In welcher Stadt findet jeden Herbst die größte Buchmesse der Welt statt?|Frankfurt|Leipzig|Berlin|Köln
2|In welcher Stadt findet jeden Frühling eine große deutsche Buchmesse statt?|Leipzig|Hamburg|Stuttgart|Hannover
2|In welcher Stadt findet alle fünf Jahre die Kunstschau documenta statt?|Kassel|Köln|Berlin|Düsseldorf
2|Mit wem schließt Faust seinen Pakt?|Mephisto|Dracula|Luzifer|Erlkönig
2|Wie heißt Fausts Geliebte?|Gretchen|Julia|Ophelia|Lotte
2|Zu welchen Familien gehören Romeo und Julia?|Montague und Capulet|York und Lancaster|Buddenbrook und Hagenström|Medici und Borgia
2|In welcher Stadt spielt „Romeo und Julia“?|Verona|Venedig|Rom|Padua
2|Wie heißt das Pferd von Don Quijote?|Rosinante|Bukephalos|Iltschi|Fury
2|Wie heißt der Diener von Don Quijote?|Sancho Pansa|Passepartout|Freitag|Leporello
2|Wie nennt Robinson Crusoe seinen Gefährten?|Freitag|Sonntag|Montag|Samstag
2|Wie heißt das Pferd von Winnetou?|Iltschi|Hatatitla|Rih|Rosinante
3|Wie heißt das Pferd von Old Shatterhand?|Hatatitla|Iltschi|Rih|Silver
2|Zu welchem Stamm gehört Winnetou?|Apachen|Sioux|Komantschen|Irokesen
2|Welcher Gallier braut den Zaubertrank?|Miraculix|Majestix|Troubadix|Verleihnix
2|Welcher Barde singt im gallischen Dorf so schrecklich?|Troubadix|Miraculix|Automatix|Methusalix
2|Wie heißt der geizige Onkel von Donald Duck?|Dagobert|Gustav|Daniel|Primus
2|Wie heißen die drei Neffen von Donald Duck?|Tick, Trick und Track|Tim, Tom und Tina|Max, Moritz und Micky|Huey, Louis und Goofy
2|Wie heißt die Stadt von Donald Duck?|Entenhausen|Schlumpfhausen|Gotham City|Springfield
2|In welcher Stadt lebt Batman?|Gotham City|Metropolis|Entenhausen|New York
2|Wie heißt Superman als Reporter?|Clark Kent|Peter Parker|Bruce Wayne|Tony Stark
2|Wie heißt Spider-Man mit bürgerlichem Namen?|Peter Parker|Clark Kent|Bruce Banner|Steve Rogers
2|Welches Zeichen steht im Spanischen am Anfang einer Frage?|¿|¡|«|&
2|Wie heißt die internationale Kunstsprache von 1887?|Esperanto|Klingonisch|Latein|Volapük
2|Welche Sprache hat weltweit die meisten Muttersprachler?|Mandarin-Chinesisch|Englisch|Spanisch|Hindi
2|Welche Sprache schreibt man von rechts nach links?|Arabisch|Russisch|Griechisch|Thailändisch
2|Wie heißt das russische Alphabet?|Kyrillisch|Lateinisch|Hebräisch|Runen
2|Wie heißt der erste Buchstabe des griechischen Alphabets?|Alpha|Beta|Omega|Delta
2|Wie heißt der letzte Buchstabe des griechischen Alphabets?|Omega|Alpha|Sigma|Zeta
2|Wofür steht „A“ im NATO-Alphabet?|Alfa|Anton|Adam|Apple
2|Wofür steht „Z“ im NATO-Alphabet?|Zulu|Zebra|Zeppelin|Zacharias
3|Was ist ein Lipogramm?|Text ohne einen bestimmten Buchstaben|Text ohne Verben|Text nur aus Reimen|Text in Geheimschrift
2|Was ist ein Anagramm?|Umstellung von Buchstaben zu neuem Wort|Rückwärts lesbares Wort|Kürzel eines Namens|Falsches Zitat
2|Welcher Ausdruck ist ein Widerspruch in sich, also ein Oxymoron?|„Alter Knabe“|„Schwarzer Rabe“|„Schnell wie der Blitz“|„Milch macht müde Männer“
`;

// ---------- Natur & Technik ----------
T[4] = `
1|Welcher Planet ist der Sonne am nächsten?|Merkur|Venus|Mars|Erde
1|Welches Gas brauchen Menschen zum Atmen?|Sauerstoff|Helium|Kohlendioxid|Wasserstoff
1|Wie viele Beine hat eine Spinne?|8|6|10|4
1|Welches Tier ist das größte der Welt?|Blauwal|Elefant|Giraffe|Walhai
1|Bei wie viel Grad Celsius gefriert Wasser?|0|4|-10|10
1|Welches Tier ist das schnellste an Land?|Gepard|Löwe|Pferd|Antilope
1|Welcher Planet wird „Roter Planet“ genannt?|Mars|Venus|Jupiter|Saturn
1|Was produzieren Bienen?|Honig|Seide|Milch|Harz
1|Welches Organ pumpt das Blut durch den Körper?|Herz|Lunge|Leber|Niere
1|Welcher Vogel kann nicht fliegen?|Pinguin|Papagei|Adler|Möwe
1|Wie viele Zähne hat ein vollständiges Erwachsenengebiss mit Weisheitszähnen?|32|28|30|36
1|Was ist die chemische Formel von Wasser?|H₂O|CO₂|O₂|NaCl
1|Welches Tier trägt sein Haus auf dem Rücken?|Schnecke|Igel|Maulwurf|Hase
1|Wie nennt man ein junges Pferd?|Fohlen|Kalb|Lamm|Kitz
1|Was frisst ein Koala fast ausschließlich?|Eukalyptus|Bambus|Bananen|Gras
1|Welcher Planet hat die auffälligsten Ringe?|Saturn|Mars|Venus|Merkur
1|Welcher Baum hat Nadeln, die im Herbst abfallen?|Lärche|Fichte|Tanne|Kiefer
1|Was misst ein Thermometer?|Temperatur|Luftdruck|Gewicht|Geschwindigkeit
1|Wie heißt die Verwandlung der Raupe zum Schmetterling?|Metamorphose|Fotosynthese|Evolution|Osmose
1|Wie lange braucht die Erde für eine Runde um die Sonne?|Etwa 365 Tage|24 Stunden|Etwa 30 Tage|Etwa 10 Jahre
2|Wie viele Planeten hat unser Sonnensystem?|8|7|9|10
2|Welcher Planet ist der größte im Sonnensystem?|Jupiter|Saturn|Neptun|Uranus
2|Welches chemische Symbol hat Gold?|Au|Ag|Go|Gd
2|Welches chemische Symbol hat Eisen?|Fe|Ei|Ir|Es
2|Welches Gas macht den größten Teil der Luft aus?|Stickstoff|Sauerstoff|Kohlendioxid|Argon
2|Wer entwickelte die Relativitätstheorie?|Albert Einstein|Isaac Newton|Max Planck|Niels Bohr
2|Wer entdeckte das Penicillin?|Alexander Fleming|Louis Pasteur|Robert Koch|Marie Curie
2|Wer entdeckte 1895 in Würzburg die nach ihm benannten Strahlen?|Wilhelm Conrad Röntgen|Heinrich Hertz|Max Planck|Marie Curie
2|Welches ist das größte Organ des Menschen?|Haut|Leber|Lunge|Darm
2|Wo liegt der kleinste Knochen des Menschen?|Im Ohr|In der Nase|Im Finger|Im Fuß
2|Welches Vitamin bildet der Körper durch Sonnenlicht?|Vitamin D|Vitamin C|Vitamin A|Vitamin K
2|Welche Blutgruppe gilt als Universalspender für rote Blutkörperchen?|0 negativ|AB positiv|A positiv|B negativ
2|Wie nennt man die Lehre von den Lebewesen?|Biologie|Geologie|Physik|Astrologie
2|Wer entwickelte die Evolutionstheorie mit der natürlichen Auslese?|Charles Darwin|Gregor Mendel|Alexander von Humboldt|Carl von Linné
2|Welches Säugetier kann wirklich fliegen und nicht nur gleiten?|Fledermaus|Gleithörnchen|Riesengleiter|Eichhörnchen
2|Welches Tier hat drei Herzen?|Krake|Regenwurm|Hai|Frosch
2|Wie nennt man eine Gruppe von Wölfen?|Rudel|Herde|Schwarm|Rotte
2|Wie nennt man ein weibliches Wildschwein?|Bache|Ricke|Keiler|Fähe
2|Welches Metall ist bei Raumtemperatur flüssig?|Quecksilber|Blei|Zinn|Aluminium
2|In welcher Einheit misst man elektrische Spannung?|Volt|Ampere|Watt|Ohm
2|In welcher Einheit misst man elektrischen Widerstand?|Ohm|Volt|Hertz|Joule
2|In welcher Einheit misst man die Frequenz?|Hertz|Dezibel|Newton|Pascal
2|Wofür steht die Abkürzung LED?|Leuchtdiode|Laserdruck|Langlebige Lampe|Lichtempfänger
2|Wie viele Bits hat ein Byte?|8|4|10|16
2|Wer gründete Microsoft zusammen mit Paul Allen?|Bill Gates|Steve Jobs|Larry Page|Mark Zuckerberg
2|Wofür steht die Abkürzung „WWW“?|World Wide Web|World Web Wire|Wide Web Works|Web Wide World
2|Welcher Himmelskörper verursacht hauptsächlich Ebbe und Flut?|Mond|Venus|Mars|Jupiter
2|Wie heißt unsere Galaxie?|Milchstraße|Andromeda|Orion|Großer Bär
2|Was misst man mit einem Barometer?|Luftdruck|Luftfeuchtigkeit|Windstärke|Regenmenge
2|Was misst die Richterskala?|Erdbeben|Lautstärke|Wind|Helligkeit
2|Welches Tier schläft im Stehen?|Pferd|Hund|Katze|Igel
2|Welcher Pilz ist tödlich giftig?|Grüner Knollenblätterpilz|Steinpilz|Pfifferling|Champignon
2|Was entsteht bei der Fotosynthese neben Zucker?|Sauerstoff|Stickstoff|Methan|Helium
2|Welcher Dinosaurier hatte drei Hörner?|Triceratops|Tyrannosaurus|Stegosaurus|Brachiosaurus
2|Wie viele Knochen hat ein erwachsener Mensch ungefähr?|206|106|306|406
2|Welches ist das härteste natürliche Mineral?|Diamant|Quarz|Rubin|Topas
2|Wie schnell ist Licht im Vakuum ungefähr?|300.000 km/s|30.000 km/s|3.000 km/s|3.000.000 km/s
2|Wie schnell ist Schall in Luft ungefähr?|340 m/s|34 m/s|3.400 m/s|1.500 m/s
2|Wie heißt die Larve eines Froschs?|Kaulquappe|Made|Raupe|Engerling
2|Wie viele Magenkammern hat eine Kuh?|4|1|2|6
2|Welche Farbe hat das Blut von Kraken?|Blau|Rot|Grün|Gelb
2|Wie nennt man Tiere, die nur Pflanzen fressen?|Herbivoren|Karnivoren|Omnivoren|Insektivoren
2|Welche Kraft hält uns auf dem Boden?|Schwerkraft|Fliehkraft|Reibung|Magnetismus
2|Wie heißt die Kreiszahl mit dem Wert von rund 3,14?|Pi|Phi|Eulersche Zahl|Goldener Schnitt
2|Wie viel Grad hat ein rechter Winkel?|90|45|180|60
2|Wie viele Ecken hat ein Würfel?|8|6|12|4
3|Welches Element hat die Ordnungszahl 1?|Wasserstoff|Helium|Lithium|Sauerstoff
3|Welches Element hat das Symbol K?|Kalium|Krypton|Kalzium|Kobalt
3|Welches Element hat das Symbol W?|Wolfram|Wasserstoff|Bismut|Vanadium
3|Welcher Planet dreht sich im Vergleich zu den meisten anderen rückwärts?|Venus|Mars|Saturn|Neptun
3|Wie heißt der größte Mond des Saturn?|Titan|Europa|Ganymed|Triton
3|Wie viele Chromosomen hat eine normale menschliche Körperzelle?|46|23|44|48
3|Welches Hormon senkt den Blutzucker?|Insulin|Adrenalin|Cortisol|Glukagon
3|Wer erhielt als Erste zwei Nobelpreise?|Marie Curie|Lise Meitner|Rosalind Franklin|Ada Lovelace
3|Wer stellte die Vererbungsregeln mit Erbsen auf?|Gregor Mendel|Charles Darwin|Robert Koch|Ernst Haeckel
3|Wer entdeckte 1882 den Erreger der Tuberkulose?|Robert Koch|Louis Pasteur|Emil von Behring|Rudolf Virchow
3|Was untersucht ein Ornithologe?|Vögel|Fische|Insekten|Pilze
3|Was untersucht ein Mykologe?|Pilze|Muskeln|Moose|Mumien
3|Welche Säure befindet sich im Magen?|Salzsäure|Schwefelsäure|Zitronensäure|Essigsäure
3|Wie heißt der längste Knochen des Menschen?|Oberschenkelknochen|Schienbein|Oberarmknochen|Wirbelsäule
3|Welche Teilchen im Atomkern haben keine Ladung?|Neutronen|Protonen|Elektronen|Photonen
3|Wie heißt das Protokoll, mit dem Lichtanlagen auf Bühnen gesteuert werden?|DMX|MIDI|HDMI|USB
3|Wer baute 1941 mit der Z3 einen der ersten Computer?|Konrad Zuse|Alan Turing|John von Neumann|Heinz Nixdorf
3|Wie heißt der Vorgang, bei dem ein fester Stoff direkt gasförmig wird?|Sublimation|Kondensation|Destillation|Kristallisation
3|Welches Gestein entsteht aus Kalkstein unter Druck und Hitze?|Marmor|Granit|Basalt|Schiefer
3|Aus welchen Metallen besteht Bronze hauptsächlich?|Kupfer und Zinn|Kupfer und Zink|Eisen und Nickel|Silber und Blei
3|Aus welchen Metallen besteht Messing hauptsächlich?|Kupfer und Zink|Kupfer und Zinn|Eisen und Chrom|Gold und Silber
3|Welches Tier legt Eier und ist trotzdem ein Säugetier?|Schnabeltier|Fledermaus|Känguru|Gürteltier
3|Welches Tier hält Winterschlaf?|Igel|Reh|Fuchs|Wildschwein
3|Welches ist die nächste größere Nachbargalaxie der Milchstraße?|Andromedagalaxie|Sombrerogalaxie|Whirlpoolgalaxie|Zigarrengalaxie
3|Wie lautet die Quadratwurzel aus 196?|14|13|16|18
3|Welche ist die kleinste Primzahl?|2|0|1|3
2|Was ist die nächste Zahl nach 1, 1, 2, 3, 5, 8?|13|11|10|16
1|Wie viele Minuten hat ein Tag?|1.440|1.200|3.600|2.400
1|Welches Tier bellt?|Hund|Katze|Ziege|Ente
2|Wie heißt das männliche Schaf?|Widder|Eber|Erpel|Hengst
2|Wie heißt die männliche Ente?|Erpel|Ganter|Hahn|Täuberich
2|Welche Stoffe leiten Strom gut?|Metalle|Holz|Gummi|Glas
2|Welcher Bestandteil macht Blätter grün?|Chlorophyll|Karotin|Hämoglobin|Melanin
2|Welches Tier kann seine Hautfarbe wechseln?|Chamäleon|Salamander|Krokodil|Schildkröte
2|Welches chemische Symbol hat Silber?|Ag|Zn|Sn|Cu
2|Welches chemische Symbol hat Kupfer?|Cu|Sn|Ag|Pb
2|Welches chemische Symbol hat Aluminium?|Al|Cu|Sn|Ag
2|Welches chemische Symbol hat Blei?|Pb|Ag|Cu|Zn
2|Welches chemische Symbol hat Zink?|Zn|Sn|Ni|Ag
2|Welches chemische Symbol hat Zinn?|Sn|Zn|Ni|Cu
2|Welches chemische Symbol hat Nickel?|Ni|Cu|Pb|Sn
2|Welches chemische Symbol hat Sauerstoff?|O|N|C|S
2|Welches chemische Symbol hat Kohlenstoff?|C|P|F|S
2|Welches chemische Symbol hat Stickstoff?|N|F|O|P
2|Welches chemische Symbol hat Schwefel?|S|O|C|P
2|Welches chemische Symbol hat Phosphor?|P|C|N|S
2|Welches chemische Symbol hat Fluor?|F|S|P|N
3|Welches chemische Symbol hat Natrium?|Na|Ca|Br|Cl
3|Welches chemische Symbol hat Kalzium?|Ca|Br|Li|Na
3|Welches chemische Symbol hat Magnesium?|Mg|Na|Ca|Li
3|Welches chemische Symbol hat Chlor?|Cl|Li|Ca|Mg
3|Welches chemische Symbol hat Brom?|Br|Na|Li|Cl
3|Welches chemische Symbol hat Lithium?|Li|Br|Ca|Na
3|Welches chemische Symbol hat Quecksilber?|Hg|Si|Pt|Mn
3|Welches chemische Symbol hat Platin?|Pt|Mn|Cr|Ti
3|Welches chemische Symbol hat Titan?|Ti|Cr|Hg|Mn
3|Welches chemische Symbol hat Uran?|U|Ti|Mn|Si
3|Welches chemische Symbol hat Silizium?|Si|Hg|U|Ti
3|Welches chemische Symbol hat Mangan?|Mn|Ti|Cr|U
3|Welches chemische Symbol hat Chrom?|Cr|Si|Pt|Mn
3|Welches Element verbirgt sich hinter dem Symbol He?|Helium|Neon|Radon|Xenon
3|Welches Element verbirgt sich hinter dem Symbol Ne?|Neon|Helium|Argon|Radon
3|Welches Element verbirgt sich hinter dem Symbol Ar?|Argon|Xenon|Krypton|Neon
3|Welches Element verbirgt sich hinter dem Symbol Kr?|Krypton|Xenon|Argon|Neon
3|Welches Element verbirgt sich hinter dem Symbol Xe?|Xenon|Radon|Krypton|Argon
3|Welches Element verbirgt sich hinter dem Symbol Rn?|Radon|Helium|Xenon|Argon
3|Welches Element verbirgt sich hinter dem Symbol B?|Bor|Radium|Arsen|Iod
3|Welches Element verbirgt sich hinter dem Symbol I?|Iod|Bor|Antimon|Kobalt
3|Welches Element verbirgt sich hinter dem Symbol As?|Arsen|Radium|Bor|Iod
3|Welches Element verbirgt sich hinter dem Symbol Sb?|Antimon|Barium|Bor|Kobalt
3|Welches Element verbirgt sich hinter dem Symbol Co?|Kobalt|Bor|Barium|Antimon
3|Welches Element verbirgt sich hinter dem Symbol Ba?|Barium|Arsen|Antimon|Radium
3|Welches Element verbirgt sich hinter dem Symbol Ra?|Radium|Iod|Bor|Kobalt
1|Wie nennt man ein junges Schaf?|Lamm|Ferkel|Küken|Kalb
1|Wie nennt man ein junges Rind?|Kalb|Welpe|Lamm|Küken
1|Wie nennt man ein junges Schwein?|Ferkel|Lamm|Welpe|Kalb
1|Wie nennt man einen jungen Hund?|Welpe|Küken|Lamm|Ferkel
1|Wie nennt man ein junges Huhn?|Küken|Kalb|Welpe|Lamm
2|Wie nennt man ein junges Reh?|Kitz|Färse|Stutfohlen|Frischling
2|Wie nennt man ein junges Wildschwein?|Frischling|Färse|Stutfohlen|Kitz
2|Wie nennt man eine junge Ziege?|Zicklein|Stutfohlen|Färse|Frischling
2|Wie nennt man eine junge Kuh vor dem ersten Kalben?|Färse|Frischling|Kitz|Zicklein
2|Wie nennt man ein junges Pferd weiblichen Geschlechts?|Stutfohlen|Frischling|Färse|Zicklein
2|Wie nennt man ein männliches Rind?|Bulle|Ganter|Hahn|Hengst
2|Wie nennt man ein männliches Schwein?|Eber|Hahn|Kater|Hengst
2|Wie nennt man ein männliches Pferd?|Hengst|Bulle|Kater|Eber
2|Wie nennt man ein männliches Huhn?|Hahn|Bulle|Kater|Eber
2|Wie nennt man eine männliche Gans?|Ganter|Hahn|Hengst|Eber
2|Wie nennt man eine männliche Katze?|Kater|Hengst|Hahn|Ganter
2|Wie nennt man ein weibliches Pferd?|Stute|Ricke|Fähe|Sau
2|Wie nennt man ein weibliches Schwein?|Sau|Hündin|Stute|Fähe
2|Wie nennt man ein weibliches Reh?|Ricke|Aue|Hündin|Stute
2|Wie nennt man einen weiblichen Hund?|Hündin|Stute|Ricke|Aue
2|Wie nennt man ein weibliches Schaf?|Aue|Fähe|Stute|Hündin
2|Wie nennt man einen weiblichen Fuchs?|Fähe|Aue|Hündin|Sau
2|Wie nennt man ein männliches Wildschwein?|Keiler|Drohne|Rüde|Ochse
2|Wie nennt man ein männliches Reh?|Bock|Wallach|Ochse|Drohne
2|Wie nennt man eine männliche Biene?|Drohne|Wallach|Rüde|Ochse
2|Wie nennt man einen männlichen Hund?|Rüde|Wallach|Bock|Keiler
2|Wie nennt man einen kastrierten Hengst?|Wallach|Keiler|Drohne|Ochse
2|Wie nennt man einen kastrierten Stier?|Ochse|Keiler|Wallach|Bock
2|Wie nennt man die Behausung eines Fuchses?|Bau|Kobel|Burg|Horst
2|Wie nennt man die Behausung eines Bibers?|Burg|Kobel|Horst|Sasse
2|Wie nennt man das Nest eines Adlers?|Horst|Kobel|Bau|Burg
2|Wie nennt man die Behausung eines Eichhörnchens?|Kobel|Burg|Sasse|Bau
2|Wie nennt man das Lager eines Hasen?|Sasse|Bau|Horst|Burg
2|Wie nennt man die Ohren eines Hasen in der Jägersprache?|Löffel|Schweiß|Lichter|Lunte
2|Wie nennt man den Schwanz eines Fuchses in der Jägersprache?|Lunte|Schweiß|Löffel|Lichter
2|Wie nennt man die Augen des Wildes in der Jägersprache?|Lichter|Schweiß|Lunte|Löffel
2|Wie nennt man das Blut des Wildes in der Jägersprache?|Schweiß|Lunte|Lichter|Löffel
1|Womit beschäftigt sich die Zoologie?|Tiere|Gesteine und Erde|Himmelskörper|Pflanzen
1|Womit beschäftigt sich die Botanik?|Pflanzen|Gesteine und Erde|Himmelskörper|Wetter
1|Womit beschäftigt sich die Geologie?|Gesteine und Erde|Himmelskörper|Tiere|Pflanzen
1|Womit beschäftigt sich die Astronomie?|Himmelskörper|Wetter|Pflanzen|Gesteine und Erde
1|Womit beschäftigt sich die Meteorologie?|Wetter|Gesteine und Erde|Pflanzen|Himmelskörper
2|Womit beschäftigt sich die Kardiologie?|Herz|Augen|Nerven|Haut
2|Womit beschäftigt sich die Dermatologie?|Haut|Kinder|Nerven|Herz
2|Womit beschäftigt sich die Ophthalmologie?|Augen|Haut|Kinder|Krebs
2|Womit beschäftigt sich die Onkologie?|Krebs|Haut|Herz|Kinder
2|Womit beschäftigt sich die Pädiatrie?|Kinder|Herz|Krebs|Nerven
2|Womit beschäftigt sich die Neurologie?|Nerven|Haut|Augen|Herz
2|Womit beschäftigt sich die Entomologie?|Insekten|Fische|Vögel|Affen
2|Womit beschäftigt sich die Ichthyologie?|Fische|Vögel|Insekten|Reptilien und Amphibien
2|Womit beschäftigt sich die Herpetologie?|Reptilien und Amphibien|Affen|Fische|Fossilien
2|Womit beschäftigt sich die Paläontologie?|Fossilien|Insekten|Fische|Vögel
2|Womit beschäftigt sich die Primatologie?|Affen|Insekten|Fossilien|Reptilien und Amphibien
2|Womit beschäftigt sich die Ornithologie?|Vögel|Affen|Fossilien|Fische
3|Womit beschäftigt sich die Urologie?|Harnwege|Nieren|Lunge|Knochen und Gelenke
3|Womit beschäftigt sich die Nephrologie?|Nieren|Lunge|Blut|Harnwege
3|Womit beschäftigt sich die Pneumologie?|Lunge|Knochen und Gelenke|Blut|Nieren
3|Womit beschäftigt sich die Hämatologie?|Blut|Leber|Harnwege|Lunge
3|Womit beschäftigt sich die Orthopädie?|Knochen und Gelenke|Leber|Nieren|Harnwege
3|Womit beschäftigt sich die Hepatologie?|Leber|Blut|Nieren|Harnwege
3|Womit beschäftigt sich die Seismologie?|Erdbeben|Höhlen|Vulkane|Wasser
3|Womit beschäftigt sich die Vulkanologie?|Vulkane|Höhlen|Erdbeben|Gletscher und Eis
3|Womit beschäftigt sich die Glaziologie?|Gletscher und Eis|Höhlen|Wasser|Erdbeben
3|Womit beschäftigt sich die Hydrologie?|Wasser|Vulkane|Meere|Gletscher und Eis
3|Womit beschäftigt sich die Speläologie?|Höhlen|Erdbeben|Wasser|Gletscher und Eis
3|Womit beschäftigt sich die Ozeanografie?|Meere|Wasser|Gletscher und Eis|Vulkane
3|Womit beschäftigt sich die Genetik?|Vererbung|Gewebe|Bakterien|Viren
3|Womit beschäftigt sich die Ökologie?|Beziehungen in der Natur|Viren|Vererbung|Gewebe
3|Womit beschäftigt sich die Virologie?|Viren|Gifte|Beziehungen in der Natur|Gewebe
3|Womit beschäftigt sich die Bakteriologie?|Bakterien|Viren|Gifte|Gewebe
3|Womit beschäftigt sich die Toxikologie?|Gifte|Vererbung|Beziehungen in der Natur|Viren
3|Womit beschäftigt sich die Histologie?|Gewebe|Bakterien|Viren|Beziehungen in der Natur
2|Wovor hat man Angst bei einer Arachnophobie?|Spinnen|Höhe|Enge Räume|Wasser
2|Wovor hat man Angst bei einer Akrophobie?|Höhe|Wasser|Spinnen|Enge Räume
2|Wovor hat man Angst bei einer Klaustrophobie?|Enge Räume|Spinnen|Fliegen im Flugzeug|Höhe
2|Wovor hat man Angst bei einer Aviophobie?|Fliegen im Flugzeug|Höhe|Wasser|Spinnen
2|Wovor hat man Angst bei einer Aquaphobie?|Wasser|Enge Räume|Höhe|Spinnen
3|Wovor hat man Angst bei einer Kynophobie?|Hunde|Spritzen|Dunkelheit|Clowns
3|Wovor hat man Angst bei einer Ophidiophobie?|Schlangen|Clowns|Dunkelheit|Hunde
3|Wovor hat man Angst bei einer Coulrophobie?|Clowns|Spritzen|Dunkelheit|Schlangen
3|Wovor hat man Angst bei einer Trypanophobie?|Spritzen|Hunde|Schlangen|Dunkelheit
3|Wovor hat man Angst bei einer Nyktophobie?|Dunkelheit|Spritzen|Schlangen|Clowns
2|In welcher Einheit misst man die Stromstärke?|Ampere|Watt|Joule|Dezibel
2|In welcher Einheit misst man die elektrische Leistung?|Watt|Dezibel|Newton|Joule
2|In welcher Einheit misst man die Lautstärke?|Dezibel|Ampere|Pascal|Newton
2|In welcher Einheit misst man die Kraft?|Newton|Dezibel|Watt|Pascal
2|In welcher Einheit misst man den Druck?|Pascal|Watt|Ampere|Joule
2|In welcher Einheit misst man die Energie?|Joule|Newton|Dezibel|Watt
3|In welcher Einheit misst man die elektrische Ladung?|Coulomb|Lux|Becquerel|Tesla
3|In welcher Einheit misst man die Kapazität eines Kondensators?|Farad|Lux|Becquerel|Kelvin
3|In welcher Einheit misst man die magnetische Flussdichte?|Tesla|Lux|Coulomb|Becquerel
3|In welcher Einheit misst man die Beleuchtungsstärke?|Lux|Farad|Becquerel|Tesla
3|In welcher Einheit misst man die Radioaktivität?|Becquerel|Kelvin|Tesla|Coulomb
3|In welcher Einheit misst man die absolute Temperatur?|Kelvin|Becquerel|Coulomb|Lux
2|In welcher Einheit misst man Schiffsgeschwindigkeit?|Knoten|Karat|Zoll|Lichtjahr
2|In welcher Einheit misst man das Gewicht von Edelsteinen?|Karat|Hektar|Knoten|Byte
2|In welcher Einheit misst man die Datenmenge?|Byte|Hektar|Lichtjahr|Zoll
2|In welcher Einheit misst man die Entfernung zu Sternen?|Lichtjahr|Zoll|Karat|Hektar
2|In welcher Einheit misst man die Größe eines Ackers?|Hektar|Lichtjahr|Knoten|Byte
2|In welcher Einheit misst man die Bildschirmdiagonale?|Zoll|Hektar|Lichtjahr|Karat
2|Womit misst man Erdbeben?|Seismograf|Drehzahlmesser|Anemometer|Fieberthermometer
2|Womit misst man die Windgeschwindigkeit?|Anemometer|Hygrometer|Drehzahlmesser|Fieberthermometer
2|Womit misst man die Luftfeuchtigkeit?|Hygrometer|Drehzahlmesser|Fieberthermometer|Anemometer
2|Womit misst man die Drehzahl?|Drehzahlmesser|Fieberthermometer|Seismograf|Anemometer
2|Womit misst man die Körpertemperatur?|Fieberthermometer|Seismograf|Drehzahlmesser|Anemometer
2|Womit misst man den Winkel?|Geodreieck|Kompass|Stoppuhr|Voltmeter
2|Womit misst man den Reifendruck?|Manometer|Geodreieck|Stoppuhr|Voltmeter
2|Womit misst man die Himmelsrichtung?|Kompass|Stoppuhr|Voltmeter|Manometer
2|Womit misst man die Zeit beim Sport?|Stoppuhr|Geodreieck|Kilometerzähler|Kompass
2|Womit misst man die gefahrenen Kilometer?|Kilometerzähler|Geodreieck|Manometer|Voltmeter
2|Womit misst man die elektrische Spannung?|Voltmeter|Stoppuhr|Geodreieck|Kompass
2|Wofür steht die Abkürzung CPU?|Hauptprozessor|Drahtloses lokales Netzwerk|Speicherlaufwerk ohne bewegliche Teile|Universeller Anschluss für Geräte
2|Wofür steht die Abkürzung RAM?|Arbeitsspeicher|Hauptprozessor|Speicherlaufwerk ohne bewegliche Teile|Universeller Anschluss für Geräte
2|Wofür steht die Abkürzung GPU?|Grafikprozessor|Drahtloses lokales Netzwerk|Hauptprozessor|Speicherlaufwerk ohne bewegliche Teile
2|Wofür steht die Abkürzung SSD?|Speicherlaufwerk ohne bewegliche Teile|Hauptprozessor|Grafikprozessor|Universeller Anschluss für Geräte
2|Wofür steht die Abkürzung USB?|Universeller Anschluss für Geräte|Drahtloses lokales Netzwerk|Hauptprozessor|Grafikprozessor
2|Wofür steht die Abkürzung WLAN?|Drahtloses lokales Netzwerk|Arbeitsspeicher|Speicherlaufwerk ohne bewegliche Teile|Hauptprozessor
2|Wofür steht die Abkürzung GPS?|Satellitengestützte Ortung|Ultraviolett|Träger der Erbinformation|Aufzeichnung der Herzströme
2|Wofür steht die Abkürzung DNA?|Träger der Erbinformation|Künstliche Intelligenz|Aufzeichnung der Herzströme|Bildgebung mit Magnetfeld
2|Wofür steht die Abkürzung UV?|Ultraviolett|Satellitengestützte Ortung|Künstliche Intelligenz|Bildgebung mit Magnetfeld
2|Wofür steht die Abkürzung EKG?|Aufzeichnung der Herzströme|Träger der Erbinformation|Satellitengestützte Ortung|Ultraviolett
2|Wofür steht die Abkürzung MRT?|Bildgebung mit Magnetfeld|Träger der Erbinformation|Ultraviolett|Satellitengestützte Ortung
2|Wofür steht die Abkürzung KI?|Künstliche Intelligenz|Satellitengestützte Ortung|Bildgebung mit Magnetfeld|Aufzeichnung der Herzströme
2|Wofür steht die Abkürzung PDF?|Portable Document Format|Short Message Service|Uniform Resource Locator|Hypertext Markup Language
2|Wofür steht die Abkürzung URL?|Uniform Resource Locator|Virtual Private Network|Short Message Service|Hypertext Markup Language
2|Wofür steht die Abkürzung HTML?|Hypertext Markup Language|Virtual Private Network|Portable Document Format|Short Message Service
2|Wofür steht die Abkürzung VPN?|Virtual Private Network|Hypertext Markup Language|Uniform Resource Locator|Portable Document Format
2|Wofür steht die Abkürzung SMS?|Short Message Service|Uniform Resource Locator|Hypertext Markup Language|Virtual Private Network
3|Wofür steht die Abkürzung ABS?|Antiblockiersystem|Technischer Überwachungsverein|Elektronisches Stabilitätsprogramm|Intercity-Express
3|Wofür steht die Abkürzung ESP im Auto?|Elektronisches Stabilitätsprogramm|Technischer Überwachungsverein|Pferdestärke|Antiblockiersystem
3|Wofür steht die Abkürzung PS?|Pferdestärke|Elektronisches Stabilitätsprogramm|Antiblockiersystem|Technischer Überwachungsverein
3|Wofür steht die Abkürzung TÜV?|Technischer Überwachungsverein|Elektronisches Stabilitätsprogramm|Pferdestärke|Intercity-Express
3|Wofür steht die Abkürzung ICE?|Intercity-Express|Technischer Überwachungsverein|Antiblockiersystem|Elektronisches Stabilitätsprogramm
3|Wofür steht die Abkürzung NASA?|US-Raumfahrtbehörde|Internationale Raumstation|Europäische Raumfahrtbehörde|Deutsches Zentrum für Luft- und Raumfahrt
3|Wofür steht die Abkürzung ESA?|Europäische Raumfahrtbehörde|US-Raumfahrtbehörde|Deutsches Zentrum für Luft- und Raumfahrt|Internationale Raumstation
3|Wofür steht die Abkürzung ISS?|Internationale Raumstation|Europäisches Kernforschungszentrum|US-Raumfahrtbehörde|Europäische Raumfahrtbehörde
3|Wofür steht die Abkürzung CERN?|Europäisches Kernforschungszentrum|Europäische Raumfahrtbehörde|Internationale Raumstation|Deutsches Zentrum für Luft- und Raumfahrt
3|Wofür steht die Abkürzung DLR?|Deutsches Zentrum für Luft- und Raumfahrt|US-Raumfahrtbehörde|Europäisches Kernforschungszentrum|Internationale Raumstation
1|Zu welcher Tiergruppe gehört der Frosch?|Amphibien|Säugetiere|Insekten|Vögel
1|Zu welcher Tiergruppe gehört die Schildkröte?|Reptilien|Amphibien|Fische|Insekten
1|Zu welcher Tiergruppe gehört der Pinguin?|Vögel|Säugetiere|Insekten|Reptilien
1|Zu welcher Tiergruppe gehört der Delfin?|Säugetiere|Vögel|Reptilien|Fische
1|Zu welcher Tiergruppe gehört der Hai?|Fische|Vögel|Insekten|Säugetiere
1|Zu welcher Tiergruppe gehört die Ameise?|Insekten|Fische|Vögel|Reptilien
2|Zu welcher Tiergruppe gehört der Salamander?|Amphibien|Weichtiere|Spinnentiere|Fische
2|Zu welcher Tiergruppe gehört die Blindschleiche?|Reptilien|Fische|Krebstiere|Spinnentiere
2|Zu welcher Tiergruppe gehört das Seepferdchen?|Fische|Spinnentiere|Amphibien|Krebstiere
2|Zu welcher Tiergruppe gehört die Libelle?|Insekten|Spinnentiere|Fische|Weichtiere
2|Zu welcher Tiergruppe gehört der Skorpion?|Spinnentiere|Reptilien|Insekten|Amphibien
2|Zu welcher Tiergruppe gehört der Tintenfisch?|Weichtiere|Fische|Reptilien|Insekten
2|Zu welcher Tiergruppe gehört die Garnele?|Krebstiere|Insekten|Reptilien|Weichtiere
2|Zu welcher Tiergruppe gehört die Zecke?|Spinnentiere|Säugetiere|Krebstiere|Insekten
2|Zu welcher Tiergruppe gehört der Marienkäfer?|Insekten|Säugetiere|Krebstiere|Weichtiere
2|Zu welcher Tiergruppe gehört der Strauß?|Vögel|Insekten|Säugetiere|Weichtiere
2|Zu welcher Tiergruppe gehört der Seehund?|Säugetiere|Insekten|Weichtiere|Krebstiere
2|Zu welcher Tiergruppe gehört die Weinbergschnecke?|Weichtiere|Krebstiere|Säugetiere|Spinnentiere
2|Zu welcher Tiergruppe gehört die Assel?|Krebstiere|Säugetiere|Weichtiere|Insekten
1|Welches Tier baut Dämme in Flüssen?|Biber|Känguru|Igel|Spinne
1|Welches Tier spinnt Netze zum Beutefang?|Spinne|Eule|Igel|Känguru
1|Welches Tier rollt sich bei Gefahr zur Stachelkugel?|Igel|Biber|Spinne|Känguru
1|Welches Tier trägt sein Junges im Beutel?|Känguru|Igel|Biber|Eule
1|Welches Tier kann seinen Kopf fast ganz nach hinten drehen?|Eule|Känguru|Spinne|Igel
2|Welches Tier hat den längsten Hals?|Giraffe|Zebra|Kamel|Nashorn
2|Welches Tier hat einen Rüssel und Stoßzähne?|Elefant|Nashorn|Giraffe|Zebra
2|Welches Tier hat ein Horn auf der Nase?|Nashorn|Giraffe|Kamel|Elefant
2|Welches Tier hat Höcker als Fettspeicher?|Kamel|Elefant|Zebra|Giraffe
2|Welches Tier hat schwarz-weiße Streifen?|Zebra|Giraffe|Elefant|Nashorn
2|Welches Tier gilt als größte Raubkatze?|Tiger|Eisbär|Große Anakonda|Walhai
2|Welches Tier ist das größte lebende Landraubtier?|Eisbär|Große Anakonda|Tiger|Walhai
2|Welches Tier gilt als größter lebender Vogel?|Strauß|Walhai|Große Anakonda|Tiger
2|Welches Tier ist der größte Fisch?|Walhai|Strauß|Tiger|Große Anakonda
2|Welches Tier ist die schwerste Schlange?|Große Anakonda|Walhai|Tiger|Strauß
2|Welches Tier ist die größte lebende Echse?|Komodowaran|Walhai|Eisbär|Große Anakonda
2|Welches Tier ist im Sturzflug das schnellste Tier?|Wanderfalke|Bienenelfe|Kuckuck|Kolibri
2|Welches Tier gilt als kleinster Vogel?|Bienenelfe|Wanderfalke|Kolibri|Küstenseeschwalbe
2|Welches Tier fliegt jedes Jahr von der Arktis zur Antarktis?|Küstenseeschwalbe|Kolibri|Wanderfalke|Bienenelfe
2|Welches Tier kann im Schweben auf der Stelle fliegen?|Kolibri|Kuckuck|Bienenelfe|Küstenseeschwalbe
2|Welches Tier legt Eier in fremde Nester?|Kuckuck|Wanderfalke|Kolibri|Bienenelfe
2|Welches Tier schläft rund 20 Stunden am Tag und frisst Eukalyptus?|Koala|Faultier|Großer Panda|Opossum
2|Welches Tier frisst fast nur Bambus?|Großer Panda|Eidechse|Koala|Opossum
2|Welches Tier bewegt sich extrem langsam in Bäumen?|Faultier|Eidechse|Koala|Großer Panda
2|Welches Tier wirft bei Gefahr den Schwanz ab?|Eidechse|Großer Panda|Opossum|Faultier
2|Welches Tier stellt sich bei Gefahr tot?|Opossum|Koala|Eidechse|Faultier
3|Welches Tier kann mit Strom Beute betäuben?|Zitteraal|Schlange|Tintenfisch|Schützenfisch
3|Welches Tier orientiert sich mit Ultraschall?|Fledermaus|Tintenfisch|Zitteraal|Schützenfisch
3|Welches Tier spritzt bei Gefahr Tinte?|Tintenfisch|Schützenfisch|Schlange|Zitteraal
3|Welches Tier schießt Insekten mit Wasserstrahl ab?|Schützenfisch|Fledermaus|Tintenfisch|Zitteraal
3|Welches Tier kann mit offenen Augen ohne Lider schlafen?|Schlange|Tintenfisch|Zitteraal|Schützenfisch
3|Welches Tier übersteht sogar das Vakuum des Weltalls?|Bärtierchen|Axolotl|Seepferdchen|Nacktmull
3|Welches Tier lebt ohne Fell unter der Erde in Staaten mit Königin?|Nacktmull|Axolotl|Seepferdchen|Bärtierchen
3|Welches Tier kann verlorene Beine nachwachsen lassen?|Axolotl|Seepferdchen|Nacktmull|Bärtierchen
3|Welches Tier trägt den Nachwuchs beim Männchen aus?|Seepferdchen|Axolotl|Bärtierchen|Nacktmull
2|Wo im Körper befindet sich der Meniskus?|Knie|Ohr|Schulter|Unterer Rücken
2|Wo im Körper befindet sich die Elle?|Unterarm|Knie|Ohr|Auge
2|Wo im Körper befindet sich das Schlüsselbein?|Schulter|Unterer Rücken|Auge|Knie
2|Wo im Körper befindet sich das Kreuzbein?|Unterer Rücken|Schulter|Ohr|Auge
2|Wo im Körper befindet sich das Trommelfell?|Ohr|Unterer Rücken|Unterarm|Auge
2|Wo im Körper befindet sich die Netzhaut?|Auge|Unterer Rücken|Knie|Schulter
3|Wo im Körper befindet sich der Hypothalamus?|Gehirn|Unterschenkel|Unterarm|Herz
3|Wo im Körper befindet sich das Wadenbein?|Unterschenkel|Herz|Ohr|Hand und Fuß
3|Wo im Körper befindet sich die Mitralklappe?|Herz|Gehirn|Unterarm|Hand und Fuß
3|Wo im Körper befindet sich das Kahnbein?|Hand und Fuß|Ohr|Unterarm|Herz
2|Welches Organ filtert das Blut und bildet Urin?|Niere|Leber|Lunge|Gallenblase
2|Welches Organ baut Alkohol ab?|Leber|Niere|Bauchspeicheldrüse|Lunge
2|Welches Organ bildet Insulin?|Bauchspeicheldrüse|Niere|Leber|Gallenblase
2|Welches Organ nimmt Sauerstoff aus der Luft auf?|Lunge|Bauchspeicheldrüse|Niere|Leber
2|Welches Organ speichert Gallenflüssigkeit?|Gallenblase|Bauchspeicheldrüse|Lunge|Niere
2|Welches Organ verdaut Nahrung mit Säure?|Magen|Schilddrüse|Gehirn|Blase
2|Welches Organ steuert den ganzen Körper?|Gehirn|Magen|Schilddrüse|Herz
2|Welches Organ speichert Urin?|Blase|Herz|Magen|Schilddrüse
2|Welches Organ schlägt rund 70-mal pro Minute?|Herz|Blase|Schilddrüse|Magen
2|Welches Organ bildet Hormone für den Stoffwechsel am Hals?|Schilddrüse|Blase|Magen|Herz
2|Welcher Planet ist der heißeste im Sonnensystem?|Venus|Neptun|Jupiter|Mars
2|Welcher Planet ist der Sonne am fernsten?|Neptun|Venus|Jupiter|Merkur
2|Welcher Planet hat den Großen Roten Fleck?|Jupiter|Venus|Uranus|Merkur
2|Welcher Planet ist der kleinste im Sonnensystem?|Merkur|Mars|Uranus|Jupiter
2|Welcher Planet liegt auf der Seite, seine Achse ist stark gekippt?|Uranus|Mars|Neptun|Merkur
2|Welcher Planet hat die Monde Phobos und Deimos?|Mars|Merkur|Venus|Jupiter
3|Welcher Planet hat den Mond Titan?|Saturn|Mars|Jupiter|Neptun
3|Welcher Planet hat den Mond Europa?|Jupiter|Uranus|Saturn|Venus
3|Welcher Planet hat den Mond Triton?|Neptun|Uranus|Venus|Saturn
3|Welcher Planet hat den Mond Titania?|Uranus|Venus|Saturn|Neptun
3|Welcher Planet hat den höchsten Vulkan Olympus Mons?|Mars|Venus|Jupiter|Uranus
3|Welcher Planet ist als Abendstern bekannt?|Venus|Mars|Saturn|Neptun
1|Welche Frucht wächst an der Eiche?|Eichel|Walnuss|Zapfen|Kienapfel
1|Welche Frucht wächst an der Buche?|Buchecker|Zapfen|Walnuss|Kienapfel
1|Welche Frucht wächst an der Kiefer?|Kienapfel|Walnuss|Buchecker|Eichel
1|Welche Frucht wächst an der Fichte?|Zapfen|Eichel|Buchecker|Kienapfel
2|Welche Frucht wächst an der Rose?|Hagebutte|Mandel|Haselnuss|Vogelbeere
2|Welche Frucht wächst an der Eberesche?|Vogelbeere|Traube|Hagebutte|Haselnuss
2|Welche Frucht wächst an dem Haselstrauch?|Haselnuss|Hagebutte|Traube|Mandel
2|Welche Frucht wächst an dem Weinstock?|Traube|Haselnuss|Hagebutte|Mandel
2|Welche Formel gehört zu Kochsalz?|NaCl|CH₄|CO₂|NH₃
2|Welche Formel gehört zu Kohlendioxid?|CO₂|CH₄|O₃|CO
2|Welche Formel gehört zu Ammoniak?|NH₃|CO₂|O₃|NaCl
2|Welche Formel gehört zu Methan?|CH₄|O₃|NH₃|CO₂
2|Welche Formel gehört zu Ozon?|O₃|CO|NH₃|NaCl
2|Welche Formel gehört zu Kohlenmonoxid?|CO|NaCl|NH₃|CH₄
3|Welche Formel gehört zu Schwefelsäure?|H₂SO₄|CaCO₃|C₆H₁₂O₆|Fe₂O₃
3|Welche Formel gehört zu Salzsäure?|HCl|H₂SO₄|CaCO₃|C₆H₁₂O₆
3|Welche Formel gehört zu Traubenzucker?|C₆H₁₂O₆|H₂SO₄|H₂O₂|CaCO₃
3|Welche Formel gehört zu Kalk?|CaCO₃|H₂SO₄|HCl|H₂O₂
3|Welche Formel gehört zu Rost als Eisenoxid?|Fe₂O₃|CaCO₃|H₂SO₄|HCl
3|Welche Formel gehört zu Wasserstoffperoxid?|H₂O₂|Fe₂O₃|HCl|C₆H₁₂O₆
1|Wie viel ist 7 × 8?|56|46|52|58
1|Wie viel ist 6 × 9?|54|56|52|58
1|Wie viel ist 12 × 12?|144|134|140|124
1|Wie viel ist 15 × 6?|90|100|92|80
1|Wie viel ist 9 × 9?|81|71|85|91
2|Wie viel ist 13 × 7?|91|81|101|93
2|Wie viel ist 17 × 6?|102|98|112|92
2|Wie viel ist 25 × 16?|400|420|410|404
2|Wie viel ist 18 × 5?|90|100|88|80
2|Wie viel ist 14 × 14?|196|192|186|176
2|Wie viel ist 19 × 4?|76|86|78|74
2|Wie viel ist ein Viertel von 240?|60|56|58|70
2|Wie viel ist 20 Prozent von 150?|30|40|32|26
2|Wie viel ist 10 Prozent von 450?|45|35|49|47
2|Wie viel ist die Hälfte von 370?|185|195|205|165
2|Wie viel ist ein Drittel von 330?|110|130|100|106
2|Wie viel ist 40 Prozent von 50?|20|22|16|18
2|Wie viel ist 2 hoch 5?|32|36|42|22
2|Wie viel ist 3 hoch 4?|81|79|91|77
2|Wie viel ist 10 hoch 3?|1.000|10.000|2.000|1.500
2|Wie viel ist 2 hoch 10?|1.024|1.126|820|768
2|Wie viel ist 5 hoch 3?|125|105|115|135
3|Wie viel ist die Quadratwurzel aus 225?|15|13|11|17
3|Wie viel ist die Quadratwurzel aus 169?|13|15|11|17
3|Wie viel ist die Kubikwurzel aus 27?|3|5|6|1
3|Wie viel ist die Quadratwurzel aus 400?|20|10|22|18
3|Wie viel ist die Fakultät von 5?|120|140|124|130
1|Wie viele Sekunden hat eine Stunde?|3.600|4.320|2.880|4.500
1|Wie viele Stunden hat eine Woche?|168|164|148|188
1|Wie viele Tage hat ein Schaltjahr?|366|370|356|386
1|Wie viele Zentimeter hat ein Meter?|100|96|110|120
1|Wie viele Gramm hat ein Kilogramm?|1.000|1.500|10.000|2.000
2|Wie viele Meter hat eine Seemeile ungefähr?|1.852|1.389|1.667|2.222
2|Wie viele Quadratmeter hat ein Hektar?|10.000|5.000|15.000|20.000
2|Wie viele Milliliter hat ein Liter?|1.000|2.000|500|10.000
2|Wie viele Kilogramm hat ein Zentner?|50|54|52|40
2|Wie viele Zentimeter hat ein Zoll ungefähr?|2,54|1,54|3,05|2,12
2|Wie viele Meter hat eine englische Meile ungefähr?|1.609|1.769|1.449|1.288
2|Wie viele Beine hat ein Insekt?|6|4|8|9
2|Wie viele Beine hat ein Krebs mit Scheren?|10|12|7|13
2|Wie viele Halswirbel hat der Mensch?|7|10|8|5
2|Wie viele Rippenpaare hat der Mensch normalerweise?|12|15|10|11
2|Wie viele Milchzähne hat ein Kind?|20|30|22|16
2|Welche Zahl ist die römische IX?|9|19|14|18
2|Welche Zahl ist die römische XL?|40|80|30|41
2|Welche Zahl ist die römische L?|50|60|100|40
2|Welche Zahl ist die römische C?|100|110|105|200
2|Welche Zahl ist die römische D?|500|505|510|499
2|Welche Zahl ist die römische M?|1.000|1.005|999|990
3|Welche Zahl ist die römische XC?|90|100|180|95
3|Welche Zahl ist die römische CD?|400|410|390|405
3|Welche Zahl ist die römische MCM?|1900|1890|1899|1905
3|Welche Zahl ist die römische XIV?|14|4|15|19
3|Welche Zahl ist die römische MMXX?|2020|2021|2010|2025
3|Welche Zahl ist die römische LXX?|70|140|75|60
2|Wer gründete Facebook?|Mark Zuckerberg|Jeff Bezos|Larry Page|Elon Musk
2|Wer gründete Amazon?|Jeff Bezos|Steve Jobs|Larry Page|Elon Musk
2|Wer gründete SpaceX?|Elon Musk|Mark Zuckerberg|Jeff Bezos|Larry Page
2|Wer gründete Google mit Sergey Brin?|Larry Page|Jeff Bezos|Elon Musk|Mark Zuckerberg
3|Wer gründete Adidas?|Adolf Dassler|Robert Bosch|August Horch|Ingvar Kamprad
3|Wer gründete Puma?|Rudolf Dassler|August Horch|Robert Bosch|Werner von Siemens
3|Wer gründete Ikea?|Ingvar Kamprad|Adolf Dassler|Robert Bosch|August Horch
3|Wer gründete Audi?|August Horch|Werner von Siemens|Ingvar Kamprad|Rudolf Dassler
1|Aus welchem Land kommt die Firma Volkswagen?|Deutschland|USA|Japan|Schweden
1|Aus welchem Land kommt die Firma Toyota?|Japan|Italien|USA|Frankreich
1|Aus welchem Land kommt die Firma Ferrari?|Italien|Japan|Schweden|Frankreich
1|Aus welchem Land kommt die Firma Ford?|USA|Italien|Schweden|Japan
1|Aus welchem Land kommt die Firma Ikea?|Schweden|Japan|Frankreich|USA
1|Aus welchem Land kommt die Firma Renault?|Frankreich|USA|Italien|Schweden
2|Aus welchem Land kommt die Firma Samsung?|Südkorea|Österreich|Tschechien|Finnland
2|Aus welchem Land kommt die Firma Nokia?|Finnland|Tschechien|Niederlande|Dänemark
2|Aus welchem Land kommt die Firma Philips?|Niederlande|Tschechien|Finnland|Dänemark
2|Aus welchem Land kommt die Firma Lego?|Dänemark|Österreich|Südkorea|Finnland
2|Aus welchem Land kommt die Firma Škoda?|Tschechien|Niederlande|Dänemark|Südkorea
2|Aus welchem Land kommt die Firma Red Bull?|Österreich|Niederlande|Südkorea|Finnland
2|Aus welchem Land kommt die Firma Huawei?|China|Spanien|Japan|Italien
2|Aus welchem Land kommt die Firma Seat?|Spanien|Italien|Rumänien|Schweiz
2|Aus welchem Land kommt die Firma Nestlé?|Schweiz|Südkorea|Spanien|China
2|Aus welchem Land kommt die Firma Dacia?|Rumänien|Italien|Japan|China
2|Wer formulierte das Gravitationsgesetz?|Isaac Newton|Nikolaus Kopernikus|Johannes Kepler|Galileo Galilei
2|Wer setzte die Sonne ins Zentrum des Planetensystems?|Nikolaus Kopernikus|Galileo Galilei|Johannes Kepler|Isaac Newton
2|Wer beschrieb die Planetenbahnen als Ellipsen?|Johannes Kepler|Isaac Newton|Nikolaus Kopernikus|Galileo Galilei
2|Wer entdeckte vier Monde des Jupiter?|Galileo Galilei|Nikolaus Kopernikus|Johannes Kepler|Isaac Newton
2|Wer rief in der Badewanne „Heureka!“?|Archimedes|Pythagoras|Euklid|Hippokrates
2|Wer gab dem Satz über rechtwinklige Dreiecke seinen Namen?|Pythagoras|Hippokrates|Euklid|Archimedes
2|Wer schrieb das Geometrie-Lehrbuch „Die Elemente“?|Euklid|Pythagoras|Archimedes|Hippokrates
2|Wer gab dem ärztlichen Eid den Namen?|Hippokrates|Pythagoras|Euklid|Archimedes
3|Wer begründete die Quantenphysik um 1900?|Max Planck|Otto Hahn|Erwin Schrödinger|Niels Bohr
3|Wer formulierte die Unschärferelation?|Werner Heisenberg|Erwin Schrödinger|Max Planck|Niels Bohr
3|Wer erdachte die Katze in der Kiste?|Erwin Schrödinger|Otto Hahn|Werner Heisenberg|Niels Bohr
3|Wer entdeckte die Kernspaltung 1938 mit Fritz Straßmann?|Otto Hahn|Niels Bohr|Werner Heisenberg|Erwin Schrödinger
3|Wer entwickelte ein Atommodell mit Elektronenschalen?|Niels Bohr|Max Planck|Erwin Schrödinger|Werner Heisenberg
3|Wer begründete die Psychoanalyse?|Sigmund Freud|Marie Curie|James Watson|Iwan Pawlow
3|Wer ließ Hunde beim Klingeln sabbern?|Iwan Pawlow|Sigmund Freud|Marie Curie|James Watson
3|Wer beschrieb die Doppelhelix mit Francis Crick?|James Watson|Sigmund Freud|Marie Curie|Dmitri Mendelejew
3|Wer ordnete die Elemente im Periodensystem?|Dmitri Mendelejew|Sigmund Freud|Marie Curie|Iwan Pawlow
3|Wer entdeckte das Radium mit ihrem Mann?|Marie Curie|Dmitri Mendelejew|Sigmund Freud|Iwan Pawlow
3|Wer schrieb „Eine kurze Geschichte der Zeit“?|Stephen Hawking|Alan Turing|Heinrich Hertz|Ada Lovelace
3|Wer knackte mit seinem Team die Enigma?|Alan Turing|Stephen Hawking|Ada Lovelace|Heinrich Hertz
3|Wer gilt als erste Programmiererin?|Ada Lovelace|Heinrich Hertz|Stephen Hawking|Alan Turing
3|Wer wies elektromagnetische Wellen nach, nach ihm heißt die Frequenz-Einheit?|Heinrich Hertz|Alan Turing|Ada Lovelace|Stephen Hawking
2|Wie heißt die Schutzschicht der Erde gegen UV-Strahlung?|Ozonschicht|Stratosphäre|Wolkendecke|Magnetfeld
2|In welcher Schicht der Atmosphäre spielt sich das Wetter ab?|Troposphäre|Stratosphäre|Mesosphäre|Exosphäre
2|Woraus besteht die Sonne vor allem?|Wasserstoff und Helium|Eisen und Nickel|Sauerstoff und Lava|Stickstoff und Staub
2|Wie lange braucht Sonnenlicht bis zur Erde ungefähr?|8 Minuten|8 Sekunden|8 Stunden|1 Tag
2|Wie lange braucht der Mond ungefähr für eine Erdumrundung?|27 Tage|7 Tage|14 Tage|365 Tage
2|Was ist eine Sonnenfinsternis?|Der Mond verdeckt die Sonne|Die Erde verdeckt die Sonne|Die Sonne erlischt kurz|Wolken verdecken die Sonne
2|Was ist eine Mondfinsternis?|Der Mond liegt im Schatten der Erde|Die Sonne liegt im Schatten des Mondes|Der Mond ist zu weit weg|Der Mond dreht sich um
2|Welcher Himmelskörper gilt seit 2006 nicht mehr als Planet?|Pluto|Neptun|Ceres|Merkur
2|Woraus besteht ein Diamant?|Kohlenstoff|Silizium|Glas|Kalk
2|Woraus wird Glas vor allem gemacht?|Quarzsand|Ton|Kalk|Harz
2|Welches Metall wird von Magneten stark angezogen?|Eisen|Gold|Aluminium|Kupfer
2|Bei wie viel Grad kocht Wasser auf Meereshöhe?|100|90|80|120
2|Welchen pH-Wert hat reines Wasser?|7|0|5|14
2|Welche Farbe hat der Schutzleiter in einer deutschen Stromleitung?|Grün-Gelb|Blau|Braun|Schwarz
2|Wie viel Volt hat eine deutsche Haushaltssteckdose?|230|110|400|12
2|Welche Frequenz hat das europäische Stromnetz?|50 Hertz|60 Hertz|100 Hertz|230 Hertz
2|Welche Farben ergeben beim Licht zusammen Weiß?|Rot, Grün und Blau|Rot, Gelb und Blau|Schwarz und Gelb|Orange und Lila
3|Wie viele Kanäle hat ein DMX-Universum?|512|128|256|1024
3|Welche Werte kann ein normaler MIDI-Regler senden?|0 bis 127|0 bis 255|1 bis 100|0 bis 512
2|Welcher Lautsprecher ist für tiefe Töne zuständig?|Subwoofer|Hochtöner|Mitteltöner|Megafon
2|Welche Tonhöhe hat der Kammerton a?|440 Hertz|220 Hertz|500 Hertz|1.000 Hertz
2|Welches Tier kann nicht rückwärts laufen?|Känguru|Hund|Pferd|Krebs
2|Welche Farbe hat Eisbärenhaut unter dem Fell?|Schwarz|Weiß|Rosa|Braun
2|Wo leben Eisbären in freier Natur?|Arktis|Antarktis|Alpen|Feuerland
2|Wo leben Kaiserpinguine?|Antarktis|Arktis|Grönland|Alaska
2|Was fressen Flamingos, damit sie rosa werden?|Kleine Krebse und Algen|Erdbeeren|Lachs|Rosenblätter
2|Welcher Baum liefert Kork?|Korkeiche|Birke|Pappel|Kiefer
2|Welche Blume dreht ihre jungen Blüten nach der Sonne?|Sonnenblume|Tulpe|Rose|Maiglöckchen
2|Wie bestimmt man das Alter eines gefällten Baums?|Jahresringe zählen|Blätter zählen|Wurzeln messen|Rinde wiegen
2|Welche Pflanze fängt Insekten?|Venusfliegenfalle|Efeu|Farn|Distel
2|Welcher Vogel trommelt mit dem Schnabel an Bäume?|Specht|Amsel|Elster|Star
2|Welches Insekt überträgt Malaria?|Mücke|Fliege|Biene|Floh
2|Welcher Wal hat einen langen gedrehten Zahn wie ein Einhorn?|Narwal|Pottwal|Blauwal|Orca
2|Welche Zellen im Blut transportieren Sauerstoff?|Rote Blutkörperchen|Weiße Blutkörperchen|Blutplättchen|Nervenzellen
2|Welches Vitamin steckt reichlich in Zitrusfrüchten?|Vitamin C|Vitamin D|Vitamin K|Vitamin B12
3|Welche Krankheit bekam man früher auf Schiffen durch Vitamin-C-Mangel?|Skorbut|Rachitis|Pest|Malaria
2|Welcher Sinn sitzt in der Nase?|Riechen|Schmecken|Tasten|Hören
3|Welcher Teil des Auges regelt die Lichtmenge?|Iris|Linse|Netzhaut|Hornhaut
2|Wie nennt man Kurzsichtigkeit in der Medizin?|Myopie|Migräne|Anämie|Tinnitus
2|Wie nennt man ein ständiges Ohrgeräusch?|Tinnitus|Myopie|Vertigo|Asthma
2|Was ist ein anderes Wort für Blutarmut?|Anämie|Arthrose|Leukämie|Allergie
2|Wie heißt ein Dreieck mit drei gleich langen Seiten?|Gleichseitig|Rechtwinklig|Stumpfwinklig|Spitz
2|Wie groß ist die Winkelsumme im Dreieck?|180 Grad|90 Grad|360 Grad|270 Grad
2|Wie viele Seiten hat ein Sechseck?|6|5|7|8
2|Wie nennt man eine Zahl, die nur durch 1 und sich selbst teilbar ist?|Primzahl|Quadratzahl|Bruchzahl|Dezimalzahl
2|Wie viele Nullen hat eine Milliarde?|9|6|12|10
2|Was kommt nach Million und Milliarde?|Billion|Trillion|Billiarde|Zillion
2|Welches Zahlensystem benutzen Computer?|Binärsystem|Dezimalsystem|Römisches System|Zwölfersystem
2|Welche Tastenkombination kopiert unter Windows?|Strg + C|Strg + V|Strg + X|Alt + F4
2|Welche Taste steht auf dem Mac für Befehle wie Kopieren?|Command|Escape|Shift|Tab
2|Welches Tier ist das Logo von Linux?|Pinguin|Fuchs|Löwe|Gorilla
`;

// ---------- Sport & Genuss ----------
T[5] = `
1|Wie viele Spieler einer Mannschaft stehen beim Fußball zu Beginn auf dem Feld?|11|10|9|12
1|Wie oft wurde Deutschland bis 2022 Fußball-Weltmeister der Männer?|4-mal|3-mal|5-mal|2-mal
1|Wie viele Ringe hat das olympische Symbol?|5|4|6|7
1|In welcher Sportart war Boris Becker erfolgreich?|Tennis|Golf|Boxen|Schwimmen
1|In welcher Sportart war Michael Schumacher Weltmeister?|Formel 1|Motorrad|Rallye|Radsport
1|Wie heißt das wertvollste Teil im Schach, das man schützen muss?|König|Dame|Turm|Läufer
1|Woraus wird Pommes frites gemacht?|Kartoffeln|Mais|Karotten|Reis
1|Aus welchem Land kommt Sushi?|Japan|China|Thailand|Vietnam
1|Wie viele Karten hat ein Skatblatt?|32|36|52|48
1|Wie viele Augen hat ein normaler Würfel insgesamt?|21|18|20|24
1|Wie lange dauert ein Fußballspiel ohne Nachspielzeit?|90 Minuten|80 Minuten|60 Minuten|100 Minuten
1|Welche Farbe hat das Trikot des Gesamtführenden der Tour de France?|Gelb|Grün|Rosa|Rot
1|Aus welcher Frucht wird Wein gemacht?|Trauben|Äpfel|Kirschen|Pflaumen
1|Was ist die Hauptzutat von Guacamole?|Avocado|Gurke|Erbsen|Paprika
1|Welche Sportart findet im Schwimmbad statt?|Turmspringen|Curling|Judo|Biathlon
1|Welcher Verein spielt in der Allianz Arena?|FC Bayern München|1. FC Nürnberg|VfB Stuttgart|FC Augsburg
1|Welche Zutat lässt Pizzateig aufgehen?|Hefe|Salz|Zucker|Mehl
1|Welches Brettspiel dreht sich um Straßen, Häuser und Hotels?|Monopoly|Risiko|Catan|Cluedo
1|Welches Getränk wird aus Hopfen, Malz, Hefe und Wasser gebraut?|Bier|Wein|Whisky|Most
1|Wie viele Felder hat ein Schachbrett?|64|49|81|100
2|Wer schoss 2014 das Siegtor im WM-Finale gegen Argentinien?|Mario Götze|Thomas Müller|Miroslav Klose|André Schürrle
2|Mit welchem Ergebnis schlug Deutschland Brasilien im WM-Halbfinale 2014?|7:1|5:0|4:1|6:2
2|In welchem Jahr gelang das „Wunder von Bern“?|1954|1950|1958|1966
2|Wer trainierte die deutsche Elf beim WM-Titel 1990?|Franz Beckenbauer|Berti Vogts|Jupp Derwall|Helmut Schön
2|Wer ist WM-Rekordtorschütze der deutschen Nationalmannschaft bei den Männern?|Miroslav Klose|Gerd Müller|Jürgen Klinsmann|Thomas Müller
2|Wie viele Spieler hat eine Handballmannschaft auf dem Feld, mit Torwart?|7|6|8|9
2|Wie viele Spieler hat eine Volleyballmannschaft auf dem Feld?|6|5|7|8
2|Wie viele Spieler hat eine Basketballmannschaft auf dem Feld?|5|6|7|4
2|Welcher deutsche Basketballer gewann 2011 mit Dallas die NBA?|Dirk Nowitzki|Dennis Schröder|Detlef Schrempf|Franz Wagner
2|Wie lang ist ein Marathon ungefähr?|42,2 Kilometer|40,0 Kilometer|45,5 Kilometer|38,4 Kilometer
2|Welche Sportarten gehören zum Biathlon?|Skilanglauf und Schießen|Skispringen und Langlauf|Laufen und Schwimmen|Radfahren und Schießen
2|Welche Reihenfolge hat ein Triathlon?|Schwimmen, Radfahren, Laufen|Laufen, Schwimmen, Radfahren|Radfahren, Laufen, Schwimmen|Schwimmen, Laufen, Radfahren
2|Mit welcher Disziplin endet der Zehnkampf der Männer?|1500-Meter-Lauf|Speerwurf|Hochsprung|100-Meter-Lauf
2|Was ist der höchste Wurf beim Darts mit drei Pfeilen?|180|150|170|501
2|Wie heißt es beim Bowling, wenn alle Pins im ersten Wurf fallen?|Strike|Spare|Split|Gutter
2|Wie viele Kegel stehen beim Kegeln?|9|10|8|12
2|In welcher Sportart gibt es „Birdie“ und „Eagle“?|Golf|Tennis|Badminton|Baseball
2|Bei welchem Sport heißt der Punktestand 0 „Love“?|Tennis|Golf|Rugby|Cricket
2|In welcher Stadt fanden die Olympischen Sommerspiele 1972 statt?|München|Berlin|Montreal|Mexiko-Stadt
2|In welcher Stadt fanden die Olympischen Sommerspiele 2012 statt?|London|Peking|Athen|Rio de Janeiro
2|Welcher Läufer aus Jamaika hält den Weltrekord über 100 Meter von 2009?|Usain Bolt|Yohan Blake|Asafa Powell|Carl Lewis
2|Welcher Boxer nannte sich „der Größte“?|Muhammad Ali|Mike Tyson|Joe Frazier|George Foreman
2|Mit welcher Farbe beginnt man beim Schach?|Weiß|Schwarz|Beliebig|Der Ältere wählt
2|Welche Figur im Schach darf über andere springen?|Springer|Läufer|Turm|Dame
2|Welches ist die höchste Hand beim Poker?|Royal Flush|Full House|Vierling|Straight
2|Wie viele Karten bekommt beim Texas Hold’em jeder auf die Hand?|2|3|4|5
2|Welche Zahl ist beim französischen Roulette grün?|0|7|13|36
2|Welche Karten sind beim Skat im Grand Trumpf?|Nur die Buben|Nur die Asse|Alle Herzkarten|Nur die Damen
2|Welche Karte ist beim Schafkopf der höchste Trumpf im normalen Sauspiel?|Eichel-Ober|Schellen-Unter|Herz-Sau|Gras-Ober
2|Welche Form haben die Landschaftsfelder beim Brettspiel Catan?|Sechsecke|Quadrate|Kreise|Dreiecke
2|Aus welchem Land kommt der Feta?|Griechenland|Türkei|Italien|Bulgarien
2|Woraus besteht Hummus hauptsächlich?|Kichererbsen|Linsen|Bohnen|Erbsen
2|Woraus wird Tofu gemacht?|Sojabohnen|Reis|Kichererbsen|Weizen
2|Welches Gewürz ist nach Gewicht meist das teuerste?|Safran|Vanille|Kardamom|Zimt
2|Welche Nudeln sind breit und flach und werden geschichtet?|Lasagneplatten|Penne|Spaghetti|Farfalle
2|Welche Spirituose gehört in einen Mojito?|Weißer Rum|Wodka|Gin|Tequila
2|Welche Spirituose gehört in eine Margarita?|Tequila|Rum|Whisky|Gin
2|Welche Spirituose gehört in einen Caipirinha?|Cachaça|Wodka|Tequila|Gin
2|Was kommt in einen klassischen Aperol Spritz neben Aperol und Soda?|Prosecco|Weißbier|Tonic|Orangensaft
2|Wie heißt das süße Gebäck aus Rothenburg ob der Tauber?|Schneeball|Lebkuchen|Bethmännchen|Baumkuchen
2|Welche Stadt ist für ihre Lebkuchen und kleinen Rostbratwürste bekannt?|Nürnberg|Aachen|Dresden|Lübeck
2|Welche Stadt ist für Marzipan bekannt?|Lübeck|Bremen|Kiel|Rostock
2|In welcher Flasche wird Frankenwein traditionell abgefüllt?|Bocksbeutel|Schlegelflasche|Karaffe|Bügelflasche
2|Wie viel Liter hat eine Maß Bier?|1|0,5|0,75|2
2|Welche Nuss steckt in klassischem Nougat aus Deutschland?|Haselnuss|Walnuss|Erdnuss|Cashew
2|Aus welcher Pflanze gewinnt man Kakao?|Kakaobaum|Kaffeestrauch|Zuckerrohr|Palme
2|Welches Tier liefert Milch für echten Mozzarella di Bufala?|Büffel|Ziege|Schaf|Esel
2|Was ist beim Yoga der „herabschauende Hund“?|Eine Körperhaltung|Eine Atemübung|Eine Matte|Eine Musikart
2|Welche Gürtelfarbe kommt im Judo direkt vor Schwarz?|Braun|Blau|Grün|Orange
3|Welches Land gewann die erste Fußball-WM 1930?|Uruguay|Argentinien|Brasilien|Italien
3|Wer gewann die Fußball-WM 2010?|Spanien|Niederlande|Deutschland|Italien
3|Welcher Verein gewann 1998 als Aufsteiger die Deutsche Meisterschaft?|1. FC Kaiserslautern|1. FC Nürnberg|Werder Bremen|VfB Stuttgart
3|Welcher Verein wurde 1963/64 erster Meister der Bundesliga?|1. FC Köln|FC Bayern München|Borussia Dortmund|1860 München
3|Wer schoss 1971/72 in einer Bundesligasaison 40 Tore?|Gerd Müller|Jupp Heynckes|Klaus Fischer|Uwe Seeler
3|Wer gewann in den 1980er- und 1990er-Jahren 22 Grand-Slam-Titel im Einzel?|Steffi Graf|Martina Navratilova|Monica Seles|Chris Evert
3|Wie oft wurde Michael Schumacher Formel-1-Weltmeister?|7-mal|5-mal|6-mal|8-mal
3|Welcher Deutsche gewann von 2010 bis 2013 viermal die Formel 1?|Sebastian Vettel|Nico Rosberg|Michael Schumacher|Nico Hülkenberg
3|Welcher Schwimmer gewann 2008 in Peking acht Goldmedaillen?|Michael Phelps|Mark Spitz|Ian Thorpe|Ryan Lochte
3|Wer sprang 1968 in Mexiko 8,90 Meter weit?|Bob Beamon|Carl Lewis|Jesse Owens|Mike Powell
3|Wer gewann 1936 in Berlin vier Goldmedaillen in der Leichtathletik?|Jesse Owens|Paavo Nurmi|Carl Lewis|Luz Long
3|Wo fanden 1896 die ersten Olympischen Spiele der Neuzeit statt?|Athen|Paris|London|Rom
3|Wie heißt der Pokal im Eishockey der NHL?|Stanley Cup|Super Bowl|Ryder Cup|Davis Cup
3|Welche Trophäe spielen Golfer aus Europa und den USA aus?|Ryder Cup|Davis Cup|America’s Cup|Webb Ellis Cup
3|Wie viele Punkte bringt ein Touchdown ohne Zusatzpunkt?|6|7|3|5
3|Wie hoch hängt der Korb beim Basketball?|3,05 Meter|2,85 Meter|3,25 Meter|3,50 Meter
3|Wie heißt die Eröffnung mit einem Bauernopfer auf c4 im Schach?|Damengambit|Sizilianisch|Spanische Partie|Französisch
3|Welcher Käse gehört in ein klassisches Tiramisu?|Mascarpone|Ricotta|Gorgonzola|Mozzarella
3|Welche drei Zutaten gehören zu gleichen Teilen in einen Negroni?|Gin, Campari, roter Wermut|Wodka, Aperol, Prosecco|Whisky, Campari, Soda|Rum, Limette, Zucker
3|Aus welchem Getreide wird Bourbon überwiegend gebrannt?|Mais|Roggen|Weizen|Gerste
3|Was bedeutet „al dente“ wörtlich?|Für den Zahn|Mit Salz|Im Wasser|Nach Hausart
3|Welche Rebsorte ist typisch für Franken und wird im Bocksbeutel verkauft?|Silvaner|Trollinger|Lemberger|Elbling
3|Welches Land isst traditionell Haggis?|Schottland|Irland|Norwegen|Island
3|In welchem Land wurde das Spiel Go entwickelt?|China|Japan|Korea|Indien
2|Welches Getränk gehört in England traditionell zu Scones?|Tee|Kaffee|Kakao|Cider
2|Wie viele Steine hat jeder Spieler beim Mühle-Spiel?|9|7|8|12
2|Wie viele Buchstabensteine liegen beim Scrabble auf der Bank?|7|6|8|10
2|Welches Fest findet jedes Jahr auf der Theresienwiese statt?|Oktoberfest|Cannstatter Wasen|Hamburger Dom|Bergkirchweih
1|Welche Farbe hat die Karte, die beim Fußball einen Platzverweis bedeutet?|Rot|Gelb|Blau|Weiß
2|Welches Land gewann die Fußball-EM 2024 der Männer?|Spanien|England|Frankreich|Deutschland
1|Womit schlägt man beim Tischtennis den Ball?|Schläger|Queue|Keule|Hand
1|In welcher Sportart wurde Steffi Graf berühmt?|Tennis|Golf|Schwimmen|Basketball
1|In welcher Sportart wurde Dirk Nowitzki berühmt?|Basketball|Schwimmen|Boxen|Tennis
1|In welcher Sportart wurde Henry Maske berühmt?|Boxen|Golf|Schwimmen|Basketball
1|In welcher Sportart wurde Tiger Woods berühmt?|Golf|Tennis|Schwimmen|Basketball
1|In welcher Sportart wurde Michael Phelps berühmt?|Schwimmen|Basketball|Boxen|Tennis
1|In welcher Sportart wurde Lionel Messi berühmt?|Fußball|Formel 1|Basketball|Tennis
1|In welcher Sportart wurde Lewis Hamilton berühmt?|Formel 1|Basketball|Leichtathletik|Tennis
1|In welcher Sportart wurde Roger Federer berühmt?|Tennis|Fußball|Formel 1|Basketball
1|In welcher Sportart wurde Michael Jordan berühmt?|Basketball|Leichtathletik|Formel 1|Tennis
1|In welcher Sportart wurde Usain Bolt berühmt?|Leichtathletik|Tennis|Basketball|Fußball
2|In welcher Sportart wurde Magdalena Neuner berühmt?|Biathlon|Eisschnelllauf|Skispringen|Rodeln
2|In welcher Sportart wurde Katarina Witt berühmt?|Eiskunstlauf|Biathlon|Rodeln|Eisschnelllauf
2|In welcher Sportart wurde Georg Hackl berühmt?|Rodeln|Biathlon|Eisschnelllauf|Ski alpin
2|In welcher Sportart wurde Sven Hannawald berühmt?|Skispringen|Ski alpin|Rodeln|Eisschnelllauf
2|In welcher Sportart wurde Rosi Mittermaier berühmt?|Ski alpin|Eisschnelllauf|Rodeln|Biathlon
2|In welcher Sportart wurde Claudia Pechstein berühmt?|Eisschnelllauf|Ski alpin|Biathlon|Rodeln
2|In welcher Sportart wurde Jan Ullrich berühmt?|Radsport|Handball|Kanu|Tischtennis
2|In welcher Sportart wurde Axel Schulz berühmt?|Boxen|Kanu|Handball|Tischtennis
2|In welcher Sportart wurde Timo Boll berühmt?|Tischtennis|Dressurreiten|Radsport|Handball
2|In welcher Sportart wurde Stefan Kretzschmar berühmt?|Handball|Boxen|Dressurreiten|Tischtennis
2|In welcher Sportart wurde Isabell Werth berühmt?|Dressurreiten|Boxen|Kanu|Handball
2|In welcher Sportart wurde Birgit Fischer berühmt?|Kanu|Handball|Radsport|Boxen
2|In welcher Sportart wurde Fabian Hambüchen berühmt?|Turnen|Gewichtheben|Golf|Schwimmen
2|In welcher Sportart wurde Robert Harting berühmt?|Diskuswurf|Golf|Gewichtheben|Turnen
2|In welcher Sportart wurde Bernhard Langer berühmt?|Golf|Turnen|Diskuswurf|Gewichtheben
2|In welcher Sportart wurde Matthias Steiner berühmt?|Gewichtheben|Golf|Diskuswurf|Schwimmen
2|In welcher Sportart wurde Franziska van Almsick berühmt?|Schwimmen|Diskuswurf|Golf|Gewichtheben
2|In welcher Sportart wurde Jan Frodeno berühmt?|Triathlon|Schwimmen|Gewichtheben|Golf
2|In welcher Sportart wurde Tom Brady berühmt?|American Football|Eishockey|Radsport|Tennis
2|In welcher Sportart wurde Wayne Gretzky berühmt?|Eishockey|Radsport|Boxen|American Football
2|In welcher Sportart wurde Mike Tyson berühmt?|Boxen|Tennis|Baseball|Radsport
2|In welcher Sportart wurde Babe Ruth berühmt?|Baseball|Tennis|Boxen|American Football
2|In welcher Sportart wurde Serena Williams berühmt?|Tennis|Eishockey|Boxen|Baseball
2|In welcher Sportart wurde Lance Armstrong berühmt?|Radsport|Boxen|Tennis|Baseball
2|In welcher Sportart wurde Valentino Rossi berühmt?|Motorradrennen|Snooker|Darts|Schach
2|In welcher Sportart wurde Phil Taylor berühmt?|Darts|Schach|Motorradrennen|Snooker
2|In welcher Sportart wurde Magnus Carlsen berühmt?|Schach|Snooker|Rallye|Darts
2|In welcher Sportart wurde Tony Hawk berühmt?|Skateboarden|Snooker|Motorradrennen|Rallye
2|In welcher Sportart wurde Ronnie O’Sullivan berühmt?|Snooker|Schach|Motorradrennen|Darts
2|In welcher Sportart wurde Walter Röhrl berühmt?|Rallye|Motorradrennen|Snooker|Darts
3|In welcher Sportart wurde Simone Biles berühmt?|Turnen|Rugby|Surfen|Ski alpin
3|In welcher Sportart wurde Lindsey Vonn berühmt?|Ski alpin|Skilanglauf|Turnen|Rugby
3|In welcher Sportart wurde Kelly Slater berühmt?|Surfen|Turnen|Skilanglauf|Ski alpin
3|In welcher Sportart wurde Jonah Lomu berühmt?|Rugby|Ski alpin|Skilanglauf|Surfen
3|In welcher Sportart wurde Ole Einar Bjørndalen berühmt?|Biathlon|Surfen|Skilanglauf|Turnen
3|In welcher Sportart wurde Marit Bjørgen berühmt?|Skilanglauf|Rugby|Turnen|Ski alpin
3|In welcher Sportart wurde Heike Drechsler berühmt?|Weitsprung|Fechten|Judo|Hochsprung
3|In welcher Sportart wurde Ulrike Meyfarth berühmt?|Hochsprung|Sportschießen|Judo|Weitsprung
3|In welcher Sportart wurde Boris Henry berühmt?|Speerwurf|Hochsprung|Judo|Weitsprung
3|In welcher Sportart wurde Ralf Schumann berühmt?|Sportschießen|Hochsprung|Speerwurf|Judo
3|In welcher Sportart wurde Britta Heidemann berühmt?|Fechten|Hochsprung|Judo|Weitsprung
3|In welcher Sportart wurde Ole Bischof berühmt?|Judo|Fechten|Speerwurf|Weitsprung
2|In welcher Stadt fanden die Olympischen Sommerspiele 2000 statt?|Sydney|Rio de Janeiro|Paris|Athen
2|In welcher Stadt fanden die Olympischen Sommerspiele 2004 statt?|Athen|Rio de Janeiro|Paris|Tokio
2|In welcher Stadt fanden die Olympischen Sommerspiele 2008 statt?|Peking|Paris|Rio de Janeiro|Athen
2|In welcher Stadt fanden die Olympischen Sommerspiele 2016 statt?|Rio de Janeiro|Athen|Tokio|Peking
2|In welcher Stadt fanden die Olympischen Sommerspiele 2024 statt?|Paris|Tokio|Rio de Janeiro|Athen
2|In welcher Stadt fanden die Olympischen Sommerspiele 2021 (offiziell 2020) statt?|Tokio|Sydney|Peking|Rio de Janeiro
3|In welcher Stadt fanden die Olympischen Sommerspiele 1996 statt?|Atlanta|Barcelona|Moskau|Montreal
3|In welcher Stadt fanden die Olympischen Sommerspiele 1992 statt?|Barcelona|Montreal|Atlanta|Seoul
3|In welcher Stadt fanden die Olympischen Sommerspiele 1988 statt?|Seoul|Montreal|Barcelona|Moskau
3|In welcher Stadt fanden die Olympischen Sommerspiele 1984 statt?|Los Angeles|Barcelona|Moskau|Seoul
3|In welcher Stadt fanden die Olympischen Sommerspiele 1980 statt?|Moskau|Montreal|Barcelona|Seoul
3|In welcher Stadt fanden die Olympischen Sommerspiele 1976 statt?|Montreal|Atlanta|Moskau|Seoul
3|In welcher Stadt fanden die Olympischen Sommerspiele 1936 statt?|Berlin|Rom|London|Helsinki
3|In welcher Stadt fanden die Olympischen Sommerspiele 1952 statt?|Helsinki|London|Berlin|Mexiko-Stadt
3|In welcher Stadt fanden die Olympischen Sommerspiele 1956 statt?|Melbourne|Mexiko-Stadt|Helsinki|Rom
3|In welcher Stadt fanden die Olympischen Sommerspiele 1960 statt?|Rom|London|Mexiko-Stadt|Berlin
3|In welchem Ort fanden die Olympischen Winterspiele 2006 statt?|Turin|Vancouver|Salt Lake City|Nagano
3|In welchem Ort fanden die Olympischen Winterspiele 2010 statt?|Vancouver|Nagano|Salt Lake City|Pyeongchang
3|In welchem Ort fanden die Olympischen Winterspiele 2014 statt?|Sotschi|Pyeongchang|Nagano|Vancouver
3|In welchem Ort fanden die Olympischen Winterspiele 2018 statt?|Pyeongchang|Nagano|Turin|Salt Lake City
3|In welchem Ort fanden die Olympischen Winterspiele 2002 statt?|Salt Lake City|Turin|Pyeongchang|Vancouver
3|In welchem Ort fanden die Olympischen Winterspiele 1998 statt?|Nagano|Vancouver|Sotschi|Pyeongchang
3|In welchem Ort fanden die Olympischen Winterspiele 1994 statt?|Lillehammer|Albertville|Calgary|Garmisch-Partenkirchen
3|In welchem Ort fanden die Olympischen Winterspiele 1992 statt?|Albertville|Sarajevo|Lillehammer|Calgary
3|In welchem Ort fanden die Olympischen Winterspiele 1988 statt?|Calgary|Albertville|Sarajevo|Garmisch-Partenkirchen
3|In welchem Ort fanden die Olympischen Winterspiele 1984 statt?|Sarajevo|Calgary|Garmisch-Partenkirchen|Albertville
3|In welchem Ort fanden die Olympischen Winterspiele 1936 statt?|Garmisch-Partenkirchen|Sarajevo|Innsbruck|Lillehammer
3|In welchem Ort fanden die Olympischen Winterspiele 1964 statt?|Innsbruck|Garmisch-Partenkirchen|Lillehammer|Sarajevo
2|Wer wurde 2002 Fußball-Weltmeister der Männer?|Brasilien|Frankreich|Italien|Argentinien
2|Wer wurde 2006 Fußball-Weltmeister der Männer?|Italien|Deutschland|Brasilien|Argentinien
2|Wer wurde 2014 Fußball-Weltmeister der Männer?|Deutschland|Argentinien|Brasilien|Italien
2|Wer wurde 2018 Fußball-Weltmeister der Männer?|Frankreich|Argentinien|Italien|Brasilien
2|Wer wurde 2022 Fußball-Weltmeister der Männer?|Argentinien|Deutschland|Brasilien|Italien
3|Wer wurde 1966 Fußball-Weltmeister der Männer?|England|Argentinien|Brasilien|Deutschland
3|Wer wurde 1978 Fußball-Weltmeister der Männer?|Argentinien|Italien|Brasilien|Frankreich
3|Wer wurde 1982 Fußball-Weltmeister der Männer?|Italien|Frankreich|Argentinien|England
3|Wer wurde 1990 Fußball-Weltmeister der Männer?|Deutschland|Argentinien|Brasilien|England
3|Wer wurde 1994 Fußball-Weltmeister der Männer?|Brasilien|Frankreich|Argentinien|England
3|Wer wurde 1998 Fußball-Weltmeister der Männer?|Frankreich|Brasilien|Argentinien|Deutschland
2|In welchem Land fand die Fußball-WM der Männer 2010 statt?|Südafrika|Russland|Brasilien|Katar
2|In welchem Land fand die Fußball-WM der Männer 2014 statt?|Brasilien|Deutschland|Russland|Südafrika
2|In welchem Land fand die Fußball-WM der Männer 2018 statt?|Russland|Katar|Südafrika|Brasilien
2|In welchem Land fand die Fußball-WM der Männer 2022 statt?|Katar|Brasilien|Südafrika|Deutschland
2|In welchem Land fand die Fußball-WM der Männer 2006 statt?|Deutschland|Russland|Brasilien|Südafrika
3|In welchem Land fand die Fußball-WM der Männer 1990 statt?|Italien|Frankreich|USA|Argentinien
3|In welchem Land fand die Fußball-WM der Männer 1994 statt?|USA|Italien|Frankreich|Argentinien
3|In welchem Land fand die Fußball-WM der Männer 1998 statt?|Frankreich|Spanien|Italien|USA
3|In welchem Land fand die Fußball-WM der Männer 1986 statt?|Mexiko|Argentinien|USA|Spanien
3|In welchem Land fand die Fußball-WM der Männer 1982 statt?|Spanien|Mexiko|USA|Italien
3|In welchem Land fand die Fußball-WM der Männer 1978 statt?|Argentinien|Mexiko|Spanien|Frankreich
3|Wer wurde 1996 Fußball-Europameister der Männer?|Deutschland|Spanien|Dänemark|Portugal
3|Wer wurde 2000 Fußball-Europameister der Männer?|Frankreich|Spanien|Italien|Griechenland
3|Wer wurde 2004 Fußball-Europameister der Männer?|Griechenland|Frankreich|Dänemark|Spanien
3|Wer wurde 2008 Fußball-Europameister der Männer?|Spanien|Italien|Griechenland|Portugal
3|Wer wurde 2016 Fußball-Europameister der Männer?|Portugal|Spanien|Frankreich|Dänemark
3|Wer wurde 2020 (gespielt 2021) Fußball-Europameister der Männer?|Italien|Deutschland|Portugal|Niederlande
3|Wer wurde 1992 Fußball-Europameister der Männer?|Dänemark|Frankreich|Griechenland|Niederlande
3|Wer wurde 1988 Fußball-Europameister der Männer?|Niederlande|Deutschland|Griechenland|Portugal
2|Welcher Verein ist hier zu Hause: Signal Iduna Park?|Borussia Dortmund|Hamburger SV|FC St. Pauli|Werder Bremen
2|Welcher Verein ist hier zu Hause: Volksparkstadion?|Hamburger SV|FC Schalke 04|Borussia Dortmund|Werder Bremen
2|Welcher Verein ist hier zu Hause: Veltins-Arena?|FC Schalke 04|FC St. Pauli|Hamburger SV|Borussia Dortmund
2|Welcher Verein ist hier zu Hause: Weserstadion?|Werder Bremen|Hamburger SV|Borussia Dortmund|FC Schalke 04
2|Welcher Verein ist hier zu Hause: Millerntor?|FC St. Pauli|Werder Bremen|Borussia Dortmund|Hamburger SV
2|Welcher Verein ist hier zu Hause: Max-Morlock-Stadion?|1. FC Nürnberg|Borussia Mönchengladbach|Hertha BSC|Bayer 04 Leverkusen
2|Welcher Verein ist hier zu Hause: Olympiastadion Berlin?|Hertha BSC|1. FC Nürnberg|Bayer 04 Leverkusen|Borussia Mönchengladbach
2|Welcher Verein ist hier zu Hause: Rheinenergiestadion?|1. FC Köln|Borussia Mönchengladbach|Bayer 04 Leverkusen|Hertha BSC
2|Welcher Verein ist hier zu Hause: BayArena?|Bayer 04 Leverkusen|Borussia Mönchengladbach|1. FC Köln|Hertha BSC
2|Welcher Verein ist hier zu Hause: Fritz-Walter-Stadion?|1. FC Kaiserslautern|SC Freiburg|1. FC Union Berlin|SpVgg Greuther Fürth
2|Welcher Verein ist hier zu Hause: Red Bull Arena in Sachsen?|RB Leipzig|1. FC Kaiserslautern|SC Freiburg|SpVgg Greuther Fürth
2|Welcher Verein ist hier zu Hause: Alte Försterei?|1. FC Union Berlin|RB Leipzig|1. FC Kaiserslautern|SpVgg Greuther Fürth
2|Welcher Verein ist hier zu Hause: Europa-Park Stadion?|SC Freiburg|1. FC Kaiserslautern|RB Leipzig|SpVgg Greuther Fürth
2|Welcher Verein ist hier zu Hause: Ronhof in Franken?|SpVgg Greuther Fürth|1. FC Kaiserslautern|SC Freiburg|RB Leipzig
2|Welcher Verein ist hier zu Hause: Camp Nou?|FC Barcelona|Manchester United|Real Madrid|FC Liverpool
2|Welcher Verein ist hier zu Hause: Santiago Bernabéu?|Real Madrid|FC Liverpool|Manchester United|FC Barcelona
2|Welcher Verein ist hier zu Hause: Old Trafford?|Manchester United|FC Barcelona|FC Liverpool|Real Madrid
2|Welcher Verein ist hier zu Hause: Anfield?|FC Liverpool|Manchester United|Real Madrid|FC Chelsea
2|Welcher Verein ist hier zu Hause: Stamford Bridge?|FC Chelsea|Real Madrid|FC Liverpool|Manchester United
3|Welcher Verein ist hier zu Hause: Emirates Stadium?|FC Arsenal|Celtic Glasgow|Paris Saint-Germain|Benfica Lissabon
3|Welcher Verein ist hier zu Hause: Johan-Cruyff-Arena?|Ajax Amsterdam|FC Arsenal|Celtic Glasgow|Paris Saint-Germain
3|Welcher Verein ist hier zu Hause: Parc des Princes?|Paris Saint-Germain|FC Arsenal|Celtic Glasgow|Ajax Amsterdam
3|Welcher Verein ist hier zu Hause: Estádio da Luz?|Benfica Lissabon|FC Arsenal|Celtic Glasgow|Ajax Amsterdam
2|Welcher Verein trägt den Spitznamen „Die Fohlen“?|Borussia Mönchengladbach|Hamburger SV|1. FC Köln|1. FC Kaiserslautern
2|Welcher Verein trägt den Spitznamen „Die Knappen“?|FC Schalke 04|Hamburger SV|Borussia Mönchengladbach|1. FC Köln
2|Welcher Verein trägt den Spitznamen „Die Geißböcke“?|1. FC Köln|Borussia Mönchengladbach|1. FC Kaiserslautern|1. FC Nürnberg
2|Welcher Verein trägt den Spitznamen „Der Club“?|1. FC Nürnberg|Borussia Mönchengladbach|1. FC Köln|Hamburger SV
2|Welcher Verein trägt den Spitznamen „Die Rothosen“?|Hamburger SV|1. FC Kaiserslautern|Borussia Mönchengladbach|1. FC Nürnberg
2|Welcher Verein trägt den Spitznamen „Die Roten Teufel“?|1. FC Kaiserslautern|FC Schalke 04|Borussia Mönchengladbach|Hamburger SV
3|Welcher Verein trägt den Spitznamen „Die Lilien“?|Darmstadt 98|1. FC Union Berlin|Holstein Kiel|Hertha BSC
3|Welcher Verein trägt den Spitznamen „Die Kleeblätter“?|SpVgg Greuther Fürth|1. FC Union Berlin|TSV 1860 München|Darmstadt 98
3|Welcher Verein trägt den Spitznamen „Die Löwen“?|TSV 1860 München|Hertha BSC|1. FC Union Berlin|Holstein Kiel
3|Welcher Verein trägt den Spitznamen „Die Eisernen“?|1. FC Union Berlin|TSV 1860 München|Darmstadt 98|SpVgg Greuther Fürth
3|Welcher Verein trägt den Spitznamen „Die Alte Dame“?|Hertha BSC|Holstein Kiel|SpVgg Greuther Fürth|1. FC Union Berlin
3|Welcher Verein trägt den Spitznamen „Die Störche“?|Holstein Kiel|SpVgg Greuther Fürth|Hertha BSC|Darmstadt 98
1|Zu welcher Sportart gehört der Begriff „Abseits“?|Fußball|Basketball|Tennis|Formel 1
1|Zu welcher Sportart gehört der Begriff „Aufschlag-Ass“?|Tennis|Fußball|Schwimmen|Formel 1
1|Zu welcher Sportart gehört der Begriff „Dreier“?|Basketball|Fußball|Formel 1|Schwimmen
1|Zu welcher Sportart gehört der Begriff „Kraulen“?|Schwimmen|Fußball|Basketball|Tennis
1|Zu welcher Sportart gehört der Begriff „Boxenstopp“?|Formel 1|Tennis|Basketball|Fußball
2|Zu welcher Sportart gehört der Begriff „Homerun“?|Baseball|Basketball|Boxen|Golf
2|Zu welcher Sportart gehört der Begriff „Touchdown“?|American Football|Eishockey|Baseball|Basketball
2|Zu welcher Sportart gehört der Begriff „Hole-in-one“?|Golf|Eishockey|Boxen|Basketball
2|Zu welcher Sportart gehört der Begriff „Bully“?|Eishockey|Basketball|American Football|Boxen
2|Zu welcher Sportart gehört der Begriff „Aufwärtshaken“?|Boxen|Basketball|American Football|Baseball
2|Zu welcher Sportart gehört der Begriff „Telemark“?|Skispringen|Darts|Dressurreiten|Volleyball
2|Zu welcher Sportart gehört der Begriff „Triple 20“?|Darts|Volleyball|Handball|Skispringen
2|Zu welcher Sportart gehört der Begriff „Ippon“?|Judo|Volleyball|Skispringen|Handball
2|Zu welcher Sportart gehört der Begriff „Pritschen und Baggern“?|Volleyball|Handball|Dressurreiten|Skispringen
2|Zu welcher Sportart gehört der Begriff „Siebenmeter“?|Handball|Volleyball|Darts|Dressurreiten
2|Zu welcher Sportart gehört der Begriff „Piaffe“?|Dressurreiten|Handball|Judo|Skispringen
2|Zu welcher Sportart gehört der Begriff „Gambit“?|Schach|Radsport|Golf|Turnen
2|Zu welcher Sportart gehört der Begriff „Queue“?|Billard|Turnen|Radsport|Golf
2|Zu welcher Sportart gehört der Begriff „Spinnaker“?|Segeln|Golf|Billard|Radsport
2|Zu welcher Sportart gehört der Begriff „Peloton“?|Radsport|Turnen|Schach|Billard
2|Zu welcher Sportart gehört der Begriff „Felge am Reck“?|Turnen|Schach|Radsport|Segeln
3|Zu welcher Sportart gehört der Begriff „Riposte“?|Fechten|Eiskunstlauf|Rugby|Cricket
3|Zu welcher Sportart gehört der Begriff „Try“?|Rugby|Fechten|Cricket|Bergsteigen
3|Zu welcher Sportart gehört der Begriff „Wicket“?|Cricket|Rugby|Fechten|Eiskunstlauf
3|Zu welcher Sportart gehört der Begriff „Dreifacher Rittberger“?|Eiskunstlauf|Bergsteigen|Fechten|Kajak
3|Zu welcher Sportart gehört der Begriff „Eskimorolle“?|Kajak|Rugby|Fechten|Eiskunstlauf
3|Zu welcher Sportart gehört der Begriff „Seilschaft“?|Bergsteigen|Kajak|Rugby|Eiskunstlauf
3|Zu welcher Sportart gehört der Begriff „Schläger mit zwei Belägen“?|Tischtennis|Curling|Gewichtheben|Eishockey
3|Zu welcher Sportart gehört der Begriff „Slalomstange“?|Ski alpin|Eishockey|Leichtathletik|Tischtennis
3|Zu welcher Sportart gehört der Begriff „Hammerwerfen“?|Leichtathletik|Eishockey|Ski alpin|Tischtennis
3|Zu welcher Sportart gehört der Begriff „Reißen und Stoßen“?|Gewichtheben|Leichtathletik|Ski alpin|Tischtennis
3|Zu welcher Sportart gehört der Begriff „Stein und Besen“?|Curling|Leichtathletik|Tischtennis|Ski alpin
2|Wie viele Spieler stehen pro Team beim Eishockey mit Torwart auf dem Feld?|6|7|11|2
2|Wie viele Spieler stehen pro Team beim American Football auf dem Feld?|11|6|2|7
2|Wie viele Spieler stehen pro Team beim Baseball in der Verteidigung auf dem Feld?|9|6|2|11
2|Wie viele Spieler stehen pro Team beim Beachvolleyball auf dem Feld?|2|11|7|9
2|Wie viele Spieler stehen pro Team beim Wasserball mit Torwart auf dem Feld?|7|6|11|2
3|Wie viele Spieler stehen pro Team beim Rugby Union auf dem Feld?|15|4|11|10
3|Wie viele Spieler stehen pro Team beim Curling auf dem Feld?|4|11|15|10
3|Wie viele Spieler stehen pro Team beim Lacrosse der Männer auf dem Feld?|10|4|15|5
3|Wie viele Spieler stehen pro Team beim Futsal auf dem Feld?|5|10|4|11
1|Aus welchem Land stammt Pizza?|Italien|Türkei|Frankreich|Spanien
1|Aus welchem Land stammt Paella?|Spanien|Griechenland|England|Frankreich
1|Aus welchem Land stammt Gyros?|Griechenland|Spanien|England|Italien
1|Aus welchem Land stammt Baguette?|Frankreich|Türkei|Griechenland|England
1|Aus welchem Land stammt Lahmacun?|Türkei|Italien|Frankreich|Spanien
1|Aus welchem Land stammt Fish and Chips?|England|Spanien|Türkei|Italien
1|Aus welchem Land stammt Taco?|Mexiko|Japan|China|Österreich
1|Aus welchem Land stammt der Bagel aus New York?|USA|Österreich|China|Japan
1|Aus welchem Land stammt Sushi mit Wasabi?|Japan|USA|Mexiko|China
1|Aus welchem Land stammt die Peking-Ente?|China|Japan|Mexiko|USA
1|Aus welchem Land stammt das Wiener Schnitzel?|Österreich|USA|China|Mexiko
2|Aus welchem Land stammt Käsefondue?|Schweiz|Polen|Ungarn|Dänemark
2|Aus welchem Land stammt Gulasch?|Ungarn|Schweden|Dänemark|Polen
2|Aus welchem Land stammt Köttbullar?|Schweden|Bosnien und Herzegowina|Ungarn|Polen
2|Aus welchem Land stammt Smørrebrød?|Dänemark|Bosnien und Herzegowina|Schweden|Ungarn
2|Aus welchem Land stammt Pierogi?|Polen|Dänemark|Schweden|Schweiz
2|Aus welchem Land stammt Ćevapčići?|Bosnien und Herzegowina|Schweden|Polen|Schweiz
2|Aus welchem Land stammt Pad Thai?|Thailand|Südkorea|Vietnam|Japan
2|Aus welchem Land stammt Pho?|Vietnam|Japan|Indonesien|Indien
2|Aus welchem Land stammt Kimchi?|Südkorea|Thailand|Indonesien|Vietnam
2|Aus welchem Land stammt Nasi Goreng?|Indonesien|Japan|Südkorea|Thailand
2|Aus welchem Land stammt Tandoori Chicken?|Indien|Indonesien|Japan|Thailand
2|Aus welchem Land stammt Ramen?|Japan|Vietnam|Südkorea|Indonesien
2|Aus welchem Land stammt Poutine?|Kanada|Argentinien|Marokko|Brasilien
2|Aus welchem Land stammt Ceviche?|Peru|Australien oder Neuseeland|Brasilien|Argentinien
2|Aus welchem Land stammt Feijoada?|Brasilien|Australien oder Neuseeland|Kanada|Argentinien
2|Aus welchem Land stammt Asado?|Argentinien|Peru|Australien oder Neuseeland|Kanada
2|Aus welchem Land stammt Pavlova-Torte?|Australien oder Neuseeland|Marokko|Argentinien|Brasilien
2|Aus welchem Land stammt Couscous-Tajine?|Marokko|Peru|Kanada|Australien oder Neuseeland
2|Aus welchem Land stammt Waffeln aus Lüttich?|Belgien|Tschechien|Portugal|Irland
2|Aus welchem Land stammt Pastel de Nata?|Portugal|Tschechien|Ukraine|Belgien
2|Aus welchem Land stammt Moussaka?|Griechenland|Ukraine|Belgien|Tschechien
2|Aus welchem Land stammt Borschtsch?|Ukraine|Belgien|Tschechien|Portugal
2|Aus welchem Land stammt Svíčková?|Tschechien|Irland|Ukraine|Portugal
2|Aus welchem Land stammt Irish Stew?|Irland|Ukraine|Griechenland|Tschechien
3|Aus welchem Land stammt Injera?|Äthiopien|Nigeria|Georgien|Südafrika
3|Aus welchem Land stammt Jollof-Reis?|Nigeria|Georgien|Südafrika|Malaysia
3|Aus welchem Land stammt Biltong?|Südafrika|Philippinen|Malaysia|Georgien
3|Aus welchem Land stammt Adobo?|Philippinen|Georgien|Nigeria|Äthiopien
3|Aus welchem Land stammt Laksa?|Malaysia|Philippinen|Georgien|Nigeria
3|Aus welchem Land stammt Chatschapuri?|Georgien|Südafrika|Malaysia|Äthiopien
1|Aus welchem Land kommt der Käse Gouda?|Niederlande|Italien|Frankreich|Schweiz
1|Aus welchem Land kommt der Käse Camembert?|Frankreich|Schweiz|Italien|England
1|Aus welchem Land kommt der Käse Parmesan?|Italien|England|Frankreich|Schweiz
1|Aus welchem Land kommt der Käse Emmentaler?|Schweiz|England|Frankreich|Italien
1|Aus welchem Land kommt der Käse Cheddar?|England|Schweiz|Niederlande|Frankreich
2|Aus welchem Land kommt der Käse Manchego?|Spanien|Frankreich|Zypern|Italien
2|Aus welchem Land kommt der Käse Halloumi?|Zypern|Spanien|Frankreich|Niederlande
2|Welche Spirituose ist die Basis für Daiquiri?|Rum|Tequila|Gin|Whiskey
2|Welche Spirituose ist die Basis für Moscow Mule?|Wodka|Tequila|Rum|Gin
2|Welche Spirituose ist die Basis für Tom Collins?|Gin|Whiskey|Wodka|Tequila
2|Welche Spirituose ist die Basis für Piña Colada?|Rum|Wodka|Pisco|Tequila
2|Welche Spirituose ist die Basis für Bloody Mary?|Wodka|Tequila|Whiskey|Gin
2|Welche Spirituose ist die Basis für Old Fashioned?|Whiskey|Wodka|Pisco|Rum
2|Welche Spirituose ist die Basis für den Klassiker Martini mit Olive?|Gin|Whiskey|Pisco|Rum
2|Welche Spirituose ist die Basis für Paloma?|Tequila|Pisco|Gin|Wodka
3|Welche Spirituose ist die Basis für Cosmopolitan?|Wodka|Rum|Tequila|Cognac
3|Welche Spirituose ist die Basis für Mai Tai?|Rum|Wodka|Whiskey|Tequila
3|Welche Spirituose ist die Basis für Manhattan?|Whiskey|Rum|Wodka|Tequila
3|Welche Spirituose ist die Basis für Sidecar?|Cognac|Gin|Whiskey|Tequila
3|Welche Spirituose ist die Basis für Gimlet?|Gin|Whiskey|Tequila|Wodka
3|Welche Spirituose ist die Basis für Margarita?|Tequila|Cognac|Whiskey|Rum
1|Woraus wird Marmelade hergestellt?|Früchte|Mais|Mandeln|Tomaten
1|Woraus wird Popcorn hergestellt?|Mais|Mandeln|Milch|Früchte
1|Woraus wird Joghurt hergestellt?|Milch|Tomaten|Mandeln|Mais
1|Woraus wird Ketchup hergestellt?|Tomaten|Milch|Mais|Früchte
1|Woraus wird Marzipan hergestellt?|Mandeln|Früchte|Milch|Tomaten
2|Woraus wird Sake hergestellt?|Reis|Agaven|Honig|Zuckerrohr
2|Woraus wird Cidre hergestellt?|Äpfel|Zuckerrohr|Honig|Weintrauben
2|Woraus wird Rum hergestellt?|Zuckerrohr|Agaven|Reis|Honig
2|Woraus wird Met hergestellt?|Honig|Agaven|Weintrauben|Zuckerrohr
2|Woraus wird Tequila hergestellt?|Agaven|Zuckerrohr|Honig|Reis
2|Woraus wird Cognac hergestellt?|Weintrauben|Zuckerrohr|Äpfel|Honig
2|Woraus wird Tahin hergestellt?|Sesam|Roggen|Mais|Weißkohl
2|Woraus wird Falafel hergestellt?|Kichererbsen|Roggen|Mais|Weizen
2|Woraus wird Sauerkraut hergestellt?|Weißkohl|Weizen|Sesam|Roggen
2|Woraus wird Pumpernickel hergestellt?|Roggen|Mais|Sesam|Kichererbsen
2|Woraus wird Bulgur hergestellt?|Weizen|Roggen|Weißkohl|Mais
3|Woraus wird Tapioka hergestellt?|Maniok|Tierische Haut und Knochen|Algen|Mungbohnen
3|Woraus wird Seitan hergestellt?|Weizeneiweiß|Algen|Butter|Tierische Haut und Knochen
3|Woraus wird Agar-Agar hergestellt?|Algen|Weizeneiweiß|Maniok|Mungbohnen
3|Woraus wird Gelatine hergestellt?|Tierische Haut und Knochen|Algen|Mungbohnen|Weizeneiweiß
3|Woraus wird Glasnudeln hergestellt?|Mungbohnen|Tierische Haut und Knochen|Butter|Maniok
3|Woraus wird Ghee hergestellt?|Butter|Maniok|Algen|Tierische Haut und Knochen
1|Welche Zutat gehört unbedingt in Spaghetti Bolognese?|Hackfleisch|Käse|Basilikum|Bananen
1|Welche Zutat gehört unbedingt in Kaiserschmarrn?|Eier|Hackfleisch|Bananen|Basilikum
1|Welche Zutat gehört unbedingt in Tomate-Mozzarella?|Basilikum|Hackfleisch|Bananen|Käse
1|Welche Zutat gehört unbedingt in Käsespätzle?|Käse|Bananen|Basilikum|Hackfleisch
2|Welche Zutat gehört unbedingt in Zaziki?|Gurke|Äpfel|Thunfisch|Basilikum
2|Welche Zutat gehört unbedingt in Risotto alla milanese?|Safran|Äpfel|Gurke|Basilikum
2|Welche Zutat gehört unbedingt in Tarte Tatin?|Äpfel|Gurke|Eier|Thunfisch
2|Welche Zutat gehört unbedingt in Vitello tonnato?|Thunfisch|Äpfel|Gurke|Safran
2|Welche Zutat gehört unbedingt in Schwarzwälder Kirschtorte?|Kirschwasser|Rote Bete|Knoblauch|Getrocknete Tomaten
2|Welche Zutat gehört unbedingt in Aioli?|Knoblauch|Tomaten|Rote Bete|Kirschwasser
2|Welche Zutat gehört unbedingt in gelbes Currypulver?|Kurkuma|Getrocknete Tomaten|Tomaten|Knoblauch
2|Welche Zutat gehört unbedingt in Gazpacho?|Tomaten|Kurkuma|Getrocknete Tomaten|Rote Bete
2|Welche Zutat gehört unbedingt in Pesto rosso?|Getrocknete Tomaten|Rote Bete|Tomaten|Kurkuma
2|Welche Zutat gehört unbedingt in Labskaus?|Rote Bete|Kurkuma|Getrocknete Tomaten|Kirschwasser
3|Welche Zutat gehört unbedingt in Waldorfsalat?|Sellerie|Estragon|Speck|Auberginen
3|Welche Zutat gehört unbedingt in Caesar Salad?|Römersalat|Estragon|Speck|Salbei
3|Welche Zutat gehört unbedingt in Quiche Lorraine?|Speck|Auberginen|Sellerie|Salbei
3|Welche Zutat gehört unbedingt in Saltimbocca?|Salbei|Speck|Estragon|Auberginen
3|Welche Zutat gehört unbedingt in Baba Ganoush?|Auberginen|Sellerie|Salbei|Speck
3|Welche Zutat gehört unbedingt in Sauce béarnaise?|Estragon|Römersalat|Auberginen|Salbei
1|Welche Stadt oder Region ist bekannt für Weißwurst?|München|Köln|Hamburg|Schwaben
1|Welche Stadt oder Region ist bekannt für Franzbrötchen?|Hamburg|Berlin|München|Schwaben
1|Welche Stadt oder Region ist bekannt für Kölsch?|Köln|Berlin|Schwaben|München
1|Welche Stadt oder Region ist bekannt für Maultaschen?|Schwaben|Köln|München|Hamburg
2|Welche Stadt oder Region ist bekannt für Christstollen?|Dresden|Frankfurt|Bamberg|Düsseldorf
2|Welche Stadt oder Region ist bekannt für Printen?|Aachen|Düsseldorf|Frankfurt|Stuttgart
2|Welche Stadt oder Region ist bekannt für Handkäs mit Musik?|Frankfurt|Stuttgart|Bamberg|Düsseldorf
2|Welche Stadt oder Region ist bekannt für Altbier?|Düsseldorf|Frankfurt|Aachen|Dresden
2|Welche Stadt oder Region ist bekannt für Rauchbier?|Bamberg|Frankfurt|Aachen|Stuttgart
2|Welche Stadt oder Region ist bekannt für Rote Wurst und Linsen mit Spätzle?|Stuttgart|Bamberg|Frankfurt|Düsseldorf
2|Welche Stadt oder Region ist bekannt für Sachertorte?|Wien|Turin|Dijon|Parma
2|Welche Stadt oder Region ist bekannt für Mozartkugeln?|Salzburg|Genua|Dijon|Turin
2|Welche Stadt oder Region ist bekannt für Grissini?|Turin|Dijon|Wien|Genua
2|Welche Stadt oder Region ist bekannt für Pesto?|Genua|Salzburg|Turin|Dijon
2|Welche Stadt oder Region ist bekannt für feinen Senf?|Dijon|Salzburg|Wien|Genua
3|Welche Stadt oder Region ist bekannt für Saumagen?|Pfalz|Saarland|Norddeutschland|Franken
3|Welche Stadt oder Region ist bekannt für Schäufele?|Franken|Saarland|Pfalz|Elsass
3|Welche Stadt oder Region ist bekannt für Grüne Klöße mit Rostbratwurst?|Thüringen|Pfalz|Elsass|Norddeutschland
3|Welche Stadt oder Region ist bekannt für Flammkuchen?|Elsass|Thüringen|Norddeutschland|Pfalz
3|Welche Stadt oder Region ist bekannt für Labskaus und Fischbrötchen?|Norddeutschland|Saarland|Pfalz|Thüringen
3|Welche Stadt oder Region ist bekannt für Dibbelabbes?|Saarland|Thüringen|Franken|Elsass
2|Welche Nudelsorte ist lang und dünn?|Spaghetti|Fusilli|Farfalle|Ravioli
2|Welche Nudelsorte ist schmetterlingsförmig?|Farfalle|Penne|Spaghetti|Ravioli
2|Welche Nudelsorte ist spiralförmig?|Fusilli|Ravioli|Farfalle|Penne
2|Welche Nudelsorte ist gefüllt und quadratisch?|Ravioli|Tagliatelle|Farfalle|Spaghetti
2|Welche Nudelsorte ist röhrenförmig und schräg geschnitten?|Penne|Ravioli|Farfalle|Spaghetti
2|Welche Nudelsorte ist bandförmig?|Tagliatelle|Spaghetti|Fusilli|Farfalle
1|Bei welchem Spiel ruft man „Uno“, wenn man nur noch eine Karte hat?|Uno|Memory|Scrabble|Mensch ärgere Dich nicht
1|Bei welchem Spiel baut man einen Holzturm ab, bis er fällt?|Jenga|Uno|Memory|Scrabble
1|Bei welchem Spiel sucht man Bildpaare?|Memory|Uno|Mensch ärgere Dich nicht|Scrabble
1|Bei welchem Spiel legt man Buchstaben zu Wörtern?|Scrabble|Mensch ärgere Dich nicht|Jenga|Memory
1|Bei welchem Spiel wirft man andere Figuren kurz vor dem Ziel raus?|Mensch ärgere Dich nicht|Scrabble|Jenga|Uno
2|Bei welchem Spiel tauscht man Holz, Lehm und Wolle?|Catan|Risiko|Carcassonne|Cluedo
2|Bei welchem Spiel sucht man den Mörder in einem Haus?|Cluedo|Risiko|Carcassonne|Zug um Zug
2|Bei welchem Spiel erobert man Länder mit Armeen?|Risiko|Carcassonne|Catan|Cluedo
2|Bei welchem Spiel baut man Bahnstrecken mit Waggons?|Zug um Zug|Risiko|Cluedo|Catan
2|Bei welchem Spiel legt man Plättchen mit Städten und Wegen?|Carcassonne|Zug um Zug|Cluedo|Risiko
2|Bei welchem Spiel reizt man und spielt gegen einen Alleinspieler?|Skat|Schach|Blackjack|Domino
2|Bei welchem Spiel sammelt man 21 Punkte gegen die Bank?|Blackjack|Skat|Schach|Domino
2|Bei welchem Spiel setzt man auf Rot oder Schwarz?|Roulette|Schach|Skat|Domino
2|Bei welchem Spiel legt man Steine mit gleichen Augenzahlen aneinander?|Domino|Roulette|Blackjack|Skat
2|Bei welchem Spiel erklärt man Begriffe ohne verbotene Wörter?|Tabu|Stadt, Land, Fluss|Activity|Scharade
2|Bei welchem Spiel zeichnet, erklärt und spielt man Begriffe?|Activity|Stadt, Land, Fluss|Tabu|Scharade
2|Bei welchem Spiel muss man Begriffe pantomimisch darstellen?|Scharade|Tabu|Activity|Stadt, Land, Fluss
2|Bei welchem Spiel schreibt man Wörter mit einem Anfangsbuchstaben?|Stadt, Land, Fluss|Tabu|Scharade|Activity
2|Welches Getränk ist ein Schaumwein aus Katalonien?|Cava|Amarone|Portwein|Ouzo
2|Welches Getränk ist ein Wein aus getrockneten Trauben bei Verona?|Amarone|Retsina|Portwein|Ouzo
2|Welches Getränk ist ein griechischer Weißwein mit Harz?|Retsina|Amarone|Cava|Portwein
2|Welches Getränk ist ein süßer Likörwein aus Portugal?|Portwein|Retsina|Cava|Ouzo
2|Welches Getränk ist ein Anisschnaps aus Griechenland?|Ouzo|Amarone|Cava|Retsina
2|Welches Getränk ist ein Mandellikör aus Italien?|Amaretto|Grappa|Limoncello|Jägermeister
2|Welches Getränk ist ein Zitronenlikör von der Amalfiküste?|Limoncello|Campari|Jägermeister|Grappa
2|Welches Getränk ist ein Tresterbrand aus Italien?|Grappa|Limoncello|Campari|Amaretto
2|Welches Getränk ist ein bitterer roter Aperitif aus Mailand?|Campari|Amaretto|Jägermeister|Limoncello
2|Welches Getränk ist ein Kräuterlikör mit Hirsch auf der Flasche?|Jägermeister|Campari|Limoncello|Grappa
2|Welches Getränk ist ein Kaffee mit viel Milchschaum?|Cappuccino|Americano|Melange|Espresso Macchiato
2|Welches Getränk ist ein Kaffee mit irischem Whiskey und Sahne?|Irish Coffee|Melange|Espresso Macchiato|Cappuccino
2|Welches Getränk ist ein Espresso mit heißem Wasser verlängert?|Americano|Melange|Irish Coffee|Cappuccino
2|Welches Getränk ist ein Wiener Kaffee mit Milch und Milchschaum?|Melange|Americano|Cappuccino|Irish Coffee
2|In welchem Jahr wurde Deutschland im eigenen Land Handball-Weltmeister?|2007|2010|2003|2014
2|In welchem Jahr gewann Boris Becker zum ersten Mal Wimbledon?|1985|1988|1981|1992
2|In welchem Jahr gewann Steffi Graf den „Golden Slam“?|1988|1990|1993|1983
2|In welchem Jahr wurde Deutschland zum zweiten Mal Fußball-Weltmeister?|1974|1977|1970|1981
3|In welchem Jahr wurde Michael Schumacher zum ersten Mal Formel-1-Weltmeister?|1994|1986|1990|1993
3|In welchem Jahr gewann Jan Ullrich die Tour de France?|1997|1994|1999|2003
3|In welchem Jahr gewann Deutschland die Basketball-WM?|2023|2017|2021|2015
3|In welchem Jahr wurde Bayer Leverkusen zum ersten Mal Deutscher Meister?|2024|2021|2015|2019
3|In welchem Jahr startete die Fußball-Bundesliga?|1963|1957|1961|1966
3|In welchem Jahr wurden die deutschen Fußballerinnen zum ersten Mal Weltmeister?|2003|2006|1999|2010
3|In welchem Jahr wurde Deutschland zum dritten Mal Fußball-Weltmeister?|1990|1992|1995|1985
3|In welchem Jahr gewann Dortmund die Champions League?|1997|1989|1993|1996
3|In welchem Jahr verlor der FC Bayern das „Finale dahoam“ gegen Chelsea?|2012|2014|2017|2007
1|Welche Karte zeigt der Schiedsrichter als Verwarnung?|Gelbe Karte|Rote Karte|Blaue Karte|Grüne Karte
1|Aus wie vielen Metern wird ein Elfmeter geschossen?|11|9|12|16
2|Wie breit ist ein Fußballtor?|7,32 Meter|6,50 Meter|8,00 Meter|5,18 Meter
2|Wie hoch ist ein Fußballtor?|2,44 Meter|2,00 Meter|2,75 Meter|3,05 Meter
2|Wie viele Tore sind ein Hattrick mindestens?|3|2|4|5
2|Welcher Verein ist deutscher Rekordmeister im Fußball?|FC Bayern München|1. FC Nürnberg|Borussia Dortmund|Hamburger SV
2|Welcher Franzose traf bei der WM 2006 im Finale mit dem Kopf einen Gegner?|Zinédine Zidane|Thierry Henry|Franck Ribéry|Patrick Vieira
2|Welcher Argentinier erzielte 1986 ein Tor mit der „Hand Gottes“?|Diego Maradona|Lionel Messi|Gabriel Batistuta|Mario Kempes
2|Welcher Brasilianer wurde dreimal Weltmeister?|Pelé|Ronaldo|Neymar|Zico
2|Welcher deutsche Torwart wurde bei der WM 2002 zum besten Spieler gewählt?|Oliver Kahn|Jens Lehmann|Manuel Neuer|Sepp Maier
2|Welcher Torwart stand 2014 im deutschen Tor?|Manuel Neuer|Marc-André ter Stegen|Oliver Kahn|René Adler
2|Wer trainierte Deutschland beim WM-Titel 2014?|Joachim Löw|Jürgen Klinsmann|Hansi Flick|Jürgen Klopp
2|Mit welchem Verein gewann Jürgen Klopp 2019 die Champions League?|FC Liverpool|Borussia Dortmund|FC Chelsea|Mainz 05
2|Welcher Spieler hieß „Der Kaiser“?|Franz Beckenbauer|Lothar Matthäus|Fritz Walter|Günter Netzer
2|Welcher Spieler hieß „Bomber der Nation“?|Gerd Müller|Uwe Seeler|Rudi Völler|Horst Hrubesch
2|Welches Turnier in London spielt man auf Rasen?|Wimbledon|US Open|French Open|Australian Open
2|Auf welchem Belag spielt man bei den French Open?|Sand|Rasen|Hartplatz|Teppich
2|Welches Grand-Slam-Turnier ist das erste im Jahr?|Australian Open|Wimbledon|US Open|French Open
3|Wie viele Grand-Slam-Titel im Einzel gewann Rafael Nadal bei den French Open?|14|9|11|12
2|Wie viele Löcher hat ein normaler Golfplatz?|18|9|12|21
2|Wie viele Runden hat ein WM-Boxkampf der Profis höchstens?|12|10|15|8
2|Wie lang ist eine Bahn im olympischen Schwimmbecken?|50 Meter|25 Meter|33 Meter|100 Meter
2|Wie lang ist eine Runde auf der Laufbahn im Stadion?|400 Meter|300 Meter|500 Meter|800 Meter
2|Welche Schwimmart ist die schnellste?|Kraul|Brust|Rücken|Schmetterling
2|Wie viele Stürze oder Hürden stehen beim 110-Meter-Hürdenlauf?|10|8|12|9
2|Wie heißt das berühmte Radrennen durch Italien?|Giro d’Italia|Vuelta|Tour de Suisse|Strade Nove
2|Welche Farbe hat das Trikot des Führenden beim Giro d’Italia?|Rosa|Gelb|Rot|Grün
3|Welche Farbe hat das Trikot des besten Bergfahrers bei der Tour de France?|Weiß mit roten Punkten|Grün|Gelb|Schwarz
2|Wie viele Sprungschanzen gehören zur Vierschanzentournee?|4|3|5|6
2|In welchem Ort beginnt die Vierschanzentournee?|Oberstdorf|Garmisch-Partenkirchen|Innsbruck|Bischofshofen
2|Wie heißt das Finale im American Football der NFL?|Super Bowl|World Series|Stanley Cup|Final Four
2|Wie heißt die Endspielserie im US-Baseball?|World Series|Super Bowl|Playoff Cup|Home Series
2|Welche NBA-Mannschaft führte Michael Jordan zu sechs Titeln?|Chicago Bulls|Los Angeles Lakers|Boston Celtics|Miami Heat
2|In welchem Land findet der Ironman seinen Ursprung?|USA, auf Hawaii|Australien|Deutschland|Südafrika
2|Welche Kampfkunst kommt aus Korea?|Taekwondo|Judo|Capoeira|Kung-Fu
2|Welche Kampfkunst mit Musik kommt aus Brasilien?|Capoeira|Karate|Aikido|Krav Maga
2|In welchem Land ist Sumo Nationalsport?|Japan|China|Mongolei|Thailand
2|Mit wie vielen Kugeln spielt man Poolbillard ohne die weiße?|15|9|12|21
2|Wie viele Punkte ist die schwarze Kugel beim Snooker wert?|7|5|10|6
2|Mit wie vielen Punkten startet man beim klassischen Darts?|501|180|1.000|250
2|Wie viele Punkte bringt das Bullseye in der Mitte beim Darts?|50|25|100|60
2|Wie viele Figuren hat jeder Spieler beim Schach zu Beginn?|16|12|18|20
2|Welche Schachfigur zieht nur diagonal?|Läufer|Turm|Springer|König
2|Was ist eine Rochade?|Zug mit König und Turm|Zug mit zwei Bauern|Schlagen im Vorbeigehen|Umwandlung eines Bauern
2|Wie viele Karten hat ein Rommé-Blatt mit einem Deck ohne Joker?|52|32|36|48
2|Welche Farbe zählt beim Skat am meisten?|Kreuz|Pik|Herz|Karo
3|Wie viele Augen hat ein Skatblatt insgesamt?|120|100|121|152
2|Was schlägt beim Poker einen Drilling?|Straße|Zwei Paare|Ein Paar|Höchste Karte
2|Welche Rebsorte ist eine Rotweintraube?|Merlot|Riesling|Chardonnay|Silvaner
2|Welche Rebsorte ist eine Weißweintraube?|Riesling|Merlot|Spätburgunder|Dornfelder
2|Wie nennt man Pinot noir in Deutschland?|Spätburgunder|Trollinger|Dornfelder|Grauburgunder
2|Wie nennt man Pinot grigio in Deutschland?|Grauburgunder|Weißburgunder|Silvaner|Müller-Thurgau
2|Wie viele Liter hat eine Magnumflasche?|1,5|1|2|3
2|Welches Gemüse macht beim Schneiden Tränen?|Zwiebel|Gurke|Möhre|Zucchini
2|Welches Lebensmittel verdirbt praktisch nie?|Honig|Milch|Brot|Butter
2|Welches Fleisch steckt im echten Wiener Schnitzel?|Kalb|Schwein|Pute|Rind
2|Welche Frucht ist botanisch gesehen eine Beere?|Banane|Erdbeere|Himbeere|Apfel
2|Welcher Pilz wird mit Hunden oder Schweinen gesucht?|Trüffel|Steinpilz|Pfifferling|Shiitake
2|Was ist Kaviar?|Fischrogen|Algen|Schnecken|Muscheln
2|Was heißt „medium“ beim Steak?|Innen noch rosa|Ganz durch|Roh|Paniert
2|Was macht man beim Blanchieren?|Kurz in kochendes Wasser geben|Lange schmoren|Im Ofen rösten|Mit Zucker überziehen
2|Was ist eine Mehlschwitze?|Butter und Mehl zum Binden|Trockener Teig|Paniermehl|Gebratenes Brot
2|Wie heißt ein Koch, der nur Süßspeisen macht?|Pâtissier|Sommelier|Saucier|Barista
2|Wofür ist ein Sommelier zuständig?|Wein|Brot|Käse|Fisch
2|Welcher Restaurantführer vergibt Sterne?|Guide Michelin|Falstaff-Kalender|Der Feinschmecker-Atlas|Gault-Tafel
2|Welches Gewürz gibt Lebkuchen und Glühwein seinen Duft und kommt als Rinde?|Zimt|Pfeffer|Paprika|Kümmel
2|Welches Gewürz besteht aus getrockneten Blütenknospen?|Nelken|Zimt|Pfeffer|Muskat
3|In welcher Einheit misst man die Schärfe von Chilis?|Scoville|Richter|Beaufort|Kelvin
2|Wie heißt die traditionelle Männerhose auf dem Oktoberfest?|Lederhose|Knickerbocker|Pluderhose|Kilt
2|Was trägt man als bayerische Frauentracht?|Dirndl|Kimono|Sari|Poncho
3|Seit welchem Jahr gibt es das Münchner Oktoberfest?|1810|1871|1750|1920
2|Wie heißt das große Volksfest in Würzburg im Sommer?|Kiliani|Bergkirchweih|Gäubodenfest|Wasen
2|Welche Stadt feiert die Bergkirchweih?|Erlangen|Fürth|Bamberg|Ansbach
2|In welcher Stadt findet der Christkindlesmarkt mit dem berühmten Christkind-Prolog statt?|Nürnberg|München|Köln|Dresden
2|Welche Gürtelfarbe tragen Anfänger im Karate?|Weiß|Schwarz|Braun|Blau
`;

// { k: Kategorie, l: Stufe, q: Frage, a: [richtig, falsch, falsch, falsch] }
export const FRAGEN = T.flatMap((t, k) => t.trim().split('\n').map((z) => { const [l, q, ...a] = z.split('|'); return { k, l: +l, q, a }; }));
