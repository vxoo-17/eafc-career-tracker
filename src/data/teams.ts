export type GameEdition = 'FC24' | 'FC25' | 'FC26' | 'FC27';
export type Region = 'UEFA' | 'CONMEBOL' | 'OTHER';

export interface TeamEntry {
  name: string;
  country: string;
  league: string;
  region: Region;
  editions: GameEdition[];
  international?: 'LIBERTADORES' | 'SUDAMERICANA' | 'BOTH';
}

export interface LeagueTeams {
  league: string;
  teams: string[];
}

export interface CountryTeams {
  country: string;
  flag: string;
  region: Region;
  leagues: LeagueTeams[];
}

const ALL_EDITIONS: GameEdition[] = ['FC24', 'FC25', 'FC26', 'FC27'];

const COUNTRY_FLAGS: Record<string, string> = {
  Inglaterra: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
  España: '🇪🇸',
  Italia: '🇮🇹',
  Alemania: '🇩🇪',
  Francia: '🇫🇷',
  'Países Bajos': '🇳🇱',
  Portugal: '🇵🇹',
  Bélgica: '🇧🇪',
  Austria: '🇦🇹',
  Dinamarca: '🇩🇰',
  Noruega: '🇳🇴',
  Suecia: '🇸🇪',
  Polonia: '🇵🇱',
  Rumania: '🇷🇴',
  Turquía: '🇹🇷',
  Escocia: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  Irlanda: '🇮🇪',
  Suiza: '🇨🇭',
  Argentina: '🇦🇷',
  CONMEBOL: '🌎',
  'Estados Unidos y Canadá': '🇺🇸',
  México: '🇲🇽',
  'Arabia Saudita': '🇸🇦',
  'Australia y Nueva Zelanda': '🇦🇺',
  China: '🇨🇳',
  India: '🇮🇳',
  'Corea del Sur': '🇰🇷',
};

