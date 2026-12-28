export interface CountryTeams {
  country: string;
  region: 'América' | 'Europa' | 'Asia y Oceanía' | 'Resto del mundo';
  teams: string[];
}

export const FC24_TEAMS_BY_COUNTRY: CountryTeams[] = [
  // ================= AMÉRICA =================
  {
    country: 'Argentina',
    region: 'América',
    teams: [
      'Argentinos Juniors', 'Arsenal', 'Atlético Tucumán', 'Barracas Central', 'Banfield',
      'Belgrano', 'Boca Juniors', 'Central Córdoba', 'Colón', 'Defensa y Justicia',
      'Estudiantes', 'Gimnasia', 'Godoy Cruz', 'Huracán', 'Independiente',
      'Instituto Córdoba', 'Lanús', "Newell's Old Boys", 'Patronato', 'Platense',
      'Racing Club', 'River Plate', 'Rosario Central', 'San Lorenzo', 'Sarmiento',
      'Talleres', 'Tigre', 'Unión', 'Vélez Sarsfield',
    ],
  },
  {
    country: 'Brasil',
    region: 'América',
    teams: [
      'América Mineiro', 'Athletico Paranaense', 'Atlético Mineiro', 'Botafogo',
      'Bragantino', 'Corinthians', 'Flamengo', 'Fluminense', 'Goiás',
      'Internacional', 'Palmeiras', 'Santos', 'São Paulo',
    ],
  },
  {
    country: 'Chile',
    region: 'América',
    teams: [
      'Audax Italiano', 'Colo-Colo', 'Magallanes', 'Ñublense', 'Palestino', 'Unión Española',
    ],
  },
  {
    country: 'Colombia',
    region: 'América',
    teams: [
      'Atlético Nacional', 'Deportivo Pereira', 'Independiente Medellín',
      'Independiente Santa Fe', 'Millonarios',
    ],
  },
  {
    country: 'Bolivia',
    region: 'América',
    teams: ['Blooming', 'Bolívar', 'Oriente Petrolero', 'The Strongest'],
  },
  {
    country: 'Ecuador',
    region: 'América',
    teams: ['Aucas', 'Emelec', 'Independiente del Valle', 'LDU Quito'],
  },
  {
    country: 'Paraguay',
    region: 'América',
    teams: ['Cerro Porteño', 'Guaraní', 'Libertad', 'Olimpia', 'Tacuary'],
  },
  {
    country: 'Perú',
    region: 'América',
    teams: ['Alianza Lima', 'César Vallejo', 'Melgar', 'Sporting Cristal', 'Universitario'],
  },
  {
    country: 'Uruguay',
    region: 'América',
    teams: ['Danubio', 'Liverpool (URU)', 'Nacional', 'Peñarol'],
  },
  {
    country: 'Venezuela',
    region: 'América',
    teams: [
      'Academia Puerto Cabello', 'Estudiantes de Mérida', 'Metropolitanos', 'Monagas',
    ],
  },
  {
    country: 'Estados Unidos y Canadá',
    region: 'América',
    teams: [
      'Atlanta United', 'Austin FC', 'CF Montréal', 'Charlotte FC', 'Chicago Fire',
      'Colorado Rapids', 'Columbus Crew', 'D.C. United', 'FC Cincinnati', 'FC Dallas',
      'Houston Dynamo', 'Inter Miami CF', 'LA Galaxy', 'Los Angeles FC', 'Minnesota United',
      'Nashville SC', 'New England Revolution', 'New York City FC', 'New York Red Bulls',
      'Orlando City', 'Philadelphia Union', 'Portland Timbers', 'Real Salt Lake',
      'San Jose Earthquakes', 'Seattle Sounders', 'Sporting Kansas City', 'St. Louis City',
      'Toronto FC', 'Vancouver Whitecaps',
    ],
  },

  // ================= EUROPA =================
  {
    country: 'Inglaterra',
    region: 'Europa',
    teams: [
      // Premier League
      'Arsenal', 'Aston Villa', 'Bournemouth', 'Brentford', 'Brighton', 'Burnley',
      'Chelsea', 'Crystal Palace', 'Everton', 'Fulham', 'Liverpool', 'Luton Town',
      'Manchester City', 'Manchester United', 'Newcastle United', 'Nottingham Forest',
      'Sheffield United', 'Tottenham', 'West Ham', 'Wolverhampton',
      // Championship
      'Birmingham City', 'Blackburn Rovers', 'Bristol City', 'Cardiff City',
      'Coventry City', 'Huddersfield Town', 'Hull City', 'Ipswich Town', 'Leeds United',
      'Leicester City', 'Middlesbrough', 'Millwall', 'Norwich City', 'Plymouth Argyle',
      'Preston North End', 'Queens Park Rangers', 'Rotherham United',
      'Sheffield Wednesday', 'Southampton', 'Stoke City', 'Sunderland', 'Swansea City',
      'Watford', 'West Bromwich Albion',
      // League One
      'Barnsley', 'Blackpool', 'Bolton Wanderers', 'Bristol Rovers', 'Burton Albion',
      'Cambridge United', 'Carlisle United', 'Charlton Athletic', 'Cheltenham Town',
      'Derby County', 'Exeter City', 'Fleetwood Town', 'Leyton Orient', 'Lincoln City',
      'Northampton Town', 'Oxford United', 'Peterborough United', 'Portsmouth',
      'Port Vale', 'Reading', 'Shrewsbury Town', 'Stevenage', 'Wigan Athletic',
      'Wycombe Wanderers',
      // League Two
      'Accrington Stanley', 'AFC Wimbledon', 'Barrow', 'Bradford City',
      'Colchester United', 'Crawley Town', 'Crewe Alexandra', 'Doncaster Rovers',
      'Forest Green Rovers', 'Gillingham', 'Grimsby Town', 'Harrogate Town',
      'Mansfield Town', 'Milton Keynes Dons', 'Morecambe', 'Newport County',
      'Notts County', 'Salford City', 'Stockport County', 'Sutton United',
      'Swindon Town', 'Tranmere Rovers', 'Walsall', 'Wrexham',
    ],
  },
  {
    country: 'España',
    region: 'Europa',
    teams: [
      // LaLiga EA Sports
      'Alavés', 'Almería', 'Athletic Club', 'Atlético de Madrid', 'Barcelona', 'Cádiz',
      'Celta de Vigo', 'Getafe', 'Girona', 'Granada', 'Las Palmas', 'Mallorca', 'Osasuna',
      'Rayo Vallecano', 'Real Betis', 'Real Madrid', 'Real Sociedad', 'Sevilla',
      'Valencia', 'Villarreal',
      // LaLiga Hypermotion
      'Albacete', 'Alcorcón', 'Amorebieta', 'FC Andorra', 'Burgos', 'Cartagena', 'Eibar',
      'Elche', 'Eldense', 'Espanyol', 'Huesca', 'Leganés', 'Levante', 'Mirandés',
      'Racing de Santander', 'Racing de Ferrol', 'Real Oviedo', 'Sporting de Gijón',
      'Tenerife', 'Valladolid', 'Villarreal B', 'Zaragoza',
    ],
  },
  {
    country: 'Alemania',
    region: 'Europa',
    teams: [
      // Bundesliga
      '1. FC Heidenheim', '1. FC Köln', 'Hoffenheim', 'Bayer Leverkusen', 'Bayern Múnich',
      'Borussia Dortmund', 'Borussia Mönchengladbach', 'Darmstadt 98',
      'Eintracht Frankfurt', 'FC Augsburg', 'Mainz 05', 'RB Leipzig', 'SC Freiburg',
      'Union Berlin', 'VfB Stuttgart', 'VfL Bochum', 'VfL Wolfsburg', 'Werder Bremen',
      // 2. Bundesliga
      '1. FC Kaiserslautern', '1. FC Magdeburg', '1. FC Nürnberg',
      'Eintracht Braunschweig', 'SV Elversberg', 'FC St. Pauli', 'Fortuna Düsseldorf',
      'Greuther Fürth', 'Hamburger SV', 'Hannover 96', 'Hansa Rostock', 'Hertha BSC',
      'Holstein Kiel', 'Karlsruher SC', 'SC Paderborn', 'Schalke 04', 'VfL Osnabrück',
      'Wehen Wiesbaden',
      // 3. Liga
      'Arminia Bielefeld', '1. FC Saarbrücken', 'Borussia Dortmund II', 'Dynamo Dresden',
      'Erzgebirge Aue', 'FC Ingolstadt 04', 'Viktoria Köln', 'Hallescher FC',
      'Jahn Regensburg', 'MSV Duisburg', 'Preußen Münster', 'Rot-Weiss Essen',
      'SC Freiburg II', 'SC Verl', 'SpVgg Unterhaching', 'SSV Ulm', 'SV Sandhausen',
      'SV Waldhof Mannheim', 'TSV 1860 München', 'VfB Lübeck',
    ],
  },
  {
    country: 'Italia',
    region: 'Europa',
    teams: [
      // Serie A
      'Atalanta', 'Bologna', 'Cagliari', 'Empoli', 'Fiorentina', 'Frosinone', 'Genoa',
      'Hellas Verona', 'Inter', 'Juventus', 'Lazio', 'Lecce', 'Milan', 'Monza',
      'Napoli', 'Roma', 'Salernitana', 'Sassuolo', 'Torino', 'Udinese',
      // Serie B
      'Ascoli', 'Bari', 'Brescia', 'Catanzaro', 'Cittadella', 'Como', 'Cosenza',
      'Cremonese', 'Feralpisalò', 'Lecco', 'Modena', 'Palermo', 'Parma', 'Pisa',
      'Reggiana', 'Sampdoria', 'Spezia', 'Südtirol', 'Ternana', 'Venezia',
    ],
  },
  {
    country: 'Francia',
    region: 'Europa',
    teams: [
      // Ligue 1
      'AS Monaco', 'Clermont Foot', 'Le Havre', 'Lorient', 'Lille', 'Metz', 'Montpellier',
      'Nice', 'Olympique de Marseille', 'Nantes', 'Olympique Lyonnais',
      'Paris Saint-Germain', 'Lens', 'Strasbourg', 'Brest', 'Reims', 'Rennes', 'Toulouse',
      // Ligue 2
      'AC Ajaccio', 'Amiens', 'Angers', 'Annecy', 'Auxerre', 'Saint-Étienne',
      'Concarneau', 'Dunkerque', 'Guingamp', 'Bordeaux', 'Grenoble', 'Laval', 'Paris FC',
      'Pau FC', 'Rodez', 'Bastia', 'Caen', 'Quevilly-Rouen', 'Troyes', 'Valenciennes',
    ],
  },
  {
    country: 'Países Bajos',
    region: 'Europa',
    teams: [
      'Ajax', 'Almere City', 'AZ Alkmaar', 'Excelsior', 'FC Twente', 'FC Utrecht',
      'FC Volendam', 'Feyenoord', 'Fortuna Sittard', 'Go Ahead Eagles',
      'Heracles Almelo', 'NEC Nijmegen', 'PEC Zwolle', 'PSV Eindhoven', 'RKC Waalwijk',
      'SC Heerenveen', 'Sparta Rotterdam', 'Vitesse',
    ],
  },
  {
    country: 'Portugal',
    region: 'Europa',
    teams: [
      'Arouca', 'Boavista', 'Casa Pia', 'Chaves', 'Estrela Amadora', 'Estoril',
      'Famalicão', 'Farense', 'FC Porto', 'Gil Vicente', 'Moreirense', 'Portimonense',
      'Rio Ave', 'Benfica', 'Sporting CP', 'Sporting Braga', 'Vitória de Guimarães',
      'Vizela',
    ],
  },
  {
    country: 'Bélgica',
    region: 'Europa',
    teams: [
      'Cercle Brugge', 'Charleroi', 'Club Brugge', 'Eupen', 'Genk', 'Gent', 'Kortrijk',
      'Leuven', 'Mechelen', 'Royal Antwerp', 'Molenbeek', 'Anderlecht', 'Sint-Truiden',
      'Standard Liège', 'Union Saint-Gilloise', 'Westerlo',
    ],
  },
  {
    country: 'Austria',
    region: 'Europa',
    teams: [
      'Austria Klagenfurt', 'Austria Lustenau', 'Blau-Weiß Linz', 'RB Salzburg',
      'Austria Wien', 'LASK', 'SCR Altach', 'Rapid Wien', 'Sturm Graz', 'TSV Hartberg',
      'Wolfsberger AC', 'WSG Tirol',
    ],
  },
  {
    country: 'Dinamarca',
    region: 'Europa',
    teams: [
      'Aarhus GF', 'Brøndby IF', 'Hvidovre IF', 'FC København', 'Lyngby',
      'FC Midtjylland', 'FC Nordsjælland', 'Odense BK', 'Randers FC', 'Silkeborg IF',
      'Vejle Boldklub', 'Viborg FF',
    ],
  },
  {
    country: 'Noruega',
    region: 'Europa',
    teams: [
      'Aalesund', 'Bodø/Glimt', 'Brann', 'HamKam', 'Haugesund', 'Lillestrøm', 'Molde',
      'Odds BK', 'Rosenborg', 'Sandefjord', 'Sarpsborg 08', 'Stabæk', 'Strømsgodset',
      'Tromsø', 'Vålerenga', 'Viking',
    ],
  },
  {
    country: 'Suecia',
    region: 'Europa',
    teams: [
      'AIK', 'BK Häcken', 'Degerfors IF', 'Djurgårdens IF', 'Halmstads BK',
      'Hammarby IF', 'IF Brommapojkarna', 'IF Elfsborg', 'IFK Göteborg',
      'IFK Norrköping', 'IFK Värnamo', 'IK Sirius', 'Kalmar FF', 'Malmö FF',
      'Mjällby AIF', 'Varbergs BoIS',
    ],
  },
  {
    country: 'Polonia',
    region: 'Europa',
    teams: [
      'Cracovia', 'Górnik Zabrze', 'Jagiellonia Białystok', 'Korona Kielce',
      'Lech Poznań', 'Legia Warszawa', 'ŁKS Łódź', 'Stal Mielec', 'Piast Gliwice',
      'Pogoń Szczecin', 'Puszcza Niepołomice', 'Radomiak Radom', 'Raków Częstochowa',
      'Ruch Chorzów', 'Śląsk Wrocław', 'Warta Poznań', 'Widzew Łódź', 'Zagłębie Lubin',
    ],
  },
  {
    country: 'Rumania',
    region: 'Europa',
    teams: [
      'Botoșani', 'CFR Cluj', 'Dinamo București', 'Farul Constanța', 'FCSB',
      'FCU Craiova', 'Hermannstadt', 'Oțelul Galați', 'Petrolul', 'Politehnica Iași',
      'Rapid București', 'Sepsi', 'Universitatea Cluj', 'Universitatea Craiova',
      'UTA Arad', 'Voluntari',
    ],
  },
  {
    country: 'Turquía',
    region: 'Europa',
    teams: [
      'Adana Demirspor', 'Alanyaspor', 'Ankaragücü', 'Antalyaspor', 'Beşiktaş',
      'Fatih Karagümrük', 'Fenerbahçe', 'Galatasaray', 'Gaziantep FK', 'Hatayspor',
      'İstanbul Başakşehir', 'İstanbulspor', 'Kasımpaşa', 'Kayserispor', 'Konyaspor',
      'Pendikspor', 'Çaykur Rizespor', 'Samsunspor', 'Sivasspor', 'Trabzonspor',
    ],
  },
  {
    country: 'Escocia',
    region: 'Europa',
    teams: [
      'Aberdeen', 'Celtic', 'Dundee', 'Heart of Midlothian', 'Hibernian', 'Kilmarnock',
      'Livingston', 'Motherwell', 'Rangers', 'Ross County', 'St. Johnstone', 'St. Mirren',
    ],
  },
  {
    country: 'Irlanda',
    region: 'Europa',
    teams: [
      'Bohemians', 'Cork City', 'Derry City', 'Drogheda United', 'Dundalk',
      'Shamrock Rovers', 'Sligo Rovers', 'Shelbourne', "St. Patrick's Athletic", 'UCD',
    ],
  },
  {
    country: 'Suiza',
    region: 'Europa',
    teams: [
      'BSC Young Boys', 'FC Basel', 'FC Lausanne-Sport', 'FC Lugano', 'FC Luzern',
      'FC St. Gallen', 'FC Zürich', 'Grasshopper', 'Lausanne Ouchy', 'Servette',
      'Winterthur', 'Yverdon-Sport',
    ],
  },
  {
    country: 'Grecia',
    region: 'Resto del mundo',
    teams: ['AEK Athens', 'Panathinaikos', 'PAOK'],
  },
  {
    country: 'República Checa',
    region: 'Resto del mundo',
    teams: ['Slavia Praha', 'Sparta Praha', 'Viktoria Plzeň'],
  },
  {
    country: 'Croacia',
    region: 'Resto del mundo',
    teams: ['Dinamo Zagreb', 'Hajduk Split'],
  },
  {
    country: 'Finlandia',
    region: 'Resto del mundo',
    teams: ['HJK Helsinki'],
  },
  {
    country: 'Chipre',
    region: 'Resto del mundo',
    teams: ['APOEL FC'],
  },
  {
    country: 'Ucrania',
    region: 'Resto del mundo',
    teams: ['Dynamo Kyiv', 'Shakhtar Donetsk'],
  },
  {
    country: 'Hungría',
    region: 'Resto del mundo',
    teams: ['Ferencvárosi TC'],
  },
  {
    country: 'Emiratos Árabes Unidos',
    region: 'Resto del mundo',
    teams: ['Al Ain FC'],
  },

  // ================= ASIA Y OCEANÍA =================
  {
    country: 'Australia y Nueva Zelanda',
    region: 'Asia y Oceanía',
    teams: [
      'Adelaide United', 'Brisbane Roar', 'Central Coast Mariners', 'Macarthur FC',
      'Melbourne City', 'Melbourne Victory', 'Newcastle Jets', 'Perth Glory', 'Sydney FC',
      'Wellington Phoenix', 'Western Sydney Wanderers', 'Western United',
    ],
  },
  {
    country: 'Arabia Saudita',
    region: 'Asia y Oceanía',
    teams: [
      'Abha', 'Al Ahli', 'Al-Fateh', 'Al Fayha', 'Al Hazem', 'Al Hilal', 'Al Ittihad',
      'Al Khaleej', 'Al Nassr', 'Al-Okhdood', 'Al Raed', 'Al Riyadh', 'Al Shabab',
      'Al Taawoun', 'Al Tai', 'Al Wehda', 'Damac', 'Ettifaq',
    ],
  },
  {
    country: 'Corea del Sur',
    region: 'Asia y Oceanía',
    teams: [
      'Daegu FC', 'Daejeon Hana Citizen', 'FC Seoul', 'Gangwon FC', 'Gwangju FC',
      'Incheon United', 'Jeonbuk Hyundai Motors', 'Jeju United', 'Pohang Steelers',
      'Suwon FC', 'Suwon Samsung Bluewings', 'Ulsan Hyundai',
    ],
  },
  {
    country: 'India',
    region: 'Asia y Oceanía',
    teams: [
      'ATK Mohun Bagan', 'Bengaluru', 'Chennaiyin', 'East Bengal', 'FC Goa', 'Hyderabad',
      'Jamshedpur', 'Kerala Blasters', 'Mumbai City', 'NorthEast United', 'Odisha',
      'RoundGlass Punjab',
    ],
  },
  {
    country: 'China',
    region: 'Asia y Oceanía',
    teams: [
      'Beijing Guoan', 'Cangzhou Mighty Lions', 'Changchun Yatai', 'Chengdu Rongcheng',
      'Dalian Pro', 'Henan', 'Meizhou Hakka', 'Nantong Zhiyun', 'Qingdao Hainiu',
      'Shandong Taishan', 'Shanghai Shenhua', 'Shanghai Port', 'Shenzhen FC',
      'Tianjin Jinmen Tiger', 'Wuhan Three Towns', 'Zhejiang',
    ],
  },
];

