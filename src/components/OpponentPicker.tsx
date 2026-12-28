import React, { useMemo, useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import {
  FC24_TEAMS_BY_COUNTRY,
  isInternationalCompetition,
  normalizeCountryName,
} from '../data/teams';

interface OpponentPickerProps {
  value: string;
  onChange: (team: string) => void;
  competition: string;
  clubCountry?: string;
  styles: Record<string, React.CSSProperties>;
}

export function OpponentPicker({
  value,
  onChange,
  competition,
  clubCountry,
  styles,
}: OpponentPickerProps) {
  const [open, setOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('all');

  const isIntl = isInternationalCompetition(competition);
  const normalizedClubCountry = normalizeCountryName(clubCountry);

  const availableCountries = useMemo(() => {
    if (isIntl) return FC24_TEAMS_BY_COUNTRY;
    const match = FC24_TEAMS_BY_COUNTRY.filter(
      (c) => c.country.toLowerCase() === normalizedClubCountry.toLowerCase()
    );
    return match.length > 0 ? match : FC24_TEAMS_BY_COUNTRY;
  }, [isIntl, normalizedClubCountry]);

  const filteredGroups = useMemo(() => {
    const query = value.trim().toLowerCase();
    return availableCountries
      .filter((group) => !isIntl || selectedCountry === 'all' || group.country === selectedCountry)
      .map((group) => ({
        ...group,
        teams: query
          ? group.teams.filter((t) => t.toLowerCase().includes(query))
          : group.teams,
      }))
      .filter((group) => group.teams.length > 0);
  }, [availableCountries, isIntl, selectedCountry, value]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search
          size={14}
          color="#9ca3af"
          style={{ position: 'absolute', left: 9, pointerEvents: 'none' }}
        />
        <input
          style={{ ...styles.input, paddingLeft: 28, paddingRight: 28 }}
          placeholder={
            isIntl
              ? 'Buscar rival (todos los países)...'
              : `Buscar rival (${normalizedClubCountry || 'tu país'})...`
          }
          required
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
        />
        <ChevronDown
          size={14}
          color="#9ca3af"
          onClick={() => setOpen((o) => !o)}
          style={{ position: 'absolute', right: 8, cursor: 'pointer' }}
        />
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            backgroundColor: '#14141c',
            border: '1px solid #303044',
            borderRadius: 8,
            maxHeight: 280,
            overflowY: 'auto',
            zIndex: 50,
            padding: 8,
            boxShadow: '0 10px 25px rgba(0,0,0,0.55)',
          }}
        >
          {isIntl && (
            <div style={{ marginBottom: 8 }}>
              <select
                style={{ ...styles.input, padding: '5px 8px', fontSize: 12 }}
                value={selectedCountry}
                onMouseDown={(e) => e.stopPropagation()}
                onChange={(e) => setSelectedCountry(e.target.value)}
              >
                <option value="all">Todos los países (internacional)</option>
                {FC24_TEAMS_BY_COUNTRY.map((c) => (
                  <option key={c.country} value={c.country}>
                    {c.country} ({c.teams.length})
                  </option>
                ))}
              </select>
            </div>
          )}

          {filteredGroups.length === 0 ? (
            <div style={{ fontSize: 12, color: '#9ca3af', padding: 6 }}>
              No encontrado. Puedes dejar escrito <strong>&quot;{value}&quot;</strong>.
            </div>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.country} style={{ marginBottom: 8 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#CE1419',
                    textTransform: 'uppercase',
                    padding: '4px 6px',
                  }}
                >
                  {group.country}
                </div>
                {group.teams.map((team) => (
                  <button
                    key={`${group.country}-${team}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onChange(team);
                      setOpen(false);
                    }}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      backgroundColor: 'transparent',
                      color: '#f3f4f6',
                      border: 'none',
                      borderRadius: 4,
                      padding: '6px 8px',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    {team}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}