function buildTeams(): TeamEntry[] {
  const map = new Map<string, TeamEntry>();

  const add = (
    name: string,
    country: string,
    league: string,
    region: Region,
    editions: GameEdition[],
    international?: 'LIBERTADORES' | 'SUDAMERICANA' | 'BOTH'
  ) => {
    const clean = name.replace(/^\d+\.\s*/, '').trim();
    if (!clean) return;
    // Incluimos la liga en la clave para no pisar equipos que bajan/suben de división
    const key = `${country}::${league}::${clean}`.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.editions = Array.from(new Set([...existing.editions, ...editions]));
      if (international) {
        if (!existing.international) existing.international = international;
        else if (existing.international !== international) existing.international = 'BOTH';
      }
      return;
    }
    map.set(key, { name: clean, country, league, region, editions: [...editions], international });
  };

  const addList = (
    names: string[],
    country: string,
    league: string,
    region: Region,
    editions: GameEdition[],
    international?: 'LIBERTADORES' | 'SUDAMERICANA' | 'BOTH'
  ) => {
    for (const n of names) add(n, country, league, region, editions, international);
  };

  // ================= INGLATERRA =================
  addList(
    [
      'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton', 'Chelsea',
      'Crystal Palace', 'Everton', 'Fulham', 'Ipswich Town', 'Leicester City', 'Liverpool',
      'Manchester City', 'Manchester United', 'Newcastle United', 'Nottingham Forest',
      'Southampton', 'Tottenham', 'West Ham', 'Wolverhampton',
    ],
    'Inglaterra', 'Premier League', 'UEFA', ['FC24', 'FC25']
  );
  addList(
    [
      'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton & Hove Albion',
      'Burnley', 'Chelsea', 'Crystal Palace', 'Everton', 'Fulham', 'Leeds United',
      'Liverpool', 'Ciudad del Manchester', 'Manchester United', 'Newcastle United',
      'Bosque de Nottingham', 'Sunderland', 'Tottenham Hotspur', 'West Ham United',
      'Wolverhampton Wanderers',
    ],
    'Inglaterra', 'Premier League', 'UEFA', ['FC26', 'FC27']
  );
  addList(
    [
      'Blackburn Rovers', 'Bristol City', 'Burnley', 'Cardiff City', 'Coventry City',
      'Derby County', 'Hull City', 'Leeds United', 'Luton Town', 'Middlesbrough',
      'Millwall', 'Norwich City', 'Oxford United', 'Plymouth Argyle', 'Portsmouth',
      'Preston North End', 'Queens Park Rangers', 'Sheffield United', 'Sheffield Wednesday',
      'Stoke City', 'Sunderland', 'Swansea City', 'Watford', 'West Bromwich Albion',
    ],
    'Inglaterra', 'EFL Championship', 'UEFA', ['FC24', 'FC25']
  );
  addList(
    [
      'Blackburn Rovers', 'Ciudad de Bristol', 'Burnley', 'Ciudad de Cardiff',
      'Ciudad de Coventry', 'Condado de Derby', 'Ciudad de Hull', 'Leeds United',
      'Luton Town', 'Middlesbrough', 'Millwall', 'Norwich City', 'Oxford United',
      'Plymouth Argyle', 'Portsmouth', 'Preston North End', 'Queens Park Rangers',
      'Sheffield United', 'Sheffield Wednesday', 'Stoke City', 'Sunderland',
      'Ciudad de Swansea', 'Watford', 'West Bromwich Albion',
    ],
    'Inglaterra', 'EFL Championship', 'UEFA', ['FC26', 'FC27']
  );
  addList(
    [
      'Barnsley', 'Birmingham City', 'Blackpool', 'Bolton Wanderers', 'Bristol Rovers',
      'Burton Albion', 'Cambridge United', 'Charlton Athletic', 'Crawley Town',
      'Exeter City', 'Huddersfield Town', 'Leyton Orient', 'Lincoln City',
      'Mansfield Town', 'Northampton Town', 'Peterborough United', 'Reading',
      'Rotherham United', 'Shrewsbury Town', 'Stevenage', 'Stockport County',
      'Wigan Athletic', 'Wrexham', 'Wycombe Wanderers',
    ],
    'Inglaterra', 'EFL League One', 'UEFA', ['FC24', 'FC25']
  );
  addList(
    [
      'Barnsley', 'Ciudad de Birmingham', 'Blackpool', 'Bolton Wanderers',
      'Bristol Rovers', 'Burton Albion', 'Carlisle United', 'Charlton Athletic',
      'Ciudad de Cheltenham', 'Ciudad de Crawley', 'Ciudad de Exeter',
      'Huddersfield Town', 'Ciudad de Lincoln', 'Mansfield Town',
      'Ciudad de Northampton', 'Peterborough United', 'Port Vale', 'Lectura',
      'Ciudad de Shrewsbury', 'Stevenage', 'Ciudad de Swindon', 'Walsall',
      'Wigan Athletic', 'Wycombe Wanderers',
    ],
    'Inglaterra', 'EFL League One', 'UEFA', ['FC26', 'FC27']
  );
  addList(
    [
      'Accrington Stanley', 'Barnet', 'Barrow', 'Bristol Rovers', 'Bromley',
      'Cambridge United', 'Ciudad de Cheltenham', 'Chesterfield', 'Colchester United',
      'Ciudad de Crawley', 'Crewe Alexandra', 'Fleetwood Town', 'Gillingham',
      'Ciudad de Grimsby', 'Ciudad de Harrogate', 'Condado de Newport',
      'Condado de Nottingham', 'Oldham Athletic', 'Ciudad de Shrewsbury',
      'Ciudad de Swindon', 'Tranmere Rovers', 'Walsall',
    ],
    'Inglaterra', 'EFL League Two', 'UEFA', ['FC25', 'FC26', 'FC27']
  );

  // ================= ESPAÑA =================
  addList(
    [
      'Alavés', 'Athletic Club', 'Atlético de Madrid', 'Barcelona', 'Celta de Vigo',
      'Espanyol', 'Getafe', 'Girona', 'Las Palmas', 'Leganés', 'Mallorca', 'Osasuna',
      'Rayo Vallecano', 'Real Betis', 'Real Madrid', 'Real Sociedad', 'Sevilla',
      'Valencia', 'Valladolid', 'Villarreal',
    ],
    'España', 'LaLiga EA Sports', 'UEFA', ['FC24', 'FC25', 'FC26']
  );
  addList(
    [
      'FC Barcelona', 'Real Madrid', 'Atlético de Madrid', 'Athletic Club de Bilbao',
      'Real Betis Balompié', 'Villarreal CF', 'Real Sociedad', 'RC Celta de Vigo',
      'CA Osasuna', 'Rayo Vallecano', 'Valencia CF', 'RC Deportivo', 'RCD Espanyol',
      'Sevilla FC', 'Getafe CF', 'Deportivo Alavés', 'Levante UD',
      'Racing de Santander', 'Elche CF', 'Málaga CF',
    ],
    'España', 'Primera División', 'UEFA', ['FC27']
  );
  addList(
    [
      'Albacete', 'Almería', 'Burgos', 'Cádiz', 'Cartagena', 'Castellón',
      'Deportivo La Coruña', 'Eibar', 'Elche', 'Eldense', 'Granada', 'Huesca',
      'Levante', 'Mirandés', 'Racing de Ferrol', 'Racing de Santander', 'Real Oviedo',
      'Sporting de Gijón', 'Tenerife', 'Zaragoza', 'Málaga', 'Córdoba',
    ],
    'España', 'LaLiga Hypermotion', 'UEFA', ['FC24', 'FC25', 'FC26']
  );
  addList(
    [
      'Girona FC', 'RCD Mallorca', 'UD Almería', 'UD Las Palmas', 'CD Leganés',
      'Real Oviedo', 'Real Sporting de Gijón', 'SD Eibar', 'Albacete Balompié',
      'Cádiz CF', 'Burgos CF', 'CD Castellón', 'Granada CF', 'Real Valladolid',
      'Córdoba CF', 'CD Tenerife', 'AD Ceuta', 'CE Sabadell', 'FC Andorra',
      'CD Eldense', 'Real Sociedad B', 'RC Celta Fortuna',
    ],
    'España', 'Segunda División', 'UEFA', ['FC27']
  );

  // ================= ITALIA =================
  addList(
    [
      'Atalanta (Bergamo Calcio)', 'Bologna', 'Cagliari', 'Como', 'Empoli',
      'Fiorentina', 'Genoa', 'Hellas Verona', 'Inter (Lombardia FC)', 'Juventus',
      'Lazio (Latium)', 'Lecce', 'Milan (Milano FC)', 'Monza', 'Napoli', 'Parma',
      'Roma', 'Torino', 'Udinese', 'Venezia',
    ],
    'Italia', 'Serie A', 'UEFA', ['FC24', 'FC25']
  );
  addList(
    [
      'Atalanta', 'Bologna FC 1909', 'Cagliari Calcio', 'Como 1907', 'Cremonese',
      'ACF Fiorentina', 'SSC Nápoles', 'AS Roma', 'Udinese Calcio', 'Inter de Milán',
      'Juventus', 'AC Milan', 'SS Lazio', 'Club Deportivo de Pisa', 'Torino FC',
      'Parma Calcio 1913', 'Sassuolo', 'Hellas Verona', 'US Lecce', 'Génova CFC',
    ],
    'Italia', 'Serie A', 'UEFA', ['FC26']
  );
  addList(
    [
      'Inter', 'Napoli', 'Juventus', 'Roma', 'Milano FC', 'Atalanta', 'Como',
      'Lazio', 'Bologna', 'Fiorentina', 'Torino', 'Sassuolo', 'Venezia', 'Parma',
      'Udinese', 'Cagliari', 'Genoa', 'Monza', 'Lecce', 'Frosinone',
    ],
    'Italia', 'Serie A', 'UEFA', ['FC27']
  );
  addList(
    [
      'Bari', 'Catanzaro', 'Cesena', 'Cittadella', 'Cosenza', 'Cremonese',
      'Frosinone', 'Juve Stabia', 'Mantova', 'Modena', 'Palermo', 'Pisa',
      'Reggiana', 'Salernitana', 'Sampdoria', 'Sassuolo', 'Spezia', 'Südtirol',
      'Avellino', 'Padova', 'Carrarese', 'Vicenza', 'Entella',
    ],
    'Italia', 'Serie B', 'UEFA', ['FC24', 'FC25', 'FC26', 'FC27']
  );

  // ================= ALEMANIA =================
  addList(
    [
      '1899 Hoffenheim', 'Bayer Leverkusen', 'Bayern Múnich', 'Borussia Dortmund',
      'Borussia Mönchengladbach', 'Eintracht Frankfurt', 'FC Augsburg', 'FC Heidenheim',
      'Holstein Kiel', 'Mainz 05', 'RB Leipzig', 'SC Freiburg', 'St. Pauli',
      'Union Berlin', 'VfB Stuttgart', 'VfL Bochum', 'VfL Wolfsburg', 'Werder Bremen',
    ],
    'Alemania', 'Bundesliga', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Darmstadt 98', 'Eintracht Braunschweig', 'SV Elversberg', 'FC Kaiserslautern',
      'FC Köln', 'FC Nürnberg', 'Fortuna Düsseldorf', 'Greuther Fürth',
      'Hamburger SV', 'Hannover 96', 'Hertha BSC', 'Jahn Regensburg',
      'Karlsruher SC', 'Preußen Münster', 'SC Paderborn', 'Schalke 04', 'SSV Ulm',
      'Hansa Rostock', 'Arminia Bielefeld', 'Dynamo Dresden', 'VfL Bochum',
      '1. FC Magdeburg',
    ],
    'Alemania', '2. Bundesliga', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Alemannia Aachen', 'Arminia Bielefeld', 'FC Saarbrücken', 'Borussia Dortmund II',
      'Dynamo Dresden', 'Energie Cottbus', 'Erzgebirge Aue', 'FC Ingolstadt 04',
      'Viktoria Köln', 'Hannover 96 II', 'Hansa Rostock', 'Rot-Weiss Essen',
      'SC Verl', 'SpVgg Unterhaching', 'SV Sandhausen', 'SV Waldhof Mannheim',
      'TSV 1860 München', 'VfB Stuttgart II', 'VfL Osnabrück', 'Wehen Wiesbaden',
      'Fortuna Düsseldorf', 'MSV Duisburg', 'Jahn Regensburg', 'Fortuna Köln',
    ],
    'Alemania', '3. Liga', 'UEFA', ALL_EDITIONS
  );

  // ================= FRANCIA =================
  addList(
    [
      'Angers SCO', 'AS Saint-Étienne', 'AS Monaco', 'Auxerre', 'Havre AC', 'Lille',
      'Montpellier', 'Nice', 'Olympique de Marseille', 'Nantes', 'Olympique Lyonnais',
      'Paris Saint-Germain', 'Lens', 'Strasbourg', 'Brest', 'Reims', 'Rennes',
      'Toulouse', 'Paris FC', 'FC Lorient', 'Le Mans FC', 'ESTAC Troyes',
    ],
    'Francia', 'Ligue 1', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'AC Ajaccio', 'Amiens SC', 'Clermont Foot', 'Dunkerque', 'Guingamp', 'FC Annecy',
      'FC Lorient', 'FC Martigues', 'FC Metz', 'Girondins de Bordeaux', 'Grenoble Foot 38',
      'Laval', 'Paris FC', 'Pau FC', 'Red Star FC', 'Rodez', 'SC Bastia', 'SM Caen',
      'FC Nantes', 'AS Saint-Étienne', 'Montpellier HSC', 'FC Sochaux',
    ],
    'Francia', 'Ligue 2', 'UEFA', ALL_EDITIONS
  );

  // ================= RESTO DE EUROPA (UEFA) =================
  addList(
    [
      'Ajax', 'Almere City', 'AZ Alkmaar', 'FC Utrecht', 'Feyenoord', 'Fortuna Sittard',
      'Go Ahead Eagles', 'Groningen', 'Heracles Almelo', 'NAC Breda', 'NEC Nijmegen',
      'PEC Zwolle', 'PSV Eindhoven', 'RKC Waalwijk', 'SC Heerenveen', 'Sparta Rotterdam',
      'FC Twente', 'Willem II', 'Excelsior', 'Telstar', 'ADO Den Haag',
    ],
    'Países Bajos', 'Eredivisie', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Arouca', 'AVS', 'Boavista', 'Casa Pia', 'CD Nacional', 'Estrela Amadora',
      'Estoril', 'Famalicão', 'Farense', 'FC Porto', 'Gil Vicente', 'Moreirense',
      'Rio Ave', 'Santa Clara', 'Benfica', 'Sporting CP', 'Sporting Braga',
      'Vitória de Guimarães', 'Alverca', 'Marítimo',
    ],
    'Portugal', 'Liga Portugal', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Beerschot', 'Cercle Brugge', 'Charleroi', 'Club Brugge', 'Dender EH', 'Genk',
      'Gent', 'Kortrijk', 'Leuven', 'Mechelen', 'Royal Antwerp', 'Anderlecht',
      'Sint-Truiden', 'Standard Liège', 'Union Saint-Gilloise', 'Westerlo',
      'Zulte Waregem', 'La Louvière',
    ],
    'Bélgica', 'Pro League', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Austria Klagenfurt', 'Blau-Weiß Linz', 'Red Bull Salzburg', 'Austria Wien',
      'Grazer AK', 'LASK', 'SCR Altach', 'Rapid Wien', 'Sturm Graz', 'TSV Hartberg',
      'Wolfsberger AC', 'WSG Tirol', 'SV Ried',
    ],
    'Austria', 'Bundesliga', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Aarhus GF', 'Brøndby IF', 'FC København', 'Lyngby', 'FC Midtjylland',
      'FC Nordsjælland', 'Randers FC', 'Silkeborg IF', 'Sønderjyske', 'Vejle Boldklub',
      'Viborg FF', 'Odense Boldklub',
    ],
    'Dinamarca', 'Superliga', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Bodø/Glimt', 'Brann', 'Fredrikstad', 'HamKam', 'Haugesund', 'KFUM Oslo',
      'Kristiansund', 'Lillestrøm', 'Molde', 'Odds BK', 'Rosenborg', 'Sandefjord',
      'Sarpsborg 08', 'Strømsgodset', 'Tromsø', 'Viking', 'Vålerenga Fotball',
    ],
    'Noruega', 'Eliteserien', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'AIK', 'BK Häcken', 'Djurgårdens IF', 'GAIS', 'Halmstads BK', 'Hammarby IF',
      'IF Brommapojkarna', 'IF Elfsborg', 'IFK Göteborg', 'IFK Norrköping',
      'IFK Värnamo', 'IK Sirius', 'Kalmar FF', 'Malmö FF', 'Mjällby AIF', 'Västerås SK',
    ],
    'Suecia', 'Allsvenskan', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Cracovia', 'GKS Katowice', 'Górnik Zabrze', 'Jagiellonia Białystok',
      'Korona Kielce', 'Lechia Gdańsk', 'Lech Poznań', 'Legia Warszawa',
      'Motor Lublin', 'Stal Mielec', 'Piast Gliwice', 'Pogoń Szczecin',
      'Puszcza Niepołomice', 'Radomiak Radom', 'Raków Częstochowa', 'Śląsk Wrocław',
      'Widzew Łódź', 'Zagłębie Lubin', 'Wisła Płock', 'Wisła Kraków',
    ],
    'Polonia', 'Ekstraklasa', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Botoșani', 'CFR Cluj', 'Dinamo București', 'Farul Constanța', 'FCSB',
      'Gloria Buzău', 'Hermannstadt', 'Oțelul Galați', 'Petrolul', 'Politehnica Iași',
      'Rapid București', 'Sepsi', 'Unirea Slobozia', 'Universitatea Cluj',
      'Universitatea Craiova', 'UTA Arad',
    ],
    'Rumania', 'SuperLiga', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Adana Demirspor', 'Alanyaspor', 'Antalyaspor', 'Beşiktaş', 'Bodrum FK',
      'Eyüpspor', 'Fenerbahçe', 'Galatasaray', 'Gaziantep FK', 'Göztepe',
      'Hatayspor', 'İstanbul Başakşehir', 'Kasımpaşa', 'Kayserispor', 'Konyaspor',
      'Çaykur Rizespor', 'Samsunspor', 'Sivasspor', 'Trabzonspor',
    ],
    'Turquía', 'Süper Lig', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Aberdeen', 'Celtic', 'Dundee', 'Dundee United', 'Heart of Midlothian',
      'Hibernian', 'Kilmarnock', 'Motherwell', 'Rangers', 'Ross County',
      'St. Johnstone', 'St. Mirren', 'Falkirk',
    ],
    'Escocia', 'Premiership', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'Bohemians', 'Derry City', 'Drogheda United', 'Dundalk', 'Galway United',
      'Shamrock Rovers', 'Sligo Rovers', 'Shelbourne', "St. Patrick's Athletic",
      'Waterford',
    ],
    'Irlanda', 'Premier Division', 'UEFA', ALL_EDITIONS
  );
  addList(
    [
      'BSC Young Boys', 'FC Basel', 'FC Lausanne-Sport', 'FC Lugano', 'FC Luzern',
      'FC Sion', 'FC St. Gallen', 'FC Zürich', 'Grasshopper', 'Servette',
      'Winterthur', 'Yverdon-Sport', 'FC Thun',
    ],
    'Suiza', 'Super League', 'UEFA', ALL_EDITIONS
  );

  // ================= AMÉRICA DEL SUR (CONMEBOL) =================
  addList(
    [
      'Argentinos Juniors', 'Atlético Tucumán', 'Barracas Central', 'Banfield',
      'Belgrano', 'Boca Juniors', 'Central Córdoba', 'Defensa y Justicia',
      'Deportivo Riestra', 'Estudiantes', 'Gimnasia y Esgrima', 'Godoy Cruz',
      'Huracán', 'Independiente', 'Independiente Rivadavia', 'Instituto Córdoba',
      'Lanús', "Newell's Old Boys", 'Platense', 'Racing Club', 'River Plate',
      'Rosario Central', 'San Lorenzo', 'Sarmiento', 'Talleres', 'Tigre',
      'Unión', 'Vélez Sarsfield', 'Aldosivi', 'San Martín',
      'Gimnasia y Esgrima de Mendoza', 'Estudiantes de Río Cuarto',
    ],
    'Argentina', 'Liga Profesional', 'CONMEBOL', ALL_EDITIONS
  );
  addList(
    [
      'Boca Juniors', 'River Plate', 'Flamengo', 'Palmeiras', 'Atlético Mineiro',
      'Athletico Paranaense', 'Corinthians', 'Fluminense', 'Internacional', 'Cruzeiro',
      'Fortaleza', 'Mirassol', 'Peñarol', 'Nacional', 'Colo-Colo', 'Universidad Católica',
      'Universidad de Chile', 'Coquimbo Unido', 'Atlético Nacional', 'Independiente Medellín',
      'Junior de Barranquilla', 'Independiente Santa Fe', 'Deportes Tolima',
      'Atlético Bucaramanga', 'Barcelona SC', 'Independiente del Valle', 'LDU Quito',
      'Cerro Porteño', 'Libertad', 'Olimpia', 'Alianza Lima', 'Melgar',
      'Sporting Cristal', 'Universitario', 'Cusco FC', 'Bolívar', 'Always Ready',
      'San Antonio Bulo Bulo', 'Caracas FC', 'Deportivo Táchira',
      'Universidad Central de Venezuela', 'Deportivo La Guaira',
    ],
    'CONMEBOL', 'CONMEBOL Libertadores', 'CONMEBOL', ['FC25', 'FC26', 'FC27'], 'LIBERTADORES'
  );
  addList(
    [
      'Defensa y Justicia', 'Estudiantes', 'Racing Club', 'San Lorenzo', 'América Mineiro',
      'Botafogo', 'Bragantino', 'Goiás', 'Santos', 'São Paulo', 'Grêmio', 'Vasco da Gama',
      'EC Vitória', 'Audax Italiano', 'Coquimbo Unido', 'Palestino', 'Unión Española',
      'Deportes Iquique', "O'Higgins", 'América de Cali', 'Independiente Santa Fe',
      'Millonarios', 'Once Caldas', 'Emelec', 'Universidad Católica del Ecuador',
      'Deportivo Cuenca', 'Macará', 'Mushuc Runa', 'Guaraní', 'Sportivo Ameliano',
      'Recoleta FC', 'Sportivo Luqueño', 'César Vallejo', 'Universitario', 'Cienciano',
      'Atlético Grau', 'Alianza Atlético de Sullana', 'Danubio', 'Peñarol',
      'Boston River', 'Cerro Largo', 'Montevideo City Torque', 'Metropolitanos',
      'Rayo Zuliano', 'Carabobo FC', 'Academia Puerto Cabello', 'Blooming',
      'Nacional Potosí', 'Independiente Petrolero', 'GV San José',
    ],
    'CONMEBOL', 'CONMEBOL Sudamericana', 'CONMEBOL', ['FC25', 'FC26', 'FC27'], 'SUDAMERICANA'
  );

  // ================= RESTO DEL MUNDO (OTHER) =================
  addList(
    [
      'Atlanta United', 'Austin FC', 'Charlotte FC', 'Chicago Fire', 'Colorado Rapids',
      'Columbus Crew', 'D.C. United', 'FC Cincinnati', 'FC Dallas', 'Houston Dynamo',
      'CF Montréal', 'Inter Miami', 'LA Galaxy', 'Los Angeles FC', 'Minnesota United',
      'Nashville SC', 'New England Revolution', 'New York City FC', 'New York Red Bulls',
      'Orlando City', 'Philadelphia Union', 'Portland Timbers', 'Real Salt Lake',
      'San Jose Earthquakes', 'Seattle Sounders', 'Sporting Kansas City', 'St. Louis City',
      'Toronto FC', 'Vancouver Whitecaps', 'San Diego FC',
    ],
    'Estados Unidos y Canadá', 'MLS', 'OTHER', ALL_EDITIONS
  );
  addList(
    [
      'América', 'Toluca', 'Monterrey', 'Cruz Azul', 'Tigres U.A.N.L.', 'Guadalajara',
      'Pumas U.N.A.M.', 'Atlas', 'Pachuca', 'Club Tijuana', 'FC Juárez', 'León',
      'Atlético de San Luis', 'Santos Laguna', 'Necaxa', 'Querétaro', 'Puebla', 'Atlante',
    ],
    'México', 'Liga MX', 'OTHER', ['FC27']
  );
  addList(
    [
      'Al Ahli', 'Al-Fateh', 'Al Fayha', 'Al Hilal', 'Al Ittihad', 'Al Khaleej',
      'Al-Kholood', 'Al Nassr', 'Al-Okhdood', 'Al-Orobah', 'Al-Qadsiah', 'Al Raed',
      'Al Riyadh', 'Al Shabab', 'Al Taawoun', 'Al Wehda', 'Damac', 'Ettifaq',
      'NEOM SC', 'Diriyah Club', 'Abha Club', 'Al Faisaly',
    ],
    'Arabia Saudita', 'Saudi Pro League', 'OTHER', ALL_EDITIONS
  );
  addList(
    [
      'Adelaide United', 'Auckland FC', 'Brisbane Roar', 'Central Coast Mariners',
      'Macarthur FC', 'Melbourne City', 'Newcastle Jets', 'Perth Glory', 'Sydney FC',
      'Wellington Phoenix', 'Western Sydney Wanderers', 'Western United',
    ],
    'Australia y Nueva Zelanda', 'A-League', 'OTHER', ALL_EDITIONS
  );
  addList(
    [
      'Beijing Guoan', 'Changchun Yatai', 'Chengdu Rongcheng', 'Henan', 'Meizhou Hakka',
      'Qingdao Hainiu', 'Qingdao West Coast', 'Shandong Taishan', 'Shanghai Shenhua',
      'Shanghai Port', 'Shenzhen Peng City', 'Tianjin Jinmen Tiger', 'Wuhan Three Towns',
      'Zhejiang', 'Dalian Yingbo', 'Yunnan Yukun',
    ],
    'China', 'Chinese Super League', 'OTHER', ALL_EDITIONS
  );
  addList(
    [
      'Bengaluru FC', 'Chennaiyin FC', 'East Bengal', 'FC Goa', 'Hyderabad FC',
      'Inter Kashi', 'Jamshedpur FC', 'Kerala Blasters', 'Mohammedan SC',
      'Mohun Bagan Super Giant', 'Mumbai City', 'NorthEast United', 'Odisha FC', 'Punjab FC',
    ],
    'India', 'Indian Super League', 'OTHER', ALL_EDITIONS
  );
  addList(
    [
      'Daegu FC', 'Daejeon Hana Citizen', 'FC Seoul', 'Gangwon FC', 'Gimcheon Sangmu',
      'Gwangju FC', 'Incheon United', 'Jeonbuk Hyundai Motors', 'Jeju United',
      'Pohang Steelers', 'Suwon FC', 'Ulsan HD', 'FC Anyang', 'Bucheon FC 1995',
    ],
    'Corea del Sur', 'K League 1', 'OTHER', ALL_EDITIONS
  );

  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

