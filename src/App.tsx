import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as teamsModule from './data/teams';

type GameEdition = 'FC24' | 'FC25' | 'FC26' | 'FC27';
type Venue = 'Local' | 'Visita' | 'Neutral';
type CareerMode = 'Entrenador' | 'Jugador';
type DashboardTab = 'overview' | 'matches' | 'log';
type Region = 'UEFA' | 'CONMEBOL' | 'OTHER';

interface ClubEntry {
  name: string;
  country: string;
  region: Region;
}

interface MatchRecord {
  id: string;
  date: string;
  season: string;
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

interface CareerSave {
  id: string;
  name: string;
  edition: GameEdition;
  mode: CareerMode;
  club: string;
  leagueCountry: string;
  startSeason: string;
  createdAt: string;
  updatedAt: string;
  matches: MatchRecord[];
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

const COUNTRY_REGION: Record<string, Region> = {
  España: 'UEFA',
  Inglaterra: 'UEFA',
  Alemania: 'UEFA',
  Italia: 'UEFA',
  Francia: 'UEFA',
  Portugal: 'UEFA',
  'Países Bajos': 'UEFA',
  Bélgica: 'UEFA',
  Turquía: 'UEFA',
  Escocia: 'UEFA',
  Argentina: 'CONMEBOL',
  Brasil: 'CONMEBOL',
  Chile: 'CONMEBOL',
  Colombia: 'CONMEBOL',
  México: 'OTHER',
  'Estados Unidos y Canadá': 'OTHER',
  'Arabia Saudita': 'OTHER',
};

const COUNTRY_ALIASES: Record<string, string> = {
  england: 'Inglaterra',
  inglaterra: 'Inglaterra',
  'premier league': 'Inglaterra',
  spain: 'España',
  españa: 'España',
  'la liga': 'España',
  italy: 'Italia',
  italia: 'Italia',
  'serie a': 'Italia',
  germany: 'Alemania',
  alemania: 'Alemania',
  bundesliga: 'Alemania',
  france: 'Francia',
  francia: 'Francia',
  'ligue 1': 'Francia',
  portugal: 'Portugal',
  'liga portugal': 'Portugal',
  netherlands: 'Países Bajos',
  'países bajos': 'Países Bajos',
  holanda: 'Países Bajos',
  belgium: 'Bélgica',
  bélgica: 'Bélgica',
  turkey: 'Turquía',
  turquía: 'Turquía',
  scotland: 'Escocia',
  escocia: 'Escocia',
  argentina: 'Argentina',
  'liga profesional': 'Argentina',
  brazil: 'Brasil',
  brasil: 'Brasil',
  brasileirao: 'Brasil',
  chile: 'Chile',
  'campeonato nacional': 'Chile',
  colombia: 'Colombia',
  mexico: 'México',
  méxico: 'México',
  'estados unidos y canadá': 'Estados Unidos y Canadá',
  usa: 'Estados Unidos y Canadá',
  mls: 'Estados Unidos y Canadá',
  'arabia saudita': 'Arabia Saudita',
  'saudi pro league': 'Arabia Saudita',
};

const COUNTRIES = ['', ...Object.keys(COUNTRY_REGION)];

const FALLBACK_CLUBS: ClubEntry[] = [
  { name: 'AC Milan', country: 'Italia', region: 'UEFA' },
  { name: 'Inter de Milán', country: 'Italia', region: 'UEFA' },
  { name: 'Juventus', country: 'Italia', region: 'UEFA' },
  { name: 'AS Roma', country: 'Italia', region: 'UEFA' },
  { name: 'Napoli', country: 'Italia', region: 'UEFA' },
  { name: 'Atalanta', country: 'Italia', region: 'UEFA' },
  { name: 'Lazio', country: 'Italia', region: 'UEFA' },
  { name: 'Real Madrid', country: 'España', region: 'UEFA' },
  { name: 'FC Barcelona', country: 'España', region: 'UEFA' },
  { name: 'Atlético de Madrid', country: 'España', region: 'UEFA' },
  { name: 'Sevilla FC', country: 'España', region: 'UEFA' },
  { name: 'Real Sociedad', country: 'España', region: 'UEFA' },
  { name: 'Manchester City', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Arsenal', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Liverpool', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Manchester United', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Chelsea', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Tottenham', country: 'Inglaterra', region: 'UEFA' },
  { name: 'Bayern Múnich', country: 'Alemania', region: 'UEFA' },
  { name: 'Borussia Dortmund', country: 'Alemania', region: 'UEFA' },
  { name: 'Bayer Leverkusen', country: 'Alemania', region: 'UEFA' },
  { name: 'PSG', country: 'Francia', region: 'UEFA' },
  { name: 'Olympique de Marsella', country: 'Francia', region: 'UEFA' },
  { name: 'SL Benfica', country: 'Portugal', region: 'UEFA' },
  { name: 'FC Porto', country: 'Portugal', region: 'UEFA' },
  { name: 'PSV Eindhoven', country: 'Países Bajos', region: 'UEFA' },
  { name: 'Ajax', country: 'Países Bajos', region: 'UEFA' },
  { name: 'Colo-Colo', country: 'Chile', region: 'CONMEBOL' },
  { name: 'Universidad de Chile', country: 'Chile', region: 'CONMEBOL' },
  { name: 'Universidad Católica', country: 'Chile', region: 'CONMEBOL' },
  { name: 'Boca Juniors', country: 'Argentina', region: 'CONMEBOL' },
  { name: 'River Plate', country: 'Argentina', region: 'CONMEBOL' },
  { name: 'Racing Club', country: 'Argentina', region: 'CONMEBOL' },
  { name: 'Independiente', country: 'Argentina', region: 'CONMEBOL' },
  { name: 'Flamengo', country: 'Brasil', region: 'CONMEBOL' },
  { name: 'Palmeiras', country: 'Brasil', region: 'CONMEBOL' },
  { name: 'São Paulo', country: 'Brasil', region: 'CONMEBOL' },
  { name: 'Atlético Mineiro', country: 'Brasil', region: 'CONMEBOL' },
  { name: 'Atlético Nacional', country: 'Colombia', region: 'CONMEBOL' },
  { name: 'América', country: 'México', region: 'OTHER' },
  { name: 'Monterrey', country: 'México', region: 'OTHER' },
  { name: 'Inter Miami', country: 'Estados Unidos y Canadá', region: 'OTHER' },
  { name: 'Al-Hilal', country: 'Arabia Saudita', region: 'OTHER' },
  { name: 'Al-Nassr', country: 'Arabia Saudita', region: 'OTHER' },
];

function normalizeCountry(raw: string): string {
  const clean = raw.trim();
  if (!clean) return '';
  return COUNTRY_ALIASES[clean.toLowerCase()] ?? clean;
}

function getRegionForCountry(country: string): Region {
  const norm = normalizeCountry(country);
  return COUNTRY_REGION[norm] ?? 'OTHER';
}

function getCompetitionsForCareer(country: string): string[] {
  const norm = normalizeCountry(country);
  const region = getRegionForCountry(norm);
  const domestic = norm ? [`Liga de ${norm}`, `Copa de ${norm}`] : ['Liga Nacional', 'Copa Nacional'];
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

function loadPayload(): StoragePayload {
  try {
    for (const key of [STORAGE_KEY, 'eafc_career_tracker_neon_v2']) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.careers)) {
        return { careers: parsed.careers, activeCareerId: null };
      }
    }
    const legacy = localStorage.getItem('eafc_career_tracker_v1');
    if (legacy) {
      const arr = JSON.parse(legacy);
      if (Array.isArray(arr) && arr.length > 0) {
        return {
          careers: [
            {
              id: `legacy-${Date.now()}`,
              name: 'Carrera Migrada',
              edition: (arr[0]?.edition as GameEdition) || 'FC24',
              mode: 'Jugador',
              club: 'Mi Club',
              leagueCountry: '',
              startSeason: arr[0]?.season || '2024/25',
              createdAt: todayISO(),
              updatedAt: todayISO(),
              matches: arr,
            },
          ],
          activeCareerId: null,
        };
      }
    }
  } catch {
    // Ignorar storage corrupto
  }
  return { careers: [], activeCareerId: null };
}

function parseTeamsModule(mod: Record<string, unknown>): ClubEntry[] {
  const candidates = [mod.TEAMS, mod.CLUBS, mod.default, mod.TEAMS_BY_COUNTRY, mod.CLUBS_BY_LEAGUE];
  const parsed: ClubEntry[] = [];
  const seen = new Set<string>();

  const pushEntry = (rawName: string, rawCountry: string, rawRegion?: unknown) => {
    const name = rawName.trim();
    const country = normalizeCountry(rawCountry);
    if (!name || !country) return;
    const region: Region =
      rawRegion === 'UEFA' || rawRegion === 'CONMEBOL' || rawRegion === 'OTHER'
        ? rawRegion
        : getRegionForCountry(country);
    const key = `${country}::${name}`.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    parsed.push({ name, country, region });
  };

  for (const candidate of candidates) {
    if (!candidate) continue;

    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const name = String(obj.name ?? obj.club ?? obj.team ?? '').trim();
          const country = String(
            obj.country ?? obj.leagueCountry ?? obj.pais ?? obj.league ?? obj.liga ?? ''
          ).trim();
          if (name && country) {
            pushEntry(name, country, obj.region);
          } else if (name && Array.isArray(obj.teams)) {
            for (const sub of obj.teams) {
              pushEntry(String(sub ?? ''), country, obj.region);
            }
          }
        }
      }
    } else if (typeof candidate === 'object') {
      for (const [groupKey, groupVal] of Object.entries(candidate as Record<string, unknown>)) {
        if (Array.isArray(groupVal)) {
          for (const item of groupVal) {
            if (typeof item === 'string') {
              pushEntry(item, groupKey);
            } else if (item && typeof item === 'object') {
              const obj = item as Record<string, unknown>;
              const name = String(obj.name ?? obj.club ?? obj.team ?? '').trim();
              const country = String(
                obj.country ?? obj.leagueCountry ?? obj.pais ?? groupKey
              ).trim();
              pushEntry(name, country, obj.region);
            }
          }
        }
      }
    }

    if (parsed.length > 0) break;
  }

  return parsed;
}

