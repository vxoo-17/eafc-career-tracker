import React, { useState } from 'react';
import type {
  AwardRecord,
  Career,
  ClubStint,
  FinalRecord,
  TrophyRecord,
} from '../types/career';

interface CareerExtrasProps {
  activeTab: 'palmares' | 'premios' | 'finales';
  activeCareer: Career;
  currentStint: ClubStint | null;
  onAddTrophy: (record: TrophyRecord) => void;
  onDeleteTrophy: (id: string) => void;
  onAddAward: (record: AwardRecord) => void;
  onDeleteAward: (id: string) => void;
  onAddFinal: (record: FinalRecord) => void;
  onDeleteFinal: (id: string) => void;
  styles: Record<string, React.CSSProperties>;
}

export function CareerExtras({
  activeTab,
  activeCareer,
  currentStint,
  onAddTrophy,
  onDeleteTrophy,
  onAddAward,
  onDeleteAward,
  onAddFinal,
  onDeleteFinal,
  styles,
}: CareerExtrasProps) {
  const defaultSeason = currentStint?.startSeason ?? '25/26';
  const defaultClub = activeCareer.profile.currentClub;

  // Palmarés
  const [trTitle, setTrTitle] = useState('');
  const [trSeason, setTrSeason] = useState(defaultSeason);
  const [trType, setTrType] = useState<TrophyRecord['type']>('Liga');
  const [trPlayedFinal, setTrPlayedFinal] = useState(true);
  const [trFinalScore, setTrFinalScore] = useState('');
  const [trFinalGoals, setTrFinalGoals] = useState(0);
  const [trFinalAssists, setTrFinalAssists] = useState(0);
  const [trFinalRating, setTrFinalRating] = useState(8.0);

  // Premios
  const [awName, setAwName] = useState('');
  const [awSeason, setAwSeason] = useState(defaultSeason);
  const [awComp, setAwComp] = useState(currentStint?.competitions[0] ?? 'Liga');

  // Finales
  const [fnCup, setFnCup] = useState(currentStint?.competitions[0] ?? 'Copa');
  const [fnOpponent, setFnOpponent] = useState('');
  const [fnScore, setFnScore] = useState('');
  const [fnGoals, setFnGoals] = useState(0);
  const [fnAssists, setFnAssists] = useState(0);
  const [fnShots, setFnShots] = useState(0);
  const [fnPasses, setFnPasses] = useState(0);
  const [fnDribbles, setFnDribbles] = useState(0);
  const [fnTackles, setFnTackles] = useState(0);
  const [fnWon, setFnWon] = useState(true);

  if (activeTab === 'palmares') {
    const submitTrophy = (e: React.FormEvent) => {
      e.preventDefault();
      if (!trTitle.trim()) return;
      onAddTrophy({
        id: crypto.randomUUID(),
        title: trTitle.trim(),
        season: trSeason.trim() || defaultSeason,
        club: defaultClub,
        type: trType,
        playedFinal: trPlayedFinal,
        finalScore: trFinalScore.trim() || undefined,
        finalGoals: Number(trFinalGoals) || 0,
        finalAssists: Number(trFinalAssists) || 0,
        finalRating: Number(trFinalRating) || 0,
      });
      setTrTitle('');
      setTrFinalScore('');
      setTrFinalGoals(0);
      setTrFinalAssists(0);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <form style={styles.card} onSubmit={submitTrophy}>
          <h3 style={{ marginTop: 0 }}>Añadir título ({defaultClub})</h3>
          <div style={styles.rowBtns}>
            <input
              style={styles.input}
              placeholder="Título (ej: Serie A, Champions) *"
              required
              value={trTitle}
              onChange={(e) => setTrTitle(e.target.value)}
            />
            <input
              style={styles.input}
              placeholder="Temporada"
              value={trSeason}
              onChange={(e) => setTrSeason(e.target.value)}
            />
            <select
              style={styles.input}
              value={trType}
              onChange={(e) => setTrType(e.target.value as TrophyRecord['type'])}
            >
              <option value="Liga">Liga</option>
              <option value="Copa Nacional">Copa Nacional</option>
              <option value="Supercopa">Supercopa</option>
              <option value="Internacional">Internacional</option>
              <option value="Otro">Otro</option>
            </select>
          </div>
          <div style={{ ...styles.rowBtns, marginTop: 10 }}>
            <input
              style={styles.input}
              placeholder="Marcador final (ej: 2-1)"
              value={trFinalScore}
              onChange={(e) => setTrFinalScore(e.target.value)}
            />
            <input
              style={styles.input}
              type="number"
              min="0"
              placeholder="Goles final"
              value={trFinalGoals}
              onChange={(e) => setTrFinalGoals(Number(e.target.value))}
            />
            <input
              style={styles.input}
              type="number"
              min="0"
              placeholder="Asist. final"
              value={trFinalAssists}
              onChange={(e) => setTrFinalAssists(Number(e.target.value))}
            />
            <input
              style={styles.input}
              type="number"
              step="0.1"
              min="0"
              max="10"
              placeholder="Nota final"
              value={trFinalRating}
              onChange={(e) => setTrFinalRating(Number(e.target.value))}
            />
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
                checked={trPlayedFinal}
                onChange={(e) => setTrPlayedFinal(e.target.checked)}
              />
              Jugaste la final
            </label>
            <button type="submit" style={{ ...styles.btnPrimary, flex: 'none' }}>
              Guardar título
            </button>
          </div>
        </form>

        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Título</th>
                <th style={styles.th}>Temp.</th>
                <th style={styles.th}>Club</th>
                <th style={styles.th}>Tipo</th>
                <th style={styles.th}>Final</th>
                <th style={styles.th}>G / A</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {activeCareer.trophies.map((t) => (
                <tr key={t.id}>
                  <td style={styles.td}>{t.title}</td>
                  <td style={styles.td}>{t.season}</td>
                  <td style={styles.td}>{t.club}</td>
                  <td style={styles.td}>{t.type}</td>
                  <td style={styles.td}>
                    {t.playedFinal ? t.finalScore || 'Sí' : 'No jugó'}
                  </td>
                  <td style={styles.td}>
                    {t.finalGoals ?? 0}G / {t.finalAssists ?? 0}A
                  </td>
                  <td style={styles.td}>
                    <button
                      style={styles.btnDanger}
                      onClick={() => onDeleteTrophy(t.id)}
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
    );
  }

  if (activeTab === 'premios') {
    const submitAward = (e: React.FormEvent) => {
      e.preventDefault();
      if (!awName.trim()) return;
      onAddAward({
        id: crypto.randomUUID(),
        name: awName.trim(),
        season: awSeason.trim() || defaultSeason,
        club: defaultClub,
        competition: awComp.trim() || 'General',
      });
      setAwName('');
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <form style={styles.card} onSubmit={submitAward}>
          <h3 style={{ marginTop: 0 }}>Añadir premio individual</h3>
          <div style={styles.rowBtns}>
            <input
              style={styles.input}
              placeholder="Premio (ej: Balón de Oro, MVP Liga) *"
              required
              value={awName}
              onChange={(e) => setAwName(e.target.value)}
            />
            <input
              style={styles.input}
              placeholder="Temporada"
              value={awSeason}
              onChange={(e) => setAwSeason(e.target.value)}
            />
            <select
              style={styles.input}
              value={awComp}
              onChange={(e) => setAwComp(e.target.value)}
            >
              {(currentStint?.competitions ?? ['General']).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button type="submit" style={{ ...styles.btnPrimary, flex: 'none' }}>
              Guardar
            </button>
          </div>
        </form>

        <div style={styles.card}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Premio</th>
                <th style={styles.th}>Temporada</th>
                <th style={styles.th}>Club</th>
                <th style={styles.th}>Competición</th>
                <th style={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {activeCareer.awards.map((a) => (
                <tr key={a.id}>
                  <td style={styles.td}>{a.name}</td>
                  <td style={styles.td}>{a.season}</td>
                  <td style={styles.td}>{a.club}</td>
                  <td style={styles.td}>{a.competition}</td>
                  <td style={styles.td}>
                    <button
                      style={styles.btnDanger}
                      onClick={() => onDeleteAward(a.id)}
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
    );
  }

  const submitFinal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fnOpponent.trim()) return;
    onAddFinal({
      id: crypto.randomUUID(),
      cup: fnCup.trim() || 'Copa',
      season: defaultSeason,
      club: defaultClub,
      opponent: fnOpponent.trim(),
      finalScore: fnScore.trim() || '-',
      goals: Number(fnGoals) || 0,
      assists: Number(fnAssists) || 0,
      shots: Number(fnShots) || 0,
      passes: Number(fnPasses) || 0,
      dribbles: Number(fnDribbles) || 0,
      tackles: Number(fnTackles) || 0,
      won: fnWon,
    });
    setFnOpponent('');
    setFnScore('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form style={styles.card} onSubmit={submitFinal}>
        <h3 style={{ marginTop: 0 }}>Registrar final</h3>
        <div style={styles.rowBtns}>
          <select
            style={styles.input}
            value={fnCup}
            onChange={(e) => setFnCup(e.target.value)}
          >
            {(currentStint?.competitions ?? ['Copa']).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            style={styles.input}
            placeholder="Rival *"
            required
            value={fnOpponent}
            onChange={(e) => setFnOpponent(e.target.value)}
          />
          <input
            style={styles.input}
            placeholder="Resultado (ej: 3-2 pen.)"
            value={fnScore}
            onChange={(e) => setFnScore(e.target.value)}
          />
        </div>
        <div style={{ ...styles.rowBtns, marginTop: 10 }}>
          <input style={styles.input} type="number" min="0" placeholder="Goles" value={fnGoals} onChange={(e) => setFnGoals(Number(e.target.value))} />
          <input style={styles.input} type="number" min="0" placeholder="Asist." value={fnAssists} onChange={(e) => setFnAssists(Number(e.target.value))} />
          <input style={styles.input} type="number" min="0" placeholder="Tiros" value={fnShots} onChange={(e) => setFnShots(Number(e.target.value))} />
          <input style={styles.input} type="number" min="0" placeholder="Pases" value={fnPasses} onChange={(e) => setFnPasses(Number(e.target.value))} />
          <input style={styles.input} type="number" min="0" placeholder="Regates" value={fnDribbles} onChange={(e) => setFnDribbles(Number(e.target.value))} />
          <input style={styles.input} type="number" min="0" placeholder="Entradas" value={fnTackles} onChange={(e) => setFnTackles(Number(e.target.value))} />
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
              checked={fnWon}
              onChange={(e) => setFnWon(e.target.checked)}
            />
            ¿Campeón?
          </label>
          <button type="submit" style={{ ...styles.btnPrimary, flex: 'none' }}>
            Guardar final
          </button>
        </div>
      </form>

      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Copa</th>
              <th style={styles.th}>Rival</th>
              <th style={styles.th}>Marcador</th>
              <th style={styles.th}>G/A</th>
              <th style={styles.th}>T/P/R/E</th>
              <th style={styles.th}>Campeón</th>
              <th style={styles.th}></th>
            </tr>
          </thead>
          <tbody>
            {activeCareer.finals.map((f) => (
              <tr key={f.id}>
                <td style={styles.td}>{f.cup}</td>
                <td style={styles.td}>{f.opponent}</td>
                <td style={styles.td}>{f.finalScore}</td>
                <td style={styles.td}>
                  {f.goals}/{f.assists}
                </td>
                <td style={styles.td}>
                  {f.shots}/{f.passes}/{f.dribbles}/{f.tackles}
                </td>
                <td style={styles.td}>{f.won ? 'Sí' : 'No'}</td>
                <td style={styles.td}>
                  <button
                    style={styles.btnDanger}
                    onClick={() => onDeleteFinal(f.id)}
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
  );
}