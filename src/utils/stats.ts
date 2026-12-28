import type { Career, MatchRecord } from '../types/career';

export interface RivalStat {
  opponent: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  myGoals: number;
  myAssists: number;
  avgRating: number;
}

export interface SeasonStat {
  season: string;
  club: string;
  played: number;
  goals: number;
  assists: number;
  ga: number;
  goalsPerMatch: number;
  assistsPerMatch: number;
  yellowCards: number;
  redCards: number;
  wins: number;
  draws: number;
  losses: number;
  avgRating: number;
  trophies: number;
}

export interface TournamentStat {
  competition: string;
  played: number;
  goals: number;
  assists: number;
  ga: number;
  wins: number;
  draws: number;
  losses: number;
  avgRating: number;
  trophies: number;
}

export function computeRivalStats(matches: MatchRecord[]): RivalStat[] {
  const map = new Map<string, RivalStat & { ratingSum: number }>();

  for (const m of matches) {
    const key = m.opponent.trim();
    const cur = map.get(key) ?? {
      opponent: key,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      myGoals: 0,
      myAssists: 0,
      avgRating: 0,
      ratingSum: 0,
    };

    cur.played += 1;
    if (m.result === 'Victoria') cur.wins += 1;
    if (m.result === 'Empate') cur.draws += 1;
    if (m.result === 'Derrota') cur.losses += 1;
    cur.goalsFor += m.teamGoals;
    cur.goalsAgainst += m.opponentGoals;
    cur.myGoals += m.goals;
    cur.myAssists += m.assists;
    cur.ratingSum += m.rating;
    cur.avgRating = Number((cur.ratingSum / cur.played).toFixed(2));

    map.set(key, cur);
  }

  return Array.from(map.values()).sort((a, b) => b.played - a.played);
}

export function computeSeasonStats(career: Career): SeasonStat[] {
  const map = new Map<string, SeasonStat & { ratingSum: number }>();

  for (const m of career.matches) {
    const key = `${m.season}__${m.club}`;
    const cur = map.get(key) ?? {
      season: m.season,
      club: m.club,
      played: 0,
      goals: 0,
      assists: 0,
      ga: 0,
      goalsPerMatch: 0,
      assistsPerMatch: 0,
      yellowCards: 0,
      redCards: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      avgRating: 0,
      trophies: 0,
      ratingSum: 0,
    };

    cur.played += 1;
    cur.goals += m.goals;
    cur.assists += m.assists;
    cur.ga = cur.goals + cur.assists;
    cur.yellowCards += m.yellowCards;
    cur.redCards += m.redCards;
    if (m.result === 'Victoria') cur.wins += 1;
    if (m.result === 'Empate') cur.draws += 1;
    if (m.result === 'Derrota') cur.losses += 1;
    cur.ratingSum += m.rating;
    cur.avgRating = Number((cur.ratingSum / cur.played).toFixed(2));
    cur.goalsPerMatch = Number((cur.goals / cur.played).toFixed(2));
    cur.assistsPerMatch = Number((cur.assists / cur.played).toFixed(2));

    map.set(key, cur);
  }

  for (const t of career.trophies) {
    const key = `${t.season}__${t.club}`;
    const cur = map.get(key);
    if (cur) cur.trophies += 1;
  }

  return Array.from(map.values()).sort((a, b) => a.season.localeCompare(b.season));
}

export function computeTournamentStats(career: Career): TournamentStat[] {
  const map = new Map<string, TournamentStat & { ratingSum: number }>();

  for (const m of career.matches) {
    const key = m.competition;
    const cur = map.get(key) ?? {
      competition: key,
      played: 0,
      goals: 0,
      assists: 0,
      ga: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      avgRating: 0,
      trophies: 0,
      ratingSum: 0,
    };

    cur.played += 1;
    cur.goals += m.goals;
    cur.assists += m.assists;
    cur.ga = cur.goals + cur.assists;
    if (m.result === 'Victoria') cur.wins += 1;
    if (m.result === 'Empate') cur.draws += 1;
    if (m.result === 'Derrota') cur.losses += 1;
    cur.ratingSum += m.rating;
    cur.avgRating = Number((cur.ratingSum / cur.played).toFixed(2));

    map.set(key, cur);
  }

  for (const t of career.trophies) {
    const cur = map.get(t.title);
    if (cur) cur.trophies += 1;
  }

  return Array.from(map.values()).sort((a, b) => b.played - a.played);
}