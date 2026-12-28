import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TEAMS, type GameEdition, type Region, type TeamEntry } from './data/teams';

type Venue = 'Local' | 'Visita' | 'Neutral';
type CareerMode = 'Entrenador' | 'Jugador';
type DashboardTab = 'overview' | 'matches' | 'log' | 'trophies' | 'squad' | 'records';
type TrophyKind = 'Liga' | 'Copa Nacional' | 'Continental' | 'Supercopa' | 'Mundial';

interface MatchRecord {
  id: string;
  date: string;
  season: string;
  club?: string;
  competition: string;
  opponent: string;
  venue: Venue;
  teamGoals: number;
  opponentGoals: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  rating: number;
}

interface TrophyRecord {
  id: string;
  season: string;
  competition: string;
  kind: TrophyKind;
  club: string;
  note?: string;
}

interface AwardRecord {
  id: string;
  season: string;
  title: string;
  competition?: string;
  club: string;
  playerName?: string;
}

interface FinalRecord {
  id: string;
  season: string;
  competition: string;
  club: string;
  opponent: string;
  teamGoals: number;
  opponentGoals: number;
  won: boolean;
  note?: string;
}

interface ClubStint {
  id: string;
  club: string;
  leagueCountry: string;
  league?: string;
  fromSeason: string;
  toSeason: string;
  note?: string;
}

interface SquadContributor {
  id: string;
  name: string;
  season: string;
  club: string;
  goals: number;
  assists: number;
  isUser?: boolean;
}

interface CareerSave {
  id: string;
  name: string;
  edition: GameEdition;
  mode: CareerMode;
  club: string;
  leagueCountry: string;
  league?: string;
  startSeason: string;
  createdAt: string;
  updatedAt: string;
  matches: MatchRecord[];
  trophies?: TrophyRecord[];
  awards?: AwardRecord[];
  finals?: FinalRecord[];
  stints?: ClubStint[];
  contributors?: SquadContributor[];
}

interface StoragePayload {
  careers: CareerSave[];
  activeCareerId: string | null;
}

const STORAGE_KEY = 'eafc_career_tracker_nexus_v3';

const GAME_EDITIONS: { id: GameEdition; label: string }[] = [
  { id: 'FC24', label: 'EA FC 24' },
  { id: 'FC25', label: 'EA FC 25' },
  { id: 'FC26', label: 'EA FC 26' },
  { id: 'FC27', label: 'EA FC 27' },
];

const TROPHY_KINDS: TrophyKind[] = ['Liga', 'Copa Nacional', 'Continental', 'Supercopa', 'Mundial'];

const AWARD_PRESETS = [
  'Balón de Oro',
  'Bota de Oro',
  'MVP del torneo',
  'Guante de Oro',
  'Golden Boy',
  'Mejor jugador de la liga',
  'Entrenador del año',
];

const COUNTRY_REGION: Record<string, Region> = {
  Inglaterra: 'UEFA',
  España: 'UEFA',
  Italia: 'UEFA',
  Alemania: 'UEFA',
  Francia: 'UEFA',
  'Países Bajos': 'UEFA',
  Portugal: 'UEFA',
  Bélgica: 'UEFA',
  Austria: 'UEFA',
  Dinamarca: 'UEFA',
  Noruega: 'UEFA',
  Suecia: 'UEFA',
  Polonia: 'UEFA',
  Rumania: 'UEFA',
  Turquía: 'UEFA',
  Escocia: 'UEFA',
  Irlanda: 'UEFA',
  Suiza: 'UEFA',
  Argentina: 'CONMEBOL',
  CONMEBOL: 'CONMEBOL',
  'Estados Unidos y Canadá': 'OTHER',
  México: 'OTHER',
  'Arabia Saudita': 'OTHER',
  'Australia y Nueva Zelanda': 'OTHER',
  China: 'OTHER',
  India: 'OTHER',
  'Corea del Sur': 'OTHER',
};

const COUNTRIES = ['', ...Object.keys(COUNTRY_REGION).filter((c) => c !== 'CONMEBOL')];

function getRegionForCountry(country: string): Region {
  return COUNTRY_REGION[country] ?? 'OTHER';
}

function getCompetitionsForCareer(country: string): string[] {
  const region = getRegionForCountry(country);
  const domestic = country ? [`Liga de ${country}`, `Copa de ${country}`] : ['Liga Nacional', 'Copa Nacional'];
  if (region === 'UEFA') {
    return [
      ...domestic,
      'Champions League',
      'Europa League',
      'Conference League',
      'Supercopa de Europa',
      'Mundial de Clubes',
      'Amistoso / Internacional',
    ];
  }
  if (region === 'CONMEBOL') {
    return [
      ...domestic,
      'CONMEBOL Libertadores',
      'CONMEBOL Sudamericana',
      'Recopa Sudamericana',
      'Mundial de Clubes',
      'Amistoso / Internacional',
    ];
  }
  return [...domestic, 'Copa Continental', 'Mundial de Clubes', 'Amistoso / Internacional'];
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function matchResult(teamGoals: number, oppGoals: number): 'V' | 'E' | 'D' {
  if (teamGoals > oppGoals) return 'V';
  if (teamGoals === oppGoals) return 'E';
  return 'D';
}

function scrollToSection(id: string): void {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, 30);
}

function normalizeCareers(careers: CareerSave[]): CareerSave[] {
  return careers.map((c) => ({
    ...c,
    matches: Array.isArray(c.matches)
      ? c.matches.map((m) => ({ ...m, club: m.club || c.club }))
      : [],
    trophies: Array.isArray(c.trophies) ? c.trophies : [],
    awards: Array.isArray(c.awards) ? c.awards : [],
    finals: Array.isArray(c.finals) ? c.finals : [],
    stints:
      Array.isArray(c.stints) && c.stints.length > 0
        ? c.stints
        : [
            {
              id: `stint-init-${c.id}`,
              club: c.club,
              leagueCountry: c.leagueCountry,
              league: c.league,
              fromSeason: c.startSeason,
              toSeason: 'Actual',
            },
          ],
    contributors: Array.isArray(c.contributors) ? c.contributors : [],
  }));
}

function loadPayload(): StoragePayload {
  try {
    for (const key of [STORAGE_KEY, 'eafc_career_tracker_neon_v2']) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.careers)) {
        return { careers: normalizeCareers(parsed.careers), activeCareerId: null };
      }
    }
  } catch {
    // Ignorar storage corrupto
  }
  return { careers: [], activeCareerId: null };
}

