import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  Calendar,
  Swords,
  TrendingUp,
  Shield,
  Trophy,
  Award,
  Medal,
  Flame,
  Plus,
  ArrowRightLeft,
  Download,
  Upload,
  Trash2,
} from 'lucide-react';
import type {
  AwardRecord,
  Career,
  ClubStint,
  FinalRecord,
  MatchRecord,
  MatchVenue,
  TrophyRecord,
} from './types/career';
import { LEAGUE_PRESETS, getCompetitionsForLeague } from './data/leagues';
import {
  loadCareers,
  saveCareers,
  createCareer,
  exportCareersToJSON,
  importCareersFromJSON,
} from './store/storage';
import {
  computeRivalStats,
  computeSeasonStats,
  computeTournamentStats,
} from './utils/stats';
import { CareerExtras } from './components/CareerExtras';
import { PerformanceCharts } from './components/PerformanceCharts';
import { OpponentPicker } from './components/OpponentPicker';

type TabKey =
  | 'perfil'
  | 'partidos'
  | 'rivales'
  | 'temporadas'
  | 'clubes'
  | 'torneos'
  | 'palmares'
  | 'premios'
  | 'finales';

const NAV_ITEMS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'perfil', label: 'Perfil', icon: <User size={18} /> },
  { key: 'partidos', label: 'Partidos', icon: <Calendar size={18} /> },
  { key: 'rivales', label: 'Rivales', icon: <Swords size={18} /> },
  { key: 'temporadas', label: 'Temporadas', icon: <TrendingUp size={18} /> },
  { key: 'clubes', label: 'Clubes', icon: <Shield size={18} /> },
  { key: 'torneos', label: 'Torneos', icon: <Trophy size={18} /> },
  { key: 'palmares', label: 'Palmarés', icon: <Medal size={18} /> },
  { key: 'premios', label: 'Premios', icon: <Award size={18} /> },
  { key: 'finales', label: 'Finales', icon: <Flame size={18} /> },
];

