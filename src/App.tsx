import React, { useEffect, useMemo, useRef, useState } from 'react';
import { OpponentPicker } from './components/OpponentPicker';
import { GAME_EDITIONS, type GameEdition } from './data/teams';

type Venue = 'Local' | 'Visita' | 'Neutral';

interface MatchRecord {
  id: string;
  edition: GameEdition;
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

const STORAGE_KEY = 'eafc_career_tracker_v1';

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

function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function getMatchResult(teamGoals: number, opponentGoals: number): 'V' | 'E' | 'D' {
  if (teamGoals > opponentGoals) return 'V';
  if (teamGoals === opponentGoals) return 'E';
  return 'D';
}

export function App() {
  const [matches, setMatches] = useState<MatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Estado del formulario
  const [edition, setEdition] = useState<GameEdition>('FC27');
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

  const [filterEdition, setFilterEdition] = useState<'ALL' | GameEdition>('ALL');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
    } catch (err) {
      console.error('Error guardando en localStorage:', err);
    }
  }, [matches]);

  const filteredMatches = useMemo(() => {
    if (filterEdition === 'ALL') return matches;
    return matches.filter((m) => (m.edition ?? 'FC24') === filterEdition);
  }, [matches, filterEdition]);

  const stats = useMemo(() => {
    const played = filteredMatches.length;
    const totalGoals = filteredMatches.reduce((acc, m) => acc + m.goals, 0);
    const totalAssists = filteredMatches.reduce((acc, m) => acc + m.assists, 0);
    const totalYellow = filteredMatches.reduce((acc, m) => acc + m.yellowCards, 0);
    const totalRed = filteredMatches.reduce((acc, m) => acc + m.redCards, 0);
    const avgRating =
      played > 0
        ? filteredMatches.reduce((acc, m) => acc + m.rating, 0) / played
        : 0;

    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (const m of filteredMatches) {
      const res = getMatchResult(m.teamGoals, m.opponentGoals);
      if (res === 'V') wins++;
      else if (res === 'E') draws++;
      else losses++;
    }

    return {
      played,
      totalGoals,
      totalAssists,
      totalYellow,
      totalRed,
      avgRating,
      wins,
      draws,
      losses,
    };
  }, [filteredMatches]);

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opponent.trim()) return;

    const newMatch: MatchRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      edition,
      date,
      season: season.trim() || '2026/27',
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

    setMatches((prev) => [newMatch, ...prev]);
    setOpponent('');
    setTeamGoals(0);
    setOpponentGoals(0);
    setGoals(0);
    setAssists(0);
    setYellowCards(0);
    setRedCards(0);
    setRating(7.0);
  };

  const handleDeleteMatch = (id: string) => {
    setMatches((prev) => prev.filter((m) => m.id !== id));
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(matches, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eafc-career-backup-${getTodayISO()}.json`;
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
        if (Array.isArray(parsed)) {
          setMatches(parsed);
        } else {
          alert('El archivo JSON no tiene un formato válido de lista de partidos.');
        }
      } catch {
        alert('No se pudo leer el archivo JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row">
        {/* Barra lateral */}
        <aside className="flex w-full flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 lg:w-64 lg:shrink-0">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-emerald-400">
              EA FC Career Tracker
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Datos guardados localmente en tu navegador (FC 24 – FC 27).
            </p>
          </div>

          <div className="space-y-2 border-t border-zinc-800 pt-3">
            <label className="block text-xs font-medium text-zinc-400">
              Filtrar historial por juego
            </label>
            <select
              value={filterEdition}
              onChange={(e) => setFilterEdition(e.target.value as 'ALL' | GameEdition)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
            >
              <option value="ALL">Todas las ediciones</option>
              {GAME_EDITIONS.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-auto flex flex-col gap-2 border-t border-zinc-800 pt-3">
            <button
              type="button"
              onClick={handleExportJSON}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700"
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
              className="w-full rounded-lg border border-emerald-600/50 bg-emerald-600/20 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-600/30"
            >
              Importar JSON
            </button>
          </div>
        </aside>

        {/* Contenido principal */}
        <main className="flex-1 space-y-6">
          {/* Tarjetas de resumen */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">Partidos</p>
              <p className="mt-1 text-2xl font-bold">{stats.played}</p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {stats.wins}V · {stats.draws}E · {stats.losses}D
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">Goles / Asist.</p>
              <p className="mt-1 text-2xl font-bold text-emerald-400">
                {stats.totalGoals} / {stats.totalAssists}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">
                G+A: {stats.totalGoals + stats.totalAssists}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">Valoración media</p>
              <p className="mt-1 text-2xl font-bold">
                {stats.avgRating.toFixed(2)}
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">Escala 1.0 – 10.0</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs text-zinc-400">Tarjetas</p>
              <p className="mt-1 text-2xl font-bold">
                <span className="text-amber-400">{stats.totalYellow}</span>
                <span className="mx-1.5 text-zinc-600">/</span>
                <span className="text-red-500">{stats.totalRed}</span>
              </p>
              <p className="mt-1 text-[11px] text-zinc-500">Amarillas / Rojas</p>
            </div>
          </section>

          {/* Formulario de registro */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Registrar partido
            </h2>
            <form onSubmit={handleAddMatch} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Edición EA FC
                  </label>
                  <select
                    value={edition}
                    onChange={(e) => setEdition(e.target.value as GameEdition)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  >
                    {GAME_EDITIONS.map((ed) => (
                      <option key={ed.id} value={ed.id}>
                        {ed.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Temporada
                  </label>
                  <input
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="2026/27"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Condición (Local/Visita)
                  </label>
                  <select
                    value={venue}
                    onChange={(e) => setVenue(e.target.value as Venue)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  >
                    <option value="Local">Local</option>
                    <option value="Visita">Visita</option>
                    <option value="Neutral">Neutral</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Competencia
                  </label>
                  <input
                    type="text"
                    list="competitions-list"
                    value={competition}
                    onChange={(e) => setCompetition(e.target.value)}
                    placeholder="Ej: Liga, Champions, Libertadores..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                  <datalist id="competitions-list">
                    {DEFAULT_COMPETITIONS.map((comp) => (
                      <option key={comp} value={comp} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Rival ({edition.replace('FC', 'EA FC ')})
                  </label>
                  <OpponentPicker
                    value={opponent}
                    onChange={setOpponent}
                    edition={edition}
                    competitionCountry={competition}
                    placeholder="Buscar o escribir rival..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Goles Equipo
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={teamGoals}
                    onChange={(e) => setTeamGoals(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Goles Rival
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={opponentGoals}
                    onChange={(e) => setOpponentGoals(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Tus Goles
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={goals}
                    onChange={(e) => setGoals(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Asistencias
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={assists}
                    onChange={(e) => setAssists(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    T. Amarillas
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={yellowCards}
                    onChange={(e) => setYellowCards(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    T. Rojas
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={redCards}
                    onChange={(e) => setRedCards(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Valoración
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={10}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!opponent.trim()}
                  className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Guardar partido
                </button>
              </div>
            </form>
          </section>

          {/* Tabla de historial */}
          <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/70">
            <div className="border-b border-zinc-800 px-5 py-3">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                Historial de partidos ({filteredMatches.length})
              </h2>
            </div>

            {filteredMatches.length === 0 ? (
              <p className="p-6 text-center text-sm text-zinc-500">
                Aún no hay partidos registrados para este filtro.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-zinc-950/60 text-[11px] uppercase tracking-wider text-zinc-400">
                    <tr>
                      <th className="px-4 py-2.5">Juego</th>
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
                    {filteredMatches.map((m) => {
                      const res = getMatchResult(m.teamGoals, m.opponentGoals);
                      const badgeClass =
                        res === 'V'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : res === 'E'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-red-500/15 text-red-400';

                      return (
                        <tr key={m.id} className="hover:bg-zinc-800/40">
                          <td className="px-4 py-2.5 text-xs font-medium text-zinc-300">
                            {(m.edition ?? 'FC24').replace('FC', 'FC ')}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-zinc-400">
                            {m.date}
                          </td>
                          <td className="px-4 py-2.5 font-medium text-zinc-100">
                            {m.opponent}
                            <span className="ml-2 text-[10px] text-zinc-500">
                              ({m.venue})
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-zinc-300">
                            {m.competition}
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span
                              className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${badgeClass}`}
                            >
                              {res} {m.teamGoals}-{m.opponentGoals}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-center text-xs text-zinc-200">
                            {m.goals} / {m.assists}
                          </td>
                          <td className="px-4 py-2.5 text-center text-xs font-semibold text-zinc-100">
                            {m.rating.toFixed(1)}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteMatch(m.id)}
                              className="text-xs text-zinc-500 hover:text-red-400"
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
      </div>
    </div>
  );
}

export default App;