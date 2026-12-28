export type GameEdition = 'FC24' | 'FC25' | 'FC26' | 'FC27';

export const GAME_EDITIONS: { id: GameEdition; label: string }[] = [
  { id: 'FC24', label: 'EA FC 24' },
  { id: 'FC25', label: 'EA FC 25' },
  { id: 'FC26', label: 'EA FC 26' },
  { id: 'FC27', label: 'EA FC 27' },
];

export interface LeagueGroup {
  league: string;
  teams: string[];
}

export interface CountryTeams {
  country: string;
  flag: string;
  leagues: LeagueGroup[];
}

export const TEAMS_FC25: CountryTeams[] = [
  {
    country: 'Argentina',
    flag: '🇦🇷',
    leagues: [
      {
        league: 'Liga Profesional',
        teams: [
          'Argentinos Juniors', 'Atlético Tucumán', 'Barracas Central', 'Banfield',
          'Belgrano', 'Boca Juniors', 'Central Córdoba', 'Defensa y Justicia',
          'Deportivo Riestra', 'Estudiantes', 'Gimnasia y Esgrima', 'Godoy Cruz',
          'Huracán', 'Independiente', 'Independiente Rivadavia', 'Instituto Córdoba',
          'Lanús', "Newell's Old Boys", 'Platense', 'Racing Club', 'River Plate',
          'Rosario Central', 'San Lorenzo', 'Sarmiento', 'Talleres', 'Tigre',
          'Unión', 'Vélez Sarsfield',
        ],
      },
    ],
  },
  {
    country: 'Estados Unidos y Canadá',
    flag: '🇺🇸',
    leagues: [
      {
        league: 'Major League Soccer',
        teams: [
          'Atlanta United', 'Austin FC', 'Charlotte FC', 'Chicago Fire',
          'Colorado Rapids', 'Columbus Crew', 'D.C. United', 'FC Cincinnati',
          'FC Dallas', 'Houston Dynamo', 'CF Montréal', 'Inter Miami',
          'LA Galaxy', 'Los Angeles FC', 'Minnesota United', 'Nashville SC',
          'New England Revolution', 'New York City FC', 'New York Red Bulls',
          'Orlando City', 'Philadelphia Union', 'Portland Timbers',
          'Real Salt Lake', 'San Jose Earthquakes', 'Seattle Sounders',
          'Sporting Kansas City', 'St. Louis City', 'Toronto FC',
          'Vancouver Whitecaps',
        ],
      },
    ],
  },
  {
    country: 'CONMEBOL',
    flag: '🌎',
    leagues: [
      {
        league: 'CONMEBOL Libertadores',
        teams: [
          'Boca Juniors', 'River Plate', 'Atlético Mineiro', 'Athletico Paranaense',
          'Corinthians', 'Flamengo', 'Fluminense', 'Internacional', 'Palmeiras',
          'Colo-Colo', 'Universidad Católica', 'Atlético Nacional',
          'Independiente Medellín', 'Barcelona SC', 'Independiente del Valle',
          'LDU Quito', 'Cerro Porteño', 'Libertad', 'Olimpia', 'Alianza Lima',
          'Melgar', 'Sporting Cristal', 'Liverpool (URU)', 'Nacional', 'Peñarol',
          'Caracas FC', 'Deportivo Táchira',
        ],
      },
      {
        league: 'CONMEBOL Sudamericana',
        teams: [
          'Defensa y Justicia', 'Estudiantes', 'Racing Club', 'San Lorenzo',
          'América Mineiro', 'Botafogo', 'Bragantino', 'Goiás', 'Santos',
          'São Paulo', 'Audax Italiano', 'Coquimbo Unido', 'Palestino',
          'Unión Española', 'América de Cali', 'Independiente Santa Fe',
          'Millonarios', 'Emelec', 'Universidad Católica (ECU)', 'Guaraní',
          'Sportivo Ameliano', 'César Vallejo', 'Universitario', 'Danubio',
          'Peñarol', 'Metropolitanos', 'Rayo Zuliano',
        ],
      },
    ],
  },
  {
    country: 'Inglaterra',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    leagues: [
      {
        league: 'Premier League',
        teams: [
          'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton',
          'Chelsea', 'Crystal Palace', 'Everton', 'Fulham', 'Ipswich Town',
          'Leicester City', 'Liverpool', 'Manchester City', 'Manchester United',
          'Newcastle United', 'Nottingham Forest', 'Southampton', 'Tottenham',
          'West Ham', 'Wolverhampton',
        ],
      },
      {
        league: 'EFL Championship',
        teams: [
          'Blackburn Rovers', 'Bristol City', 'Burnley', 'Cardiff City',
          'Coventry City', 'Derby County', 'Hull City', 'Leeds United',
          'Luton Town', 'Middlesbrough', 'Millwall', 'Norwich City',
          'Oxford United', 'Plymouth Argyle', 'Portsmouth', 'Preston North End',
          'Queens Park Rangers', 'Sheffield United', 'Sheffield Wednesday',
          'Stoke City', 'Sunderland', 'Swansea City', 'Watford',
          'West Bromwich Albion',
        ],
      },
      {
        league: 'EFL League One',
        teams: [
          'Barnsley', 'Birmingham City', 'Blackpool', 'Bolton Wanderers',
          'Bristol Rovers', 'Burton Albion', 'Cambridge United',
          'Charlton Athletic', 'Crawley Town', 'Exeter City',
          'Huddersfield Town', 'Leyton Orient', 'Lincoln City',
          'Mansfield Town', 'Northampton Town', 'Peterborough United', 'Reading',
          'Rotherham United', 'Shrewsbury Town', 'Stevenage', 'Stockport County',
          'Wigan Athletic', 'Wrexham', 'Wycombe Wanderers',
        ],
      },
      {
        league: 'EFL League Two',
        teams: [
          'Accrington Stanley', 'Barrow', 'Bradford City', 'Bromley',
          'Carlisle United', 'Cheltenham Town', 'Chesterfield',
          'Colchester United', 'Crewe Alexandra', 'Doncaster Rovers',
          'Fleetwood Town', 'Gillingham', 'Grimsby Town', 'Harrogate Town',
          'Milton Keynes Dons', 'Morecambe', 'Newport County', 'Notts County',
          'Port Vale', 'Salford City', 'Swindon Town', 'Tranmere Rovers',
          'Walsall', 'AFC Wimbledon',
        ],
      },
    ],
  },
  {
    country: 'España',
    flag: '🇪🇸',
    leagues: [
      {
        league: 'LaLiga EA Sports',
        teams: [
          'Alavés', 'Athletic Club', 'Atlético de Madrid', 'Barcelona',
          'Celta de Vigo', 'Espanyol', 'Getafe', 'Girona', 'Las Palmas',
          'Leganés', 'Mallorca', 'Osasuna', 'Rayo Vallecano', 'Real Betis',
          'Real Madrid', 'Real Sociedad', 'Sevilla', 'Valencia', 'Valladolid',
          'Villarreal',
        ],
      },
      {
        league: 'LaLiga Hypermotion',
        teams: [
          'Albacete', 'Almería', 'Burgos', 'Cádiz', 'Cartagena', 'Castellón',
          'Deportivo La Coruña', 'Eibar', 'Elche', 'Eldense', 'Granada',
          'Huesca', 'Levante', 'Mirandés', 'Racing de Ferrol',
          'Racing de Santander', 'Real Oviedo', 'Sporting de Gijón', 'Tenerife',
          'Zaragoza',
        ],
      },
    ],
  },
  {
    country: 'Alemania',
    flag: '🇩🇪',
    leagues: [
      {
        league: 'Bundesliga',
        teams: [
          '1899 Hoffenheim', 'Bayer Leverkusen', 'Bayern Múnich',
          'Borussia Dortmund', 'Borussia Mönchengladbach', 'Eintracht Frankfurt',
          'FC Augsburg', 'FC Heidenheim', 'Holstein Kiel', 'Mainz 05',
          'RB Leipzig', 'SC Freiburg', 'St. Pauli', 'Union Berlin',
          'VfB Stuttgart', 'VfL Bochum', 'VfL Wolfsburg', 'Werder Bremen',
        ],
      },
      {
        league: '2. Bundesliga',
        teams: [
          'Darmstadt 98', 'Eintracht Braunschweig', 'SV Elversberg',
          'FC Kaiserslautern', 'FC Köln', 'FC Nürnberg', 'Fortuna Düsseldorf',
          'Greuther Fürth', 'Hamburger SV', 'Hannover 96', 'Hertha BSC',
          'Jahn Regensburg', 'Karlsruher SC', 'Preußen Münster', 'SC Paderborn',
          'Schalke 04', 'SSV Ulm', 'Hansa Rostock',
        ],
      },
      {
        league: '3. Liga',
        teams: [
          'Alemannia Aachen', 'Arminia Bielefeld', 'FC Saarbrücken',
          'Borussia Dortmund II', 'Dynamo Dresden', 'Energie Cottbus',
          'Erzgebirge Aue', 'FC Ingolstadt 04', 'Viktoria Köln',
          'Hannover 96 II', 'Hansa Rostock', 'Rot-Weiss Essen', 'SC Verl',
          'SpVgg Unterhaching', 'SV Sandhausen', 'SV Waldhof Mannheim',
          'TSV 1860 München', 'VfB Stuttgart II', 'VfL Osnabrück',
          'Wehen Wiesbaden',
        ],
      },
    ],
  },
  {
    country: 'Italia',
    flag: '🇮🇹',
    leagues: [
      {
        league: 'Serie A',
        teams: [
          'Atalanta (Bergamo Calcio)', 'Bologna', 'Cagliari', 'Como', 'Empoli',
          'Fiorentina', 'Genoa', 'Hellas Verona', 'Inter (Lombardia FC)',
          'Juventus', 'Lazio (Latium)', 'Lecce', 'Milan (Milano FC)', 'Monza',
          'Napoli', 'Parma', 'Roma', 'Torino', 'Udinese', 'Venezia',
        ],
      },
      {
        league: 'Serie B',
        teams: [
          'Bari', 'Catanzaro', 'Cesena', 'Cittadella', 'Cosenza', 'Cremonese',
          'Frosinone', 'Juve Stabia', 'Mantova', 'Modena', 'Palermo', 'Pisa',
          'Reggiana', 'Salernitana', 'Sampdoria', 'Sassuolo', 'Spezia',
          'Südtirol',
        ],
      },
    ],
  },
  {
    country: 'Francia',
    flag: '🇫🇷',
    leagues: [
      {
        league: 'Ligue 1',
        teams: [
          'Angers SCO', 'AS Saint-Étienne', 'AS Monaco', 'Auxerre', 'Havre AC',
          'Lille', 'Montpellier', 'Nice', 'Olympique de Marseille', 'Nantes',
          'Olympique Lyonnais', 'Paris Saint-Germain', 'Lens', 'Strasbourg',
          'Brest', 'Reims', 'Rennes', 'Toulouse',
        ],
      },
      {
        league: 'Ligue 2',
        teams: [
          'AC Ajaccio', 'Amiens SC', 'Clermont Foot', 'Dunkerque', 'Guingamp',
          'FC Annecy', 'FC Lorient', 'FC Martigues', 'FC Metz',
          'Girondins de Bordeaux', 'Grenoble Foot 38', 'Laval', 'Paris FC',
          'Pau FC', 'Red Star FC', 'Rodez', 'SC Bastia', 'SM Caen',
        ],
      },
    ],
  },
  {
    country: 'Países Bajos',
    flag: '🇳🇱',
    leagues: [
      {
        league: 'Eredivisie',
        teams: [
          'Ajax', 'Almere City', 'AZ Alkmaar', 'FC Utrecht', 'Feyenoord',
          'Fortuna Sittard', 'Go Ahead Eagles', 'Groningen', 'Heracles Almelo',
          'NAC Breda', 'NEC Nijmegen', 'PEC Zwolle', 'PSV Eindhoven',
          'RKC Waalwijk', 'SC Heerenveen', 'Sparta Rotterdam', 'FC Twente',
          'Willem II',
        ],
      },
    ],
  },
  {
    country: 'Portugal',
    flag: '🇵🇹',
    leagues: [
      {
        league: 'Liga Portugal',
        teams: [
          'Arouca', 'AVS', 'Boavista', 'Casa Pia', 'CD Nacional',
          'Estrela Amadora', 'Estoril', 'Famalicão', 'Farense', 'FC Porto',
          'Gil Vicente', 'Moreirense', 'Rio Ave', 'Santa Clara', 'Benfica',
          'Sporting CP', 'Sporting Braga', 'Vitória de Guimarães',
        ],
      },
    ],
  },
  {
    country: 'Bélgica',
    flag: '🇧🇪',
    leagues: [
      {
        league: 'Pro League',
        teams: [
          'Beerschot', 'Cercle Brugge', 'Charleroi', 'Club Brugge', 'Dender EH',
          'Genk', 'Gent', 'Kortrijk', 'Leuven', 'Mechelen', 'Royal Antwerp',
          'Anderlecht', 'Sint-Truiden', 'Standard Liège',
          'Union Saint-Gilloise', 'Westerlo',
        ],
      },
    ],
  },
  {
    country: 'Austria',
    flag: '🇦🇹',
    leagues: [
      {
        league: 'Bundesliga',
        teams: [
          'Austria Klagenfurt', 'Blau-Weiß Linz', 'Red Bull Salzburg',
          'Austria Wien', 'Grazer AK', 'LASK', 'SCR Altach', 'Rapid Wien',
          'Sturm Graz', 'TSV Hartberg', 'Wolfsberger AC', 'WSG Tirol',
        ],
      },
    ],
  },
  {
    country: 'Dinamarca',
    flag: '🇩🇰',
    leagues: [
      {
        league: 'Superliga',
        teams: [
          'Aarhus GF', 'Brøndby IF', 'FC København', 'Kolding IF', 'Lyngby',
          'FC Midtjylland', 'FC Nordsjælland', 'Randers FC', 'Silkeborg IF',
          'Sønderjyske', 'Vejle Boldklub', 'Viborg FF',
        ],
      },
    ],
  },
  {
    country: 'Noruega',
    flag: '🇳🇴',
    leagues: [
      {
        league: 'Eliteserien',
        teams: [
          'Bodø/Glimt', 'Brann', 'Fredrikstad', 'HamKam', 'Haugesund',
          'KFUM Oslo', 'Kristiansund', 'Lillestrøm', 'Molde', 'Odds BK',
          'Rosenborg', 'Sandefjord', 'Sarpsborg 08', 'Strømsgodset', 'Tromsø',
          'Viking',
        ],
      },
    ],
  },
  {
    country: 'Suecia',
    flag: '🇸🇪',
    leagues: [
      {
        league: 'Allsvenskan',
        teams: [
          'AIK', 'BK Häcken', 'Djurgårdens IF', 'GAIS', 'Halmstads BK',
          'Hammarby IF', 'IF Brommapojkarna', 'IF Elfsborg', 'IFK Göteborg',
          'IFK Norrköping', 'IFK Värnamo', 'IK Sirius', 'Kalmar FF', 'Malmö FF',
          'Mjällby AIF', 'Västerås SK',
        ],
      },
    ],
  },
  {
    country: 'Polonia',
    flag: '🇵🇱',
    leagues: [
      {
        league: 'Ekstraklasa',
        teams: [
          'Cracovia', 'GKS Katowice', 'Górnik Zabrze', 'Jagiellonia Białystok',
          'Korona Kielce', 'Lechia Gdańsk', 'Lech Poznań', 'Legia Warszawa',
          'Motor Lublin', 'Stal Mielec', 'Piast Gliwice', 'Pogoń Szczecin',
          'Puszcza Niepołomice', 'Radomiak Radom', 'Raków Częstochowa',
          'Śląsk Wrocław', 'Widzew Łódź', 'Zagłębie Lubin',
        ],
      },
    ],
  },
  {
    country: 'Rumania',
    flag: '🇷🇴',
    leagues: [
      {
        league: 'SuperLiga',
        teams: [
          'Botoșani', 'CFR Cluj', 'Dinamo București', 'Farul Constanța', 'FCSB',
          'Gloria Buzău', 'Hermannstadt', 'Oțelul Galați', 'Petrolul',
          'Politehnica Iași', 'Rapid București', 'Sepsi', 'Unirea Slobozia',
          'Universitatea Cluj', 'Universitatea Craiova', 'UTA Arad',
        ],
      },
    ],
  },
  {
    country: 'Turquía',
    flag: '🇹🇷',
    leagues: [
      {
        league: 'Süper Lig',
        teams: [
          'Adana Demirspor', 'Alanyaspor', 'Antalyaspor', 'Beşiktaş',
          'Bodrum FK', 'Eyüpspor', 'Fenerbahçe', 'Galatasaray', 'Gaziantep FK',
          'Göztepe', 'Hatayspor', 'İstanbul Başakşehir', 'Kasımpaşa',
          'Kayserispor', 'Konyaspor', 'Çaykur Rizespor', 'Samsunspor',
          'Sivasspor', 'Trabzonspor',
        ],
      },
    ],
  },
  {
    country: 'Escocia',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    leagues: [
      {
        league: 'Premiership',
        teams: [
          'Aberdeen', 'Celtic', 'Dundee', 'Dundee United',
          'Heart of Midlothian', 'Hibernian', 'Kilmarnock', 'Motherwell',
          'Rangers', 'Ross County', 'St. Johnstone', 'St. Mirren',
        ],
      },
    ],
  },
  {
    country: 'Irlanda',
    flag: '🇮🇪',
    leagues: [
      {
        league: 'SSE Airtricity League',
        teams: [
          'Bohemians', 'Derry City', 'Drogheda United', 'Dundalk',
          'Galway United', 'Shamrock Rovers', 'Sligo Rovers', 'Shelbourne',
          "St. Patrick's Athletic", 'Waterford',
        ],
      },
    ],
  },
  {
    country: 'Suiza',
    flag: '🇨🇭',
    leagues: [
      {
        league: 'Super League',
        teams: [
          'BSC Young Boys', 'FC Basel', 'FC Lausanne-Sport', 'FC Lugano',
          'FC Luzern', 'FC Sion', 'FC St. Gallen', 'FC Zürich', 'Grasshopper',
          'Servette', 'Winterthur', 'Yverdon-Sport',
        ],
      },
    ],
  },
  {
    country: 'Arabia Saudita',
    flag: '🇸🇦',
    leagues: [
      {
        league: 'Roshn Saudi League',
        teams: [
          'Al Ahli', 'Al-Fateh', 'Al Fayha', 'Al Hilal', 'Al Ittihad',
          'Al Khaleej', 'Al-Kholood', 'Al Nassr', 'Al-Okhdood', 'Al-Orobah',
          'Al-Qadsiah', 'Al Raed', 'Al Riyadh', 'Al Shabab', 'Al Taawoun',
          'Al Wehda', 'Damac', 'Ettifaq',
        ],
      },
    ],
  },
  {
    country: 'Australia y Nueva Zelanda',
    flag: '🇦🇺',
    leagues: [
      {
        league: 'A-League',
        teams: [
          'Adelaide United', 'Brisbane Roar', 'Central Coast Mariners',
          'Macarthur FC', 'Melbourne City', 'Newcastle Jets', 'Perth Glory',
          'Sydney FC', 'Wellington Phoenix', 'Western Sydney Wanderers',
          'Western United',
        ],
      },
    ],
  },
  {
    country: 'China',
    flag: '🇨🇳',
    leagues: [
      {
        league: 'Chinese Super League',
        teams: [
          'Beijing Guoan', 'Cangzhou Mighty Lions', 'Changchun Yatai',
          'Chengdu Rongcheng', 'Henan Jianye', 'Meizhou Hakka',
          'Nantong Zhiyun', 'Qingdao Hainiu', 'Qingdao West Coast',
          'Shandong Taishan', 'Shanghai Shenhua', 'Shanghai Port',
          'Shenzhen Peng City', 'Tianjin Jinmen Tiger', 'Wuhan Three Towns',
          'Zhejiang',
        ],
      },
    ],
  },
  {
    country: 'Corea del Sur',
    flag: '🇰🇷',
    leagues: [
      {
        league: 'K League 1',
        teams: [
          'Daegu FC', 'Daejeon Hana Citizen', 'FC Seoul', 'Gangwon FC',
          'Gimcheon Sangmu', 'Gwangju FC', 'Incheon United',
          'Jeonbuk Hyundai Motors', 'Jeju United', 'Pohang Steelers',
          'Suwon FC', 'Ulsan HD',
        ],
      },
    ],
  },
  {
    country: 'India',
    flag: '🇮🇳',
    leagues: [
      {
        league: 'Indian Super League',
        teams: [
          'ATK Mohun Bagan', 'Bengaluru FC', 'Chennaiyin FC', 'East Bengal',
          'FC Goa', 'Hyderabad FC', 'Jamshedpur FC', 'Kerala Blasters',
          'Mohammedan SC', 'Mumbai City', 'NorthEast United', 'Odisha FC',
          'Punjab FC',
        ],
      },
    ],
  },
  {
    country: 'Resto del mundo',
    flag: '🌍',
    leagues: [
      {
        league: 'Resto del mundo',
        teams: [
          'AEK Athens', 'Olympiacos', 'Panathinaikos', 'PAOK', 'Al Ain FC',
          'APOEL FC', 'Atlético Nacional', 'Dinamo Zagreb', 'Hajduk Split',
          'Dynamo Kyiv', 'Shakhtar Donetsk', 'Ferencvárosi TC', 'HJK Helsinki',
          'Qarabağ FK', 'Slavia Praha', 'Sparta Praha', 'Viktoria Plzeň',
        ],
      },
    ],
  },
];

