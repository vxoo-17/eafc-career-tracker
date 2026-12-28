import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TEAMS, type GameEdition, type Region, type TeamEntry } from './data/teams';

type Venue = 'Local' | 'Visita' | 'Neutral';
type CareerMode = 'Entrenador' | 'Jugador';
type DashboardTab =
  | 'overview'
  | 'matches'
  | 'log'
  | 'trophies'
  | 'squad'
  | 'records'
  | 'h2h'
  | 'board';
type TrophyKind = 'Liga' | 'Copa Nacional' | 'Continental' | 'Supercopa' | 'Mundial';
type DecideBy = 'Reglamentario' | 'Prórroga' | 'Penales';
type SquadStatus = 'Titular' | 'Cedido' | 'Lesionado';

interface MatchRecord {
  id: string;
  date: string;
  season: string;
  club?: string;
  competition: string;
  opponent: string;
  venue: Venue;
  decideBy?: DecideBy;
  penaltyTeamGoals?: number;
  penaltyOppGoals?: number;
  teamGoals: number;
  opponentGoals: number;
  goals: number;
  assists: number;
  penaltyGoals?: number;
  freeKickGoals?: number;
  headerGoals?: number;
  goalMinutes?: string;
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

interface SquadMember {
  id: string;
  name: string;
  position: string;
  ovr: number;
  status: SquadStatus;
  club: string;
  note?: string;
}

interface BoardObjectives {
  contractSeasonsLeft: number;
  league: number;
  cup: number;
  youth: number;
  finances: number;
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
  squad?: SquadMember[];
  board?: BoardObjectives;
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

function matchResult(
  teamGoals: number,
  oppGoals: number,
  decideBy?: DecideBy,
  penTeam = 0,
  penOpp = 0
): 'V' | 'E' | 'D' {
  if (teamGoals > oppGoals) return 'V';
  if (teamGoals < oppGoals) return 'D';
  if (decideBy === 'Penales') {
    if (penTeam > penOpp) return 'V';
    if (penTeam < penOpp) return 'D';
  }
  return 'E';
}

function scrollToSection(id: string): void {
  window.setTimeout(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }, 30);
}

function defaultBoard(): BoardObjectives {
  return {
    contractSeasonsLeft: 3,
    league: 60,
    cup: 40,
    youth: 50,
    finances: 70,
  };
}

function normalizeCareers(careers: CareerSave[]): CareerSave[] {
  return careers.map((c) => ({
    ...c,
    matches: Array.isArray(c.matches)
      ? c.matches.map((m) => ({
          ...m,
          club: m.club || c.club,
          decideBy: m.decideBy ?? 'Reglamentario',
          penaltyTeamGoals: m.penaltyTeamGoals ?? 0,
          penaltyOppGoals: m.penaltyOppGoals ?? 0,
          penaltyGoals: m.penaltyGoals ?? 0,
          freeKickGoals: m.freeKickGoals ?? 0,
          headerGoals: m.headerGoals ?? 0,
          goalMinutes: m.goalMinutes ?? '',
        }))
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
    squad: Array.isArray(c.squad) ? c.squad : [],
    board: c.board ? { ...defaultBoard(), ...c.board } : defaultBoard(),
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

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: 10, color: '#9a9aa8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {children}
    </span>
  );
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

function ObjectiveBar({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span style={{ fontWeight: 700 }}>{label}</span>
        <span style={{ color: pct >= 70 ? '#4ade80' : pct >= 45 ? '#fbbf24' : '#ff6b70', fontWeight: 800 }}>{pct}%</span>
      </div>
      <div style={{ height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: pct >= 70 ? '#22c55e' : pct >= 45 ? '#f59e0b' : '#ff3b42',
            transition: 'width 0.2s ease',
          }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ accentColor: '#ff3b42', cursor: 'pointer' }}
      />
    </div>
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
  const [decideBy, setDecideBy] = useState<DecideBy>('Reglamentario');
  const [penaltyTeamGoals, setPenaltyTeamGoals] = useState(0);
  const [penaltyOppGoals, setPenaltyOppGoals] = useState(0);
  const [teamGoals, setTeamGoals] = useState(0);
  const [opponentGoals, setOpponentGoals] = useState(0);
  const [goals, setGoals] = useState(0);
  const [assists, setAssists] = useState(0);
  const [penaltyGoals, setPenaltyGoals] = useState(0);
  const [freeKickGoals, setFreeKickGoals] = useState(0);
  const [headerGoals, setHeaderGoals] = useState(0);
  const [goalMinutes, setGoalMinutes] = useState('');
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

  // Formulario traspasos / historial de clubes
  const [stintClub, setStintClub] = useState('');
  const [stintCountry, setStintCountry] = useState('España');
  const [stintLeague, setStintLeague] = useState('');
  const [stintFrom, setStintFrom] = useState('2027/28');
  const [stintTo, setStintTo] = useState('Actual');

  // Formulario goleadores / asistidores
  const [contribName, setContribName] = useState('');
  const [contribSeason, setContribSeason] = useState('2026/27');
  const [contribGoals, setContribGoals] = useState(0);
  const [contribAssists, setContribAssists] = useState(0);

  // Formulario plantilla / lesiones / préstamos
  const [squadName, setSquadName] = useState('');
  const [squadPos, setSquadPos] = useState('DC');
  const [squadOvr, setSquadOvr] = useState(80);
  const [squadStatus, setSquadStatus] = useState<SquadStatus>('Titular');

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

  const isPlayerMode = activeCareer?.mode === 'Jugador';

  const stints = useMemo(() => activeCareer?.stints ?? [], [activeCareer]);
  const trophies = useMemo(() => activeCareer?.trophies ?? [], [activeCareer]);
  const awards = useMemo(() => activeCareer?.awards ?? [], [activeCareer]);
  const finals = useMemo(() => activeCareer?.finals ?? [], [activeCareer]);
  const contributors = useMemo(() => activeCareer?.contributors ?? [], [activeCareer]);
  const squad = useMemo(() => activeCareer?.squad ?? [], [activeCareer]);
  const board = useMemo(() => activeCareer?.board ?? defaultBoard(), [activeCareer]);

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
    setDecideBy('Reglamentario');
    setPenaltyTeamGoals(0);
    setPenaltyOppGoals(0);
    setTeamGoals(0);
    setOpponentGoals(0);
    setGoals(0);
    setAssists(0);
    setPenaltyGoals(0);
    setFreeKickGoals(0);
    setHeaderGoals(0);
    setGoalMinutes('');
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
      squad: [],
      board: defaultBoard(),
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
    setDecideBy(m.decideBy ?? 'Reglamentario');
    setPenaltyTeamGoals(m.penaltyTeamGoals ?? 0);
    setPenaltyOppGoals(m.penaltyOppGoals ?? 0);
    setTeamGoals(m.teamGoals);
    setOpponentGoals(m.opponentGoals);
    setGoals(m.goals);
    setAssists(m.assists);
    setPenaltyGoals(m.penaltyGoals ?? 0);
    setFreeKickGoals(m.freeKickGoals ?? 0);
    setHeaderGoals(m.headerGoals ?? 0);
    setGoalMinutes(m.goalMinutes ?? '');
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
      decideBy,
      penaltyTeamGoals: decideBy === 'Penales' ? Math.max(0, Number(penaltyTeamGoals) || 0) : 0,
      penaltyOppGoals: decideBy === 'Penales' ? Math.max(0, Number(penaltyOppGoals) || 0) : 0,
      teamGoals: Math.max(0, Number(teamGoals) || 0),
      opponentGoals: Math.max(0, Number(opponentGoals) || 0),
      goals: Math.max(0, Number(goals) || 0),
      assists: Math.max(0, Number(assists) || 0),
      penaltyGoals: Math.max(0, Number(penaltyGoals) || 0),
      freeKickGoals: Math.max(0, Number(freeKickGoals) || 0),
      headerGoals: Math.max(0, Number(headerGoals) || 0),
      goalMinutes: goalMinutes.trim() || undefined,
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
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id ? { ...c, updatedAt: todayISO(), finals: [f, ...(c.finals ?? [])] } : c
      ),
    }));
    setFinalOpponent('');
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