function RadarChart({ values }: { values: [number, number, number, number, number, number] }) {
  const labels = ['GOL', 'ASI', 'DEF', 'RIT', 'NOT', 'G+A'];
  const cx = 135;
  const cy = 112;
  const maxR = 72;

  const points = values.map((v, i) => {
    const clamped = Math.max(0.18, Math.min(1, v));
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * clamped,
      y: cy + Math.sin(angle) * maxR * clamped,
      lx: cx + Math.cos(angle) * (maxR + 24),
      ly: cy + Math.sin(angle) * (maxR + 24),
      label: labels[i],
    };
  });

  const poly = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const outer = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return `${(cx + Math.cos(angle) * maxR).toFixed(1)},${(cy + Math.sin(angle) * maxR).toFixed(1)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 270 224" style={{ width: '100%', maxHeight: 230 }}>
      <defs>
        <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff3b42" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#ff7a45" stopOpacity="0.32" />
        </linearGradient>
      </defs>
      <polygon points={outer} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
      {points.map((_, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={cx + Math.cos((Math.PI * 2 * i) / 6 - Math.PI / 2) * maxR}
          y2={cy + Math.sin((Math.PI * 2 * i) / 6 - Math.PI / 2) * maxR}
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="1"
        />
      ))}
      <polygon points={poly} fill="url(#radarFill)" stroke="#ff3b42" strokeWidth="2.2" />
      {points.map((p) => (
        <text key={p.label} x={p.lx} y={p.ly + 4} textAnchor="middle" fill="#a1a1b2" fontSize="10" fontWeight="700">
          {p.label}
        </text>
      ))}
    </svg>
  );
}

function FormCurveChart({ matches }: { matches: MatchRecord[] }) {
  const recent = [...matches].slice(0, 12).reverse();
  if (recent.length < 2) {
    return (
      <div style={{ height: 190, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7e7e90', fontSize: 13 }}>
        Registra al menos 2 partidos para ver la curva de rendimiento.
      </div>
    );
  }

  const w = 520;
  const h = 190;
  const padX = 28;
  const padY = 24;
  const ratings = recent.map((m) => m.rating);
  const minR = Math.min(5, ...ratings);
  const maxR = Math.max(9.5, ...ratings);

  const coords = recent.map((m, idx) => {
    const x = padX + (idx / Math.max(1, recent.length - 1)) * (w - padX * 2);
    const ratio = (m.rating - minR) / Math.max(0.1, maxR - minR);
    const y = h - padY - ratio * (h - padY * 2);
    return { x, y, rating: m.rating, opp: m.opponent };
  });

  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padY} L ${coords[0].x.toFixed(1)} ${h - padY} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 195 }}>
      <defs>
        <linearGradient id="curveStroke" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CE1419" />
          <stop offset="100%" stopColor="#ff8a4c" />
        </linearGradient>
        <linearGradient id="curveArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff3b42" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ff3b42" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      {[0, 0.5, 1].map((t) => {
        const y = h - padY - t * (h - padY * 2);
        return <line key={t} x1={padX} y1={y} x2={w - padX} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />;
      })}
      <path d={areaD} fill="url(#curveArea)" />
      <path d={lineD} fill="none" stroke="url(#curveStroke)" strokeWidth="3" strokeLinecap="round" />
      {coords.map((c, i) => (
        <circle
          key={i}
          cx={c.x}
          cy={c.y}
          r={i === coords.length - 1 ? 5.5 : 3.5}
          fill={i === coords.length - 1 ? '#ff8a4c' : '#ff3b42'}
          stroke="#0d0d12"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export function App() {
  const [payload, setPayload] = useState<StoragePayload>(loadPayload);
  const [view, setView] = useState<'hub' | 'dashboard'>('hub');
  const [tab, setTab] = useState<DashboardTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal crear carrera
  const [showCreate, setShowCreate] = useState(false);
  const [careerName, setCareerName] = useState('');
  const [careerEdition, setCareerEdition] = useState<GameEdition>('FC27');
  const [careerMode, setCareerMode] = useState<CareerMode>('Entrenador');
  const [careerClub, setCareerClub] = useState('');
  const [careerCountry, setCareerCountry] = useState('Inglaterra');
  const [careerLeague, setCareerLeague] = useState('');
  const [careerSeason, setCareerSeason] = useState('2026/27');

  // Formulario partido (crear / editar)
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [date, setDate] = useState(todayISO());
  const [season, setSeason] = useState('2026/27');
  const [matchClub, setMatchClub] = useState('');
  const [competition, setCompetition] = useState('Liga de Inglaterra');
  const [opponent, setOpponent] = useState('');
  const [venue, setVenue] = useState<Venue>('Local');
  const [teamGoals, setTeamGoals] = useState(0);
  const [opponentGoals, setOpponentGoals] = useState(0);
  const [goals, setGoals] = useState(0);
  const [assists, setAssists] = useState(0);
  const [yellowCards, setYellowCards] = useState(0);
  const [redCards, setRedCards] = useState(0);
  const [rating, setRating] = useState(7.0);

  // Filtros globales en dashboard
  const [seasonFilter, setSeasonFilter] = useState('ALL');
  const [clubFilter, setClubFilter] = useState('ALL');

  // Formulario palmarés / títulos
  const [trophySeason, setTrophySeason] = useState('2026/27');
  const [trophyCompetition, setTrophyCompetition] = useState('Liga de Inglaterra');
  const [trophyKind, setTrophyKind] = useState<TrophyKind>('Liga');
  const [trophyNote, setTrophyNote] = useState('');

  // Formulario premios individuales
  const [awardSeason, setAwardSeason] = useState('2026/27');
  const [awardTitle, setAwardTitle] = useState('Balón de Oro');
  const [awardCompetition, setAwardCompetition] = useState('');
  const [awardPlayerName, setAwardPlayerName] = useState('');

  // Formulario finales
  const [finalSeason, setFinalSeason] = useState('2026/27');
  const [finalCompetition, setFinalCompetition] = useState('Champions League');
  const [finalOpponent, setFinalOpponent] = useState('');
  const [finalGF, setFinalGF] = useState(2);
  const [finalGC, setFinalGC] = useState(1);
  const [finalNote, setFinalNote] = useState('');

  // Formulario traspasos / historial de clubes
  const [stintClub, setStintClub] = useState('');
  const [stintCountry, setStintCountry] = useState('España');
  const [stintLeague, setStintLeague] = useState('');
  const [stintFrom, setStintFrom] = useState('2027/28');
  const [stintTo, setStintTo] = useState('Actual');
  const [stintNote, setStintNote] = useState('');

  // Formulario goleadores / asistidores (compañeros / plantilla)
  const [contribName, setContribName] = useState('');
  const [contribSeason, setContribSeason] = useState('2026/27');
  const [contribGoals, setContribGoals] = useState(0);
  const [contribAssists, setContribAssists] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const leaguesForCreate = useMemo(() => {
    const set = new Set<string>();
    for (const t of TEAMS) {
      if (!t.editions.includes(careerEdition)) continue;
      if (careerCountry && t.country !== careerCountry) continue;
      set.add(t.league);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [careerEdition, careerCountry]);

  const clubsForCreate: TeamEntry[] = useMemo(() => {
    return TEAMS.filter((t) => {
      const okEdition = t.editions.includes(careerEdition);
      const okCountry = !careerCountry || t.country === careerCountry;
      const okLeague = !careerLeague || t.league === careerLeague;
      return okEdition && okCountry && okLeague;
    });
  }, [careerEdition, careerCountry, careerLeague]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignorar error de cuota
    }
  }, [payload]);

  const activeCareer = useMemo(
    () => payload.careers.find((c) => c.id === payload.activeCareerId) ?? null,
    [payload]
  );

  const stints = useMemo(() => activeCareer?.stints ?? [], [activeCareer]);
  const trophies = useMemo(() => activeCareer?.trophies ?? [], [activeCareer]);
  const awards = useMemo(() => activeCareer?.awards ?? [], [activeCareer]);
  const finals = useMemo(() => activeCareer?.finals ?? [], [activeCareer]);
  const contributors = useMemo(() => activeCareer?.contributors ?? [], [activeCareer]);

  const knownClubs = useMemo(() => {
    if (!activeCareer) return [];
    const set = new Set<string>([activeCareer.club]);
    stints.forEach((s) => set.add(s.club));
    activeCareer.matches.forEach((m) => m.club && set.add(m.club));
    trophies.forEach((t) => set.add(t.club));
    return Array.from(set);
  }, [activeCareer, stints, trophies]);

  const availableCompetitions = useMemo(
    () => getCompetitionsForCareer(activeCareer?.leagueCountry ?? ''),
    [activeCareer?.leagueCountry]
  );

  const opponentsForMatch: TeamEntry[] = useMemo(() => {
    if (!activeCareer) return [];
    const editionPool = TEAMS.filter((t) => t.editions.includes(activeCareer.edition));
    const currentClub = matchClub || activeCareer.club;
    const country = activeCareer.leagueCountry;
    const region = getRegionForCountry(country);

    const isCup = competition.startsWith('Copa ') || competition === 'Copa Nacional';
    const isLeague = competition.startsWith('Liga ') || competition === 'Liga Nacional';

    let pool = editionPool;
    if (isCup && country) {
      pool = editionPool.filter((t) => t.country === country);
    } else if (isLeague && country) {
      pool = editionPool.filter(
        (t) => t.country === country && (!activeCareer.league || t.league === activeCareer.league)
      );
    } else if (competition === 'CONMEBOL Libertadores') {
      pool = editionPool.filter(
        (t) => t.region === 'CONMEBOL' && (t.international === 'LIBERTADORES' || t.international === 'BOTH')
      );
    } else if (competition === 'CONMEBOL Sudamericana') {
      pool = editionPool.filter(
        (t) => t.region === 'CONMEBOL' && (t.international === 'SUDAMERICANA' || t.international === 'BOTH')
      );
    } else if (
      competition === 'Champions League' ||
      competition === 'Europa League' ||
      competition === 'Conference League' ||
      competition === 'Supercopa de Europa'
    ) {
      pool = editionPool.filter((t) => t.region === 'UEFA');
    } else if (competition === 'Recopa Sudamericana') {
      pool = editionPool.filter((t) => t.region === 'CONMEBOL');
    } else if (region === 'OTHER' && competition === 'Copa Continental') {
      pool = editionPool.filter((t) => t.region === 'OTHER');
    }

    return pool.filter((t) => t.name !== currentClub);
  }, [activeCareer, competition, matchClub]);

  const resetMatchForm = (defaultSeason?: string, defaultClub?: string) => {
    setEditingMatchId(null);
    setDate(todayISO());
    if (defaultSeason) setSeason(defaultSeason);
    if (defaultClub) setMatchClub(defaultClub);
    setOpponent('');
    setVenue('Local');
    setTeamGoals(0);
    setOpponentGoals(0);
    setGoals(0);
    setAssists(0);
    setYellowCards(0);
    setRedCards(0);
    setRating(7.0);
  };

  const openCareer = (id: string) => {
    const c = payload.careers.find((item) => item.id === id);
    const comps = getCompetitionsForCareer(c?.leagueCountry ?? '');
    setPayload((prev) => ({ ...prev, activeCareerId: id }));
    setSeason(c?.startSeason || '2026/27');
    setCompetition(comps[0] || 'Liga Nacional');
    setTrophySeason(c?.startSeason || '2026/27');
    setTrophyCompetition(comps[0] || 'Liga Nacional');
    setAwardSeason(c?.startSeason || '2026/27');
    setFinalSeason(c?.startSeason || '2026/27');
    setFinalCompetition(comps[1] || comps[0] || 'Copa Nacional');
    setContribSeason(c?.startSeason || '2026/27');
    resetMatchForm(c?.startSeason || '2026/27', c?.club || '');
    setSeasonFilter('ALL');
    setClubFilter('ALL');
    setTab('overview');
    setView('dashboard');
  };

  const handleCreateCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerClub.trim()) return;
    const id = `career-${Date.now()}`;
    const selectedTeam = clubsForCreate.find((t) => t.name === careerClub.trim());
    const startSeason = careerSeason.trim() || '2026/27';
    const created: CareerSave = {
      id,
      name: careerName.trim() || `${careerClub.trim()} · ${careerEdition.replace('FC', 'FC ')}`,
      edition: careerEdition,
      mode: careerMode,
      club: careerClub.trim(),
      leagueCountry: careerCountry,
      league: careerLeague || selectedTeam?.league || undefined,
      startSeason,
      createdAt: todayISO(),
      updatedAt: todayISO(),
      matches: [],
      trophies: [],
      awards: [],
      finals: [],
      stints: [
        {
          id: `stint-${Date.now()}`,
          club: careerClub.trim(),
          leagueCountry: careerCountry,
          league: careerLeague || selectedTeam?.league,
          fromSeason: startSeason,
          toSeason: 'Actual',
        },
      ],
      contributors: [],
    };
    const comps = getCompetitionsForCareer(created.leagueCountry);
    setPayload((prev) => ({
      careers: [created, ...prev.careers],
      activeCareerId: created.id,
    }));
    setSeason(startSeason);
    setCompetition(comps[0] || 'Liga Nacional');
    setTrophySeason(startSeason);
    setTrophyCompetition(comps[0] || 'Liga Nacional');
    setAwardSeason(startSeason);
    setFinalSeason(startSeason);
    setFinalCompetition(comps[1] || comps[0] || 'Copa Nacional');
    setContribSeason(startSeason);
    resetMatchForm(startSeason, created.club);
    setSeasonFilter('ALL');
    setClubFilter('ALL');
    setShowCreate(false);
    setCareerName('');
    setCareerClub('');
    setCareerLeague('');
    setTab('overview');
    setView('dashboard');
  };

  const handleDeleteCareer = (id: string) => {
    setPayload((prev) => ({
      careers: prev.careers.filter((c) => c.id !== id),
      activeCareerId: prev.activeCareerId === id ? null : prev.activeCareerId,
    }));
  };

  const handleStartEditMatch = (m: MatchRecord) => {
    setEditingMatchId(m.id);
    setDate(m.date);
    setSeason(m.season);
    setMatchClub(m.club || activeCareer?.club || '');
    setCompetition(m.competition);
    setOpponent(m.opponent);
    setVenue(m.venue);
    setTeamGoals(m.teamGoals);
    setOpponentGoals(m.opponentGoals);
    setGoals(m.goals);
    setAssists(m.assists);
    setYellowCards(m.yellowCards);
    setRedCards(m.redCards);
    setRating(m.rating);
    setTab('log');
    scrollToSection('nexus-log');
  };

  const handleAddOrUpdateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !opponent.trim()) return;
    const chosenClub = matchClub || activeCareer.club;
    const matchData: MatchRecord = {
      id: editingMatchId ?? `m-${Date.now()}`,
      date,
      season: season.trim() || activeCareer.startSeason,
      club: chosenClub,
      competition,
      opponent: opponent.trim(),
      venue,
      teamGoals: Math.max(0, Number(teamGoals) || 0),
      opponentGoals: Math.max(0, Number(opponentGoals) || 0),
      goals: Math.max(0, Number(goals) || 0),
      assists: Math.max(0, Number(assists) || 0),
      yellowCards: Math.max(0, Number(yellowCards) || 0),
      redCards: Math.max(0, Number(redCards) || 0),
      rating: Math.min(10, Math.max(1, Number(rating) || 7.0)),
    };

    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) => {
        if (c.id !== activeCareer.id) return c;
        const nextMatches = editingMatchId
          ? c.matches.map((m) => (m.id === editingMatchId ? matchData : m))
          : [matchData, ...c.matches];
        return { ...c, updatedAt: todayISO(), matches: nextMatches };
      }),
    }));

    resetMatchForm(activeCareer.startSeason, activeCareer.club);
    setTab('matches');
  };

  const handleDeleteMatch = (matchId: string) => {
    if (!activeCareer) return;
    if (editingMatchId === matchId) resetMatchForm(activeCareer.startSeason, activeCareer.club);
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), matches: c.matches.filter((m) => m.id !== matchId) }
          : c
      ),
    }));
  };

  const handleAddTrophy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !trophyCompetition.trim()) return;
    const targetClub = clubFilter !== 'ALL' ? clubFilter : activeCareer.club;
    const t: TrophyRecord = {
      id: `tr-${Date.now()}`,
      season: trophySeason.trim() || activeCareer.startSeason,
      competition: trophyCompetition.trim(),
      kind: trophyKind,
      club: targetClub,
      note: trophyNote.trim() || undefined,
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), trophies: [t, ...(c.trophies ?? [])] }
          : c
      ),
    }));
    setTrophyNote('');
  };

  const handleDeleteTrophy = (trophyId: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), trophies: (c.trophies ?? []).filter((t) => t.id !== trophyId) }
          : c
      ),
    }));
  };

  const handleAddAward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !awardTitle.trim()) return;
    const a: AwardRecord = {
      id: `aw-${Date.now()}`,
      season: awardSeason.trim() || activeCareer.startSeason,
      title: awardTitle.trim(),
      competition: awardCompetition.trim() || undefined,
      club: clubFilter !== 'ALL' ? clubFilter : activeCareer.club,
      playerName: awardPlayerName.trim() || undefined,
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id ? { ...c, updatedAt: todayISO(), awards: [a, ...(c.awards ?? [])] } : c
      ),
    }));
    setAwardCompetition('');
    setAwardPlayerName('');
  };

  const handleDeleteAward = (id: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), awards: (c.awards ?? []).filter((a) => a.id !== id) }
          : c
      ),
    }));
  };

  const handleAddFinal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !finalOpponent.trim()) return;
    const gf = Math.max(0, Number(finalGF) || 0);
    const gc = Math.max(0, Number(finalGC) || 0);
    const f: FinalRecord = {
      id: `fn-${Date.now()}`,
      season: finalSeason.trim() || activeCareer.startSeason,
      competition: finalCompetition.trim() || 'Final',
      club: clubFilter !== 'ALL' ? clubFilter : activeCareer.club,
      opponent: finalOpponent.trim(),
      teamGoals: gf,
      opponentGoals: gc,
      won: gf >= gc,
      note: finalNote.trim() || undefined,
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id ? { ...c, updatedAt: todayISO(), finals: [f, ...(c.finals ?? [])] } : c
      ),
    }));
    setFinalOpponent('');
    setFinalNote('');
  };

  const handleDeleteFinal = (id: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), finals: (c.finals ?? []).filter((f) => f.id !== id) }
          : c
      ),
    }));
  };

  const handleAddStint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !stintClub.trim()) return;
    const s: ClubStint = {
      id: `st-${Date.now()}`,
      club: stintClub.trim(),
      leagueCountry: stintCountry,
      league: stintLeague.trim() || undefined,
      fromSeason: stintFrom.trim() || activeCareer.startSeason,
      toSeason: stintTo.trim() || 'Actual',
      note: stintNote.trim() || undefined,
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) => {
        if (c.id !== activeCareer.id) return c;
        return {
          ...c,
          club: s.club,
          leagueCountry: s.leagueCountry,
          league: s.league ?? c.league,
          updatedAt: todayISO(),
          stints: [s, ...(c.stints ?? [])],
        };
      }),
    }));
    setMatchClub(s.club);
    setStintClub('');
    setStintLeague('');
    setStintNote('');
  };

  const handleDeleteStint = (id: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), stints: (c.stints ?? []).filter((s) => s.id !== id) }
          : c
      ),
    }));
  };

  const handleAddContributor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !contribName.trim()) return;
    const item: SquadContributor = {
      id: `ct-${Date.now()}`,
      name: contribName.trim(),
      season: contribSeason.trim() || activeCareer.startSeason,
      club: clubFilter !== 'ALL' ? clubFilter : activeCareer.club,
      goals: Math.max(0, Number(contribGoals) || 0),
      assists: Math.max(0, Number(contribAssists) || 0),
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), contributors: [item, ...(c.contributors ?? [])] }
          : c
      ),
    }));
    setContribName('');
    setContribGoals(0);
    setContribAssists(0);
  };

  const handleDeleteContributor = (id: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), contributors: (c.contributors ?? []).filter((ct) => ct.id !== id) }
          : c
      ),
    }));
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eafc-nexus-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed?.careers)) {
          setPayload({ careers: normalizeCareers(parsed.careers), activeCareerId: null });
          setView('hub');
        }
      } catch {
        alert('Archivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const seasons = useMemo(() => {
    if (!activeCareer) return [];
    const s = new Set<string>([activeCareer.startSeason]);
    activeCareer.matches.forEach((m) => s.add(m.season));
    trophies.forEach((t) => s.add(t.season));
    awards.forEach((a) => s.add(a.season));
    finals.forEach((f) => s.add(f.season));
    return Array.from(s);
  }, [activeCareer, trophies, awards, finals]);

  const filteredMatches = useMemo(() => {
    if (!activeCareer) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeCareer.matches.filter((m) => {
      const okSeason = seasonFilter === 'ALL' || m.season === seasonFilter;
      const okClub = clubFilter === 'ALL' || (m.club || activeCareer.club) === clubFilter;
      const okQuery = !q || m.opponent.toLowerCase().includes(q) || m.competition.toLowerCase().includes(q);
      return okSeason && okClub && okQuery;
    });
  }, [activeCareer, seasonFilter, clubFilter, searchQuery]);

  const filteredTrophies = useMemo(
    () =>
      trophies.filter(
        (t) =>
          (seasonFilter === 'ALL' || t.season === seasonFilter) &&
          (clubFilter === 'ALL' || t.club === clubFilter)
      ),
    [trophies, seasonFilter, clubFilter]
  );

  const filteredAwards = useMemo(
    () =>
      awards.filter(
        (a) =>
          (seasonFilter === 'ALL' || a.season === seasonFilter) &&
          (clubFilter === 'ALL' || a.club === clubFilter)
      ),
    [awards, seasonFilter, clubFilter]
  );

  const filteredFinals = useMemo(
    () =>
      finals.filter(
        (f) =>
          (seasonFilter === 'ALL' || f.season === seasonFilter) &&
          (clubFilter === 'ALL' || f.club === clubFilter)
      ),
    [finals, seasonFilter, clubFilter]
  );

  const trophyBreakdown = useMemo(() => {
    const counts: Record<TrophyKind, number> = {
      Liga: 0,
      'Copa Nacional': 0,
      Continental: 0,
      Supercopa: 0,
      Mundial: 0,
    };
    for (const t of filteredTrophies) {
      counts[t.kind] = (counts[t.kind] ?? 0) + 1;
    }
    return counts;
  }, [filteredTrophies]);

  const stats = useMemo(() => {
    const pj = filteredMatches.length;
    const g = filteredMatches.reduce((a, m) => a + m.goals, 0);
    const as = filteredMatches.reduce((a, m) => a + m.assists, 0);
    const yc = filteredMatches.reduce((a, m) => a + m.yellowCards, 0);
    const rc = filteredMatches.reduce((a, m) => a + m.redCards, 0);
    const avg = pj > 0 ? filteredMatches.reduce((a, m) => a + m.rating, 0) / pj : 0;
    let v = 0, e = 0, d = 0;

    // Racha invicta actual (asumiendo orden más reciente primero)
    let unbeatenStreak = 0;
    for (const m of filteredMatches) {
      const r = matchResult(m.teamGoals, m.opponentGoals);
      if (r === 'V') v++;
      else if (r === 'E') e++;
      else d++;
    }
    for (const m of filteredMatches) {
      if (matchResult(m.teamGoals, m.opponentGoals) === 'D') break;
      unbeatenStreak++;
    }

    let biggestWin: { diff: number; label: string } | null = null;
    let biggestLoss: { diff: number; label: string } | null = null;
    let bestRatingMatch: MatchRecord | null = null;
    let bestContributionMatch: MatchRecord | null = null;

    const compMap = new Map<
      string,
      { comp: string; pj: number; g: number; as: number; yc: number; rc: number; ratingSum: number }
    >();
    const seasonMap = new Map<
      string,
      { season: string; pj: number; g: number; as: number; v: number; e: number; d: number; ratingSum: number }
    >();
    const clubMap = new Map<
      string,
      { club: string; pj: number; g: number; as: number; v: number; trophies: number }
    >();

    for (const m of filteredMatches) {
      const r = matchResult(m.teamGoals, m.opponentGoals);
      const diff = m.teamGoals - m.opponentGoals;
      if (diff > 0 && (!biggestWin || diff > biggestWin.diff)) {
        biggestWin = { diff, label: `${m.teamGoals}-${m.opponentGoals} vs ${m.opponent} (${m.season})` };
      }
      if (diff < 0 && (!biggestLoss || Math.abs(diff) > biggestLoss.diff)) {
        biggestLoss = { diff: Math.abs(diff), label: `${m.teamGoals}-${m.opponentGoals} vs ${m.opponent} (${m.season})` };
      }
      if (!bestRatingMatch || m.rating > bestRatingMatch.rating) bestRatingMatch = m;
      if (
        !bestContributionMatch ||
        m.goals + m.assists > bestContributionMatch.goals + bestContributionMatch.assists
      ) {
        bestContributionMatch = m;
      }

      const cRow = compMap.get(m.competition) ?? {
        comp: m.competition,
        pj: 0,
        g: 0,
        as: 0,
        yc: 0,
        rc: 0,
        ratingSum: 0,
      };
      cRow.pj += 1;
      cRow.g += m.goals;
      cRow.as += m.assists;
      cRow.yc += m.yellowCards;
      cRow.rc += m.redCards;
      cRow.ratingSum += m.rating;
      compMap.set(m.competition, cRow);

      const sRow = seasonMap.get(m.season) ?? {
        season: m.season,
        pj: 0,
        g: 0,
        as: 0,
        v: 0,
        e: 0,
        d: 0,
        ratingSum: 0,
      };
      sRow.pj += 1;
      sRow.g += m.goals;
      sRow.as += m.assists;
      if (r === 'V') sRow.v += 1;
      else if (r === 'E') sRow.e += 1;
      else sRow.d += 1;
      sRow.ratingSum += m.rating;
      seasonMap.set(m.season, sRow);

      const clubName = m.club || activeCareer?.club || 'Club';
      const clRow = clubMap.get(clubName) ?? { club: clubName, pj: 0, g: 0, as: 0, v: 0, trophies: 0 };
      clRow.pj += 1;
      clRow.g += m.goals;
      clRow.as += m.assists;
      if (r === 'V') clRow.v += 1;
      clubMap.set(clubName, clRow);
    }

    for (const t of filteredTrophies) {
      const clRow = clubMap.get(t.club) ?? { club: t.club, pj: 0, g: 0, as: 0, v: 0, trophies: 0 };
      clRow.trophies += 1;
      clubMap.set(t.club, clRow);
    }

    const winPct = pj > 0 ? Math.round((v / pj) * 100) : 0;

    return {
      pj,
      g,
      as,
      yc,
      rc,
      avg,
      v,
      e,
      d,
      winPct,
      unbeatenStreak,
      biggestWin,
      biggestLoss,
      bestRatingMatch,
      bestContributionMatch,
      competitions: Array.from(compMap.values()),
      bySeason: Array.from(seasonMap.values()),
      byClub: Array.from(clubMap.values()),
    };
  }, [filteredMatches, filteredTrophies, activeCareer]);

  const leaderboard = useMemo(() => {
    if (!activeCareer) return [];
    const list: { id?: string; name: string; season: string; club: string; goals: number; assists: number; isUser: boolean }[] = [
      {
        name: activeCareer.mode === 'Jugador' ? `${activeCareer.name} (Tú)` : `Tu estrella (${activeCareer.club})`,
        season: seasonFilter === 'ALL' ? 'Total' : seasonFilter,
        club: clubFilter === 'ALL' ? activeCareer.club : clubFilter,
        goals: stats.g,
        assists: stats.as,
        isUser: true,
      },
    ];
    for (const ct of contributors) {
      if (seasonFilter !== 'ALL' && ct.season !== seasonFilter) continue;
      if (clubFilter !== 'ALL' && ct.club !== clubFilter) continue;
      list.push({
        id: ct.id,
        name: ct.name,
        season: ct.season,
        club: ct.club,
        goals: ct.goals,
        assists: ct.assists,
        isUser: false,
      });
    }
    return list.sort((a, b) => b.goals - a.goals || b.assists - a.assists);
  }, [activeCareer, contributors, seasonFilter, clubFilter, stats.g, stats.as]);

  const radarValues: [number, number, number, number, number, number] = [
    Math.min(1, stats.g / Math.max(1, stats.pj * 1.2)),
    Math.min(1, stats.as / Math.max(1, stats.pj * 0.9)),
    Math.min(1, (stats.v + stats.e * 0.4) / Math.max(1, stats.pj)),
    Math.min(1, stats.winPct / 100),
    Math.min(1, stats.avg / 10),
    Math.min(1, (stats.g + stats.as) / Math.max(1, stats.pj * 1.8)),
  ];

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return payload.careers;
    return payload.careers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.club.toLowerCase().includes(q) || c.edition.toLowerCase().includes(q)
    );
  }, [payload.careers, searchQuery]);

  return (
    <div className="nexus-shell">
      <aside className="nexus-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 6px' }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(206,20,25,0.2)', border: '1px solid #ff3b42', display: 'grid', placeItems: 'center', fontWeight: 900, color: '#ff4b52', boxShadow: '0 0 16px rgba(206,20,25,0.45)' }}>
            FC
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 14, letterSpacing: 0.4 }}>
              SOCCER<span style={{ color: '#ff3b42' }}>NEXUS</span>
            </div>
            <div style={{ fontSize: 11, color: '#8f8fa3' }}>EA FC 24 – 27</div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button type="button" className={`nexus-nav-item ${view === 'hub' ? 'active' : ''}`} onClick={() => setView('hub')}>
            <span>Hub de Carreras</span>
            <span style={{ fontSize: 11, opacity: 0.8 }}>{payload.careers.length}</span>
          </button>

          {activeCareer && (
            <>
              <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6e6e82', padding: '10px 10px 4px' }}>
                {activeCareer.club}
              </div>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'overview' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('overview'); }}>
                <span>Dashboard</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'log' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('log'); scrollToSection('nexus-log'); }}>
                <span>Registrar partido</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'matches' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('matches'); scrollToSection('nexus-history'); }}>
                <span>Historial</span>
                <span style={{ fontSize: 11 }}>{activeCareer.matches.length}</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'trophies' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('trophies'); scrollToSection('nexus-trophies'); }}>
                <span>Palmarés y premios</span>
                <span style={{ fontSize: 11 }}>{trophies.length + awards.length}</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'squad' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('squad'); scrollToSection('nexus-squad'); }}>
                <span>Clubes y goleadores</span>
                <span style={{ fontSize: 11 }}>{stints.length}</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'records' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('records'); scrollToSection('nexus-records'); }}>
                <span>Récords y disciplina</span>
              </button>
            </>
          )}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="nexus-btn-primary" onClick={() => setShowCreate(true)}>+ Nueva Carrera</button>
          <button type="button" className="nexus-btn-ghost" onClick={handleExportJSON}>Exportar JSON</button>
          <input ref={fileInputRef} type="file" accept="application/json" onChange={handleImportJSON} style={{ display: 'none' }} />
          <button type="button" className="nexus-btn-ghost" onClick={() => fileInputRef.current?.click()}>Importar JSON</button>
        </div>
      </aside>

      <div className="nexus-main-wrap">
        <header className="nexus-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              {view === 'hub' ? 'Selector de Carreras' : `${activeCareer?.name ?? ''} · ${activeCareer?.edition.replace('FC', 'EA FC ')}`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="nexus-input"
              style={{ width: 200, padding: '7px 12px' }}
              placeholder={view === 'hub' ? 'Buscar carrera o club...' : 'Buscar rival o liga...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {view === 'dashboard' && (
              <>
                <select className="nexus-select" style={{ width: 150, padding: '7px 10px' }} value={clubFilter} onChange={(e) => setClubFilter(e.target.value)}>
                  <option value="ALL">Todos los clubes</option>
                  {knownClubs.map((cl) => (
                    <option key={cl} value={cl}>{cl}</option>
                  ))}
                </select>
                <select className="nexus-select" style={{ width: 135, padding: '7px 10px' }} value={seasonFilter} onChange={(e) => setSeasonFilter(e.target.value)}>
                  <option value="ALL">Todas temp.</option>
                  {seasons.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </>
            )}
          </div>
        </header>

        {view === 'hub' ? (
          <main className="nexus-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#ff4b52', letterSpacing: '0.18em' }}>MODO CARRERA · PERSISTENCIA LOCAL</div>
                <h1 style={{ margin: '4px 0 0', fontSize: 28, fontWeight: 900 }}>Tus partidas guardadas</h1>
              </div>
              <button type="button" className="nexus-btn-primary" onClick={() => setShowCreate(true)}>+ Crear nueva carrera</button>
            </div>

            {filteredCareers.length === 0 ? (
              <div className="nexus-card nexus-card-neon" style={{ textAlign: 'center', padding: 44 }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Sin carreras todavía</div>
                <p style={{ color: '#9a9aa8', fontSize: 13, marginTop: 6 }}>Crea una partida eligiendo EA FC 24–27, tu club y modo, o importa un JSON.</p>
              </div>
            ) : (
              <div className="nexus-grid-careers">
                {filteredCareers.map((c) => {
                  const g = c.matches.reduce((a, m) => a + m.goals, 0);
                  const as = c.matches.reduce((a, m) => a + m.assists, 0);
                  const tr = (c.trophies ?? []).length;
                  return (
                    <div key={c.id} className="nexus-card nexus-card-neon">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                        <span style={{ color: '#ff5c62', fontWeight: 800 }}>{c.edition.replace('FC', 'EA FC ')}</span>
                        <span style={{ color: '#9a9aa8' }}>{c.mode} · {c.startSeason}</span>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, marginTop: 8 }}>{c.name}</div>
                      <div style={{ fontSize: 13, color: '#ff7a45', fontWeight: 600 }}>
                        {c.club}{c.league ? ` · ${c.league}` : ''}
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 14, padding: 10, borderRadius: 12, background: 'rgba(0,0,0,0.35)', textAlign: 'center' }}>
                        <div><div style={{ fontSize: 10, color: '#8f8fa3' }}>PJ</div><div style={{ fontWeight: 800 }}>{c.matches.length}</div></div>
                        <div><div style={{ fontSize: 10, color: '#8f8fa3' }}>GOL</div><div style={{ fontWeight: 800, color: '#ff4b52' }}>{g}</div></div>
                        <div><div style={{ fontSize: 10, color: '#8f8fa3' }}>ASI</div><div style={{ fontWeight: 800 }}>{as}</div></div>
                        <div><div style={{ fontSize: 10, color: '#8f8fa3' }}>🏆</div><div style={{ fontWeight: 800, color: '#fbbf24' }}>{tr}</div></div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                        <button type="button" className="nexus-btn-primary" style={{ flex: 1 }} onClick={() => openCareer(c.id)}>Cargar carrera</button>
                        <button type="button" className="nexus-btn-ghost" onClick={() => handleDeleteCareer(c.id)}>Borrar</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        ) : (
          activeCareer && (
            <main className="nexus-content">
              <section className="nexus-grid-top">
                <div className="nexus-card nexus-card-neon" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#ff5c62', fontWeight: 800 }}>
                      {activeCareer.mode.toUpperCase()} · {activeCareer.edition.replace('FC', 'EA FC ')}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>{clubFilter === 'ALL' ? activeCareer.club : clubFilter}</div>
                    <div style={{ fontSize: 12, color: '#9a9aa8', marginTop: 2 }}>
                      {activeCareer.name} · {activeCareer.leagueCountry || 'Global'}{activeCareer.league ? ` · ${activeCareer.league}` : ''} · {activeCareer.startSeason}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: '#9a9aa8' }}>G + A</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: '#ff4b52' }}>{stats.g + stats.as}</div>
                  </div>
                </div>

                <div className="nexus-card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#9a9aa8', textTransform: 'uppercase' }}>Balance (V / E / D)</div>
                  <div style={{ fontSize: 22, fontWeight: 900, marginTop: 8 }}>{stats.v}V · {stats.e}E · {stats.d}D</div>
                  <div style={{ fontSize: 12, color: '#ff7a45', marginTop: 4 }}>
                    Racha invicta: {stats.unbeatenStreak} · {filteredTrophies.length} 🏆 · {filteredAwards.length} 🎖️
                  </div>
                </div>

                <div className="nexus-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 11, color: '#9a9aa8', textTransform: 'uppercase' }}>Valoración media</div>
                    <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>{stats.avg.toFixed(2)}</div>
                    <div style={{ fontSize: 11, color: '#9a9aa8' }}>{stats.g}G / {stats.as}A · {stats.yc}🟨 {stats.rc}🟥</div>
                  </div>
                  <div style={{ width: 68, height: 68, borderRadius: '50%', border: '4px solid #ff3b42', boxShadow: '0 0 18px rgba(206,20,25,0.45)', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 14 }}>
                    {stats.winPct}%
                  </div>
                </div>
              </section>

              <section className="nexus-grid-mid">
                <div className="nexus-card">
                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>Perfil de rendimiento</div>
                  <RadarChart values={radarValues} />
                </div>
                <div className="nexus-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>Evolución de valoración (últimos 12)</div>
                    <span style={{ fontSize: 11, color: '#ff7a45', fontWeight: 700 }}>Media {stats.avg.toFixed(1)}</span>
                  </div>
                  <FormCurveChart matches={filteredMatches} />
                </div>
              </section>

              <section className="nexus-grid-bot">
                <div className="nexus-card" style={{ overflowX: 'auto' }}>
                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Rendimiento por competencia</div>
                  {stats.competitions.length === 0 ? (
                    <div style={{ color: '#8f8fa3', fontSize: 13, padding: 18 }}>Sin datos aún. Registra tu primer partido.</div>
                  ) : (
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Competencia</th><th>PJ</th><th>G</th><th>A</th><th>Nota</th></tr>
                      </thead>
                      <tbody>
                        {stats.competitions.map((row) => (
                          <tr key={row.comp}>
                            <td style={{ fontWeight: 700 }}>{row.comp}</td>
                            <td>{row.pj}</td>
                            <td style={{ color: '#ff4b52', fontWeight: 700 }}>{row.g}</td>
                            <td>{row.as}</td>
                            <td>{(row.ratingSum / row.pj).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div id="nexus-log" className="nexus-card nexus-card-neon">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#ff5c62' }}>
                      {editingMatchId ? 'Editando partido' : 'Registrar partido rápido'}
                    </div>
                    {editingMatchId && (
                      <button type="button" className="nexus-btn-ghost" onClick={() => resetMatchForm(activeCareer.startSeason, activeCareer.club)}>
                        Cancelar
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleAddOrUpdateMatch} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      <input type="date" className="nexus-input" value={date} onChange={(e) => setDate(e.target.value)} />
                      <input className="nexus-input" placeholder="Temporada" value={season} onChange={(e) => setSeason(e.target.value)} />
                      <select className="nexus-select" value={matchClub || activeCareer.club} onChange={(e) => setMatchClub(e.target.value)}>
                        {knownClubs.map((cl) => (
                          <option key={cl} value={cl}>{cl}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <select
                        className="nexus-select"
                        value={competition}
                        onChange={(e) => { setCompetition(e.target.value); setOpponent(''); }}
                      >
                        {availableCompetitions.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select className="nexus-select" value={venue} onChange={(e) => setVenue(e.target.value as Venue)}>
                        <option value="Local">Local</option>
                        <option value="Visita">Visita</option>
                        <option value="Neutral">Neutral</option>
                      </select>
                    </div>

                    <select className="nexus-select" value={opponent} onChange={(e) => setOpponent(e.target.value)} aria-label="Rival">
                      <option value="">Selecciona rival ({opponentsForMatch.length})...</option>
                      {opponentsForMatch.map((team) => (
                        <option key={`${team.country}-${team.league}-${team.name}`} value={team.name}>
                          {team.name} — {team.league}
                        </option>
                      ))}
                    </select>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      <input type="number" min={0} className="nexus-input" placeholder="GF" value={teamGoals} onChange={(e) => setTeamGoals(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" placeholder="GC" value={opponentGoals} onChange={(e) => setOpponentGoals(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" placeholder="G" value={goals} onChange={(e) => setGoals(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" placeholder="A" value={assists} onChange={(e) => setAssists(Number(e.target.value))} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      <input type="number" min={0} className="nexus-input" value={yellowCards} onChange={(e) => setYellowCards(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" value={redCards} onChange={(e) => setRedCards(Number(e.target.value))} />
                      <input type="number" step="0.1" min={1} max={10} className="nexus-input" value={rating} onChange={(e) => setRating(Number(e.target.value))} />
                    </div>
                    <button type="submit" className="nexus-btn-primary" disabled={!opponent.trim()}>
                      {editingMatchId ? 'Guardar cambios' : 'Guardar partido'}
                    </button>
                  </form>
                </div>
              </section>

              <section id="nexus-history" className="nexus-card" style={{ overflowX: 'auto' }}>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Historial de partidos ({filteredMatches.length})</div>
                {filteredMatches.length === 0 ? (
                  <div style={{ color: '#8f8fa3', fontSize: 13, padding: 14 }}>No hay partidos registrados con este filtro.</div>
                ) : (
                  <table className="nexus-table">
                    <thead>
                      <tr><th>Fecha</th><th>Temp.</th><th>Club</th><th>Rival</th><th>Competencia</th><th>Resultado</th><th>G / A</th><th>Nota</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                    </thead>
                    <tbody>
                      {filteredMatches.map((m) => {
                        const r = matchResult(m.teamGoals, m.opponentGoals);
                        return (
                          <tr key={m.id}>
                            <td style={{ color: '#9a9aa8' }}>{m.date}</td>
                            <td style={{ color: '#9a9aa8' }}>{m.season}</td>
                            <td>{m.club || activeCareer.club}</td>
                            <td style={{ fontWeight: 700 }}>{m.opponent}</td>
                            <td>{m.competition}</td>
                            <td>
                              <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800, background: r === 'V' ? 'rgba(34,197,94,0.16)' : r === 'E' ? 'rgba(245,158,11,0.16)' : 'rgba(206,20,25,0.22)', color: r === 'V' ? '#4ade80' : r === 'E' ? '#fbbf24' : '#ff6b70' }}>
                                {r} {m.teamGoals}-{m.opponentGoals}
                              </span>
                            </td>
                            <td>{m.goals} / {m.assists}</td>
                            <td style={{ fontWeight: 700 }}>{m.rating.toFixed(1)}</td>
                            <td style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button type="button" className="nexus-btn-ghost" onClick={() => handleStartEditMatch(m)}>Editar</button>
                              <button type="button" className="nexus-btn-ghost" onClick={() => handleDeleteMatch(m.id)}>Eliminar</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </section>

              <section id="nexus-trophies" className="nexus-card nexus-card-neon">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 900 }}>🏆 Palmarés y vitrina ({filteredTrophies.length})</div>
                    <div style={{ fontSize: 11, color: '#9a9aa8', marginTop: 2 }}>
                      Ligas: {trophyBreakdown.Liga} · Copas: {trophyBreakdown['Copa Nacional']} · Continentales: {trophyBreakdown.Continental} · Supercopas: {trophyBreakdown.Supercopa} · Mundiales: {trophyBreakdown.Mundial}
                    </div>
                  </div>
                </div>

                <form onSubmit={handleAddTrophy} style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr 0.9fr 1.2fr auto', gap: 8, marginBottom: 14 }}>
                  <input className="nexus-input" placeholder="Temporada" value={trophySeason} onChange={(e) => setTrophySeason(e.target.value)} />
                  <select className="nexus-select" value={trophyCompetition} onChange={(e) => setTrophyCompetition(e.target.value)}>
                    {availableCompetitions.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select className="nexus-select" value={trophyKind} onChange={(e) => setTrophyKind(e.target.value as TrophyKind)}>
                    {TROPHY_KINDS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                  <input className="nexus-input" placeholder="Nota (ej: Invicto, Penales)" value={trophyNote} onChange={(e) => setTrophyNote(e.target.value)} />
                  <button type="submit" className="nexus-btn-primary">+ Título</button>
                </form>

                {filteredTrophies.length === 0 ? (
                  <div style={{ color: '#8f8fa3', fontSize: 13, padding: 12 }}>Aún no has registrado títulos con este filtro.</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
                    {filteredTrophies.map((t) => (
                      <div key={t.id} style={{ padding: 12, borderRadius: 12, background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(251,191,36,0.28)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: '#fbbf24' }}>🏆 {t.kind}</span>
                          <span style={{ fontSize: 11, color: '#9a9aa8' }}>{t.season}</span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 800 }}>{t.competition}</div>
                        <div style={{ fontSize: 11, color: '#a1a1b2' }}>
                          {t.club}{t.note ? ` · ${t.note}` : ''}
                        </div>
                        <button type="button" className="nexus-btn-ghost" style={{ marginTop: 6, alignSelf: 'flex-end', padding: '4px 8px', fontSize: 11 }} onClick={() => handleDeleteTrophy(t.id)}>
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.08)', margin: '18px 0' }} />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>🎖️ Premios individuales ({filteredAwards.length})</div>
                    <form onSubmit={handleAddAward} style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr 1fr auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Temp." value={awardSeason} onChange={(e) => setAwardSeason(e.target.value)} />
                      <select className="nexus-select" value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)}>
                        {AWARD_PRESETS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input className="nexus-input" placeholder="Jugador (opcional)" value={awardPlayerName} onChange={(e) => setAwardPlayerName(e.target.value)} />
                      <button type="submit" className="nexus-btn-primary">+</button>
                    </form>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {filteredAwards.map((a) => (
                        <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'rgba(0,0,0,0.3)' }}>
                          <div style={{ fontSize: 12 }}>
                            <strong>{a.title}</strong> · <span style={{ color: '#9a9aa8' }}>{a.season} · {a.club}{a.playerName ? ` (${a.playerName})` : ''}</span>
                          </div>
                          <button type="button" className="nexus-btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => handleDeleteAward(a.id)}>✕</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>⚔️ Finales jugadas ({filteredFinals.length})</div>
                    <form onSubmit={handleAddFinal} style={{ display: 'grid', gridTemplateColumns: '0.7fr 1.1fr 1fr 54px 54px auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Temp." value={finalSeason} onChange={(e) => setFinalSeason(e.target.value)} />
                      <input className="nexus-input" placeholder="Torneo" value={finalCompetition} onChange={(e) => setFinalCompetition(e.target.value)} />
                      <input className="nexus-input" placeholder="Rival" value={finalOpponent} onChange={(e) => setFinalOpponent(e.target.value)} />
                      <input type="number" min={0} className="nexus-input" value={finalGF} onChange={(e) => setFinalGF(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" value={finalGC} onChange={(e) => setFinalGC(Number(e.target.value))} />
                      <button type="submit" className="nexus-btn-primary">+</button>
                    </form>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {filteredFinals.map((f) => (
                        <div key={f.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: 10, background: 'rgba(0,0,0,0.3)' }}>
                          <div style={{ fontSize: 12 }}>
                            <span style={{ color: f.won ? '#4ade80' : '#ff6b70', fontWeight: 800 }}>{f.won ? 'GANADA' : 'PERDIDA'}</span>{' '}
                            <strong>{f.competition}</strong> ({f.teamGoals}-{f.opponentGoals} vs {f.opponent}) · <span style={{ color: '#9a9aa8' }}>{f.season}</span>
                          </div>
                          <button type="button" className="nexus-btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => handleDeleteFinal(f.id)}>✕</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section id="nexus-squad" className="nexus-card">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>🔁 Historial de clubes / traspasos ({stints.length})</div>
                    <form onSubmit={handleAddStint} style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.9fr 0.8fr 0.8fr auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Nuevo club" value={stintClub} onChange={(e) => setStintClub(e.target.value)} />
                      <select className="nexus-select" value={stintCountry} onChange={(e) => setStintCountry(e.target.value)}>
                        {COUNTRIES.filter(Boolean).map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input className="nexus-input" placeholder="Desde" value={stintFrom} onChange={(e) => setStintFrom(e.target.value)} />
                      <input className="nexus-input" placeholder="Hasta" value={stintTo} onChange={(e) => setStintTo(e.target.value)} />
                      <button type="submit" className="nexus-btn-primary">+</button>
                    </form>
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Club</th><th>País</th><th>Etapa</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                      </thead>
                      <tbody>
                        {stints.map((s) => (
                          <tr key={s.id}>
                            <td style={{ fontWeight: 700 }}>{s.club}</td>
                            <td>{s.leagueCountry || 'Global'}</td>
                            <td>{s.fromSeason} – {s.toSeason}</td>
                            <td style={{ textAlign: 'right' }}>
                              <button type="button" className="nexus-btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => handleDeleteStint(s.id)}>✕</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>⚽ Tabla de goleadores / asistidores y mejor partido</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
                      <div style={{ padding: 10, borderRadius: 10, background: 'rgba(206,20,25,0.12)', border: '1px solid rgba(255,59,66,0.3)' }}>
                        <div style={{ fontSize: 10, color: '#ff7a45', fontWeight: 800 }}>MEJOR NOTA</div>
                        <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>
                          {stats.bestRatingMatch
                            ? `${stats.bestRatingMatch.rating.toFixed(1)} vs ${stats.bestRatingMatch.opponent}`
                            : 'Sin datos'}
                        </div>
                      </div>
                      <div style={{ padding: 10, borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <div style={{ fontSize: 10, color: '#fbbf24', fontWeight: 800 }}>MAYOR G+A</div>
                        <div style={{ fontSize: 13, fontWeight: 800, marginTop: 2 }}>
                          {stats.bestContributionMatch
                            ? `${stats.bestContributionMatch.goals + stats.bestContributionMatch.assists} G+A vs ${stats.bestContributionMatch.opponent}`
                            : 'Sin datos'}
                        </div>
                      </div>
                    </div>
                    <form onSubmit={handleAddContributor} style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 64px 64px auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Jugador" value={contribName} onChange={(e) => setContribName(e.target.value)} />
                      <input className="nexus-input" placeholder="Temp." value={contribSeason} onChange={(e) => setContribSeason(e.target.value)} />
                      <input type="number" min={0} className="nexus-input" placeholder="G" value={contribGoals} onChange={(e) => setContribGoals(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" placeholder="A" value={contribAssists} onChange={(e) => setContribAssists(Number(e.target.value))} />
                      <button type="submit" className="nexus-btn-primary">+</button>
                    </form>
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Jugador</th><th>Temp.</th><th>G</th><th>A</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                      </thead>
                      <tbody>
                        {leaderboard.map((row, idx) => (
                          <tr key={row.id ?? `user-${idx}`}>
                            <td style={{ fontWeight: 700 }}>{row.name}</td>
                            <td>{row.season}</td>
                            <td style={{ color: '#ff4b52', fontWeight: 700 }}>{row.goals}</td>
                            <td>{row.assists}</td>
                            <td style={{ textAlign: 'right' }}>
                              {row.id ? (
                                <button type="button" className="nexus-btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => handleDeleteContributor(row.id!)}>✕</button>
                              ) : (
                                <span style={{ fontSize: 10, color: '#7e7e90' }}>AUTO</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section id="nexus-records" className="nexus-card">
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>📊 Récords, desglose por temporada y disciplina</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
                  <div style={{ padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.3)' }}>
                    <div style={{ fontSize: 10, color: '#9a9aa8' }}>RACHA INVICTA ACTUAL</div>
                    <div style={{ fontSize: 18, fontWeight: 900, color: '#4ade80' }}>{stats.unbeatenStreak} partidos</div>
                  </div>
                  <div style={{ padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.3)' }}>
                    <div style={{ fontSize: 10, color: '#9a9aa8' }}>MAYOR GOLEADA A FAVOR</div>
                    <div style={{ fontSize: 14, fontWeight: 800 }}>{stats.biggestWin ? stats.biggestWin.label : 'Sin registro'}</div>
                  </div>
                  <div style={{ padding: 12, borderRadius: 10, background: 'rgba(0,0,0,0.3)' }}>
                    <div style={{ fontSize: 10, color: '#9a9aa8' }}>MAYOR GOLEADA EN CONTRA</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#ff6b70' }}>{stats.biggestLoss ? stats.biggestLoss.label : 'Sin registro'}</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ overflowX: 'auto' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Desglose por temporada</div>
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Temporada</th><th>PJ</th><th>V-E-D</th><th>G / A</th><th>Nota</th></tr>
                      </thead>
                      <tbody>
                        {stats.bySeason.map((s) => (
                          <tr key={s.season}>
                            <td style={{ fontWeight: 700 }}>{s.season}</td>
                            <td>{s.pj}</td>
                            <td>{s.v}-{s.e}-{s.d}</td>
                            <td>{s.g} / {s.as}</td>
                            <td>{(s.ratingSum / Math.max(1, s.pj)).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Disciplina por competencia (🟨 / 🟥)</div>
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Competencia</th><th>PJ</th><th>🟨</th><th>🟥</th></tr>
                      </thead>
                      <tbody>
                        {stats.competitions.map((c) => (
                          <tr key={c.comp}>
                            <td style={{ fontWeight: 700 }}>{c.comp}</td>
                            <td>{c.pj}</td>
                            <td style={{ color: '#fbbf24', fontWeight: 700 }}>{c.yc}</td>
                            <td style={{ color: '#ff6b70', fontWeight: 700 }}>{c.rc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </main>
          )
        )}
      </div>

      {showCreate && (
        <div className="nexus-modal-backdrop">
          <div className="nexus-card nexus-card-neon" style={{ width: '100%', maxWidth: 490 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Nueva Carrera</h2>
              <button type="button" className="nexus-btn-ghost" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateCareer} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Edición EA FC</label>
                  <select className="nexus-select" value={careerEdition} onChange={(e) => { setCareerEdition(e.target.value as GameEdition); setCareerLeague(''); setCareerClub(''); }}>
                    {GAME_EDITIONS.map((ed) => (<option key={ed.id} value={ed.id}>{ed.label}</option>))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Modo</label>
                  <select className="nexus-select" value={careerMode} onChange={(e) => setCareerMode(e.target.value as CareerMode)}>
                    <option value="Entrenador">Entrenador</option>
                    <option value="Jugador">Jugador</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Nombre de partida</label>
                  <input className="nexus-input" value={careerName} onChange={(e) => setCareerName(e.target.value)} placeholder="Ej: Proyecto Libertadores" />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Temporada</label>
                  <input className="nexus-input" value={careerSeason} onChange={(e) => setCareerSeason(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>País / Liga base</label>
                  <select className="nexus-select" value={careerCountry} onChange={(e) => { setCareerCountry(e.target.value); setCareerLeague(''); setCareerClub(''); }}>
                    {COUNTRIES.map((c) => (<option key={c || 'global'} value={c}>{c || 'Global / Multiliga'}</option>))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>División / Liga</label>
                  <select className="nexus-select" value={careerLeague} onChange={(e) => { setCareerLeague(e.target.value); setCareerClub(''); }}>
                    <option value="">Todas las divisiones</option>
                    {leaguesForCreate.map((lg) => (
                      <option key={lg} value={lg}>{lg}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#9a9aa8' }}>Tu club</label>
                <select className="nexus-select" value={careerClub} onChange={(e) => setCareerClub(e.target.value)}>
                  <option value="">
                    {careerLeague
                      ? `Selecciona club de ${careerLeague} (${clubsForCreate.length})...`
                      : careerCountry
                        ? `Selecciona club de ${careerCountry} (${clubsForCreate.length})...`
                        : `Selecciona club (${clubsForCreate.length})...`}
                  </option>
                  {clubsForCreate.map((team) => (
                    <option key={`${team.country}-${team.league}-${team.name}`} value={team.name}>
                      {team.name} — {team.league}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="nexus-btn-ghost" onClick={() => setShowCreate(false)}>Cancelar</button>
                <button type="submit" className="nexus-btn-primary" disabled={!careerClub.trim()}>Crear y entrar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;