export const TEAMS_FC26: CountryTeams[] = [
  {
    country: 'Argentina',
    flag: '🇦🇷',
    leagues: [
      {
        league: 'Liga Profesional de Fútbol',
        teams: [
          'Aldosivi', 'Argentinos Juniors', 'Atlético Tucumán', 'Banfield',
          'Barracas Central', 'Belgrano', 'Boca Juniors', 'Central Córdoba',
          'Defensa y Justicia', 'Deportivo Riestra', 'Estudiantes',
          'Gimnasia y Esgrima', 'Godoy Cruz', 'Huracán',
          'Independiente Rivadavia', 'Independiente', 'Instituto', 'Lanús',
          "Newell's Old Boys", 'Platense', 'Racing Club', 'River Plate',
          'Rosario Central', 'San Lorenzo', 'San Martín', 'Sarmiento',
          'Talleres', 'Tigre', 'Unión', 'Vélez Sarsfield',
        ],
      },
    ],
  },
  {
    country: 'Estados Unidos y Canadá',
    flag: '🇺🇸',
    leagues: [
      {
        league: 'MLS',
        teams: [
          'Atlanta United', 'Austin FC', 'Charlotte FC', 'Chicago Fire',
          'Colorado Rapids', 'Columbus Crew', 'D.C. United', 'FC Cincinnati',
          'FC Dallas', 'Houston Dynamo', 'Inter Miami', 'LA Galaxy',
          'Los Angeles FC', 'Minnesota United', 'Nashville SC',
          'New England Revolution', 'New York City FC', 'New York Red Bulls',
          'Orlando City', 'Philadelphia Union', 'Portland Timbers',
          'Real Salt Lake', 'San Jose Earthquakes', 'Seattle Sounders',
          'Sporting Kansas City', 'St. Louis City SC', 'Toronto FC',
          'Vancouver Whitecaps',
        ],
      },
    ],
  },
  {
    country: 'CONMEBOL',
    flag: '🌎',
    leagues: [
      {
        league: 'CONMEBOL Libertadores',
        teams: [
          'Flamengo', 'Palmeiras', 'Internacional', 'Corinthians', 'Fluminense',
          'Cruzeiro', 'Fortaleza', 'Mirassol', 'Peñarol', 'Nacional',
          'Universidad de Chile', 'Universidad Católica', 'Colo-Colo',
          'Coquimbo Unido', 'Junior de Barranquilla', 'Independiente Medellín',
          'Independiente Santa Fe', 'Deportes Tolima', 'Atlético Bucaramanga',
          'LDU Quito', 'Independiente del Valle', 'Barcelona SC Guayaquil',
          'Alianza Lima', 'Universitario de Deportes', 'Sporting Cristal',
          'Cusco FC', 'Cerro Porteño', 'Libertad', 'Bolívar', 'Always Ready',
          'San Antonio Bulo Bulo', 'Universidad Central de Venezuela',
          'Deportivo La Guaira', 'Deportivo Táchira',
        ],
      },
      {
        league: 'CONMEBOL Sudamericana',
        teams: [
          'Botafogo', 'Atlético Mineiro', 'Santos', 'RB Bragantino', 'São Paulo',
          'Grêmio', 'Vasco da Gama', 'EC Vitória', 'América de Cali',
          'Millonarios', 'Once Caldas', 'Olimpia Asunción', 'Guaraní',
          'Recoleta FC', 'Sportivo Luqueño', 'Melgar FBC', 'Cienciano',
          'Club Atlético Grau', 'Alianza Atlético de Sullana',
          'Universidad Católica del Ecuador', 'Deportivo Cuenca', 'Macará',
          'Mushuc Runa', 'Audax Italiano', 'Palestino', 'Deportes Iquique',
          "O'Higgins", 'Unión Española', 'Juventud de Las Piedras',
          'Cerro Largo', 'Boston River', 'Montevideo City Torque',
          'Racing Club de Montevideo', 'Carabobo FC',
          'Academia Puerto Cabello', 'Caracas FC', 'Blooming',
          'Nacional Potosí', 'Independiente Petrolero', 'GV San José',
        ],
      },
    ],
  },
  {
    country: 'Inglaterra',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    leagues: [
      {
        league: 'Premier League',
        teams: [
          'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford',
          'Brighton & Hove Albion', 'Burnley', 'Chelsea', 'Crystal Palace',
          'Everton', 'Fulham', 'Leeds United', 'Liverpool', 'Manchester City',
          'Manchester United', 'Newcastle United', 'Nottingham Forest',
          'Sunderland', 'Tottenham Hotspur', 'West Ham United',
          'Wolverhampton Wanderers',
        ],
      },
      {
        league: 'EFL Championship',
        teams: [
          'Blackburn Rovers', 'Bristol City', 'Burnley', 'Cardiff City',
          'Coventry City', 'Derby County', 'Hull City', 'Leeds United',
          'Luton Town', 'Middlesbrough', 'Millwall', 'Norwich City',
          'Oxford United', 'Plymouth Argyle', 'Portsmouth', 'Preston North End',
          'Queens Park Rangers', 'Sheffield United', 'Sheffield Wednesday',
          'Stoke City', 'Sunderland', 'Swansea City', 'Watford',
          'West Bromwich Albion',
        ],
      },
      {
        league: 'EFL League One',
        teams: [
          'Barnsley', 'Birmingham City', 'Blackpool', 'Bolton Wanderers',
          'Bristol Rovers', 'Burton Albion', 'Carlisle United',
          'Charlton Athletic', 'Cheltenham Town', 'Crawley Town', 'Exeter City',
          'Huddersfield Town', 'Lincoln City', 'Mansfield Town',
          'Northampton Town', 'Peterborough United', 'Port Vale', 'Reading',
          'Shrewsbury Town', 'Stevenage', 'Swindon Town', 'Walsall',
          'Wigan Athletic', 'Wycombe Wanderers',
        ],
      },
      {
        league: 'EFL League Two',
        teams: [
          'Accrington Stanley', 'Barnet', 'Barrow', 'Bristol Rovers', 'Bromley',
          'Cambridge United', 'Cheltenham Town', 'Chesterfield',
          'Colchester United', 'Crawley Town', 'Crewe Alexandra',
          'Fleetwood Town', 'Gillingham', 'Grimsby Town', 'Harrogate Town',
          'Newport County', 'Notts County', 'Oldham Athletic',
          'Shrewsbury Town', 'Swindon Town', 'Tranmere Rovers', 'Walsall',
        ],
      },
    ],
  },
  {
    country: 'España',
    flag: '🇪🇸',
    leagues: [
      {
        league: 'LaLiga EA Sports',
        teams: [
          'Alavés', 'Athletic Club', 'Atlético de Madrid', 'Barcelona',
          'Real Betis', 'Celta de Vigo', 'Espanyol', 'Getafe', 'Girona',
          'Las Palmas', 'Leganés', 'Mallorca', 'Osasuna', 'Rayo Vallecano',
          'Real Madrid', 'Real Sociedad', 'Sevilla', 'Valencia', 'Valladolid',
          'Villarreal',
        ],
      },
      {
        league: 'LaLiga Hypermotion',
        teams: [
          'Albacete', 'Burgos', 'Cartagena', 'Castellón', 'Córdoba', 'Eibar',
          'Eldense', 'Espanyol B', 'Huesca', 'Levante', 'Mirandés', 'Oviedo',
          'Racing de Ferrol', 'Racing de Santander', 'Sporting de Gijón',
          'Tenerife', 'Zaragoza', 'Málaga', 'Granada', 'Amorebieta',
          'Alcorcón', 'Lugo',
        ],
      },
    ],
  },
  {
    country: 'Alemania',
    flag: '🇩🇪',
    leagues: [
      {
        league: 'Bundesliga',
        teams: [
          'FC Augsburg', 'Union Berlin', 'Werder Bremen', 'Borussia Dortmund',
          'Eintracht Frankfurt', 'SC Freiburg', 'Hamburger SV',
          '1. FC Heidenheim', 'TSG Hoffenheim', '1. FC Köln', 'RB Leipzig',
          'Bayer 04 Leverkusen', 'VfB Stuttgart', 'VfL Wolfsburg',
          'Borussia Mönchengladbach', 'FC Bayern München', 'FC Schalke 04',
        ],
      },
      {
        league: '2. Bundesliga',
        teams: [
          'Arminia Bielefeld', 'Dynamo Dresden', 'VfL Bochum',
          'Eintracht Braunschweig', 'Darmstadt 98', 'Fortuna Düsseldorf',
          'SV Elversberg', 'Greuther Fürth', 'Hannover 96', 'Karlsruher SC',
          'Holstein Kiel', '1. FC Magdeburg', '1. FC Nürnberg', 'SC Paderborn',
          'Preußen Münster', 'FC Schalke 04', 'Hamburger SV', 'Hertha BSC',
        ],
      },
      {
        league: '3. Liga',
        teams: [
          'Alemannia Aachen', 'Erzgebirge Aue', 'Energie Cottbus',
          'MSV Duisburg', 'Rot-Weiss Essen', 'TSV Havelse',
          'TSG Hoffenheim II', 'FC Ingolstadt 04', 'Jahn Regensburg',
          '1. FC Schweinfurt 05', '1. FC Saarbrücken',
        ],
      },
    ],
  },
  {
    country: 'Italia',
    flag: '🇮🇹',
    leagues: [
      {
        league: 'Serie A',
        teams: [
          'Atalanta (Bergamo Calcio)', 'Bologna FC 1909', 'Cagliari Calcio',
          'Como 1907', 'Cremonese', 'ACF Fiorentina', 'SSC Napoli', 'AS Roma',
          'Udinese Calcio', 'Inter (Lombardia FC)', 'Juventus',
          'Milan (Milano FC)', 'Lazio (Latium)', 'Pisa SC', 'Torino FC',
          'Parma Calcio 1913', 'Sassuolo', 'Hellas Verona', 'US Lecce',
          'Genoa CFC',
        ],
      },
    ],
  },
  {
    country: 'Francia',
    flag: '🇫🇷',
    leagues: [
      {
        league: 'Ligue 1',
        teams: [
          'Angers SCO', 'AS Monaco', 'AS Saint-Étienne', 'Girondins de Bordeaux',
          'Clermont Foot 63', 'ESTAC Troyes', 'FC Lorient', 'FC Nantes',
          'LOSC Lille', 'Montpellier HSC', 'OGC Nice', 'Olympique Lyonnais',
          'Olympique de Marseille', 'Paris Saint-Germain', 'RC Lens',
          'Stade Brestois 29', 'Stade de Reims', 'Stade Rennais FC',
          'RC Strasbourg', 'Toulouse FC',
        ],
      },
      {
        league: 'Ligue 2',
        teams: [
          'AC Ajaccio', 'AJ Auxerre', 'Amiens SC', 'AS Nancy Lorraine',
          'Dijon FCO', 'En Avant Guingamp', 'Grenoble Foot 38', 'Le Havre AC',
          'Chamois Niortais', 'Nîmes Olympique', 'Paris FC', 'Pau FC',
          'Quevilly Rouen', 'Rodez AF', 'SC Bastia', 'SM Caen', 'ESTAC Troyes',
          'Valenciennes FC', 'USL Dunkerque',
        ],
      },
    ],
  },
  {
    country: 'Países Bajos',
    flag: '🇳🇱',
    leagues: [
      {
        league: 'Eredivisie',
        teams: [
          'Ajax', 'AZ Alkmaar', 'Excelsior', 'Feyenoord', 'Fortuna Sittard',
          'Go Ahead Eagles', 'Groningen', 'Heerenveen', 'Heracles Almelo',
          'NAC Breda', 'NEC Nijmegen', 'PEC Zwolle', 'PSV Eindhoven',
          'Sparta Rotterdam', 'Telstar', 'Twente', 'Utrecht', 'Volendam',
        ],
      },
    ],
  },
  {
    country: 'Portugal',
    flag: '🇵🇹',
    leagues: [
      {
        league: 'Liga Portugal',
        teams: [
          'Arouca', 'AVS Futebol SAD', 'Benfica', 'Casa Pia', 'Estoril Praia',
          'Estrela da Amadora', 'FC Alverca SAD', 'FC Famalicão', 'FC Porto',
          'Gil Vicente', 'Moreirense', 'CD Nacional', 'Rio Ave', 'Santa Clara',
          'Sporting Braga', 'Sporting CP', 'Tondela', 'Vitória de Guimarães',
        ],
      },
    ],
  },
  {
    country: 'Bélgica',
    flag: '🇧🇪',
    leagues: [
      {
        league: 'Jupiler Pro League',
        teams: [
          'Cercle Brugge', 'Club Brugge', 'KAA Gent', 'KRC Genk',
          'FCV Dender EH', 'RAAL La Louvière', 'KV Mechelen',
          'Oud-Heverlee Leuven', 'Royal Antwerp FC', 'RSC Anderlecht',
          'Sint-Truiden', 'Sporting Charleroi', 'Standard Liège',
          'Union Saint-Gilloise', 'Westerlo', 'Zulte Waregem',
        ],
      },
    ],
  },
  {
    country: 'Austria',
    flag: '🇦🇹',
    leagues: [
      {
        league: 'Bundesliga',
        teams: [
          'Blau-Weiß Linz', 'FK Austria Wien', 'Grazer AK', 'LASK',
          'RB Salzburg', 'SCR Altach', 'SK Rapid', 'SK Sturm Graz',
          'SV Oberbank Ried', 'TSV Hartberg', 'Wolfsberger AC', 'WSG Tirol',
        ],
      },
    ],
  },
  {
    country: 'Dinamarca',
    flag: '🇩🇰',
    leagues: [
      {
        league: '3F Superliga',
        teams: [
          'AGF', 'Brøndby IF', 'FC København', 'FC Midtjylland',
          'FC Nordsjælland', 'OB', 'FC Fredericia', 'Vejle BK', 'Silkeborg IF',
          'Randers FC', 'Sønderjyske', 'Viborg FF',
        ],
      },
    ],
  },
  {
    country: 'Polonia',
    flag: '🇵🇱',
    leagues: [
      {
        league: 'PKO Ekstraklasa',
        teams: [
          'Arka Gdynia', 'Bruk-Bet Termalica Nieciecza', 'Cracovia',
          'GKS Katowice', 'Górnik Zabrze', 'Jagiellonia Białystok',
          'Korona Kielce', 'Legia Warszawa', 'Lech Poznań', 'Lechia Gdańsk',
          'Motor Lublin', 'Pogoń Szczecin', 'Radomiak Radom', 'Wisła Płock',
          'Zagłębie Lubin',
        ],
      },
    ],
  },
  {
    country: 'Rumania',
    flag: '🇷🇴',
    leagues: [
      {
        league: 'SuperLiga',
        teams: [
          'Universitatea Craiova', 'CFR Cluj', 'FCSB', 'Farul Constanța',
          'Petrolul Ploiești', 'UTA Arad', 'Sepsi OSK', 'Rapid București',
          'Hermannstadt', 'Oțelul Galați', 'Politehnica Iași',
          'Universitatea Cluj', 'FC Voluntari', 'Dinamo București',
          'Gloria Buzău', 'Unirea Slobozia',
        ],
      },
    ],
  },
  {
    country: 'Suecia',
    flag: '🇸🇪',
    leagues: [
      {
        league: 'Allsvenskan',
        teams: [
          'AIK', 'BK Häcken', 'Djurgårdens IF', 'GAIS', 'Halmstads BK',
          'Hammarby IF', 'IF Brommapojkarna', 'IF Elfsborg', 'IFK Göteborg',
          'IFK Norrköping', 'IK Sirius', 'Kalmar FF', 'Malmö FF',
          'Mjällby AIF', 'Västerås SK', 'IFK Värnamo',
        ],
      },
    ],
  },
  {
    country: 'Suiza',
    flag: '🇨🇭',
    leagues: [
      {
        league: 'Credit Suisse Super League',
        teams: [
          'BSC Young Boys', 'FC Basel', 'FC Lugano', 'FC Luzern',
          'FC St. Gallen', 'FC Winterthur', 'FC Zürich',
          'Grasshopper Club Zürich', 'Stade Lausanne Ouchy',
          'FC Lausanne-Sport', 'Servette FC', 'Yverdon-Sport',
        ],
      },
    ],
  },
  {
    country: 'Turquía',
    flag: '🇹🇷',
    leagues: [
      {
        league: 'Trendyol Süper Lig',
        teams: [
          'Alanyaspor', 'Antalyaspor', 'Beşiktaş', 'Bodrum FK',
          'Çaykur Rizespor', 'Eyüpspor', 'Fenerbahçe', 'Galatasaray',
          'Gaziantep FK', 'Hatayspor', 'İstanbul Başakşehir', 'İstanbulspor',
          'Kasımpaşa', 'Kayserispor', 'Konyaspor', 'Samsunspor', 'Sivasspor',
          'Trabzonspor', 'Göztepe',
        ],
      },
    ],
  },
  {
    country: 'Escocia',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    leagues: [
      {
        league: 'Scottish Premiership',
        teams: [
          'Aberdeen', 'Celtic', 'Dundee', 'Dundee United',
          'Heart of Midlothian', 'Hibernian', 'Kilmarnock', 'Livingston',
          'Motherwell', 'Rangers', 'Ross County', 'St. Johnstone', 'St. Mirren',
        ],
      },
    ],
  },
  {
    country: 'Irlanda',
    flag: '🇮🇪',
    leagues: [
      {
        league: 'SSE Airtricity Premier Division',
        teams: [
          'Bohemians', 'Derry City', 'Drogheda United', 'Dundalk',
          'Galway United', 'Shamrock Rovers', 'Shelbourne', 'Sligo Rovers',
          "St Patrick's Athletic", 'Waterford',
        ],
      },
    ],
  },
  {
    country: 'Arabia Saudita',
    flag: '🇸🇦',
    leagues: [
      {
        league: 'Saudi Pro League',
        teams: [
          'Abha', 'Al-Ahli', 'Al-Ettifaq', 'Al-Fateh', 'Al-Fayha', 'Al-Hazem',
          'Al-Hilal', 'Al-Ittihad', 'Al-Khaleej', 'Al-Nassr', 'Al-Okhdood',
          'Al-Raed', 'Al-Riyadh', 'Al-Shabab', 'Al-Taawoun', 'Al-Tai', 'Damac',
          'Al-Qadsiah',
        ],
      },
    ],
  },
  {
    country: 'Australia y Nueva Zelanda',
    flag: '🇦🇺',
    leagues: [
      {
        league: 'Isuzu UTE A-League Men',
        teams: [
          'Adelaide United', 'Auckland FC', 'Brisbane Roar',
          'Central Coast Mariners', 'Macarthur FC', 'Melbourne Victory',
          'Melbourne City', 'Newcastle Jets', 'Perth Glory', 'Sydney FC',
          'Wellington Phoenix',
        ],
      },
    ],
  },
  {
    country: 'China',
    flag: '🇨🇳',
    leagues: [
      {
        league: 'CSL',
        teams: [
          'Shanghai Port', 'Shanghai Shenhua', 'Beijing Guoan',
          'Shandong Taishan', 'Chengdu Rongcheng', 'Zhejiang Professional FC',
          'Tianjin Jinmen Tiger', 'Henan', 'Changchun Yatai',
          'Qingdao West Coast', 'Wuhan Three Towns', 'Meizhou Hakka',
          'Yunnan Yukun', 'Dalian Yingbo', 'Qingdao Hainiu',
          'Shenzhen Peng City',
        ],
      },
    ],
  },
  {
    country: 'Corea del Sur',
    flag: '🇰🇷',
    leagues: [
      {
        league: 'K League 1',
        teams: [
          'Daegu FC', 'Daejeon Hana Citizen', 'Gangwon FC', 'Gimcheon Sangmu',
          'Gwangju FC', 'Incheon United', 'Jeju United',
          'Jeonbuk Hyundai Motors', 'Pohang Steelers', 'FC Seoul', 'Suwon FC',
          'Ulsan HD FC',
        ],
      },
    ],
  },
  {
    country: 'India',
    flag: '🇮🇳',
    leagues: [
      {
        league: 'ISL',
        teams: [
          'Bengaluru FC', 'Chennaiyin FC', 'East Bengal FC', 'FC Goa',
          'Hyderabad FC', 'Inter Kashi', 'Jamshedpur FC', 'Kerala Blasters FC',
          'Mohammedan SC', 'Mohun Bagan Super Giant', 'Mumbai City FC',
          'NorthEast United FC', 'Odisha FC', 'Punjab FC',
        ],
      },
    ],
  },
  {
    country: 'Resto del mundo',
    flag: '🌍',
    leagues: [
      {
        league: 'Resto del mundo',
        teams: [
          'AEK Athens', 'Al Ain FC', 'APOEL Nicosia', 'Dinamo Zagreb',
          'Dynamo Kyiv', 'Ferencvárosi TC', 'Hajduk Split', 'HJK Helsinki',
          'Olympiacos FC', 'Panathinaikos', 'PAOK FC', 'Qarabağ FK',
          'Shakhtar Donetsk', 'Slavia Praha', 'Sparta Praha',
          'Universidad Católica (CHI)', 'Viktoria Plzeň', 'Soccer Aid',
          'Zlatan FC', 'Classic XI', 'MLS All Stars',
        ],
      },
    ],
  },
];

