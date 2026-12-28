import React from 'react';
import type { MatchRecord } from '../types/career';

interface SeasonRow {
  season: string;
  club: string;
  played: number;
  goals: number;
  assists: number;
  ga: number;
  goalsPerMatch: string | number;
  avgRating: string | number;
  trophies: number;
}

interface PerformanceChartsProps {
  matches: MatchRecord[];
  seasonStats: SeasonRow[];
  styles: Record<string, React.CSSProperties>;
}

export function PerformanceCharts({
  matches,
  seasonStats,
  styles,
}: PerformanceChartsProps) {
  const orderedMatches = [...matches].reverse().slice(-20);
  const svgW = 560;
  const svgH = 150;
  const padX = 28;
  const padY = 20;

  const ratingPoints = orderedMatches.map((m, i) => {
    const x =
      orderedMatches.length <= 1
        ? svgW / 2
        : padX + (i / (orderedMatches.length - 1)) * (svgW - padX * 2);
    const clamped = Math.max(4, Math.min(10, m.rating));
    const y = svgH - padY - ((clamped - 4) / 6) * (svgH - padY * 2);
    return { x, y, rating: m.rating, opp: m.opponent };
  });

  const linePath = ratingPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const maxSeasonGoals = Math.max(1, ...seasonStats.map((s) => s.goals));
  const recentStreak = matches.slice(0, 12);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16, marginBottom: 16 }}>
      <div style={styles.card}>
        <h3 style={{ marginTop: 0, fontSize: 15 }}>Curva de nota media (últimos {orderedMatches.length})</h3>
        {orderedMatches.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 13 }}>Sin partidos registrados.</p>
        ) : (
          <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
            <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke="#2e2e40" />
            <line x1={padX} y1={padY} x2={padX} y2={svgH - padY} stroke="#2e2e40" />
            {ratingPoints.length > 1 && (
              <path d={linePath} fill="none" stroke="#CE1419" strokeWidth="2.5" />
            )}
            {ratingPoints.map((p, i) => (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r="3.5" fill="#f3f4f6" />
                <title>{`${p.opp}: ${p.rating.toFixed(1)}`}</title>
              </g>
            ))}
          </svg>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={{ marginTop: 0, fontSize: 15 }}>Goles por temporada</h3>
        {seasonStats.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 13 }}>Sin temporadas con datos.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {seasonStats.map((s) => {
              const pct = Math.round((s.goals / maxSeasonGoals) * 100);
              return (
                <div key={`${s.season}-${s.club}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                    <span>{s.season} · {s.club}</span>
                    <strong>{s.goals}G</strong>
                  </div>
                  <div style={{ height: 8, backgroundColor: '#1f1f2b', borderRadius: 999, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', backgroundColor: '#CE1419' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={styles.card}>
        <h3 style={{ marginTop: 0, fontSize: 15 }}>Racha de resultados</h3>
        {recentStreak.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: 13 }}>Sin partidos registrados.</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {recentStreak.map((m) => {
              const code = m.result === 'Victoria' ? 'V' : m.result === 'Empate' ? 'E' : 'D';
              const bg =
                m.result === 'Victoria' ? '#14532d' : m.result === 'Empate' ? '#3f3f46' : '#7f1d1d';
              return (
                <span
                  key={m.id}
                  title={`${m.date} vs ${m.opponent} (${m.teamGoals}-${m.opponentGoals})`}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    backgroundColor: bg,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {code}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}