export const TEAMS: TeamEntry[] = buildTeams();

export function getTeamsByEdition(edition: GameEdition): CountryTeams[] {
  const countryMap = new Map<string, { region: Region; leagueMap: Map<string, Set<string>> }>();

  for (const team of TEAMS) {
    if (!team.editions.includes(edition)) continue;

    let countryBucket = countryMap.get(team.country);
    if (!countryBucket) {
      countryBucket = { region: team.region, leagueMap: new Map() };
      countryMap.set(team.country, countryBucket);
    }

    let leagueSet = countryBucket.leagueMap.get(team.league);
    if (!leagueSet) {
      leagueSet = new Set();
      countryBucket.leagueMap.set(team.league, leagueSet);
    }

    leagueSet.add(team.name);
  }

  return Array.from(countryMap.entries())
    .map(([country, data]) => ({
      country,
      flag: COUNTRY_FLAGS[country] ?? '🏳️',
      region: data.region,
      leagues: Array.from(data.leagueMap.entries())
        .map(([league, teamSet]) => ({
          league,
          teams: Array.from(teamSet).sort((a, b) => a.localeCompare(b, 'es')),
        }))
        .sort((a, b) => a.league.localeCompare(b.league, 'es')),
    }))
    .sort((a, b) => a.country.localeCompare(b.country, 'es'));
}