const INTERNATIONAL_KEYWORDS = [
  'champions',
  'europa league',
  'conference',
  'libertadores',
  'sudamericana',
  'recopa',
  'supercopa de europa',
  'uefa super cup',
  'mundial',
  'intercontinental',
  'amistoso',
  'internacional',
  'leagues cup',
  'concacaf',
];

export function isInternationalCompetition(competitionName: string): boolean {
  const lower = competitionName.toLowerCase();
  return INTERNATIONAL_KEYWORDS.some((kw) => lower.includes(kw));
}

export function normalizeCountryName(country?: string): string {
  if (!country) return '';
  const lower = country.trim().toLowerCase();
  if (lower === 'estados unidos' || lower === 'canadá' || lower === 'canada' || lower === 'usa') {
    return 'Estados Unidos y Canadá';
  }
  if (lower === 'australia' || lower === 'nueva zelanda' || lower === 'new zealand') {
    return 'Australia y Nueva Zelanda';
  }
  if (lower === 'holanda') return 'Países Bajos';
  if (lower === 'reino unido' || lower === 'england') return 'Inglaterra';
  if (lower === 'spain') return 'España';
  if (lower === 'germany') return 'Alemania';
  if (lower === 'italy') return 'Italia';
  if (lower === 'france') return 'Francia';
  return country.trim();
}