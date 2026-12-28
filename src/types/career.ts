export type MatchVenue = 'Local' | 'Visitante' | 'Neutral';
export type MatchResult = 'Victoria' | 'Empate' | 'Derrota';

export interface PlayerProfile {
  name: string;
  nationality: string;
  position: string;
  preferredFoot: 'Derecha' | 'Izquierda' | 'Ambas';
  number: number;
  currentClub: string;
  currentLeagueId: string;
}

export interface ClubStint {
  id: string;
  club: string;
  country: string;
  leagueId: string;
  leagueName: string;
  startSeason: string;
  endSeason?: string;
  competitions: string[]; // Se llenan automáticamente según la liga
  overallIn?: number;
  overallOut?: number;
  valueIn?: string;
  valueOut?: string;
  wage?: string;
  transferFee?: string;
  exitReason?: string;
  notes?: string;
}

export interface MatchRecord {
  id: string;
  season: string;
  club: string;
  opponent: string;
  competition: string;
  venue: MatchVenue;
  date: string;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  teamGoals: number;
  opponentGoals: number;
  result: MatchResult;
  rating: number;
  mvp: boolean;
}

export interface TrophyRecord {
  id: string;
  title: string;
  season: string;
  club: string;
  type: 'Liga' | 'Copa Nacional' | 'Supercopa' | 'Internacional' | 'Otro';
  playedFinal: boolean;
  finalScore?: string;
  finalGoals?: number;
  finalAssists?: number;
  finalRating?: number;
}

export interface AwardRecord {
  id: string;
  name: string;
  season: string;
  club: string;
  competition: string;
}

export interface FinalRecord {
  id: string;
  cup: string;
  season: string;
  club: string;
  opponent: string;
  finalScore: string;
  goals: number;
  assists: number;
  shots: number;
  passes: number;
  dribbles: number;
  tackles: number;
  won: boolean;
}

export interface Career {
  id: string;
  title: string; // Ej: "Carrera MCO - Roma" o "Modo Carrera Colo-Colo"
  createdAt: string;
  profile: PlayerProfile;
  clubStints: ClubStint[];
  matches: MatchRecord[];
  trophies: TrophyRecord[];
  awards: AwardRecord[];
  finals: FinalRecord[];
}
export interface ClubStint {
  id: string;
  club: string;
  country: string;
  leagueId: string;
  leagueName: string;
  startSeason: string;
  endSeason?: string;
  competitions: string[];
  ovr?: number;
  marketValue?: string;
  salary?: string;
}