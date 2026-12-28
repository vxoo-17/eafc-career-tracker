import type { Career } from '../types/career';
import { getCompetitionsForLeague, LEAGUE_PRESETS } from '../data/leagues';

const STORAGE_KEY = 'eafc_career_tracker_db_v1';

export function loadCareers(): Career[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Career[]) : [];
  } catch {
    return [];
  }
}

export function saveCareers(careers: Career[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(careers));
}

export function createCareer(params: {
  title: string;
  name: string;
  nationality: string;
  position: string;
  preferredFoot: 'Derecha' | 'Izquierda' | 'Ambas';
  number: number;
  club: string;
  leagueId: string;
  season: string;
  customLeagueName?: string;
}): Career {
  const preset = LEAGUE_PRESETS.find((l) => l.id === params.leagueId);
  const competitions = getCompetitionsForLeague(params.leagueId, true);

  return {
    id: crypto.randomUUID(),
    title: params.title || `${params.name} - ${params.club}`,
    createdAt: new Date().toISOString(),
    profile: {
      name: params.name,
      nationality: params.nationality,
      position: params.position,
      preferredFoot: params.preferredFoot,
      number: params.number,
      currentClub: params.club,
      currentLeagueId: params.leagueId,
    },
    clubStints: [
      {
        id: crypto.randomUUID(),
        club: params.club,
        country: preset?.country ?? 'Otro',
        leagueId: params.leagueId,
        leagueName: params.customLeagueName || preset?.name || 'Liga',
        startSeason: params.season,
        competitions,
      },
    ],
    matches: [],
    trophies: [],
    awards: [],
    finals: [],
  };
}

export function exportCareersToJSON(careers: Career[]): void {
  const blob = new Blob([JSON.stringify(careers, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `eafc-carreras-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importCareersFromJSON(file: File): Promise<Career[]> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed)) {
    throw new Error('El archivo JSON no tiene un formato válido.');
  }
  return parsed as Career[];
}