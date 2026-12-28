import React, { useMemo, useState } from 'react';
import {
  getTeamsByEdition,
  type CountryTeams,
  type GameEdition,
} from '../data/teams';

interface OpponentPickerProps {
  value: string;
  onChange: (team: string) => void;
  edition?: GameEdition;
  /** País de la competencia para filtrar (ej: "Argentina", "Inglaterra"). Si es vacío o internacional, busca globalmente. */
  competitionCountry?: string;
  placeholder?: string;
  className?: string;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const OpponentPicker: React.FC<OpponentPickerProps> = ({
  value,
  onChange,
  edition = 'FC27',
  competitionCountry,
  placeholder = 'Buscar rival...',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const allCountries = useMemo(() => getTeamsByEdition(edition), [edition]);

  // Determinar si la competencia es nacional o internacional
  const filteredGroups = useMemo<CountryTeams[]>(() => {
    const query = normalizeText(search);
    const targetCountry = competitionCountry
      ? normalizeText(competitionCountry)
      : '';

    const isInternational =
      !targetCountry ||
      targetCountry.includes('champions') ||
      targetCountry.includes('europa') ||
      targetCountry.includes('conference') ||
      targetCountry.includes('libertadores') ||
      targetCountry.includes('sudamericana') ||
      targetCountry.includes('conmebol') ||
      targetCountry.includes('mundial') ||
      targetCountry.includes('internacional') ||
      targetCountry.includes('amistoso');

    const baseCountries = isInternational
      ? allCountries
      : allCountries.filter((c) => {
          const cNorm = normalizeText(c.country);
          return cNorm === targetCountry || cNorm.includes(targetCountry);
        });

    // Si el país exacto no se encuentra en el catálogo, caemos a búsqueda global
    const source = baseCountries.length > 0 ? baseCountries : allCountries;

    if (!query) {
      return source;
    }

    return source
      .map((countryBlock) => {
        const countryMatches = normalizeText(countryBlock.country).includes(query);

        const matchingLeagues = countryBlock.leagues
          .map((lg) => {
            const leagueMatches = normalizeText(lg.league).includes(query);
            const matchingTeams =
              countryMatches || leagueMatches
                ? lg.teams
                : lg.teams.filter((t) => normalizeText(t).includes(query));

            return {
              ...lg,
              teams: matchingTeams,
            };
          })
          .filter((lg) => lg.teams.length > 0);

        return {
          ...countryBlock,
          leagues: matchingLeagues,
        };
      })
      .filter((c) => c.leagues.length > 0);
  }, [allCountries, competitionCountry, search]);

  const totalMatches = useMemo(
    () =>
      filteredGroups.reduce(
        (acc, c) => acc + c.leagues.reduce((lAcc, l) => lAcc + l.teams.length, 0),
        0
      ),
    [filteredGroups]
  );

  const handleSelect = (team: string) => {
    onChange(team);
    setSearch('');
    setOpen(false);
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Campo principal / trigger */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={open ? search : value}
          placeholder={value || placeholder}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setSearch(e.target.value);
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setSearch('');
            }}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-2 text-xs text-zinc-300 hover:bg-zinc-700"
            title="Limpiar rival"
          >
            ✕
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && (
        <>
          {/* Backdrop invisible para cerrar al hacer clic afuera */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          <div className="absolute left-0 right-0 z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border border-zinc-700 bg-zinc-900 shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-3 py-1.5 text-[11px] text-zinc-400 backdrop-blur">
              <span>
                {edition.replace('FC', 'EA FC ')} • {totalMatches} equipo
                {totalMatches === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-zinc-400 hover:text-zinc-200"
              >
                Cerrar
              </button>
            </div>

            {filteredGroups.length === 0 ? (
              <div className="p-3 text-center text-xs text-zinc-400">
                No se encontró &quot;{search}&quot; en {edition.replace('FC', 'EA FC ')}.
                {search.trim() && (
                  <button
                    type="button"
                    onClick={() => handleSelect(search.trim())}
                    className="mt-2 block w-full rounded bg-emerald-600/20 px-2 py-1.5 text-emerald-400 hover:bg-emerald-600/30"
                  >
                    Usar &quot;{search.trim()}&quot; igualmente
                  </button>
                )}
              </div>
            ) : (
              filteredGroups.map((countryBlock) => (
                <div key={countryBlock.country} className="border-b border-zinc-800/60 last:border-b-0">
                  <div className="bg-zinc-950/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {countryBlock.flag} {countryBlock.country}
                  </div>
                  {countryBlock.leagues.map((lg) => (
                    <div key={`${countryBlock.country}-${lg.league}`}>
                      <div className="px-3 py-0.5 text-[10px] font-medium text-emerald-500/80">
                        {lg.league}
                      </div>
                      <ul className="py-0.5">
                        {lg.teams.map((team) => {
                          const isSelected = team === value;
                          return (
                            <li key={`${countryBlock.country}-${lg.league}-${team}`}>
                              <button
                                type="button"
                                onClick={() => handleSelect(team)}
                                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-sm transition-colors ${
                                  isSelected
                                    ? 'bg-emerald-600/25 font-medium text-emerald-300'
                                    : 'text-zinc-200 hover:bg-zinc-800'
                                }`}
                              >
                                <span>{team}</span>
                                {isSelected && <span className="text-xs">✓</span>}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default OpponentPicker;