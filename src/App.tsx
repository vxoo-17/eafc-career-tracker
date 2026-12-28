import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OpponentPicker } from './components/OpponentPicker';
import { GAME_EDITIONS, type GameEdition } from './data/teams';

type Venue = 'Local' | 'Visita' | 'Neutral';
type CareerMode = 'Mánager' | 'Jugador';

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

const STORAGE_KEY = 'eafc_career_tracker_neon_v2';

const DEFAULT_COMPETITIONS = [
  'Liga Nacional',
  'Copa Nacional',
  'Champions League',
  'Europa League',
  'Conference League',
  'CONMEBOL Libertadores',
  'CONMEBOL Sudamericana',
  'Mundial de Clubes',
  'Amistoso / Internacional',
];

const COUNTRIES_FOR_FILTER = [
  '',
  'Argentina',
  'España',
  'Inglaterra',
  'Alemania',
  'Italia',
  'Francia',
  'Portugal',
  'Países Bajos',
  'Bélgica',
  'México',
  'Estados Unidos y Canadá',
  'Turquía',
  'Escocia',
  'Arabia Saudita',
  'Brasil',
  'Chile',
  'Colombia',
];

function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function getMatchResult(teamGoals: number, opponentGoals: number): 'V' | 'E' | 'D' {
  if (teamGoals > opponentGoals) return 'V';
  if (teamGoals === opponentGoals) return 'E';
  return 'D';
}

function loadInitialPayload(): StoragePayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoragePayload;
      if (Array.isArray(parsed.careers)) {
        return {
          careers: parsed.careers,
          activeCareerId: null, // Siempre inicia en el hub de Carreras
        };
      }
    }

    // Migración automática si existía el formato v1 (array de partidos)
    const legacyRaw = localStorage.getItem('eafc_career_tracker_v1');
    if (legacyRaw) {
      const legacyMatches = JSON.parse(legacyRaw);
      if (Array.isArray(legacyMatches) && legacyMatches.length > 0) {
        const migrated: CareerSave = {
          id: `migrated-${Date.now()}`,
          name: 'Carrera Migrada',
          edition: (legacyMatches[0]?.edition as GameEdition) || 'FC24',
          mode: 'Jugador',
          club: 'Mi Club',
          leagueCountry: '',
          startSeason: legacyMatches[0]?.season || '2024/25',
          createdAt: getTodayISO(),
          updatedAt: getTodayISO(),
          matches: legacyMatches,
        };
        return { careers: [migrated], activeCareerId: null };
      }
    }
  } catch {
    // Ignorar errores de lectura corrupta
  }
  return { careers: [], activeCareerId: null };
}