export default function App() {
  const [careers, setCareers] = useState<Career[]>(() => loadCareers());
  const [activeCareerId, setActiveCareerId] = useState<string | null>(
    () => loadCareers()[0]?.id ?? null
  );
  const [activeTab, setActiveTab] = useState<TabKey>('perfil');

  const [showNewCareer, setShowNewCareer] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  // Filtros compartidos para Partidos, Temporadas y Torneos
  const [filterSeason, setFilterSeason] = useState('all');
  const [filterClub, setFilterClub] = useState('all');
  const [filterCompetition, setFilterCompetition] = useState('all');

  // Form: Nueva carrera
  const [ncTitle, setNcTitle] = useState('');
  const [ncName, setNcName] = useState('');
  const [ncNationality, setNcNationality] = useState('Chilena');
  const [ncPosition, setNcPosition] = useState('MCO');
  const [ncFoot, setNcFoot] = useState<'Derecha' | 'Izquierda' | 'Ambas'>('Derecha');
  const [ncNumber, setNcNumber] = useState(10);
  const [ncClub, setNcClub] = useState('');
  const [ncLeagueId, setNcLeagueId] = useState('serie-a');
  const [ncCustomLeague, setNcCustomLeague] = useState('');
  const [ncSeason, setNcSeason] = useState('25/26');

  // Form: Traspaso (incluye media, valor y salario)
  const [trClub, setTrClub] = useState('');
  const [trLeagueId, setTrLeagueId] = useState('premier-league');
  const [trCustomLeague, setTrCustomLeague] = useState('');
  const [trSeason, setTrSeason] = useState('26/27');
  const [trIncludeContinental, setTrIncludeContinental] = useState(true);
  const [trOvr, setTrOvr] = useState<number | ''>('');
  const [trMarketValue, setTrMarketValue] = useState('');
  const [trSalary, setTrSalary] = useState('');

  // Edición rápida de etapa de club
  const [editingStintId, setEditingStintId] = useState<string | null>(null);
  const [stintOvr, setStintOvr] = useState('');
  const [stintValue, setStintValue] = useState('');
  const [stintSalary, setStintSalary] = useState('');

  useEffect(() => {
    saveCareers(careers);
  }, [careers]);

  const activeCareer = useMemo(
    () => careers.find((c) => c.id === activeCareerId) ?? null,
    [careers, activeCareerId]
  );

  const currentStint: ClubStint | null = useMemo(() => {
    if (!activeCareer || activeCareer.clubStints.length === 0) return null;
    return activeCareer.clubStints[activeCareer.clubStints.length - 1];
  }, [activeCareer]);

  // Form: Partido (crear o editar)
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [matchSeason, setMatchSeason] = useState('25/26');
  const [matchOpponent, setMatchOpponent] = useState('');
  const [matchCompetition, setMatchCompetition] = useState('');
  const [matchVenue, setMatchVenue] = useState<MatchVenue>('Local');
  const [matchDate, setMatchDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [matchGoals, setMatchGoals] = useState(0);
  const [matchAssists, setMatchAssists] = useState(0);
  const [matchYellow, setMatchYellow] = useState(0);
  const [matchRed, setMatchRed] = useState(0);
  const [matchTeamGoals, setMatchTeamGoals] = useState(2);
  const [matchOppGoals, setMatchOppGoals] = useState(0);
  const [matchRating, setMatchRating] = useState(7.5);
  const [matchMvp, setMatchMvp] = useState(false);

  useEffect(() => {
    setFilterSeason('all');
    setFilterClub('all');
    setFilterCompetition('all');
    setEditingMatchId(null);
    setEditingStintId(null);
  }, [activeCareerId]);

  useEffect(() => {
    if (editingMatchId) return;
    const firstComp = currentStint?.competitions[0] ?? 'Amistoso';
    setMatchCompetition(firstComp);
    if (currentStint?.startSeason) {
      setMatchSeason(currentStint.startSeason);
    }
  }, [currentStint?.id, currentStint?.competitions, currentStint?.startSeason, editingMatchId]);

  const resetMatchForm = () => {
    setEditingMatchId(null);
    setMatchOpponent('');
    setMatchGoals(0);
    setMatchAssists(0);
    setMatchYellow(0);
    setMatchRed(0);
    setMatchTeamGoals(2);
    setMatchOppGoals(0);
    setMatchRating(7.5);
    setMatchMvp(false);
    setMatchCompetition(currentStint?.competitions[0] ?? 'Amistoso');
    if (currentStint?.startSeason) setMatchSeason(currentStint.startSeason);
  };

  const handleStartEditMatch = (m: MatchRecord) => {
    setEditingMatchId(m.id);
    setMatchSeason(m.season);
    setMatchOpponent(m.opponent);
    setMatchCompetition(m.competition);
    setMatchVenue(m.venue);
    setMatchDate(m.date);
    setMatchGoals(m.goals);
    setMatchAssists(m.assists);
    setMatchYellow(m.yellowCards);
    setMatchRed(m.redCards);
    setMatchTeamGoals(m.teamGoals);
    setMatchOppGoals(m.opponentGoals);
    setMatchRating(m.rating);
    setMatchMvp(m.mvp);
  };

  const handleCreateCareer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ncName.trim() || !ncClub.trim()) return;

    const career = createCareer({
      title: ncTitle.trim(),
      name: ncName.trim(),
      nationality: ncNationality.trim(),
      position: ncPosition.trim(),
      preferredFoot: ncFoot,
      number: Number(ncNumber) || 10,
      club: ncClub.trim(),
      leagueId: ncLeagueId,
      season: ncSeason.trim() || '25/26',
      customLeagueName: ncLeagueId === 'custom' ? ncCustomLeague.trim() : undefined,
    });

    setCareers((prev) => [...prev, career]);
    setActiveCareerId(career.id);
    setShowNewCareer(false);
    setNcTitle('');
    setNcName('');
    setNcClub('');
    setNcCustomLeague('');
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !trClub.trim()) return;

    const preset = LEAGUE_PRESETS.find((l) => l.id === trLeagueId);
    const competitions = getCompetitionsForLeague(trLeagueId, trIncludeContinental);

    const newStint: ClubStint = {
      id: crypto.randomUUID(),
      club: trClub.trim(),
      country: preset?.country ?? 'Otro',
      leagueId: trLeagueId,
      leagueName:
        trLeagueId === 'custom'
          ? trCustomLeague.trim() || 'Liga Personalizada'
          : preset?.name || 'Liga',
      startSeason: trSeason.trim(),
      competitions,
      ovr: trOvr === '' ? undefined : Number(trOvr),
      marketValue: trMarketValue.trim() || undefined,
      salary: trSalary.trim() || undefined,
    };

    setCareers((prev) =>
      prev.map((c) => {
        if (c.id !== activeCareer.id) return c;
        const updatedStints = c.clubStints.map((s, idx) =>
          idx === c.clubStints.length - 1 && !s.endSeason
            ? { ...s, endSeason: trSeason.trim() }
            : s
        );
        return {
          ...c,
          profile: {
            ...c.profile,
            currentClub: trClub.trim(),
            currentLeagueId: trLeagueId,
          },
          clubStints: [...updatedStints, newStint],
        };
      })
    );

    setShowTransfer(false);
    setTrClub('');
    setTrCustomLeague('');
    setTrOvr('');
    setTrMarketValue('');
    setTrSalary('');
  };

  const handleStartEditStint = (s: ClubStint) => {
    setEditingStintId(s.id);
    setStintOvr(s.ovr !== undefined ? String(s.ovr) : '');
    setStintValue(s.marketValue ?? '');
    setStintSalary(s.salary ?? '');
  };

  const handleSaveStint = (stintId: string) => {
    updateCareer((c) => ({
      ...c,
      clubStints: c.clubStints.map((s) =>
        s.id === stintId
          ? {
              ...s,
              ovr: stintOvr.trim() === '' ? undefined : Number(stintOvr),
              marketValue: stintValue.trim() || undefined,
              salary: stintSalary.trim() || undefined,
            }
          : s
      ),
    }));
    setEditingStintId(null);
  };

  const handleDeleteCareer = () => {
    if (!activeCareer) return;
    if (!confirm(`¿Eliminar la carrera "${activeCareer.title}"?`)) return;
    const next = careers.filter((c) => c.id !== activeCareer.id);
    setCareers(next);
    setActiveCareerId(next[0]?.id ?? null);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importCareersFromJSON(file);
      setCareers(imported);
      setActiveCareerId(imported[0]?.id ?? null);
    } catch {
      alert('No se pudo importar el archivo JSON.');
    }
    e.target.value = '';
  };

  const handleSaveMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCareer || !matchOpponent.trim()) return;

    const result =
      matchTeamGoals > matchOppGoals
        ? 'Victoria'
        : matchTeamGoals < matchOppGoals
        ? 'Derrota'
        : 'Empate';

    const existing = editingMatchId
      ? activeCareer.matches.find((m) => m.id === editingMatchId)
      : undefined;

    const record: MatchRecord = {
      id: editingMatchId ?? crypto.randomUUID(),
      season: matchSeason.trim() || '25/26',
      club: existing?.club ?? activeCareer.profile.currentClub,
      opponent: matchOpponent.trim(),
      competition: matchCompetition || currentStint?.competitions[0] || 'Amistoso',
      venue: matchVenue,
      date: matchDate,
      goals: Number(matchGoals) || 0,
      assists: Number(matchAssists) || 0,
      yellowCards: Number(matchYellow) || 0,
      redCards: Number(matchRed) || 0,
      teamGoals: Number(matchTeamGoals) || 0,
      opponentGoals: Number(matchOppGoals) || 0,
      result,
      rating: Number(matchRating) || 6.0,
      mvp: matchMvp,
    };

    setCareers((prev) =>
      prev.map((c) => {
        if (c.id !== activeCareer.id) return c;
        const nextMatches = editingMatchId
          ? c.matches.map((m) => (m.id === editingMatchId ? record : m))
          : [record, ...c.matches];
        return { ...c, matches: nextMatches };
      })
    );

    resetMatchForm();
  };

  const handleDeleteMatch = (matchId: string) => {
    if (!activeCareer) return;
    setCareers((prev) =>
      prev.map((c) =>
        c.id === activeCareer.id
          ? { ...c, matches: c.matches.filter((m) => m.id !== matchId) }
          : c
      )
    );
    if (editingMatchId === matchId) resetMatchForm();
  };

  const updateCareer = (fn: (c: Career) => Career) => {
    if (!activeCareer) return;
    setCareers((prev) => prev.map((c) => (c.id === activeCareer.id ? fn(c) : c)));
  };

  const filterOptions = useMemo(() => {
    if (!activeCareer) return { seasons: [], clubs: [], competitions: [] };
    const seasons = new Set<string>();
    const clubs = new Set<string>();
    const competitions = new Set<string>();
    activeCareer.clubStints.forEach((s) => {
      clubs.add(s.club);
      s.competitions.forEach((comp) => competitions.add(comp));
    });
    activeCareer.matches.forEach((m) => {
      seasons.add(m.season);
      clubs.add(m.club);
      competitions.add(m.competition);
    });
    return {
      seasons: Array.from(seasons),
      clubs: Array.from(clubs),
      competitions: Array.from(competitions),
    };
  }, [activeCareer]);

  const filteredMatches = useMemo(() => {
    if (!activeCareer) return [];
    return activeCareer.matches.filter((m) => {
      if (filterSeason !== 'all' && m.season !== filterSeason) return false;
      if (filterClub !== 'all' && m.club !== filterClub) return false;
      if (filterCompetition !== 'all' && m.competition !== filterCompetition) return false;
      return true;
    });
  }, [activeCareer, filterSeason, filterClub, filterCompetition]);

  const filteredCareer = useMemo<Career | null>(() => {
    if (!activeCareer) return null;
    return { ...activeCareer, matches: filteredMatches };
  }, [activeCareer, filteredMatches]);

  // KPIs rápidos
  const kpis = useMemo(() => {
    if (!activeCareer) return { pj: 0, g: 0, a: 0, ga: 0, avg: '0.00', t: 0 };
    const pj = activeCareer.matches.length;
    const g = activeCareer.matches.reduce((s, m) => s + m.goals, 0);
    const a = activeCareer.matches.reduce((s, m) => s + m.assists, 0);
    const avg =
      pj > 0
        ? (activeCareer.matches.reduce((s, m) => s + m.rating, 0) / pj).toFixed(2)
        : '0.00';
    return { pj, g, a, ga: g + a, avg, t: activeCareer.trophies.length };
  }, [activeCareer]);

  const rivalStats = useMemo(
    () => (filteredCareer ? computeRivalStats(filteredCareer.matches) : []),
    [filteredCareer]
  );
  const seasonStats = useMemo(
    () => (filteredCareer ? computeSeasonStats(filteredCareer) : []),
    [filteredCareer]
  );
  const tournamentStats = useMemo(
    () => (filteredCareer ? computeTournamentStats(filteredCareer) : []),
    [filteredCareer]
  );

  const showFilterBar =
    activeTab === 'partidos' || activeTab === 'temporadas' || activeTab === 'torneos';

  return (
    <div style={styles.layout}>
      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <div style={styles.brand}>
          <Trophy size={22} color="#CE1419" />
          <span>EA FC Career DB</span>
        </div>

        {/* Selector de carreras */}
        <div style={styles.careerBox}>
          <label style={styles.label}>Carrera activa</label>
          <select
            style={styles.select}
            value={activeCareerId ?? ''}
            onChange={(e) => setActiveCareerId(e.target.value)}
          >
            {careers.length === 0 && <option value="">Sin carreras aún</option>}
            {careers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <div style={styles.rowBtns}>
            <button style={styles.btnPrimary} onClick={() => setShowNewCareer(true)}>
              <Plus size={14} /> Nueva
            </button>
            {activeCareer && (
              <button style={styles.btnSecondary} onClick={() => setShowTransfer(true)}>
                <ArrowRightLeft size={14} /> Traspaso
              </button>
            )}
          </div>
        </div>

        {/* Menú de 9 secciones */}
        <nav style={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              style={{
                ...styles.navItem,
                ...(activeTab === item.key ? styles.navItemActive : {}),
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Respaldo local */}
        <div style={styles.backupBox}>
          <button
            style={styles.btnGhost}
            onClick={() => exportCareersToJSON(careers)}
            disabled={careers.length === 0}
          >
            <Download size={14} /> Exportar JSON
          </button>
          <label style={styles.btnGhost}>
            <Upload size={14} /> Importar JSON
            <input type="file" accept=".json" hidden onChange={handleImport} />
          </label>
          {activeCareer && (
            <button style={styles.btnDanger} onClick={handleDeleteCareer}>
              <Trash2 size={14} /> Borrar carrera
            </button>
          )}
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main style={styles.main}>
        {!activeCareer ? (
          <div style={styles.emptyCard}>
            <h2>Crea tu primera carrera</h2>
            <p style={{ color: '#9ca3af', marginBottom: 16 }}>
              Elige tu jugador, club y liga inicial. Las competiciones nacionales e
              internacionales se añadirán automáticamente.
            </p>
            <button style={styles.btnPrimary} onClick={() => setShowNewCareer(true)}>
              <Plus size={16} /> Crear Nueva Carrera
            </button>
          </div>
        ) : (
          <>
            <header style={styles.header}>
              <div>
                <h1 style={{ margin: 0, fontSize: 24 }}>{activeCareer.profile.name}</h1>
                <p style={{ margin: '4px 0 0', color: '#9ca3af' }}>
                  {activeCareer.profile.position} · #{activeCareer.profile.number} ·{' '}
                  <strong style={{ color: '#fff' }}>{activeCareer.profile.currentClub}</strong>{' '}
                  ({currentStint?.leagueName})
                  {currentStint?.ovr ? ` · OVR ${currentStint.ovr}` : ''}
                </p>
              </div>
              <div style={styles.badge}>
                {currentStint?.competitions.length ?? 0} competiciones activas
              </div>
            </header>

            {showFilterBar && (
              <div style={{ ...styles.card, marginBottom: 16, padding: 14 }}>
                <div style={styles.rowBtns}>
                  <select
                    style={styles.select}
                    value={filterSeason}
                    onChange={(e) => setFilterSeason(e.target.value)}
                  >
                    <option value="all">Todas las temporadas</option>
                    {filterOptions.seasons.map((s) => (
                      <option key={s} value={s}>
                        Temp. {s}
                      </option>
                    ))}
                  </select>
                  <select
                    style={styles.select}
                    value={filterClub}
                    onChange={(e) => setFilterClub(e.target.value)}
                  >
                    <option value="all">Todos los clubes</option>
                    {filterOptions.clubs.map((cl) => (
                      <option key={cl} value={cl}>
                        {cl}
                      </option>
                    ))}
                  </select>
                  <select
                    style={styles.select}
                    value={filterCompetition}
                    onChange={(e) => setFilterCompetition(e.target.value)}
                  >
                    <option value="all">Todas las competiciones</option>
                    {filterOptions.competitions.map((co) => (
                      <option key={co} value={co}>
                        {co}
                      </option>
                    ))}
                  </select>
                  {(filterSeason !== 'all' ||
                    filterClub !== 'all' ||
                    filterCompetition !== 'all') && (
                    <button
                      type="button"
                      style={{ ...styles.btnSecondary, flex: 'none' }}
                      onClick={() => {
                        setFilterSeason('all');
                        setFilterClub('all');
                        setFilterCompetition('all');
                      }}
                    >
                      Limpiar
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'perfil' && (
              <div>
                <div style={styles.kpiGrid}>
                  <KpiCard label="Partidos" value={kpis.pj} />
                  <KpiCard label="Goles" value={kpis.g} />
                  <KpiCard label="Asistencias" value={kpis.a} />
                  <KpiCard label="G + A" value={kpis.ga} />
                  <KpiCard label="Nota media" value={kpis.avg} />
                  <KpiCard label="Títulos" value={kpis.t} />
                </div>

                <PerformanceCharts
                  matches={activeCareer.matches}
                  seasonStats={computeSeasonStats(activeCareer)}
                  styles={styles}
                />

                <div style={styles.card}>
                  <h3 style={{ marginTop: 0 }}>Competiciones del club actual</h3>
                  <div style={styles.tagList}>
                    {currentStint?.competitions.map((comp) => (
                      <span key={comp} style={styles.tag}>
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'partidos' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <form style={styles.card} onSubmit={handleSaveMatch}>
                  <h3 style={{ marginTop: 0 }}>
                    {editingMatchId
                      ? 'Editar partido guardado'
                      : `Registrar partido (${activeCareer.profile.currentClub})`}
                  </h3>

                  <div style={styles.rowBtns}>
                    <label style={styles.fieldLabel}>
                      <span>Rival *</span>
                      <OpponentPicker
                        value={matchOpponent}
                        onChange={setMatchOpponent}
                        competition={matchCompetition}
                        clubCountry={currentStint?.country}
                        styles={styles}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Competición</span>
                      <select
                        style={styles.input}
                        value={matchCompetition}
                        onChange={(e) => setMatchCompetition(e.target.value)}
                      >
                        {(currentStint?.competitions ?? ['Amistoso']).map((comp) => (
                          <option key={comp} value={comp}>
                            {comp}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Temporada</span>
                      <input
                        style={styles.input}
                        placeholder="ej: 25/26"
                        value={matchSeason}
                        onChange={(e) => setMatchSeason(e.target.value)}
                      />
                    </label>
                  </div>

                  <div style={{ ...styles.rowBtns, marginTop: 10 }}>
                    <label style={styles.fieldLabel}>
                      <span>Condición</span>
                      <select
                        style={styles.input}
                        value={matchVenue}
                        onChange={(e) => setMatchVenue(e.target.value as MatchVenue)}
                      >
                        <option value="Local">Local</option>
                        <option value="Visitante">Visitante</option>
                        <option value="Neutral">Neutral</option>
                      </select>
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Fecha</span>
                      <input
                        style={styles.input}
                        type="date"
                        value={matchDate}
                        onChange={(e) => setMatchDate(e.target.value)}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Nota</span>
                      <input
                        style={styles.input}
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={matchRating}
                        onChange={(e) => setMatchRating(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                      gap: 8,
                      marginTop: 10,
                    }}
                  >
                    <label style={styles.fieldLabel}>
                      <span>Goles equipo</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchTeamGoals}
                        onChange={(e) => setMatchTeamGoals(Number(e.target.value))}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Goles rival</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchOppGoals}
                        onChange={(e) => setMatchOppGoals(Number(e.target.value))}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Mis goles</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchGoals}
                        onChange={(e) => setMatchGoals(Number(e.target.value))}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Asistencias</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchAssists}
                        onChange={(e) => setMatchAssists(Number(e.target.value))}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Amarillas</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchYellow}
                        onChange={(e) => setMatchYellow(Number(e.target.value))}
                      />
                    </label>
                    <label style={styles.fieldLabel}>
                      <span>Rojas</span>
                      <input
                        style={styles.input}
                        type="number"
                        min="0"
                        value={matchRed}
                        onChange={(e) => setMatchRed(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 12,
                    }}
                  >
                    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}>
                      <input
                        type="checkbox"
                        checked={matchMvp}
                        onChange={(e) => setMatchMvp(e.target.checked)}
                      />
                      MVP del partido
                    </label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {editingMatchId && (
                        <button
                          type="button"
                          style={{ ...styles.btnSecondary, flex: 'none' }}
                          onClick={resetMatchForm}
                        >
                          Cancelar edición
                        </button>
                      )}
                      <button type="submit" style={{ ...styles.btnPrimary, flex: 'none' }}>
                        {editingMatchId ? 'Actualizar partido' : 'Guardar partido'}
                      </button>
                    </div>
                  </div>
                </form>

                <div style={styles.card}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Fecha</th>
                        <th style={styles.th}>Competición</th>
                        <th style={styles.th}>Rival</th>
                        <th style={styles.th}>Marcador</th>
                        <th style={styles.th}>G / A</th>
                        <th style={styles.th}>Nota</th>
                        <th style={styles.th}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMatches.map((m) => (
                        <tr key={m.id}>
                          <td style={styles.td}>{m.date}</td>
                          <td style={styles.td}>{m.competition}</td>
                          <td style={styles.td}>
                            {m.opponent} ({m.club})
                          </td>
                          <td style={styles.td}>
                            {m.teamGoals}-{m.opponentGoals} ({m.result})
                          </td>
                          <td style={styles.td}>
                            {m.goals}G / {m.assists}A
                          </td>
                          <td style={styles.td}>
                            {m.rating.toFixed(1)}
                            {m.mvp ? ' · MVP' : ''}
                          </td>
                          <td style={{ ...styles.td, display: 'flex', gap: 6 }}>
                            <button
                              style={styles.btnSecondary}
                              onClick={() => handleStartEditMatch(m)}
                            >
                              Editar
                            </button>
                            <button
                              style={styles.btnDanger}
                              onClick={() => handleDeleteMatch(m.id)}
                            >
                              Borrar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'rivales' && (
              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Rivales (automático)</h3>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Rival</th>
                      <th style={styles.th}>PJ</th>
                      <th style={styles.th}>V/E/D</th>
                      <th style={styles.th}>GF-GC</th>
                      <th style={styles.th}>Mis G</th>
                      <th style={styles.th}>Mis A</th>
                      <th style={styles.th}>Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rivalStats.map((r) => (
                      <tr key={r.opponent}>
                        <td style={styles.td}>{r.opponent}</td>
                        <td style={styles.td}>{r.played}</td>
                        <td style={styles.td}>
                          {r.wins}/{r.draws}/{r.losses}
                        </td>
                        <td style={styles.td}>
                          {r.goalsFor}-{r.goalsAgainst}
                        </td>
                        <td style={styles.td}>{r.myGoals}</td>
                        <td style={styles.td}>{r.myAssists}</td>
                        <td style={styles.td}>{r.avgRating}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'temporadas' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <PerformanceCharts
                  matches={filteredMatches}
                  seasonStats={seasonStats}
                  styles={styles}
                />
                <div style={styles.card}>
                  <h3 style={{ marginTop: 0 }}>Temporadas (automático)</h3>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Temp.</th>
                        <th style={styles.th}>Club</th>
                        <th style={styles.th}>PJ</th>
                        <th style={styles.th}>G</th>
                        <th style={styles.th}>A</th>
                        <th style={styles.th}>G+A</th>
                        <th style={styles.th}>G/P</th>
                        <th style={styles.th}>Nota</th>
                        <th style={styles.th}>Títulos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seasonStats.map((s) => (
                        <tr key={`${s.season}-${s.club}`}>
                          <td style={styles.td}>{s.season}</td>
                          <td style={styles.td}>{s.club}</td>
                          <td style={styles.td}>{s.played}</td>
                          <td style={styles.td}>{s.goals}</td>
                          <td style={styles.td}>{s.assists}</td>
                          <td style={styles.td}>{s.ga}</td>
                          <td style={styles.td}>{s.goalsPerMatch}</td>
                          <td style={styles.td}>{s.avgRating}</td>
                          <td style={styles.td}>{s.trophies}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'clubes' && (
              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Historial de clubes y traspasos</h3>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Club</th>
                      <th style={styles.th}>Liga</th>
                      <th style={styles.th}>Etapa</th>
                      <th style={styles.th}>OVR</th>
                      <th style={styles.th}>Valor</th>
                      <th style={styles.th}>Salario</th>
                      <th style={styles.th}>Competiciones</th>
                      <th style={styles.th}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeCareer.clubStints.map((s) => {
                      const isEditing = editingStintId === s.id;
                      return (
                        <tr key={s.id}>
                          <td style={styles.td}>{s.club}</td>
                          <td style={styles.td}>
                            {s.leagueName} ({s.country})
                          </td>
                          <td style={styles.td}>
                            {s.startSeason} – {s.endSeason ?? 'Actual'}
                          </td>
                          <td style={styles.td}>
                            {isEditing ? (
                              <input
                                style={{ ...styles.input, width: 64, padding: '4px 6px' }}
                                type="number"
                                min="40"
                                max="99"
                                value={stintOvr}
                                onChange={(e) => setStintOvr(e.target.value)}
                              />
                            ) : (
                              s.ovr ?? '-'
                            )}
                          </td>
                          <td style={styles.td}>
                            {isEditing ? (
                              <input
                                style={{ ...styles.input, width: 96, padding: '4px 6px' }}
                                placeholder="ej: 45M €"
                                value={stintValue}
                                onChange={(e) => setStintValue(e.target.value)}
                              />
                            ) : (
                              s.marketValue ?? '-'
                            )}
                          </td>
                          <td style={styles.td}>
                            {isEditing ? (
                              <input
                                style={{ ...styles.input, width: 96, padding: '4px 6px' }}
                                placeholder="ej: 120k/sem"
                                value={stintSalary}
                                onChange={(e) => setStintSalary(e.target.value)}
                              />
                            ) : (
                              s.salary ?? '-'
                            )}
                          </td>
                          <td style={styles.td}>{s.competitions.join(', ')}</td>
                          <td style={styles.td}>
                            {isEditing ? (
                              <button
                                style={styles.btnPrimary}
                                onClick={() => handleSaveStint(s.id)}
                              >
                                Guardar
                              </button>
                            ) : (
                              <button
                                style={styles.btnSecondary}
                                onClick={() => handleStartEditStint(s)}
                              >
                                Editar
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'torneos' && (
              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Torneos (automático)</h3>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Competición</th>
                      <th style={styles.th}>PJ</th>
                      <th style={styles.th}>G</th>
                      <th style={styles.th}>A</th>
                      <th style={styles.th}>G+A</th>
                      <th style={styles.th}>V/E/D</th>
                      <th style={styles.th}>Nota</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tournamentStats.map((t) => (
                      <tr key={t.competition}>
                        <td style={styles.td}>{t.competition}</td>
                        <td style={styles.td}>{t.played}</td>
                        <td style={styles.td}>{t.goals}</td>
                        <td style={styles.td}>{t.assists}</td>
                        <td style={styles.td}>{t.ga}</td>
                        <td style={styles.td}>
                          {t.wins}/{t.draws}/{t.losses}
                        </td>
                        <td style={styles.td}>{t.avgRating}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {(activeTab === 'palmares' || activeTab === 'premios' || activeTab === 'finales') && (
              <CareerExtras
                activeTab={activeTab}
                activeCareer={activeCareer}
                currentStint={currentStint}
                onAddTrophy={(t: TrophyRecord) =>
                  updateCareer((c) => ({ ...c, trophies: [t, ...c.trophies] }))
                }
                onDeleteTrophy={(id) =>
                  updateCareer((c) => ({
                    ...c,
                    trophies: c.trophies.filter((x) => x.id !== id),
                  }))
                }
                onAddAward={(a: AwardRecord) =>
                  updateCareer((c) => ({ ...c, awards: [a, ...c.awards] }))
                }
                onDeleteAward={(id) =>
                  updateCareer((c) => ({
                    ...c,
                    awards: c.awards.filter((x) => x.id !== id),
                  }))
                }
                onAddFinal={(f: FinalRecord) =>
                  updateCareer((c) => ({ ...c, finals: [f, ...c.finals] }))
                }
                onDeleteFinal={(id) =>
                  updateCareer((c) => ({
                    ...c,
                    finals: c.finals.filter((x) => x.id !== id),
                  }))
                }
                styles={styles}
              />
            )}
          </>
        )}
      </main>

      {/* MODAL NUEVA CARRERA */}
      {showNewCareer && (
        <div style={styles.modalBackdrop}>
          <form style={styles.modal} onSubmit={handleCreateCareer}>
            <h2 style={{ marginTop: 0 }}>Nueva Carrera</h2>
            <input
              style={styles.input}
              placeholder="Título (ej: Modo Carrera MCO)"
              value={ncTitle}
              onChange={(e) => setNcTitle(e.target.value)}
            />
            <input
              style={styles.input}
              placeholder="Nombre del futbolista *"
              required
              value={ncName}
              onChange={(e) => setNcName(e.target.value)}
            />
            <div style={styles.rowBtns}>
              <input
                style={styles.input}
                placeholder="Nacionalidad"
                value={ncNationality}
                onChange={(e) => setNcNationality(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Posición (ej: MCO)"
                value={ncPosition}
                onChange={(e) => setNcPosition(e.target.value)}
              />
            </div>
            <div style={styles.rowBtns}>
              <select
                style={styles.input}
                value={ncFoot}
                onChange={(e) =>
                  setNcFoot(e.target.value as 'Derecha' | 'Izquierda' | 'Ambas')
                }
              >
                <option value="Derecha">Pierna Derecha</option>
                <option value="Izquierda">Pierna Izquierda</option>
                <option value="Ambas">Ambas</option>
              </select>
              <input
                style={styles.input}
                type="number"
                placeholder="Dorsal"
                value={ncNumber}
                onChange={(e) => setNcNumber(Number(e.target.value))}
              />
            </div>
            <input
              style={styles.input}
              placeholder="Club inicial *"
              required
              value={ncClub}
              onChange={(e) => setNcClub(e.target.value)}
            />
            <select
              style={styles.input}
              value={ncLeagueId}
              onChange={(e) => setNcLeagueId(e.target.value)}
            >
              {LEAGUE_PRESETS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.country})
                </option>
              ))}
            </select>
            {ncLeagueId === 'custom' && (
              <input
                style={styles.input}
                placeholder="Nombre de la liga personalizada"
                value={ncCustomLeague}
                onChange={(e) => setNcCustomLeague(e.target.value)}
              />
            )}
            <input
              style={styles.input}
              placeholder="Temporada inicial (ej: 25/26)"
              value={ncSeason}
              onChange={(e) => setNcSeason(e.target.value)}
            />

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.btnSecondary}
                onClick={() => setShowNewCareer(false)}
              >
                Cancelar
              </button>
              <button type="submit" style={styles.btnPrimary}>
                Crear Carrera
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL TRASPASO */}
      {showTransfer && (
        <div style={styles.modalBackdrop}>
          <form style={styles.modal} onSubmit={handleTransfer}>
            <h2 style={{ marginTop: 0 }}>Registrar Traspaso</h2>
            <p style={{ color: '#9ca3af', fontSize: 13, marginTop: -8 }}>
              Al elegir el nuevo equipo y liga, sus competiciones se cargarán
              automáticamente.
            </p>
            <input
              style={styles.input}
              placeholder="Nuevo club *"
              required
              value={trClub}
              onChange={(e) => setTrClub(e.target.value)}
            />
            <select
              style={styles.input}
              value={trLeagueId}
              onChange={(e) => setTrLeagueId(e.target.value)}
            >
              {LEAGUE_PRESETS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.country})
                </option>
              ))}
            </select>
            {trLeagueId === 'custom' && (
              <input
                style={styles.input}
                placeholder="Nombre de la liga personalizada"
                value={trCustomLeague}
                onChange={(e) => setTrCustomLeague(e.target.value)}
              />
            )}
            <input
              style={styles.input}
              placeholder="Temporada del traspaso (ej: 26/27)"
              value={trSeason}
              onChange={(e) => setTrSeason(e.target.value)}
            />
            <div style={styles.rowBtns}>
              <input
                style={styles.input}
                type="number"
                min="40"
                max="99"
                placeholder="Media (OVR)"
                value={trOvr}
                onChange={(e) =>
                  setTrOvr(e.target.value === '' ? '' : Number(e.target.value))
                }
              />
              <input
                style={styles.input}
                placeholder="Valor (ej: 50M €)"
                value={trMarketValue}
                onChange={(e) => setTrMarketValue(e.target.value)}
              />
              <input
                style={styles.input}
                placeholder="Salario (ej: 150k/sem)"
                value={trSalary}
                onChange={(e) => setTrSalary(e.target.value)}
              />
            </div>
            <label style={{ display: 'flex', gap: 8, fontSize: 14, alignItems: 'center' }}>
              <input
                type="checkbox"
                checked={trIncludeContinental}
                onChange={(e) => setTrIncludeContinental(e.target.checked)}
              />
              Incluir copas continentales (Champions / Libertadores / etc.)
            </label>

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.btnSecondary}
                onClick={() => setShowTransfer(false)}
              >
                Cancelar
              </button>
              <button type="submit" style={styles.btnPrimary}>
                Confirmar Traspaso
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={styles.kpiCard}>
      <span style={{ color: '#9ca3af', fontSize: 12 }}>{label}</span>
      <strong style={{ fontSize: 24 }}>{value}</strong>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  layout: {
    display: 'flex',
    minHeight: '100vh',
    backgroundColor: '#0b0b0f',
    color: '#f3f4f6',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  sidebar: {
    width: 260,
    backgroundColor: '#121218',
    borderRight: '1px solid #262633',
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    fontSize: 18,
    fontWeight: 700,
  },
  careerBox: {
    backgroundColor: '#1a1a24',
    padding: 12,
    borderRadius: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: { fontSize: 11, color: '#9ca3af', textTransform: 'uppercase' },
  fieldLabel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 12,
    color: '#9ca3af',
  },
  select: {
    backgroundColor: '#0f0f15',
    color: '#fff',
    border: '1px solid #2e2e3e',
    borderRadius: 6,
    padding: '6px 8px',
  },
  rowBtns: { display: 'flex', gap: 8 },
  nav: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#9ca3af',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: 14,
  },
  navItemActive: {
    backgroundColor: '#CE1419',
    color: '#fff',
    fontWeight: 600,
  },
  backupBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    borderTop: '1px solid #262633',
    paddingTop: 12,
  },
  main: { flex: 1, padding: 28, overflowY: 'auto' },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  badge: {
    backgroundColor: '#1f1f2b',
    border: '1px solid #303042',
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 12,
    color: '#e5e7eb',
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: 12,
    marginBottom: 20,
  },
  kpiCard: {
    backgroundColor: '#14141c',
    border: '1px solid #262633',
    borderRadius: 10,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  card: {
    backgroundColor: '#14141c',
    border: '1px solid #262633',
    borderRadius: 12,
    padding: 20,
  },
  emptyCard: {
    backgroundColor: '#14141c',
    border: '1px solid #262633',
    borderRadius: 12,
    padding: 40,
    maxWidth: 480,
    margin: '80px auto',
    textAlign: 'center',
  },
  tagList: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: '#1f1f2e',
    border: '1px solid #34344a',
    padding: '6px 12px',
    borderRadius: 999,
    fontSize: 13,
  },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 14 },
  th: {
    textAlign: 'left',
    padding: 10,
    borderBottom: '1px solid #262633',
    color: '#9ca3af',
  },
  td: { padding: 10, borderBottom: '1px solid #1e1e2a' },
  btnPrimary: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#CE1419',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '8px 12px',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
  },
  btnSecondary: {
    flex: 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#252533',
    color: '#fff',
    border: '1px solid #36364a',
    borderRadius: 6,
    padding: '8px 12px',
    cursor: 'pointer',
    fontSize: 13,
  },
  btnGhost: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'transparent',
    color: '#d1d5db',
    border: '1px solid #2c2c3b',
    borderRadius: 6,
    padding: '7px 10px',
    cursor: 'pointer',
    fontSize: 12,
  },
  btnDanger: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'transparent',
    color: '#f87171',
    border: '1px solid #4c1d1d',
    borderRadius: 6,
    padding: '7px 10px',
    cursor: 'pointer',
    fontSize: 12,
  },
  modalBackdrop: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modal: {
    backgroundColor: '#161620',
    border: '1px solid #2e2e40',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 440,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#0e0e14',
    color: '#fff',
    border: '1px solid #2e2e40',
    borderRadius: 6,
    padding: '8px 10px',
    fontSize: 14,
  },
  modalActions: { display: 'flex', gap: 10, marginTop: 8 },
};