/**
 * TimeFormatViz — Interactive Go time formatting with the 1-2-3-4-5-6-7 mnemonic.
 *
 * Analogy: Mon Jan 2 15:04:05 MST 2006 = 1-2-3-4-5-6-7
 * Pattern: EXPLORATORY — color-coded reference time, build custom formats.
 *
 * CRITICAL: The mnemonic is the visual centerpiece.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

// The reference time components with their numeric mnemonic
const REF_COMPONENTS = [
  { num: 1, label: 'Month', refValue: 'Jan', goToken: 'Jan', altTokens: ['January', '01', '1'], color: '#E74C3C', jsFormat: (d) => d.toLocaleString('en', { month: 'short' }), jsFormats: { 'Jan': (d) => d.toLocaleString('en', { month: 'short' }), 'January': (d) => d.toLocaleString('en', { month: 'long' }), '01': (d) => String(d.getMonth() + 1).padStart(2, '0'), '1': (d) => String(d.getMonth() + 1) } },
  { num: 2, label: 'Day', refValue: '2', goToken: '2', altTokens: ['02', 'Mon', 'Monday'], color: '#E67E22', jsFormat: (d) => String(d.getDate()), jsFormats: { '2': (d) => String(d.getDate()), '02': (d) => String(d.getDate()).padStart(2, '0'), 'Mon': (d) => d.toLocaleString('en', { weekday: 'short' }), 'Monday': (d) => d.toLocaleString('en', { weekday: 'long' }) } },
  { num: 3, label: 'Hour (24h)', refValue: '15', goToken: '15', altTokens: ['3', '03'], color: '#F6A623', jsFormat: (d) => String(d.getHours()).padStart(2, '0'), jsFormats: { '15': (d) => String(d.getHours()).padStart(2, '0'), '3': (d) => String(d.getHours() % 12 || 12), '03': (d) => String(d.getHours() % 12 || 12).padStart(2, '0') } },
  { num: 4, label: 'Minute', refValue: '04', goToken: '04', altTokens: ['4'], color: '#2ECC71', jsFormat: (d) => String(d.getMinutes()).padStart(2, '0'), jsFormats: { '04': (d) => String(d.getMinutes()).padStart(2, '0'), '4': (d) => String(d.getMinutes()) } },
  { num: 5, label: 'Second', refValue: '05', goToken: '05', altTokens: ['5'], color: '#3498DB', jsFormat: (d) => String(d.getSeconds()).padStart(2, '0'), jsFormats: { '05': (d) => String(d.getSeconds()).padStart(2, '0'), '5': (d) => String(d.getSeconds()) } },
  { num: 6, label: 'Timezone', refValue: 'MST', goToken: 'MST', altTokens: ['-0700', '-07:00', 'Z07:00'], color: '#9B59B6', jsFormat: () => 'MST', jsFormats: { 'MST': () => Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop(), '-0700': (d) => { const o = -d.getTimezoneOffset(); const s = o >= 0 ? '+' : '-'; const h = String(Math.floor(Math.abs(o) / 60)).padStart(2, '0'); const m = String(Math.abs(o) % 60).padStart(2, '0'); return s + h + m; }, '-07:00': (d) => { const o = -d.getTimezoneOffset(); const s = o >= 0 ? '+' : '-'; const h = String(Math.floor(Math.abs(o) / 60)).padStart(2, '0'); const m = String(Math.abs(o) % 60).padStart(2, '0'); return s + h + ':' + m; }, 'Z07:00': (d) => { const o = -d.getTimezoneOffset(); if (o === 0) return 'Z'; const s = o >= 0 ? '+' : '-'; const h = String(Math.floor(Math.abs(o) / 60)).padStart(2, '0'); const m = String(Math.abs(o) % 60).padStart(2, '0'); return s + h + ':' + m; } } },
  { num: 7, label: 'Year', refValue: '2006', goToken: '2006', altTokens: ['06'], color: '#E84393', jsFormat: (d) => String(d.getFullYear()), jsFormats: { '2006': (d) => String(d.getFullYear()), '06': (d) => String(d.getFullYear()).slice(-2) } },
];

// All clickable tokens for building format strings
const ALL_TOKENS = [
  // Month
  { token: 'January', comp: 0, desc: 'full month name' },
  { token: 'Jan', comp: 0, desc: 'short month' },
  { token: '01', comp: 0, desc: 'zero-padded month' },
  { token: '1', comp: 0, desc: 'month number' },
  // Day
  { token: 'Monday', comp: 1, desc: 'full weekday' },
  { token: 'Mon', comp: 1, desc: 'short weekday' },
  { token: '02', comp: 1, desc: 'zero-padded day' },
  { token: '2', comp: 1, desc: 'day number' },
  // Hour
  { token: '15', comp: 2, desc: '24-hour' },
  { token: '3', comp: 2, desc: '12-hour' },
  { token: '03', comp: 2, desc: '12-hour padded' },
  // Minute
  { token: '04', comp: 3, desc: 'padded minute' },
  { token: '4', comp: 3, desc: 'minute' },
  // Second
  { token: '05', comp: 4, desc: 'padded second' },
  { token: '5', comp: 4, desc: 'second' },
  // TZ
  { token: 'MST', comp: 5, desc: 'timezone name' },
  { token: '-0700', comp: 5, desc: 'offset' },
  { token: '-07:00', comp: 5, desc: 'offset with colon' },
  // Year
  { token: '2006', comp: 6, desc: 'full year' },
  { token: '06', comp: 6, desc: 'short year' },
  // Separators
  { token: '-', comp: -1, desc: 'dash' },
  { token: '/', comp: -1, desc: 'slash' },
  { token: ':', comp: -1, desc: 'colon' },
  { token: ' ', comp: -1, desc: 'space' },
  { token: 'T', comp: -1, desc: 'letter T' },
  { token: ',', comp: -1, desc: 'comma' },
];

const PRESET_FORMATS = [
  { label: 'RFC3339', tokens: ['2006', '-', '01', '-', '02', 'T', '15', ':', '04', ':', '05', '-07:00'] },
  { label: 'Kitchen', tokens: ['3', ':', '04', 'PM'] },
  { label: 'US Date', tokens: ['01', '/', '02', '/', '2006'] },
  { label: 'EU Date', tokens: ['02', '-', 'Jan', '-', '2006'] },
  { label: 'Full', tokens: ['Monday', ',', ' ', 'January', ' ', '2', ',', ' ', '2006'] },
  { label: 'DateTime', tokens: ['2006', '-', '01', '-', '02', ' ', '15', ':', '04', ':', '05'] },
];

function formatToken(token, date) {
  if (token === 'PM' || token === 'pm') {
    return date.getHours() >= 12 ? (token === 'PM' ? 'PM' : 'pm') : (token === 'PM' ? 'AM' : 'am');
  }
  for (const comp of REF_COMPONENTS) {
    if (comp.jsFormats[token]) {
      return comp.jsFormats[token](date);
    }
  }
  return token; // literal separator
}

function getTokenColor(token) {
  if (token === 'PM' || token === 'pm') return '#F6A623';
  for (const comp of REF_COMPONENTS) {
    if (comp.jsFormats[token]) return comp.color;
  }
  return colors.textDim;
}

export default function TimeFormatViz({ color }) {
  const [selectedTokens, setSelectedTokens] = useState(['2006', '-', '01', '-', '02', 'T', '15', ':', '04', ':', '05', '-07:00']);
  const now = useMemo(() => new Date(), []);

  const formattedOutput = useMemo(() => {
    return selectedTokens.map(t => formatToken(t, now)).join('');
  }, [selectedTokens, now]);

  const goFormatString = selectedTokens.join('');

  const addToken = (token) => {
    setSelectedTokens(prev => [...prev, token]);
  };

  const removeLastToken = () => {
    setSelectedTokens(prev => prev.slice(0, -1));
  };

  const clearTokens = () => {
    setSelectedTokens([]);
  };

  return (
    <div>
      {/* THE MNEMONIC - Visual Centerpiece */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        The Go time mnemonic
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.xl, padding: '16px',
        border: `1px solid ${color}40`, marginBottom: '6px', textAlign: 'center',
      }}>
        <div style={{
          fontFamily: MONO, fontSize: '16px', fontWeight: 700,
          lineHeight: '2', letterSpacing: '1px',
        }}>
          {REF_COMPONENTS.map((comp, i) => (
            <span key={i}>
              {i > 0 && <span style={{ color: colors.textDim }}>{i === 2 ? ' ' : i === 5 ? ' ' : i === 3 ? ':' : i === 4 ? ':' : ' '}</span>}
              <span style={{
                color: comp.color,
                background: comp.color + '15',
                borderRadius: '4px',
                padding: '2px 6px',
                borderBottom: `2px solid ${comp.color}`,
              }}>
                {comp.refValue}
              </span>
            </span>
          ))}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: '18px', fontWeight: 700,
          marginTop: '10px', letterSpacing: '8px',
        }}>
          {REF_COMPONENTS.map((comp, i) => (
            <span key={i} style={{
              color: comp.color,
              display: 'inline-block',
              width: '28px',
              textAlign: 'center',
            }}>
              {comp.num}
            </span>
          ))}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: '10px', color: colors.textMuted, marginTop: '6px',
          letterSpacing: '1px',
        }}>
          Mon Jan 2 15:04:05 MST 2006
        </div>
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px', justifyContent: 'center',
      }}>
        {REF_COMPONENTS.map(comp => (
          <div key={comp.num} style={{
            padding: '3px 8px', borderRadius: radii.sm,
            background: comp.color + '12', border: `1px solid ${comp.color}30`,
            fontSize: '9px', fontFamily: SANS,
          }}>
            <span style={{ color: comp.color, fontWeight: 600 }}>{comp.num}</span>
            <span style={{ color: colors.textDim }}> = </span>
            <span style={{ color: comp.color }}>{comp.label}</span>
          </div>
        ))}
      </div>

      {/* Format builder */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Build a format string (click tokens)
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '3px', marginBottom: '10px',
      }}>
        {ALL_TOKENS.map((t, i) => {
          const tkColor = t.comp >= 0 ? REF_COMPONENTS[t.comp].color : colors.textMuted;
          return (
            <button
              key={i}
              onClick={() => addToken(t.token)}
              title={t.desc}
              style={{
                padding: '4px 8px', borderRadius: radii.sm,
                border: `1px solid ${tkColor}40`,
                background: tkColor + '10',
                color: tkColor, fontFamily: MONO, fontSize: '10px',
                cursor: 'pointer', transition: 'all 0.15s',
              }}
            >
              {t.token === ' ' ? '\u2423' : t.token}
            </button>
          );
        })}
        <button
          onClick={() => addToken('PM')}
          title="AM/PM"
          style={{
            padding: '4px 8px', borderRadius: radii.sm,
            border: `1px solid ${colors.warning}40`,
            background: colors.warning + '10',
            color: colors.warning, fontFamily: MONO, fontSize: '10px',
            cursor: 'pointer',
          }}
        >
          PM
        </button>
      </div>

      {/* Current format string */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        marginBottom: '6px', border: `1px solid ${colors.borderSubtle}`,
        minHeight: '36px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2px',
      }}>
        <span style={{ fontSize: '9px', color: colors.textDim, fontFamily: SANS, marginRight: '6px' }}>
          FORMAT:
        </span>
        {selectedTokens.length === 0 ? (
          <span style={{ color: colors.textDim, fontFamily: MONO, fontSize: '11px', fontStyle: 'italic' }}>
            Click tokens above to build format...
          </span>
        ) : (
          selectedTokens.map((t, i) => (
            <span key={i} style={{
              color: getTokenColor(t),
              fontFamily: MONO, fontSize: '13px', fontWeight: 600,
            }}>
              {t === ' ' ? '\u00A0' : t}
            </span>
          ))
        )}
      </div>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
        <button onClick={removeLastToken} style={{
          padding: '4px 10px', borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
        }}>
          {'\u232B'} Undo
        </button>
        <button onClick={clearTokens} style={{
          padding: '4px 10px', borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
        }}>
          Clear
        </button>
      </div>

      {/* Formatted output */}
      <div style={{
        background: color + '10', borderRadius: radii.lg, padding: '12px',
        border: `1px solid ${color}40`, marginBottom: '10px', textAlign: 'center',
      }}>
        <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '4px' }}>
          Formatted output (now)
        </div>
        <div style={{
          fontFamily: MONO, fontSize: '16px', fontWeight: 700, color,
        }}>
          {formattedOutput || '(empty)'}
        </div>
      </div>

      {/* Presets */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Preset formats
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {PRESET_FORMATS.map(p => (
          <button
            key={p.label}
            onClick={() => setSelectedTokens([...p.tokens])}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${goFormatString === p.tokens.join('') ? color : colors.borderSubtle}`,
              background: goFormatString === p.tokens.join('') ? color + '18' : colors.bgInput,
              color: goFormatString === p.tokens.join('') ? color : colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {`now := time.Now()\n`}
        {`formatted := now.Format("${goFormatString}")\n`}
        <span style={{ color: colors.textDim }}>// "{formattedOutput}"</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go's time formatting uses a <span style={{ color }}>reference time</span> instead of
        format codes like strftime. The magic date is{' '}
        <span style={{ color }}>Mon Jan 2 15:04:05 MST 2006</span> -- which encodes as{' '}
        <span style={{ color }}>1/2 3:04:05 6 7</span> (month=1, day=2, hour=3, min=4, sec=5, tz=6, year=7).
        You write the format showing how the reference time would look, and Go applies the same layout to your actual time.
      </div>
    </div>
  );
}