export function App() {
  const [payload, setPayload] = useState<StoragePayload>(loadInitialPayload);
  const [view, setView] = useState<'hub' | 'dashboard'>('hub');

  // Modal / formulario de crear carrera
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [careerName, setCareerName] = useState('');
  const [careerEdition, setCareerEdition] = useState<GameEdition>('FC27');
  const [careerMode, setCareerMode] = useState<CareerMode>('Mánager');
  const [careerClub, setCareerClub] = useState('');
  const [careerCountry, setCareerCountry] = useState('Argentina');
  const [careerStartSeason, setCareerStartSeason] = useState('2026/27');

  // Formulario de partido dentro de la carrera activa
  const [date, setDate] = useState(getTodayISO());
  const [season, setSeason] = useState('2026/27');
  const [competition, setCompetition] = useState('Liga Nacional');
  const [opponent, setOpponent] = useState('');
  const [venue, setVenue] = useState<Venue>('Local');
  const [teamGoals, setTeamGoals] = useState(0);
  const [opponentGoals, setOpponentGoals] = useState(0);
  const [goals, setGoals] = useState(0);
  const [assists, setAssists] = useState(0);
  const [yellowCards, setYellowCards] = useState(0);
  const [redCards, setRedCards] = useState(0);
  const [rating, setRating] = useState(7.0);
  const [seasonFilter, setSeasonFilter] = useState<string>('ALL');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          careers: payload.careers,
          activeCareerId: payload.activeCareerId,
        })
      );
    } catch (err) {
      console.error('Error guardando carreras:', err);
    }
  }, [payload]);

  const activeCareer = useMemo(
    () => payload.careers.find((c) => c.id === payload.activeCareerId) ?? null,
    [payload]
  );

  const openCareer = (id: string) => {
    const target = payload.careers.find((c) => c.id === id);
    setPayload((prev) => ({ ...prev, activeCareerId: id }));
    setSeason(target?.startSeason || '2026/27');
    setSeasonFilter('ALL');
    setView('dashboard');
  };

  const handleCreateCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!careerClub.trim()) return;

    const newCareer: CareerSave = {
      id: `career-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: careerName.trim() || `${careerClub.trim()} · ${careerEdition.replace('FC', 'FC ')}`,
      edition: careerEdition,
      mode: careerMode,
      club: careerClub.trim(),
      leagueCountry: careerCountry,
      startSeason: careerStartSeason.trim() || '2026/27',
      createdAt: getTodayISO(),
      updatedAt: getTodayISO(),
      matches: [],
    };

    setPayload((prev) => ({
      careers: [newCareer, ...prev.careers],
      activeCareerId: newCareer.id,
    }));
    setSeason(newCareer.startSeason);
    setSeasonFilter('ALL');
    setShowCreateModal(false);
    setCareerName('');
    setCareerClub('');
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

    const newMatch: MatchRecord = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date,
      season: season.trim() || activeCareer.startSeason,
      competition: competition.trim() || 'Liga Nacional',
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
          ? { ...c, updatedAt: getTodayISO(), matches: [newMatch, ...c.matches] }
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
  };

  const handleDeleteMatch = (matchId: string) => {
    if (!activeCareer) return;
    setPayload((prev) => ({
      ...prev,
      careers: prev.careers.map((c) =>
        c.id === activeCareer.id
          ? { ...c, updatedAt: getTodayISO(), matches: c.matches.filter((m) => m.id !== matchId) }
          : c
      ),
    }));
  };

  const handleExportJSON = () => {
    const dataToExport = {
      version: 2,
      exportedAt: new Date().toISOString(),
      careers: payload.careers,
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eafc-careers-neon-${getTodayISO()}.json`;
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
          setPayload({
            careers: parsed.careers,
            activeCareerId: null,
          });
          setView('hub');
        } else if (Array.isArray(parsed)) {
          // Respaldo v1 de partidos
          const imported: CareerSave = {
            id: `import-${Date.now()}`,
            name: `Carrera Importada (${getTodayISO()})`,
            edition: (parsed[0]?.edition as GameEdition) || 'FC24',
            mode: 'Jugador',
            club: 'Club Importado',
            leagueCountry: '',
            startSeason: parsed[0]?.season || '2024/25',
            createdAt: getTodayISO(),
            updatedAt: getTodayISO(),
            matches: parsed,
          };
          setPayload((prev) => ({
            careers: [imported, ...prev.careers],
            activeCareerId: imported.id,
          }));
          setView('dashboard');
        } else {
          alert('JSON no reconocido.');
        }
      } catch {
        alert('Error al leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const seasons = useMemo(() => {
    if (!activeCareer) return [];
    const set = new Set<string>([activeCareer.startSeason]);
    activeCareer.matches.forEach((m) => set.add(m.season));
    return Array.from(set);
  }, [activeCareer]);

  const visibleMatches = useMemo(() => {
    if (!activeCareer) return [];
    if (seasonFilter === 'ALL') return activeCareer.matches;
    return activeCareer.matches.filter((m) => m.season === seasonFilter);
  }, [activeCareer, seasonFilter]);

  const stats = useMemo(() => {
    const played = visibleMatches.length;
    const totalGoals = visibleMatches.reduce((a, m) => a + m.goals, 0);
    const totalAssists = visibleMatches.reduce((a, m) => a + m.assists, 0);
    const totalYellow = visibleMatches.reduce((a, m) => a + m.yellowCards, 0);
    const totalRed = visibleMatches.reduce((a, m) => a + m.redCards, 0);
    const avgRating =
      played > 0 ? visibleMatches.reduce((a, m) => a + m.rating, 0) / played : 0;
    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const m of visibleMatches) {
      const r = getMatchResult(m.teamGoals, m.opponentGoals);
      if (r === 'V') wins++;
      else if (r === 'E') draws++;
      else losses++;
    }
    return { played, totalGoals, totalAssists, totalYellow, totalRed, avgRating, wins, draws, losses };
  }, [visibleMatches]);

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-100 selection:bg-[#CE1419]/40">
      {/* Barra superior neón */}
      <header className="sticky top-0 z-30 border-b border-[#CE1419]/35 bg-[#09090d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CE1419] bg-[#CE1419]/20 font-black tracking-tighter text-[#ff3b42] shadow-[0_0_16px_rgba(206,20,25,0.5)]">
              FC
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-wide text-white">
                  EA FC CAREER <span className="text-[#ff3b42]">NEXUS</span>
                </span>
                {activeCareer && view === 'dashboard' && (
                  <span className="rounded border border-[#CE1419]/50 bg-[#CE1419]/15 px-2 py-0.5 text-[11px] font-bold text-[#ff6b70]">
                    {activeCareer.edition.replace('FC', 'FC ')} · {activeCareer.mode}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400">
                {view === 'hub'
                  ? 'Selector de carreras · Base de datos local por navegador'
                  : `${activeCareer?.name} — Club: ${activeCareer?.club}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {view === 'dashboard' && (
              <button
                type="button"
                onClick={() => setView('hub')}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#CE1419] hover:text-white"
              >
                ← Carreras
              </button>
            )}
            <button
              type="button"
              onClick={handleExportJSON}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
            >
              Exportar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border border-[#CE1419]/60 bg-[#CE1419]/15 px-3 py-1.5 text-xs font-semibold text-[#ff7378] hover:bg-[#CE1419]/25"
            >
              Importar JSON
            </button>
          </div>
        </div>
      </header>

      {/* HUB DE CARRERAS (Pantalla inicial) */}
      {view === 'hub' ? (
        <main className="mx-auto max-w-6xl px-4 py-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ff484e]">
                Modo Carrera · FC 24 – FC 27
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-white">
                Elige o crea tu carrera
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Cada amigo o navegador mantiene su propia base de datos local aislada.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="neon-btn-red rounded-xl px-5 py-3 text-sm font-bold text-white transition"
            >
              + Nueva Carrera
            </button>
          </div>

          {payload.careers.length === 0 ? (
            <div className="neon-panel rounded-2xl p-10 text-center">
              <p className="text-lg font-bold text-white">No tienes carreras guardadas todavía</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
                Crea una nueva carrera eligiendo tu edición de EA FC (24 a 27), club y modo, o importa un respaldo JSON.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="neon-btn-red mt-6 rounded-xl px-6 py-2.5 text-sm font-bold text-white"
              >
                Crear primera carrera
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {payload.careers.map((career) => {
                const g = career.matches.reduce((a, m) => a + m.goals, 0);
                const as = career.matches.reduce((a, m) => a + m.assists, 0);
                return (
                  <div
                    key={career.id}
                    className="neon-panel group flex flex-col justify-between rounded-2xl p-5 transition hover:border-[#ff3b42]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-[#CE1419]/20 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider text-[#ff6b70]">
                          {career.edition.replace('FC', 'EA FC ')}
                        </span>
                        <span className="text-[11px] font-medium text-zinc-400">
                          {career.mode} · {career.startSeason}
                        </span>
                      </div>
                      <h2 className="mt-3 text-xl font-extrabold text-white">{career.name}</h2>
                      <p className="text-sm font-semibold text-[#ff5b61]">{career.club}</p>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-zinc-800/80 bg-black/50 p-3 text-center">
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">PJ</div>
                        <div className="text-base font-bold text-white">{career.matches.length}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">Goles</div>
                        <div className="text-base font-bold text-[#ff5b61]">{g}</div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase text-zinc-500">Asist.</div>
                        <div className="text-base font-bold text-zinc-200">{as}</div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCareer(career.id)}
                        className="neon-btn-red flex-1 rounded-xl py-2 text-xs font-bold text-white"
                      >
                        Cargar Dashboard
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCareer(career.id)}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-2 text-xs font-semibold text-zinc-400 hover:border-red-500/60 hover:text-red-400"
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
        /* DASHBOARD DE LA CARRERA ACTIVA */
        activeCareer && (
          <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
            {/* Cabecera de carrera + filtro de temporada */}
            <div className="neon-panel flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-[#ff484e]">
                  {activeCareer.edition.replace('FC', 'EA FC ')} · Modo {activeCareer.mode}
                </div>
                <h1 className="text-2xl font-black text-white">
                  {activeCareer.name} <span className="text-zinc-500">/</span>{' '}
                  <span className="text-[#ff5b61]">{activeCareer.club}</span>
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-zinc-400">Temporada:</label>
                <select
                  value={seasonFilter}
                  onChange={(e) => setSeasonFilter(e.target.value)}
                  className="rounded-lg border border-[#CE1419]/40 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-white outline-none"
                >
                  <option value="ALL">Todas</option>
                  {seasons.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* KPIs Neón */}
            <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="neon-panel rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Partidos</p>
                <p className="mt-1 text-3xl font-black text-white">{stats.played}</p>
                <p className="mt-1 text-xs text-zinc-400">
                  {stats.wins}V · {stats.draws}E · {stats.losses}D
                </p>
              </div>
              <div className="neon-panel rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Goles / Asist.</p>
                <p className="mt-1 text-3xl font-black text-[#ff484e]">
                  {stats.totalGoals} / {stats.totalAssists}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  G+A: {stats.totalGoals + stats.totalAssists}
                </p>
              </div>
              <div className="neon-panel rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Valoración</p>
                <p className="mt-1 text-3xl font-black text-white">
                  {stats.avgRating.toFixed(2)}
                </p>
                <p className="mt-1 text-xs text-zinc-400">Media general</p>
              </div>
              <div className="neon-panel rounded-2xl p-4">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Tarjetas</p>
                <p className="mt-1 text-3xl font-black">
                  <span className="text-amber-400">{stats.totalYellow}</span>
                  <span className="mx-1.5 text-zinc-600">/</span>
                  <span className="text-[#ff3b42]">{stats.totalRed}</span>
                </p>
                <p className="mt-1 text-xs text-zinc-400">Amarillas / Rojas</p>
              </div>
            </section>

            {/* Formulario Registrar Partido */}
            <section className="neon-panel rounded-2xl p-5">
              <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#ff5b61]">
                Registrar partido ({activeCareer.edition.replace('FC', 'EA FC ')})
              </h2>
              <form onSubmit={handleAddMatch} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">Fecha</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#CE1419]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">Temporada</label>
                    <input
                      type="text"
                      value={season}
                      onChange={(e) => setSeason(e.target.value)}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#CE1419]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">Competencia</label>
                    <input
                      type="text"
                      list="competitions-list"
                      value={competition}
                      onChange={(e) => setCompetition(e.target.value)}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#CE1419]"
                    />
                    <datalist id="competitions-list">
                      {DEFAULT_COMPETITIONS.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-400">Condición</label>
                    <select
                      value={venue}
                      onChange={(e) => setVenue(e.target.value as Venue)}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#CE1419]"
                    >
                      <option value="Local">Local</option>
                      <option value="Visita">Visita</option>
                      <option value="Neutral">Neutral</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">Rival</label>
                  <OpponentPicker
                    value={opponent}
                    onChange={setOpponent}
                    edition={activeCareer.edition}
                    competitionCountry={
                      competition === 'Liga Nacional' ? activeCareer.leagueCountry : competition
                    }
                    placeholder="Buscar rival del catálogo..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Goles Equipo</label>
                    <input
                      type="number"
                      min={0}
                      value={teamGoals}
                      onChange={(e) => setTeamGoals(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Goles Rival</label>
                    <input
                      type="number"
                      min={0}
                      value={opponentGoals}
                      onChange={(e) => setOpponentGoals(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Tus Goles</label>
                    <input
                      type="number"
                      min={0}
                      value={goals}
                      onChange={(e) => setGoals(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Asistencias</label>
                    <input
                      type="number"
                      min={0}
                      value={assists}
                      onChange={(e) => setAssists(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Amarillas</label>
                    <input
                      type="number"
                      min={0}
                      value={yellowCards}
                      onChange={(e) => setYellowCards(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Rojas</label>
                    <input
                      type="number"
                      min={0}
                      value={redCards}
                      onChange={(e) => setRedCards(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Nota</label>
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={10}
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!opponent.trim()}
                    className="neon-btn-red rounded-xl px-6 py-2.5 text-sm font-bold text-white disabled:opacity-40"
                  >
                    Guardar partido
                  </button>
                </div>
              </form>
            </section>

            {/* Historial */}
            <section className="neon-panel overflow-hidden rounded-2xl">
              <div className="border-b border-zinc-800/90 px-5 py-3">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-200">
                  Historial de partidos ({visibleMatches.length})
                </h2>
              </div>
              {visibleMatches.length === 0 ? (
                <p className="p-8 text-center text-sm text-zinc-500">
                  Aún no hay partidos en esta carrera.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-black/60 text-[11px] uppercase text-zinc-400">
                      <tr>
                        <th className="px-4 py-2.5">Fecha</th>
                        <th className="px-4 py-2.5">Rival</th>
                        <th className="px-4 py-2.5">Competencia</th>
                        <th className="px-4 py-2.5 text-center">Resultado</th>
                        <th className="px-4 py-2.5 text-center">G / A</th>
                        <th className="px-4 py-2.5 text-center">Nota</th>
                        <th className="px-4 py-2.5 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/70">
                      {visibleMatches.map((m) => {
                        const r = getMatchResult(m.teamGoals, m.opponentGoals);
                        const badge =
                          r === 'V'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : r === 'E'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-[#CE1419]/20 text-[#ff6b70] border border-[#CE1419]/40';
                        return (
                          <tr key={m.id} className="hover:bg-white/[0.02]">
                            <td className="px-4 py-2.5 text-xs text-zinc-400">{m.date}</td>
                            <td className="px-4 py-2.5 font-semibold text-white">
                              {m.opponent}{' '}
                              <span className="text-[11px] text-zinc-500">({m.venue})</span>
                            </td>
                            <td className="px-4 py-2.5 text-xs text-zinc-300">{m.competition}</td>
                            <td className="px-4 py-2.5 text-center">
                              <span className={`rounded px-2 py-0.5 text-xs font-bold ${badge}`}>
                                {r} {m.teamGoals}-{m.opponentGoals}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-center text-xs">
                              {m.goals} / {m.assists}
                            </td>
                            <td className="px-4 py-2.5 text-center text-xs font-bold">
                              {m.rating.toFixed(1)}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteMatch(m.id)}
                                className="text-xs text-zinc-500 hover:text-[#ff484e]"
                              >
                                Eliminar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </main>
        )
      )}

      {/* Modal Crear Carrera */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="neon-panel w-full max-w-lg rounded-2xl p-6">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2 className="text-lg font-black text-white">Nueva Carrera</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-sm text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCareer} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Edición EA FC</label>
                  <select
                    value={careerEdition}
                    onChange={(e) => setCareerEdition(e.target.value as GameEdition)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                  >
                    {GAME_EDITIONS.map((ed) => (
                      <option key={ed.id} value={ed.id}>
                        {ed.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Modo</label>
                  <select
                    value={careerMode}
                    onChange={(e) => setCareerMode(e.target.value as CareerMode)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                  >
                    <option value="Mánager">Mánager</option>
                    <option value="Jugador">Jugador</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Nombre de la partida</label>
                  <input
                    type="text"
                    value={careerName}
                    onChange={(e) => setCareerName(e.target.value)}
                    placeholder="Ej: Camino a la Libertadores"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Temporada inicial</label>
                  <input
                    type="text"
                    value={careerStartSeason}
                    onChange={(e) => setCareerStartSeason(e.target.value)}
                    placeholder="2026/27"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">País / Liga base</label>
                <select
                  value={careerCountry}
                  onChange={(e) => setCareerCountry(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                >
                  {COUNTRIES_FOR_FILTER.map((c) => (
                    <option key={c || 'global'} value={c}>
                      {c || 'Global / Multiliga'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">Tu equipo</label>
                <OpponentPicker
                  value={careerClub}
                  onChange={setCareerClub}
                  edition={careerEdition}
                  competitionCountry={careerCountry}
                  placeholder="Busca o escribe tu club..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!careerClub.trim()}
                  className="neon-btn-red rounded-xl px-5 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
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