  const handleAddSquadMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !squadName.trim()) return;
    const member: SquadMember = {
      id: `sq-${Date.now()}`,
      name: squadName.trim(),
      position: squadPos.trim() || 'DC',
      ovr: Math.min(99, Math.max(45, Number(squadOvr) || 75)),
      status: squadStatus,
      club: clubFilter !== 'ALL' ? clubFilter : activeCareer.club,
    };
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), squad: [member, ...(c.squad ?? [])] }
          : c
      ),
    }));
    setSquadName('');
  };

  const handleUpdateBoard = (patch: Partial<BoardObjectives>) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), board: { ...defaultBoard(), ...(c.board ?? {}), ...patch } }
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
    const penG = filteredMatches.reduce((a, m) => a + (m.penaltyGoals ?? 0), 0);
    const fkG = filteredMatches.reduce((a, m) => a + (m.freeKickGoals ?? 0), 0);
    const hdG = filteredMatches.reduce((a, m) => a + (m.headerGoals ?? 0), 0);
    const yc = filteredMatches.reduce((a, m) => a + m.yellowCards, 0);
    const rc = filteredMatches.reduce((a, m) => a + m.redCards, 0);
    const avg = pj > 0 ? filteredMatches.reduce((a, m) => a + m.rating, 0) / pj : 0;

    let v = 0, e = 0, d = 0;
    let unbeatenStreak = 0;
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
    const venueMap = new Map<
      Venue,
      { venue: Venue; pj: number; v: number; e: number; d: number; gf: number; gc: number }
    >([
      ['Local', { venue: 'Local', pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0 }],
      ['Visita', { venue: 'Visita', pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0 }],
      ['Neutral', { venue: 'Neutral', pj: 0, v: 0, e: 0, d: 0, gf: 0, gc: 0 }],
    ]);
    const h2hMap = new Map<
      string,
      { opponent: string; pj: number; v: number; e: number; d: number; gf: number; gc: number; lastDate: string; lastVenue: Venue }
    >();

    for (const m of filteredMatches) {
      const r = matchResult(m.teamGoals, m.opponentGoals, m.decideBy, m.penaltyTeamGoals, m.penaltyOppGoals);
      if (r === 'V') v++;
      else if (r === 'E') e++;
      else d++;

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

      const vRow = venueMap.get(m.venue)!;
      vRow.pj += 1;
      vRow.gf += m.teamGoals;
      vRow.gc += m.opponentGoals;
      if (r === 'V') vRow.v += 1;
      else if (r === 'E') vRow.e += 1;
      else vRow.d += 1;

      const hRow = h2hMap.get(m.opponent) ?? {
        opponent: m.opponent,
        pj: 0,
        v: 0,
        e: 0,
        d: 0,
        gf: 0,
        gc: 0,
        lastDate: m.date,
        lastVenue: m.venue,
      };
      hRow.pj += 1;
      hRow.gf += m.teamGoals;
      hRow.gc += m.opponentGoals;
      if (r === 'V') hRow.v += 1;
      else if (r === 'E') hRow.e += 1;
      else hRow.d += 1;
      if (m.date >= hRow.lastDate) {
        hRow.lastDate = m.date;
        hRow.lastVenue = m.venue;
      }
      h2hMap.set(m.opponent, hRow);
    }

    for (const m of filteredMatches) {
      if (matchResult(m.teamGoals, m.opponentGoals, m.decideBy, m.penaltyTeamGoals, m.penaltyOppGoals) === 'D') {
        break;
      }
      unbeatenStreak++;
    }

    const winPct = pj > 0 ? Math.round((v / pj) * 100) : 0;

    return {
      pj,
      g,
      as,
      penG,
      fkG,
      hdG,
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
      byVenue: Array.from(venueMap.values()),
      h2h: Array.from(h2hMap.values()).sort((a, b) => b.pj - a.pj),
    };
  }, [filteredMatches]);

  const previewResult = matchResult(
    teamGoals,
    opponentGoals,
    decideBy,
    penaltyTeamGoals,
    penaltyOppGoals
  );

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
                {activeCareer.club} · {activeCareer.mode}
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
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'h2h' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('h2h'); scrollToSection('nexus-h2h'); }}>
                <span>Head-to-Head</span>
                <span style={{ fontSize: 11 }}>{stats.h2h.length}</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'trophies' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('trophies'); scrollToSection('nexus-trophies'); }}>
                <span>Palmarés y premios</span>
                <span style={{ fontSize: 11 }}>{trophies.length + awards.length}</span>
              </button>
              <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'squad' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('squad'); scrollToSection('nexus-squad'); }}>
                <span>{isPlayerMode ? 'Clubes y goleadores' : 'Plantilla y clubes'}</span>
                <span style={{ fontSize: 11 }}>{stints.length}</span>
              </button>
              {!isPlayerMode && (
                <button type="button" className={`nexus-nav-item ${view === 'dashboard' && tab === 'board' ? 'active' : ''}`} onClick={() => { setView('dashboard'); setTab('board'); scrollToSection('nexus-board'); }}>
                  <span>Directiva</span>
                  <span style={{ fontSize: 11 }}>{board.contractSeasonsLeft}a</span>
                </button>
              )}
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
                      {activeCareer.name}
                      {!isPlayerMode ? ` · Contrato: ${board.contractSeasonsLeft} temp.` : ''}
                      {` · ${activeCareer.startSeason}`}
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
                    <div style={{ fontSize: 11, color: '#9a9aa8' }}>
                      Pen {stats.penG} · TL {stats.fkG} · Cab {stats.hdG}
                    </div>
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
                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Desglose por condición (Local / Visita / Neutral)</div>
                  <table className="nexus-table" style={{ marginBottom: 14 }}>
                    <thead>
                      <tr><th>Condición</th><th>PJ</th><th>V-E-D</th><th>% Vic</th><th>Prom. GF</th></tr>
                    </thead>
                    <tbody>
                      {stats.byVenue.map((vRow) => {
                        const pct = vRow.pj > 0 ? Math.round((vRow.v / vRow.pj) * 100) : 0;
                        const avgGf = vRow.pj > 0 ? (vRow.gf / vRow.pj).toFixed(2) : '0.00';
                        return (
                          <tr key={vRow.venue}>
                            <td style={{ fontWeight: 700 }}>{vRow.venue}</td>
                            <td>{vRow.pj}</td>
                            <td>{vRow.v}-{vRow.e}-{vRow.d}</td>
                            <td style={{ color: '#4ade80', fontWeight: 700 }}>{pct}%</td>
                            <td>{avgGf}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Rendimiento por competencia</div>
                  {stats.competitions.length === 0 ? (
                    <div style={{ color: '#8f8fa3', fontSize: 13, padding: 12 }}>Sin datos aún.</div>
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
                      {editingMatchId ? 'Editando partido' : 'Registrar partido rápido'} ·{' '}
                      <span style={{ color: previewResult === 'V' ? '#4ade80' : previewResult === 'E' ? '#fbbf24' : '#ff6b70' }}>
                        {previewResult}
                      </span>
                    </div>
                    {editingMatchId && (
                      <button type="button" className="nexus-btn-ghost" onClick={() => resetMatchForm(activeCareer.startSeason, activeCareer.club)}>
                        Cancelar
                      </button>
                    )}
                  </div>
                  <form onSubmit={handleAddOrUpdateMatch} style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      <div>
                        <FieldLabel>Fecha</FieldLabel>
                        <input type="date" className="nexus-input" value={date} onChange={(e) => setDate(e.target.value)} />
                      </div>
                      <div>
                        <FieldLabel>Temporada</FieldLabel>
                        <input className="nexus-input" placeholder="2026/27" value={season} onChange={(e) => setSeason(e.target.value)} />
                      </div>
                      <div>
                        <FieldLabel>Club</FieldLabel>
                        <select className="nexus-select" value={matchClub || activeCareer.club} onChange={(e) => setMatchClub(e.target.value)}>
                          {knownClubs.map((cl) => (
                            <option key={cl} value={cl}>{cl}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                      <div>
                        <FieldLabel>Competencia</FieldLabel>
                        <select
                          className="nexus-select"
                          value={competition}
                          onChange={(e) => { setCompetition(e.target.value); setOpponent(''); }}
                        >
                          {availableCompetitions.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <FieldLabel>Condición</FieldLabel>
                        <select className="nexus-select" value={venue} onChange={(e) => setVenue(e.target.value as Venue)}>
                          <option value="Local">Local</option>
                          <option value="Visita">Visita</option>
                          <option value="Neutral">Neutral</option>
                        </select>
                      </div>
                      <div>
                        <FieldLabel>Definición</FieldLabel>
                        <select className="nexus-select" value={decideBy} onChange={(e) => setDecideBy(e.target.value as DecideBy)}>
                          <option value="Reglamentario">90 min</option>
                          <option value="Prórroga">Prórroga</option>
                          <option value="Penales">Penales</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <FieldLabel>Rival</FieldLabel>
                      <select className="nexus-select" value={opponent} onChange={(e) => setOpponent(e.target.value)} aria-label="Rival">
                        <option value="">Selecciona rival ({opponentsForMatch.length})...</option>
                        {opponentsForMatch.map((team) => (
                          <option key={`${team.country}-${team.league}-${team.name}`} value={team.name}>
                            {team.name} — {team.league}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      <button type="button" className="nexus-btn-ghost" style={{ padding: '4px 6px', fontSize: 11 }} onClick={() => setTeamGoals((v) => v + 1)}>+1 GF ({teamGoals})</button>
                      <button type="button" className="nexus-btn-ghost" style={{ padding: '4px 6px', fontSize: 11 }} onClick={() => setOpponentGoals((v) => v + 1)}>+1 GC ({opponentGoals})</button>
                      <button type="button" className="nexus-btn-ghost" style={{ padding: '4px 6px', fontSize: 11 }} onClick={() => setGoals((v) => v + 1)}>+1 G ({goals})</button>
                      <button type="button" className="nexus-btn-ghost" style={{ padding: '4px 6px', fontSize: 11 }} onClick={() => setAssists((v) => v + 1)}>+1 A ({assists})</button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      <div>
                        <FieldLabel>GF (equipo)</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={teamGoals} onChange={(e) => setTeamGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>GC (rival)</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={opponentGoals} onChange={(e) => setOpponentGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Goles</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={goals} onChange={(e) => setGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Asistencias</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={assists} onChange={(e) => setAssists(Number(e.target.value))} />
                      </div>
                    </div>

                    {decideBy === 'Penales' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <div>
                          <FieldLabel>Penales propios</FieldLabel>
                          <input type="number" min={0} className="nexus-input" value={penaltyTeamGoals} onChange={(e) => setPenaltyTeamGoals(Number(e.target.value))} />
                        </div>
                        <div>
                          <FieldLabel>Penales rival</FieldLabel>
                          <input type="number" min={0} className="nexus-input" value={penaltyOppGoals} onChange={(e) => setPenaltyOppGoals(Number(e.target.value))} />
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      <div>
                        <FieldLabel>Penales</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={penaltyGoals} onChange={(e) => setPenaltyGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Tiro libre</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={freeKickGoals} onChange={(e) => setFreeKickGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Cabeza</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={headerGoals} onChange={(e) => setHeaderGoals(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Minutos</FieldLabel>
                        <input className="nexus-input" placeholder="14, 88" value={goalMinutes} onChange={(e) => setGoalMinutes(e.target.value)} />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      <div>
                        <FieldLabel>Amarillas</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={yellowCards} onChange={(e) => setYellowCards(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Rojas</FieldLabel>
                        <input type="number" min={0} className="nexus-input" value={redCards} onChange={(e) => setRedCards(Number(e.target.value))} />
                      </div>
                      <div>
                        <FieldLabel>Nota (1–10)</FieldLabel>
                        <input type="number" step="0.1" min={1} max={10} className="nexus-input" value={rating} onChange={(e) => setRating(Number(e.target.value))} />
                      </div>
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
                      <tr><th>Fecha</th><th>Temp.</th><th>Rival</th><th>Cond.</th><th>Competencia</th><th>Resultado</th><th>G / A</th><th>Min / Tipo</th><th>Nota</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                    </thead>
                    <tbody>
                      {filteredMatches.map((m) => {
                        const r = matchResult(m.teamGoals, m.opponentGoals, m.decideBy, m.penaltyTeamGoals, m.penaltyOppGoals);
                        const extraLabel =
                          m.decideBy === 'Penales'
                            ? ` (${m.penaltyTeamGoals ?? 0}-${m.penaltyOppGoals ?? 0}p)`
                            : m.decideBy === 'Prórroga'
                              ? ' (TE)'
                              : '';
                        const goalMeta = [
                          m.goalMinutes ? m.goalMinutes : '',
                          m.penaltyGoals ? `${m.penaltyGoals}P` : '',
                          m.freeKickGoals ? `${m.freeKickGoals}TL` : '',
                          m.headerGoals ? `${m.headerGoals}C` : '',
                        ]
                          .filter(Boolean)
                          .join(' · ');
                        return (
                          <tr key={m.id}>
                            <td style={{ color: '#9a9aa8' }}>{m.date}</td>
                            <td style={{ color: '#9a9aa8' }}>{m.season}</td>
                            <td style={{ fontWeight: 700 }}>{m.opponent}</td>
                            <td>{m.venue}</td>
                            <td>{m.competition}</td>
                            <td>
                              <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800, background: r === 'V' ? 'rgba(34,197,94,0.16)' : r === 'E' ? 'rgba(245,158,11,0.16)' : 'rgba(206,20,25,0.22)', color: r === 'V' ? '#4ade80' : r === 'E' ? '#fbbf24' : '#ff6b70' }}>
                                {r} {m.teamGoals}-{m.opponentGoals}{extraLabel}
                              </span>
                            </td>
                            <td>{m.goals} / {m.assists}</td>
                            <td style={{ fontSize: 11, color: '#a1a1b2' }}>{goalMeta || '—'}</td>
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

              <section id="nexus-h2h" className="nexus-card" style={{ overflowX: 'auto' }}>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Head-to-Head vs. cada rival ({stats.h2h.length})</div>
                {stats.h2h.length === 0 ? (
                  <div style={{ color: '#8f8fa3', fontSize: 13, padding: 12 }}>Sin enfrentamientos registrados.</div>
                ) : (
                  <table className="nexus-table">
                    <thead>
                      <tr><th>Rival</th><th>PJ</th><th>V-E-D</th><th>GF-GC</th><th>Último cruce</th><th>Condición</th></tr>
                    </thead>
                    <tbody>
                      {stats.h2h.map((h) => (
                        <tr key={h.opponent}>
                          <td style={{ fontWeight: 700 }}>{h.opponent}</td>
                          <td>{h.pj}</td>
                          <td>{h.v}-{h.e}-{h.d}</td>
                          <td style={{ fontWeight: 700 }}>{h.gf}-{h.gc}</td>
                          <td style={{ color: '#9a9aa8' }}>{h.lastDate}</td>
                          <td>{h.lastVenue}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              <section id="nexus-trophies" className="nexus-card nexus-card-neon">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 900 }}>Palmarés y vitrina ({filteredTrophies.length})</div>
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

                {filteredTrophies.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10, marginBottom: 14 }}>
                    {filteredTrophies.map((t) => (
                      <div
                        key={t.id}
                        style={{
                          padding: 12,
                          borderRadius: 12,
                          background: 'rgba(0,0,0,0.35)',
                          border: '1px solid rgba(251,191,36,0.28)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 11, fontWeight: 800, color: '#fbbf24' }}>{t.kind}</span>
                          <span style={{ fontSize: 11, color: '#9a9aa8' }}>{t.season}</span>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 800 }}>{t.competition}</div>
                        <div style={{ fontSize: 11, color: '#a1a1b2' }}>
                          {t.club}{t.note ? ` · ${t.note}` : ''}
                        </div>
                        <button
                          type="button"
                          className="nexus-btn-ghost"
                          style={{ marginTop: 6, alignSelf: 'flex-end', padding: '4px 8px', fontSize: 11 }}
                          onClick={() => handleDeleteTrophy(t.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Premios individuales ({filteredAwards.length})</div>
                    <form onSubmit={handleAddAward} style={{ display: 'grid', gridTemplateColumns: '0.8fr 1.2fr 1fr auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Temp." value={awardSeason} onChange={(e) => setAwardSeason(e.target.value)} />
                      <select className="nexus-select" value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)}>
                        {AWARD_PRESETS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input className="nexus-input" placeholder={isPlayerMode ? 'Tu jugador' : 'Jugador / DT'} value={awardPlayerName} onChange={(e) => setAwardPlayerName(e.target.value)} />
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
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Finales jugadas ({filteredFinals.length})</div>
                    <form onSubmit={handleAddFinal} style={{ display: 'grid', gridTemplateColumns: '0.7fr 1.1fr 1fr 54px 54px auto', gap: 6, marginBottom: 10 }}>
                      <input className="nexus-input" placeholder="Temp." value={finalSeason} onChange={(e) => setFinalSeason(e.target.value)} />
                      <input className="nexus-input" placeholder="Torneo" value={finalCompetition} onChange={(e) => setFinalCompetition(e.target.value)} />
                      <input className="nexus-input" placeholder="Rival" value={finalOpponent} onChange={(e) => setFinalOpponent(e.target.value)} />
                      <input type="number" min={0} className="nexus-input" title="Goles a favor" value={finalGF} onChange={(e) => setFinalGF(Number(e.target.value))} />
                      <input type="number" min={0} className="nexus-input" title="Goles en contra" value={finalGC} onChange={(e) => setFinalGC(Number(e.target.value))} />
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
                <div style={{ display: 'grid', gridTemplateColumns: isPlayerMode ? '1fr' : '1fr 1fr', gap: 16 }}>
                  {!isPlayerMode && (
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Plantilla · titulares, cedidos y bajas ({squad.length})</div>
                      <form onSubmit={handleAddSquadMember} style={{ display: 'grid', gridTemplateColumns: '1.3fr 64px 64px 0.9fr auto', gap: 6, marginBottom: 10 }}>
                        <input className="nexus-input" placeholder="Jugador" value={squadName} onChange={(e) => setSquadName(e.target.value)} />
                        <input className="nexus-input" placeholder="Pos" value={squadPos} onChange={(e) => setSquadPos(e.target.value)} />
                        <input type="number" min={45} max={99} className="nexus-input" title="Media OVR" value={squadOvr} onChange={(e) => setSquadOvr(Number(e.target.value))} />
                        <select className="nexus-select" value={squadStatus} onChange={(e) => setSquadStatus(e.target.value as SquadStatus)}>
                          <option value="Titular">Titular</option>
                          <option value="Cedido">Cedido</option>
                          <option value="Lesionado">Lesionado</option>
                        </select>
                        <button type="submit" className="nexus-btn-primary">+</button>
                      </form>
                      <table className="nexus-table">
                        <thead>
                          <tr><th>Jugador</th><th>Pos</th><th>OVR</th><th>Estado</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                        </thead>
                        <tbody>
                          {squad.map((m) => (
                            <tr key={m.id}>
                              <td style={{ fontWeight: 700 }}>{m.name}</td>
                              <td>{m.position}</td>
                              <td>{m.ovr}</td>
                              <td style={{ color: m.status === 'Titular' ? '#4ade80' : m.status === 'Cedido' ? '#fbbf24' : '#ff6b70', fontWeight: 700 }}>{m.status}</td>
                              <td style={{ textAlign: 'right' }}>
                                <button
                                  type="button"
                                  className="nexus-btn-ghost"
                                  style={{ padding: '2px 8px', fontSize: 11 }}
                                  onClick={() =>
                                    setPayload((prev) => ({
                                      ...prev,
                                      careers: prev.careers.map((c) =>
                                        c.id === activeCareer.id ? { ...c, squad: (c.squad ?? []).filter((x) => x.id !== m.id) } : c
                                      ),
                                    }))
                                  }
                                >
                                  ✕
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Historial de clubes / traspasos ({stints.length})</div>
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
                      <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 8 }}>Goleadores y asistidores ({contributors.length})</div>
                      <form onSubmit={handleAddContributor} style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 74px 74px auto', gap: 6, marginBottom: 10 }}>
                        <input className="nexus-input" placeholder="Jugador" value={contribName} onChange={(e) => setContribName(e.target.value)} />
                        <input className="nexus-input" placeholder="Temp." value={contribSeason} onChange={(e) => setContribSeason(e.target.value)} />
                        <input type="number" min={0} className="nexus-input" title="Goles" placeholder="G" value={contribGoals} onChange={(e) => setContribGoals(Number(e.target.value))} />
                        <input type="number" min={0} className="nexus-input" title="Asistencias" placeholder="A" value={contribAssists} onChange={(e) => setContribAssists(Number(e.target.value))} />
                        <button type="submit" className="nexus-btn-primary">+</button>
                      </form>
                      <table className="nexus-table">
                        <thead>
                          <tr><th>Jugador</th><th>Temp.</th><th>G / A</th><th style={{ textAlign: 'right' }}>Acción</th></tr>
                        </thead>
                        <tbody>
                          {contributors.map((ct) => (
                            <tr key={ct.id}>
                              <td style={{ fontWeight: 700 }}>{ct.name}</td>
                              <td>{ct.season}</td>
                              <td>{ct.goals}G / {ct.assists}A</td>
                              <td style={{ textAlign: 'right' }}>
                                <button type="button" className="nexus-btn-ghost" style={{ padding: '2px 8px', fontSize: 11 }} onClick={() => handleDeleteContributor(ct.id)}>✕</button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </section>

              {!isPlayerMode && (
                <section id="nexus-board" className="nexus-card nexus-card-neon">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ fontSize: 13, fontWeight: 900 }}>Objetivos de directiva y contrato</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 12, color: '#9a9aa8' }}>Años restantes:</span>
                      <input
                        type="number"
                        min={0}
                        max={10}
                        className="nexus-input"
                        style={{ width: 70 }}
                        value={board.contractSeasonsLeft}
                        onChange={(e) => handleUpdateBoard({ contractSeasonsLeft: Number(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
                    <ObjectiveBar label="Liga" value={board.league} onChange={(v) => handleUpdateBoard({ league: v })} />
                    <ObjectiveBar label="Copa" value={board.cup} onChange={(v) => handleUpdateBoard({ cup: v })} />
                    <ObjectiveBar label="Cantera" value={board.youth} onChange={(v) => handleUpdateBoard({ youth: v })} />
                    <ObjectiveBar label="Finanzas" value={board.finances} onChange={(v) => handleUpdateBoard({ finances: v })} />
                  </div>
                </section>
              )}

              <section id="nexus-records" className="nexus-card">
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>Récords, desglose por temporada y disciplina</div>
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
                    <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Disciplina por competencia (Amarillas / Rojas)</div>
                    <table className="nexus-table">
                      <thead>
                        <tr><th>Competencia</th><th>PJ</th><th>Amarillas</th><th>Rojas</th></tr>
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