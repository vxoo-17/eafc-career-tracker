export interface LeaguePreset {
  id: string;
  name: string;
  country: string;
  confederation: 'UEFA' | 'CONMEBOL' | 'OTRA';
  domestic: string[];
  continental: string[];
}

export const LEAGUE_PRESETS: LeaguePreset[] = [
  {
    id: 'serie-a',
    name: 'Serie A',
    country: 'Italia',
    confederation: 'UEFA',
    domestic: ['Serie A', 'Coppa Italia', 'Supercoppa Italiana'],
    continental: ['Champions League', 'Europa League', 'Conference League'],
  },
  {
    id: 'laliga',
    name: 'LaLiga',
    country: 'España',
    confederation: 'UEFA',
    domestic: ['LaLiga', 'Copa del Rey', 'Supercopa de España'],
    continental: ['Champions League', 'Europa League', 'Conference League'],
  },
  {
    id: 'premier-league',
    name: 'Premier League',
    country: 'Inglaterra',
    confederation: 'UEFA',
    domestic: ['Premier League', 'FA Cup', 'Carabao Cup', 'Community Shield'],
    continental: ['Champions League', 'Europa League', 'Conference League'],
  },
  {
    id: 'bundesliga',
    name: 'Bundesliga',
    country: 'Alemania',
    confederation: 'UEFA',
    domestic: ['Bundesliga', 'DFB-Pokal', 'DFL-Supercup'],
    continental: ['Champions League', 'Europa League', 'Conference League'],
  },
  {
    id: 'ligue-1',
    name: 'Ligue 1',
    country: 'Francia',
    confederation: 'UEFA',
    domestic: ['Ligue 1', 'Coupe de France', 'Trophée des Champions'],
    continental: ['Champions League', 'Europa League', 'Conference League'],
  },
  {
    id: 'liga-argentina',
    name: 'Liga Profesional',
    country: 'Argentina',
    confederation: 'CONMEBOL',
    domestic: ['Liga Profesional', 'Copa de la Liga', 'Copa Argentina', 'Trofeo de Campeones'],
    continental: ['Copa Libertadores', 'Copa Sudamericana', 'Recopa Sudamericana'],
  },
  {
    id: 'primera-chile',
    name: 'Campeonato Nacional',
    country: 'Chile',
    confederation: 'CONMEBOL',
    domestic: ['Primera División', 'Copa Chile', 'Supercopa de Chile'],
    continental: ['Copa Libertadores', 'Copa Sudamericana', 'Recopa Sudamericana'],
  },
  {
    id: 'brasileirao',
    name: 'Brasileirão',
    country: 'Brasil',
    confederation: 'CONMEBOL',
    domestic: ['Brasileirão Serie A', 'Copa do Brasil', 'Supercopa do Brasil'],
    continental: ['Copa Libertadores', 'Copa Sudamericana', 'Recopa Sudamericana'],
  },
  {
    id: 'custom',
    name: 'Liga Personalizada',
    country: 'Otro',
    confederation: 'OTRA',
    domestic: ['Liga'],
    continental: [],
  },
];

export function getCompetitionsForLeague(
  leagueId: string,
  includeContinental = true
): string[] {
  const preset = LEAGUE_PRESETS.find((l) => l.id === leagueId);
  if (!preset) return ['Amistoso'];
  const list = [
    ...preset.domestic,
    ...(includeContinental ? preset.continental : []),
    'Amistoso',
  ];
  return Array.from(new Set(list));
}