export const TEAMS_FC27: CountryTeams[] = [
  {
    country: 'Argentina',
    flag: '🇦🇷',
    leagues: [
      {
        league: 'Primera División',
        teams: [
          'River Plate', 'Boca Juniors', 'Estudiantes de La Plata',
          'Rosario Central', 'Vélez Sarsfield', 'Racing Club de Avellaneda',
          'Lanús', 'Belgrano de Córdoba', 'Independiente',
          'Independiente Rivadavia', 'Platense', 'San Lorenzo de Almagro',
          'Argentinos Juniors', 'Defensa y Justicia', 'Huracán',
          'Talleres de Córdoba', 'Instituto de Córdoba',
          'Gimnasia y Esgrima La Plata', 'Atlético Tucumán', 'Aldosivi',
          'Tigre', 'Unión de Santa Fe', 'Barracas Central', "Newell's Old Boys",
          'Banfield', 'Sarmiento', 'Central Córdoba',
          'Gimnasia y Esgrima de Mendoza', 'Estudiantes de Río Cuarto',
          'Deportivo Riestra',
        ],
      },
    ],
  },
  {
    country: 'CONMEBOL',
    flag: '🌎',
    leagues: [
      {
        league: 'CONMEBOL Libertadores',
        teams: [
          'Flamengo', 'Palmeiras', 'Corinthians', 'Fluminense', 'Cruzeiro',
          'Peñarol', 'Junior de Barranquilla', 'Independiente Santa Fe',
          'LDU Quito', 'Nacional', 'Mirassol', 'Cerro Porteño',
          'Independiente del Valle', 'Independiente Medellín',
          'Universidad Católica', 'Universitario de Deportes', 'Deportes Tolima',
          'Bolívar', 'Barcelona SC Guayaquil', 'Libertad', 'Sporting Cristal',
          'Cusco FC', 'Coquimbo Unido', 'Universidad Central de Venezuela',
          'Deportivo La Guaira', 'Always Ready',
        ],
      },
      {
        league: 'CONMEBOL Sudamericana',
        teams: [
          'Atlético Mineiro', 'Santos', 'RB Bragantino', 'São Paulo', 'Botafogo',
          'Grêmio', 'Vasco da Gama', 'Olimpia Asunción', 'América de Cali',
          'Millonarios', 'Cienciano', 'Juventud de Las Piedras',
          'Audax Italiano', 'Deportivo Cuenca', 'Carabobo FC', 'Palestino',
          "O'Higgins", 'Montevideo City Torque', 'Macará',
          'Academia Puerto Cabello', 'Recoleta FC', 'Blooming', 'Caracas FC',
          'Boston River', 'Alianza Atlético de Sullana',
          'Independiente Petrolero',
        ],
      },
    ],
  },
  {
    country: 'México',
    flag: '🇲🇽',
    leagues: [
      {
        league: 'Liga MX',
        teams: [
          'América', 'Toluca', 'Monterrey', 'Cruz Azul', 'Tigres U.A.N.L.',
          'Guadalajara', 'Pumas U.N.A.M.', 'Atlas', 'Pachuca', 'Club Tijuana',
          'FC Juárez', 'León', 'Atlético de San Luis', 'Santos Laguna',
          'Necaxa', 'Gallos Blancos de Querétaro', 'Puebla', 'Atlante',
        ],
      },
    ],
  },
  {
    country: 'Estados Unidos y Canadá',
    flag: '🇺🇸',
    leagues: [
      {
        league: 'MLS',
        teams: [
          'Inter Miami', 'Vancouver Whitecaps', 'Seattle Sounders',
          'New York City FC', 'Los Angeles FC', 'New England Revolution',
          'Chicago Fire FC', 'Los Angeles Galaxy', 'Toronto FC',
          'Orlando City SC', 'Nashville SC', 'Charlotte FC', 'Columbus Crew',
          'Houston Dynamo', 'Real Salt Lake', 'Minnesota United FC',
          'Portland Timbers', 'San Jose Earthquakes', 'FC Cincinnati',
          'D.C. United', 'FC Dallas', 'Philadelphia Union', 'Atlanta United FC',
          'St. Louis City SC', 'Austin FC', 'San Diego FC', 'Red Bull New York',
          'Colorado Rapids', 'CF Montréal', 'Sporting KC',
        ],
      },
    ],
  },
  {
    country: 'Inglaterra',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    leagues: [
      {
        league: 'Premier League',
        teams: [
          'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford',
          'Brighton & Hove Albion', 'Burnley', 'Chelsea', 'Crystal Palace',
          'Everton', 'Fulham', 'Leeds United', 'Liverpool', 'Manchester City',
          'Manchester United', 'Newcastle United', 'Nottingham Forest',
          'Sunderland', 'Tottenham Hotspur', 'West Ham United',
          'Wolverhampton Wanderers',
        ],
      },
    ],
  },
  {
    country: 'Alemania',
    flag: '🇩🇪',
    leagues: [
      {
        league: '1. Bundesliga',
        teams: [
          'Bayern München', 'Borussia Dortmund', 'Bayer 04 Leverkusen',
          'RB Leipzig', 'VfB Stuttgart', 'TSG 1899 Hoffenheim', 'SC Freiburg',
          '1. FSV Mainz 05', "Borussia M'gladbach", 'Eintracht Frankfurt',
          'Hamburger SV', '1. FC Köln', 'Werder Bremen', '1. FC Union Berlin',
          'FC Augsburg', 'FC Schalke 04', 'SV Elversberg', 'SC Paderborn 07',
        ],
      },
      {
        league: '2. Bundesliga',
        teams: [
          'VfL Wolfsburg', 'VfL Bochum', 'Hannover 96', 'FC St. Pauli',
          '1. FC Heidenheim', '1. FC Kaiserslautern', 'Hertha BSC',
          'SV Darmstadt 98', 'Arminia Bielefeld', '1. FC Nürnberg',
          'Dynamo Dresden', 'Holstein Kiel', 'Karlsruher SC', '1. FC Magdeburg',
          'SpVgg Greuther Fürth', 'VfL Osnabrück', 'Eintracht Braunschweig',
          'Energie Cottbus',
        ],
      },
      {
        league: '3. Liga',
        teams: [
          'Fortuna Düsseldorf', 'Hansa Rostock', 'MSV Duisburg',
          'SV Wehen Wiesbaden', 'Rot-Weiß Essen', 'Preußen Münster',
          'Alemannia Aachen', '1. FC Saarbrücken', 'Jahn Regensburg',
          'SV Waldhof Mannheim', 'Viktoria Köln', 'FC Ingolstadt 04',
          'Fortuna Köln', 'Würzburger Kickers', 'SC Verl', 'SV Meppen',
          'TSV Havelse', 'SG Sonnenhof Großaspach', 'VfB Stuttgart II',
          'TSG 1899 Hoffenheim II',
        ],
      },
    ],
  },
  {
    country: 'España',
    flag: '🇪🇸',
    leagues: [
      {
        league: 'Primera División',
        teams: [
          'FC Barcelona', 'Real Madrid', 'Atlético de Madrid',
          'Athletic Club de Bilbao', 'Real Betis Balompié', 'Villarreal CF',
          'Real Sociedad', 'RC Celta de Vigo', 'CA Osasuna', 'Rayo Vallecano',
          'Valencia CF', 'RC Deportivo', 'RCD Espanyol', 'Sevilla FC',
          'Getafe CF', 'Deportivo Alavés', 'Levante UD', 'Racing de Santander',
          'Elche CF', 'Málaga CF',
        ],
      },
      {
        league: 'Segunda División',
        teams: [
          'Girona FC', 'RCD Mallorca', 'UD Almería', 'UD Las Palmas',
          'CD Leganés', 'Real Oviedo', 'Real Sporting de Gijón', 'SD Eibar',
          'Albacete Balompié', 'Cádiz CF', 'Burgos CF', 'CD Castellón',
          'Granada CF', 'Real Valladolid', 'Córdoba CF', 'CD Tenerife',
          'AD Ceuta', 'CE Sabadell', 'FC Andorra', 'CD Eldense',
          'Real Sociedad B', 'RC Celta Fortuna',
        ],
      },
    ],
  },
  {
    country: 'Francia',
    flag: '🇫🇷',
    leagues: [
      {
        league: 'Ligue 1',
        teams: [
          'Paris Saint-Germain', 'Olympique Lyonnais', 'AS Monaco',
          'Stade Rennais', 'RC Lens', 'LOSC Lille', 'Olympique de Marseille',
          'OGC Nice', 'Paris FC', 'RC Strasbourg', 'AJ Auxerre', 'FC Lorient',
          'Stade Brestois 29', 'Angers SCO', 'Toulouse FC', 'Le Havre AC',
          'ESTAC Troyes', 'Le Mans FC',
        ],
      },
      {
        league: 'Ligue 2',
        teams: [
          'FC Nantes', 'AS Saint-Étienne', 'FC Metz', 'Montpellier HSC',
          'Stade de Reims', 'Red Star FC', 'En Avant Guingamp',
          'Grenoble Foot 38', 'Pau FC', 'Stade Lavallois MFC', 'Clermont Foot',
          'AS Nancy', 'USL Dunkerque', 'Rodez Aveyron Football', 'FC Annecy',
          'FC Sochaux', 'Dijon FCO', 'US Boulogne',
        ],
      },
    ],
  },
  {
    country: 'Italia',
    flag: '🇮🇹',
    leagues: [
      {
        league: 'Serie A',
        teams: [
          'Inter (Lombardia FC)', 'Napoli', 'Juventus', 'Roma',
          'Milan (Milano FC)', 'Atalanta (Bergamo Calcio)', 'Como',
          'Lazio (Latium)', 'Bologna', 'Fiorentina', 'Torino', 'Sassuolo',
          'Venezia', 'Parma', 'Udinese', 'Cagliari', 'Genoa', 'Monza', 'Lecce',
          'Frosinone',
        ],
      },
      {
        league: 'Serie B',
        teams: [
          'Palermo', 'Sampdoria', 'Hellas Verona', 'Cremonese', 'Modena',
          'Pisa', 'Avellino', 'Catanzaro', 'Padova', 'Südtirol', 'Empoli',
          'Ascoli', 'Arezzo', 'Cesena', 'Mantova', 'Benevento', 'Juve Stabia',
          'Carrarese', 'Vicenza', 'Entella',
        ],
      },
    ],
  },
  {
    country: 'Países Bajos',
    flag: '🇳🇱',
    leagues: [
      {
        league: 'Eredivisie',
        teams: [
          'Ajax', 'PSV', 'Feyenoord', 'AZ', 'N.E.C. Nijmegen', 'FC Twente',
          'FC Utrecht', 'sc Heerenveen', 'Go Ahead Eagles', 'Fortuna Sittard',
          'PEC Zwolle', 'FC Groningen', 'Sparta Rotterdam', 'ADO Den Haag',
          'Willem II', 'Excelsior', 'SC Cambuur', 'Telstar',
        ],
      },
    ],
  },
  {
    country: 'Portugal',
    flag: '🇵🇹',
    leagues: [
      {
        league: 'Primeira Liga',
        teams: [
          'FC Porto', 'Benfica', 'Sporting CP', 'Sporting de Braga',
          'Vitória de Guimarães', 'Estoril', 'Arouca', 'Famalicão', 'Rio Ave',
          'Casa Pia', 'Alverca', 'Estrela da Amadora', 'Gil Vicente FC',
          'Nacional da Madeira', 'Moreirense', 'Santa Clara', 'Marítimo',
          'Académico de Viseu',
        ],
      },
    ],
  },
  {
    country: 'Bélgica',
    flag: '🇧🇪',
    leagues: [
      {
        league: 'Pro League',
        teams: [
          'Club Brugge', 'Anderlecht', 'Genk', 'Union Saint-Gilloise', 'Gent',
          'Sint-Truiden', 'KV Mechelen', 'Standard Liège', 'Antwerp',
          'Kortrijk', 'OH Leuven', 'Charleroi', 'Westerlo', 'Cercle Brugge',
          'Zulte Waregem', 'SK Beveren', 'RAAL La Louvière', 'Lommel SK',
        ],
      },
    ],
  },
  {
    country: 'Austria',
    flag: '🇦🇹',
    leagues: [
      {
        league: 'Bundesliga',
        teams: [
          'RB Salzburg', 'LASK', 'Sturm Graz', 'SK Rapid', 'Austria Wien',
          'Wolfsberger AC', 'SV Ried', 'Hartberg', 'Altach', 'Grazer AK',
          'Austria Lustenau', 'WSG Tirol',
        ],
      },
    ],
  },
  {
    country: 'Dinamarca',
    flag: '🇩🇰',
    leagues: [
      {
        league: 'Superliga',
        teams: [
          'FC København', 'FC Midtjylland', 'AGF', 'FC Nordsjælland',
          'Brøndby IF', 'Randers FC', 'Odense Boldklub', 'Viborg FF',
          'Sønderjyske Fodbold', 'Silkeborg IF', 'Lyngby BK', 'AC Horsens',
        ],
      },
    ],
  },
  {
    country: 'Escocia',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    leagues: [
      {
        league: 'Premiership',
        teams: [
          'Celtic', 'Rangers', 'Heart of Midlothian', 'Hibernian', 'Aberdeen',
          'Motherwell', 'Dundee United', 'Kilmarnock', 'Dundee FC', 'Falkirk',
          'St. Mirren', 'St. Johnstone',
        ],
      },
    ],
  },
  {
    country: 'Irlanda',
    flag: '🇮🇪',
    leagues: [
      {
        league: 'Premier Division',
        teams: [
          'Shamrock Rovers', "St Patrick's Athletic", 'Derry City', 'Bohemians',
          'Shelbourne', 'Sligo Rovers', 'Waterford', 'Galway United',
          'Drogheda United', 'Dundalk',
        ],
      },
    ],
  },
  {
    country: 'Noruega',
    flag: '🇳🇴',
    leagues: [
      {
        league: 'Eliteserien',
        teams: [
          'FK Bodø/Glimt', 'Viking FK', 'Molde FK', 'SK Brann', 'Rosenborg BK',
          'Lillestrøm SK', 'Vålerenga Fotball', 'Sarpsborg 08', 'Tromsø IL',
          'HamKam Fotball', 'Fredrikstad FK', 'KFUM-Kameratene Oslo',
          'IK Start', 'Sandefjord Fotball', 'Kristiansund BK', 'Aalesunds FK',
        ],
      },
    ],
  },
  {
    country: 'Polonia',
    flag: '🇵🇱',
    leagues: [
      {
        league: 'Ekstraklasa',
        teams: [
          'Lech Poznań', 'Widzew Łódź', 'Górnik Zabrze', 'Raków Częstochowa',
          'Legia Warszawa', 'GKS Katowice', 'Jagiellonia Białystok', 'Cracovia',
          'Korona Kielce', 'Wisła Płock', 'Pogoń Szczecin', 'Zagłębie Lubin',
          'Radomiak Radom', 'Motor Lublin', 'Wieczysta Kraków', 'Wisła Kraków',
          'Piast Gliwice', 'Śląsk Wrocław',
        ],
      },
    ],
  },
  {
    country: 'Rumania',
    flag: '🇷🇴',
    leagues: [
      {
        league: 'Liga I',
        teams: [
          'Universitatea Craiova', 'FC Rapid', 'FCSB', 'Universitatea Cluj',
          'Dinamo București', 'FC Argeș', 'UTA Arad', 'SC Oțelul Galați',
          'Farul Constanța', 'FC Botoșani', 'CFR Cluj', 'Sepsi OSK',
          'Corvinul Hunedoara', 'Petrolul Ploiești', 'FC Voluntari',
          'FK Csíkszereda Miercurea Ciuc',
        ],
      },
    ],
  },
  {
    country: 'Suecia',
    flag: '🇸🇪',
    leagues: [
      {
        league: 'Allsvenskan',
        teams: [
          'Malmö FF', 'Hammarby IF', 'IFK Göteborg', 'IF Elfsborg',
          'Djurgårdens IF', 'BK Häcken', 'GAIS', 'Mjällby AIF', 'AIK',
          'IK Sirius', 'Halmstads BK', 'IF Brommapojkarna', 'Västerås SK',
          'Degerfors IF', 'Örgryte IS', 'Kalmar FF',
        ],
      },
    ],
  },
  {
    country: 'Suiza',
    flag: '🇨🇭',
    leagues: [
      {
        league: 'Super League',
        teams: [
          'BSC Young Boys', 'Servette FC', 'FC Basel', 'FC Lugano',
          'FC St. Gallen', 'FC Sion', 'FC Lausanne-Sport', 'FC Luzern',
          'FC Thun', 'Grasshopper Club Zürich', 'FC Zürich', 'FC Vaduz',
        ],
      },
    ],
  },
  {
    country: 'Turquía',
    flag: '🇹🇷',
    leagues: [
      {
        league: 'Süper Lig',
        teams: [
          'Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor',
          'İstanbul Başakşehir FK', 'Çorum F.K.', 'Samsunspor', 'Konyaspor',
          'Gençlerbirliği', 'Kasımpaşa', 'Erzurumspor FK', 'Göztepe',
          'Kocaelispor', 'Çaykur Rizespor', 'Gaziantep FK',
          'Corendon Alanyaspor', 'Amed SK', 'Eyüpspor',
        ],
      },
    ],
  },
  {
    country: 'Arabia Saudita',
    flag: '🇸🇦',
    leagues: [
      {
        league: 'Pro League',
        teams: [
          'Al Hilal', 'Al Nassr', 'Al Ahli', 'Al Qadsiah', 'Al Ittihad',
          'Diriyah Club', 'Al Shabab', 'NEOM SC', 'Al Khaleej', 'Al Ettifaq',
          'Al Taawoun', 'Al Faisaly', 'Al Fateh', 'Al Fayha', 'Abha Club',
          'Al Riyadh', 'Al Hazem', 'Al Kholood',
        ],
      },
    ],
  },
  {
    country: 'Australia y Nueva Zelanda',
    flag: '🇦🇺',
    leagues: [
      {
        league: 'A-League',
        teams: [
          'Auckland FC', 'Adelaide United', 'Melbourne Victory', 'Sydney FC',
          'Melbourne City', 'Western Sydney Wanderers', 'Newcastle Jets',
          'Macarthur FC', 'Brisbane Roar', 'Perth Glory',
          'Central Coast Mariners', 'Wellington Phoenix',
        ],
      },
    ],
  },
  {
    country: 'China',
    flag: '🇨🇳',
    leagues: [
      {
        league: 'Super League',
        teams: [
          'Shanghai Shenhua', 'Beijing Guoan', 'Shandong Taishan',
          'Shanghai Port', 'Chengdu Rongcheng F.C.', 'Zhejiang Professional FC',
          'Wuhan Three Towns', 'Yunnan Yukun', 'Henan FC', 'Shenzhen Peng City',
          'Dalian Yingbo FC', 'Tianjin Jinmen Tiger', 'Qingdao West Coast FC',
          'Liaoning Tieren', 'Qingdao Hainiu FC', 'Chongqing Tonglianglong F.C.',
        ],
      },
    ],
  },
  {
    country: 'Corea del Sur',
    flag: '🇰🇷',
    leagues: [
      {
        league: 'K League 1',
        teams: [
          'Jeonbuk Hyundai Motors', 'FC Seoul', 'Ulsan HD FC',
          'Daejeon Hana Citizen', 'Gangwon FC', 'Incheon United', 'FC Anyang',
          'Pohang Steelers', 'Jeju SK FC', 'Gimcheon Sangmu',
          'Bucheon FC 1995', 'Gwangju FC',
        ],
      },
    ],
  },
  {
    country: 'India',
    flag: '🇮🇳',
    leagues: [
      {
        league: 'Super League',
        teams: [
          'Mohun Bagan Super Giant', 'Bengaluru FC', 'Jamshedpur FC',
          'NorthEast United', 'FC Goa', 'United Tigers SC', 'Chennaiyin FC',
          'Mumbai City FC', 'Odisha FC', 'Punjab FC', 'SC Delhi',
          'Kerala Blasters FC', 'Inter Kashi',
        ],
      },
    ],
  },
  {
    country: 'Resto del mundo',
    flag: '🌍',
    leagues: [
      {
        league: 'Resto del mundo',
        teams: [
          'Olympiacos', 'AEK Athens', 'Panathinaikos', 'PAOK', 'Slavia Praha',
          'Bahia', 'Dinamo Zagreb', 'Dynamo Kyiv', 'Shakhtar Donetsk',
          'Viktoria Plzeň', 'Ludogorets Razgrad', 'Sparta Praha',
          'Atlético Nacional', 'Al Ain FC', 'Omonia Nicosia FC',
          'Ferencvárosi TC', 'APOEL Nicosia FC', 'Hajduk Split', 'Qarabağ FK',
          'Buriram United', 'HJK Helsinki', 'Marketing Team 1',
          'Marketing Team 2',
        ],
      },
    ],
  },
];

// Si conservas tu lista original de FC 24, pégala aquí; por defecto hereda FC 25
export const TEAMS_FC24: CountryTeams[] = TEAMS_FC25;

export const TEAMS_BY_EDITION: Record<GameEdition, CountryTeams[]> = {
  FC24: TEAMS_FC24,
  FC25: TEAMS_FC25,
  FC26: TEAMS_FC26,
  FC27: TEAMS_FC27,
};

export function getTeamsByEdition(edition: GameEdition = 'FC27'): CountryTeams[] {
  return TEAMS_BY_EDITION[edition] ?? TEAMS_FC27;
}