function RadarChart({
  values,
}: {
  values: [number, number, number, number, number, number];
}) {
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
      <polygon
        points={outer}
        fill="rgba(255,255,255,0.02)"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1"
      />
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
      <polygon
        points={poly}
        fill="url(#radarFill)"
        stroke="#ff3b42"
        strokeWidth="2.2"
      />
      {points.map((p) => (
        <text
          key={p.label}
          x={p.lx}
          y={p.ly + 4}
          textAnchor="middle"
          fill="#a1a1b2"
          fontSize="10"
          fontWeight="700"
        >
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
      <div
        style={{
          height: 190,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#7e7e90',
          fontSize: 13,
        }}
      >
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

  const lineD = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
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
        return (
          <line
            key={t}
            x1={padX}
            y1={y}
            x2={w - padX}
            y2={y}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="4 4"
          />
        );
      })}
      <path d={areaD} fill="url(#curveArea)" />
      <path
        d={lineD}
        fill="none"
        stroke="url(#curveStroke)"
        strokeWidth="3"
        strokeLinecap="round"
      />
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
  const [careerCountry, setCareerCountry] = useState('Chile');
  const [careerSeason, setCareerSeason] = useState('2026/27');

  // Formulario partido
  const [date, setDate] = useState(todayISO());
  const [season, setSeason] = useState('2026/27');
  const [competition, setCompetition] = useState('Liga de Chile');
  const [opponent, setOpponent] = useState('');
  const [venue, setVenue] = useState<Venue>('Local');
  const [teamGoals, setTeamGoals] = useState(0);
  const [opponentGoals, setOpponentGoals] = useState(0);
  const [goals, setGoals] = useState(0);
  const [assists, setAssists] = useState(0);
  const [yellowCards, setYellowCards] = useState(0);
  const [redCards, setRedCards] = useState(0);
  const [rating, setRating] = useState(7.0);
  const [seasonFilter, setSeasonFilter] = useState('ALL');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const catalog: ClubEntry[] = useMemo(() => {
    const parsed = parseTeamsModule(teamsModule as Record<string, unknown>);
    const base = parsed.length > 0 ? parsed : FALLBACK_CLUBS;
    return [...base].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, []);

  const clubsForCreate = useMemo(() => {
    const norm = normalizeCountry(careerCountry);
    if (!norm) return catalog;
    return catalog.filter((c) => normalizeCountry(c.country) === norm);
  }, [catalog, careerCountry]);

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

  const availableCompetitions = useMemo(
    () => getCompetitionsForCareer(activeCareer?.leagueCountry ?? ''),
    [activeCareer?.leagueCountry]
  );

  const opponentsForMatch = useMemo(() => {
    if (!activeCareer) return catalog;
    const country = normalizeCountry(activeCareer.leagueCountry);
    const region = getRegionForCountry(country);
    const isDomestic =
      competition.startsWith('Liga ') ||
      competition.startsWith('Copa ') ||
      competition === 'Liga Nacional' ||
      competition === 'Copa Nacional';
    const isContinental =
      competition === 'Champions League' ||
      competition === 'Europa League' ||
      competition === 'Conference League' ||
      competition === 'Supercopa de Europa' ||
      competition === 'CONMEBOL Libertadores' ||
      competition === 'CONMEBOL Sudamericana' ||
      competition === 'Recopa Sudamericana' ||
      competition === 'Copa Continental';

    let pool = catalog;
    if (isDomestic && country) {
      pool = catalog.filter((c) => normalizeCountry(c.country) === country);
    } else if (isContinental && country) {
      pool = catalog.filter((c) => c.region === region);
    }
    return pool.filter((c) => c.name !== activeCareer.club);
  }, [activeCareer, catalog, competition]);

  const openCareer = (id: string) => {
    const c = payload.careers.find((item) => item.id === id);
    const comps = getCompetitionsForCareer(c?.leagueCountry ?? '');
    setPayload((prev) => ({ ...prev, activeCareerId: id }));
    setSeason(c?.startSeason || '2026/27');
    setCompetition(comps[0] || 'Liga Nacional');
    setOpponent('');
    setSeasonFilter('ALL');
    setTab('overview');
    setView('dashboard');
  };

  const handleCreateCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerClub.trim()) return;
    const normalizedCountry = normalizeCountry(careerCountry);
    const created: CareerSave = {
      id: `career-${Date.now()}`,
      name:
        careerName.trim() ||
        `${careerClub.trim()} · ${careerEdition.replace('FC', 'FC ')}`,
      edition: careerEdition,
      mode: careerMode,
      club: careerClub.trim(),
      leagueCountry: normalizedCountry,
      startSeason: careerSeason.trim() || '2026/27',
      createdAt: todayISO(),
      updatedAt: todayISO(),
      matches: [],
    };
    const comps = getCompetitionsForCareer(created.leagueCountry);
    setPayload((prev) => ({
      careers: [created, ...prev.careers],
      activeCareerId: created.id,
    }));
    setSeason(created.startSeason);
    setCompetition(comps[0] || 'Liga Nacional');
    setOpponent('');
    setSeasonFilter('ALL');
    setShowCreate(false);
    setCareerName('');
    setCareerClub('');
    setTab('overview');
    setView('dashboard');
  };

  const handleDeleteCareer = (id: string) => {
    setPayload((prev) => ({
      careers: prev.careers.filter((c) => c.id !== id),
      activeCareerId: prev.activeCareerId === id ? null : prev.activeCareerId,
    }));
  };

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !opponent.trim()) return;
    const m: MatchRecord = {
      id: `m-${Date.now()}`,
      date,
      season: season.trim() || activeCareer.startSeason,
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
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: todayISO(), matches: [m, ...c.matches] }
          : c
      ),
    }));
    setOpponent('');
    setTeamGoals(0);
    setOpponentGoals(0);
    setGoals(0);
    setAssists(0);
    setYellowCards(0);
    setRedCards(0);
    setRating(7.0);
    setTab('matches');
  };

  const handleDeleteMatch = (matchId: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? {
              ...c,
              updatedAt: todayISO(),
              matches: c.matches.filter((m) => m.id !== matchId),
            }
          : c
      ),
    }));
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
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
          setPayload({ careers: parsed.careers, activeCareerId: null });
          setView('hub');
        } else if (Array.isArray(parsed)) {
          const imported: CareerSave = {
            id: `imp-${Date.now()}`,
            name: `Importada ${todayISO()}`,
            edition: (parsed[0]?.edition as GameEdition) || 'FC24',
            mode: 'Jugador',
            club: 'Club Importado',
            leagueCountry: '',
            startSeason: parsed[0]?.season || '2024/25',
            createdAt: todayISO(),
            updatedAt: todayISO(),
            matches: parsed,
          };
          setPayload((prev) => ({
            careers: [imported, ...prev.careers],
            activeCareerId: imported.id,
          }));
          setView('dashboard');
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
    return Array.from(s);
  }, [activeCareer]);

  const filteredMatches = useMemo(() => {
    if (!activeCareer) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeCareer.matches.filter((m) => {
      const okSeason = seasonFilter === 'ALL' || m.season === seasonFilter;
      const okQuery =
        !q ||
        m.opponent.toLowerCase().includes(q) ||
        m.competition.toLowerCase().includes(q);
      return okSeason && okQuery;
    });
  }, [activeCareer, seasonFilter, searchQuery]);

  const stats = useMemo(() => {
    const pj = filteredMatches.length;
    const g = filteredMatches.reduce((a, m) => a + m.goals, 0);
    const as = filteredMatches.reduce((a, m) => a + m.assists, 0);
    const yc = filteredMatches.reduce((a, m) => a + m.yellowCards, 0);
    const rc = filteredMatches.reduce((a, m) => a + m.redCards, 0);
    const avg =
      pj > 0 ? filteredMatches.reduce((a, m) => a + m.rating, 0) / pj : 0;
    let v = 0,
      e = 0,
      d = 0;
    for (const m of filteredMatches) {
      const r = matchResult(m.teamGoals, m.opponentGoals);
      if (r === 'V') v++;
      else if (r === 'E') e++;
      else d++;
    }
    const winPct = pj > 0 ? Math.round((v / pj) * 100) : 0;

    const compMap = new Map<
      string,
      { comp: string; pj: number; g: number; as: number; ratingSum: number }
    >();
    for (const m of filteredMatches) {
      const cur = compMap.get(m.competition) ?? {
        comp: m.competition,
        pj: 0,
        g: 0,
        as: 0,
        ratingSum: 0,
      };
      cur.pj += 1;
      cur.g += m.goals;
      cur.as += m.assists;
      cur.ratingSum += m.rating;
      compMap.set(m.competition, cur);
    }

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
      competitions: Array.from(compMap.values()),
    };
  }, [filteredMatches]);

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
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.club.toLowerCase().includes(q) ||
        c.edition.toLowerCase().includes(q)
    );
  }, [payload.careers, searchQuery]);

  return (
    <div className="nexus-shell">
      <aside className="nexus-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 6px' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'rgba(206,20,25,0.2)',
              border: '1px solid #ff3b42',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 900,
              color: '#ff4b52',
              boxShadow: '0 0 16px rgba(206,20,25,0.45)',
            }}
          >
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
          <button
            type="button"
            className={`nexus-nav-item ${view === 'hub' ? 'active' : ''}`}
            onClick={() => setView('hub')}
          >
            <span>Hub de Carreras</span>
            <span style={{ fontSize: 11, opacity: 0.8 }}>{payload.careers.length}</span>
          </button>

          {activeCareer && (
            <>
              <div
                style={{
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: '#6e6e82',
                  padding: '10px 10px 4px',
                }}
              >
                {activeCareer.club}
              </div>
              <button
                type="button"
                className={`nexus-nav-item ${view === 'dashboard' && tab === 'overview' ? 'active' : ''}`}
                onClick={() => {
                  setView('dashboard');
                  setTab('overview');
                }}
              >
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                className={`nexus-nav-item ${view === 'dashboard' && tab === 'log' ? 'active' : ''}`}
                onClick={() => {
                  setView('dashboard');
                  setTab('log');
                  scrollToSection('nexus-log');
                }}
              >
                <span>Registrar partido</span>
              </button>
              <button
                type="button"
                className={`nexus-nav-item ${view === 'dashboard' && tab === 'matches' ? 'active' : ''}`}
                onClick={() => {
                  setView('dashboard');
                  setTab('matches');
                  scrollToSection('nexus-history');
                }}
              >
                <span>Historial</span>
                <span style={{ fontSize: 11 }}>{activeCareer.matches.length}</span>
              </button>
            </>
          )}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="nexus-btn-primary" onClick={() => setShowCreate(true)}>
            + Nueva Carrera
          </button>
          <button type="button" className="nexus-btn-ghost" onClick={handleExportJSON}>
            Exportar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJSON}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="nexus-btn-ghost"
            onClick={() => fileInputRef.current?.click()}
          >
            Importar JSON
          </button>
        </div>
      </aside>

      <div className="nexus-main-wrap">
        <header className="nexus-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              {view === 'hub'
                ? 'Selector de Carreras'
                : `${activeCareer?.name ?? ''} · ${activeCareer?.edition.replace('FC', 'EA FC ')}`}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="text"
              className="nexus-input"
              style={{ width: 220, padding: '7px 12px' }}
              placeholder={view === 'hub' ? 'Buscar carrera o club...' : 'Buscar rival o liga...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {view === 'dashboard' && (
              <select
                className="nexus-select"
                style={{ width: 135, padding: '7px 10px' }}
                value={seasonFilter}
                onChange={(e) => setSeasonFilter(e.target.value)}
              >
                <option value="ALL">Todas temp.</option>
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            )}
          </div>
        </header>

        {view === 'hub' ? (
          <main className="nexus-content">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#ff4b52', letterSpacing: '0.18em' }}>
                  MODO CARRERA · PERSISTENCIA LOCAL
                </div>
                <h1 style={{ margin: '4px 0 0', fontSize: 28, fontWeight: 900 }}>
                  Tus partidas guardadas
                </h1>
              </div>
              <button type="button" className="nexus-btn-primary" onClick={() => setShowCreate(true)}>
                + Crear nueva carrera
              </button>
            </div>

            {filteredCareers.length === 0 ? (
              <div className="nexus-card nexus-card-neon" style={{ textAlign: 'center', padding: 44 }}>
                <div style={{ fontSize: 18, fontWeight: 800 }}>Sin carreras todavía</div>
                <p style={{ color: '#9a9aa8', fontSize: 13, marginTop: 6 }}>
                  Crea una partida eligiendo EA FC 24–27, tu club y modo, o importa un JSON.
                </p>
              </div>
            ) : (
              <div className="nexus-grid-careers">
                {filteredCareers.map((c) => {
                  const g = c.matches.reduce((a, m) => a + m.goals, 0);
                  const as = c.matches.reduce((a, m) => a + m.assists, 0);
                  return (
                    <div key={c.id} className="nexus-card nexus-card-neon">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                        <span style={{ color: '#ff5c62', fontWeight: 800 }}>
                          {c.edition.replace('FC', 'EA FC ')}
                        </span>
                        <span style={{ color: '#9a9aa8' }}>
                          {c.mode} · {c.startSeason}
                        </span>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 800, marginTop: 8 }}>{c.name}</div>
                      <div style={{ fontSize: 13, color: '#ff7a45', fontWeight: 600 }}>{c.club}</div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(3, 1fr)',
                          gap: 8,
                          marginTop: 14,
                          padding: 10,
                          borderRadius: 12,
                          background: 'rgba(0,0,0,0.35)',
                          textAlign: 'center',
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 10, color: '#8f8fa3' }}>PJ</div>
                          <div style={{ fontWeight: 800 }}>{c.matches.length}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, color: '#8f8fa3' }}>GOL</div>
                          <div style={{ fontWeight: 800, color: '#ff4b52' }}>{g}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, color: '#8f8fa3' }}>ASI</div>
                          <div style={{ fontWeight: 800 }}>{as}</div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                        <button
                          type="button"
                          className="nexus-btn-primary"
                          style={{ flex: 1 }}
                          onClick={() => openCareer(c.id)}
                        >
                          Cargar carrera
                        </button>
                        <button
                          type="button"
                          className="nexus-btn-ghost"
                          onClick={() => handleDeleteCareer(c.id)}
                        >
                          Borrar
                        </button>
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
                <div
                  className="nexus-card nexus-card-neon"
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: '#ff5c62', fontWeight: 800 }}>
                      {activeCareer.mode.toUpperCase()} · {activeCareer.edition.replace('FC', 'EA FC ')}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 900, marginTop: 4 }}>
                      {activeCareer.club}
                    </div>
                    <div style={{ fontSize: 12, color: '#9a9aa8', marginTop: 2 }}>
                      {activeCareer.name} · {activeCareer.leagueCountry || 'Global'} · {activeCareer.startSeason}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: '#9a9aa8' }}>G + A</div>
                    <div style={{ fontSize: 28, fontWeight: 900, color: '#ff4b52' }}>
                      {stats.g + stats.as}
                    </div>
                  </div>
                </div>

                <div className="nexus-card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: '#9a9aa8', textTransform: 'uppercase' }}>
                    Balance (V / E / D)
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, marginTop: 8 }}>
                    {stats.v}V · {stats.e}E · {stats.d}D
                  </div>
                  <div style={{ fontSize: 12, color: '#ff7a45', marginTop: 4 }}>
                    {stats.pj} partidos · {stats.winPct}% victorias
                  </div>
                </div>

                <div
                  className="nexus-card"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ fontSize: 11, color: '#9a9aa8', textTransform: 'uppercase' }}>
                      Valoración media
                    </div>
                    <div style={{ fontSize: 26, fontWeight: 900, marginTop: 6 }}>
                      {stats.avg.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 11, color: '#9a9aa8' }}>
                      {stats.g}G / {stats.as}A · {stats.yc}🟨 {stats.rc}🟥
                    </div>
                  </div>
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: '50%',
                      border: '4px solid #ff3b42',
                      boxShadow: '0 0 18px rgba(206,20,25,0.45)',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 900,
                      fontSize: 14,
                    }}
                  >
                    {stats.winPct}%
                  </div>
                </div>
              </section>

              <section className="nexus-grid-mid">
                <div className="nexus-card">
                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>
                    Perfil de rendimiento
                  </div>
                  <RadarChart values={radarValues} />
                </div>

                <div className="nexus-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 13, fontWeight: 800 }}>
                      Evolución de valoración (últimos 12)
                    </div>
                    <span style={{ fontSize: 11, color: '#ff7a45', fontWeight: 700 }}>
                      Media {stats.avg.toFixed(1)}
                    </span>
                  </div>
                  <FormCurveChart matches={filteredMatches} />
                </div>
              </section>

              <section className="nexus-grid-bot">
                <div className="nexus-card" style={{ overflowX: 'auto' }}>
                  <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>
                    Rendimiento por competencia
                  </div>
                  {stats.competitions.length === 0 ? (
                    <div style={{ color: '#8f8fa3', fontSize: 13, padding: 18 }}>
                      Sin datos aún. Registra tu primer partido.
                    </div>
                  ) : (
                    <table className="nexus-table">
                      <thead>
                        <tr>
                          <th>Competencia</th>
                          <th>PJ</th>
                          <th>G</th>
                          <th>A</th>
                          <th>Nota</th>
                        </tr>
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
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#ff5c62', marginBottom: 10 }}>
                    Registrar partido rápido
                  </div>
                  <form onSubmit={handleAddMatch} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        type="date"
                        className="nexus-input"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                      <select
                        className="nexus-select"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value as Venue)}
                      >
                        <option value="Local">Local</option>
                        <option value="Visita">Visita</option>
                        <option value="Neutral">Neutral</option>
                      </select>
                    </div>

                    <select
                      className="nexus-select"
                      value={competition}
                      onChange={(e) => {
                        setCompetition(e.target.value);
                        setOpponent('');
                      }}
                    >
                      {availableCompetitions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <select
                      className="nexus-select"
                      value={opponent}
                      onChange={(e) => setOpponent(e.target.value)}
                      aria-label="Rival"
                    >
                      <option value="">Selecciona rival...</option>
                      {opponentsForMatch.map((team) => (
                        <option key={`${team.country}-${team.name}`} value={team.name}>
                          {team.name} ({team.country})
                        </option>
                      ))}
                    </select>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        placeholder="GF"
                        title="Goles equipo"
                        value={teamGoals}
                        onChange={(e) => setTeamGoals(Number(e.target.value))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        placeholder="GC"
                        title="Goles rival"
                        value={opponentGoals}
                        onChange={(e) => setOpponentGoals(Number(e.target.value))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        placeholder="G"
                        title="Tus goles"
                        value={goals}
                        onChange={(e) => setGoals(Number(e.target.value))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        placeholder="A"
                        title="Asistencias"
                        value={assists}
                        onChange={(e) => setAssists(Number(e.target.value))}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        title="Amarillas"
                        value={yellowCards}
                        onChange={(e) => setYellowCards(Number(e.target.value))}
                      />
                      <input
                        type="number"
                        min={0}
                        className="nexus-input"
                        title="Rojas"
                        value={redCards}
                        onChange={(e) => setRedCards(Number(e.target.value))}
                      />
                      <input
                        type="number"
                        step="0.1"
                        min={1}
                        max={10}
                        className="nexus-input"
                        title="Valoración"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      />
                    </div>
                    <button type="submit" className="nexus-btn-primary" disabled={!opponent.trim()}>
                      Guardar partido
                    </button>
                  </form>
                </div>
              </section>

              <section id="nexus-history" className="nexus-card" style={{ overflowX: 'auto' }}>
                <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 10 }}>
                  Historial de partidos ({filteredMatches.length})
                </div>
                {filteredMatches.length === 0 ? (
                  <div style={{ color: '#8f8fa3', fontSize: 13, padding: 14 }}>
                    No hay partidos registrados con este filtro.
                  </div>
                ) : (
                  <table className="nexus-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Rival</th>
                        <th>Competencia</th>
                        <th>Resultado</th>
                        <th>G / A</th>
                        <th>Nota</th>
                        <th style={{ textAlign: 'right' }}>Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMatches.map((m) => {
                        const r = matchResult(m.teamGoals, m.opponentGoals);
                        return (
                          <tr key={m.id}>
                            <td style={{ color: '#9a9aa8' }}>{m.date}</td>
                            <td style={{ fontWeight: 700 }}>{m.opponent}</td>
                            <td>{m.competition}</td>
                            <td>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 800,
                                  background:
                                    r === 'V'
                                      ? 'rgba(34,197,94,0.16)'
                                      : r === 'E'
                                        ? 'rgba(245,158,11,0.16)'
                                        : 'rgba(206,20,25,0.22)',
                                  color:
                                    r === 'V' ? '#4ade80' : r === 'E' ? '#fbbf24' : '#ff6b70',
                                }}
                              >
                                {r} {m.teamGoals}-{m.opponentGoals}
                              </span>
                            </td>
                            <td>
                              {m.goals} / {m.assists}
                            </td>
                            <td style={{ fontWeight: 700 }}>{m.rating.toFixed(1)}</td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className="nexus-btn-ghost"
                                onClick={() => handleDeleteMatch(m.id)}
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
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
              <button type="button" className="nexus-btn-ghost" onClick={() => setShowCreate(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateCareer} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Edición EA FC</label>
                  <select
                    className="nexus-select"
                    value={careerEdition}
                    onChange={(e) => setCareerEdition(e.target.value as GameEdition)}
                  >
                    {GAME_EDITIONS.map((ed) => (
                      <option key={ed.id} value={ed.id}>
                        {ed.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Modo</label>
                  <select
                    className="nexus-select"
                    value={careerMode}
                    onChange={(e) => setCareerMode(e.target.value as CareerMode)}
                  >
                    <option value="Entrenador">Entrenador</option>
                    <option value="Jugador">Jugador</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.8fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Nombre de partida</label>
                  <input
                    className="nexus-input"
                    value={careerName}
                    onChange={(e) => setCareerName(e.target.value)}
                    placeholder="Ej: Proyecto Libertadores"
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: '#9a9aa8' }}>Temporada</label>
                  <input
                    className="nexus-input"
                    value={careerSeason}
                    onChange={(e) => setCareerSeason(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#9a9aa8' }}>País / Liga base</label>
                <select
                  className="nexus-select"
                  value={careerCountry}
                  onChange={(e) => {
                    setCareerCountry(e.target.value);
                    setCareerClub('');
                  }}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c || 'global'} value={c}>
                      {c || 'Global / Multiliga'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#9a9aa8' }}>Tu club</label>
                <select
                  className="nexus-select"
                  value={careerClub}
                  onChange={(e) => setCareerClub(e.target.value)}
                >
                  <option value="">
                    {careerCountry ? `Selecciona club de ${careerCountry}...` : 'Selecciona club...'}
                  </option>
                  {clubsForCreate.map((team) => (
                    <option key={`${team.country}-${team.name}`} value={team.name}>
                      {team.name}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button type="button" className="nexus-btn-ghost" onClick={() => setShowCreate(false)}>
                  Cancelar
                </button>
                <button type="submit" className="nexus-btn-primary" disabled={!careerClub.trim()}>
                  Crear y entrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;