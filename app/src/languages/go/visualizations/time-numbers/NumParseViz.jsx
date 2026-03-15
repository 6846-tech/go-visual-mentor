/**
 * NumParseViz — Interactive string-to-number parsing visualization.
 *
 * Analogy: Reading a price tag -- text to numbers.
 * Pattern: EXPLORATORY — input string, see parse results or errors.
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const PRESETS = [
  { label: '"3.14"', value: '3.14' },
  { label: '"42"', value: '42' },
  { label: '"-17"', value: '-17' },
  { label: '"0xFF"', value: '0xFF' },
  { label: '"1.5e3"', value: '1.5e3' },
  { label: '"abc"', value: 'abc' },
  { label: '"12.5xyz"', value: '12.5xyz' },
  { label: '""', value: '' },
  { label: '"077"', value: '077' },
  { label: '"0b1010"', value: '0b1010' },
];

function parseFloat64(s) {
  if (s === '') return { value: null, err: 'empty string' };
  const n = Number(s);
  if (isNaN(n)) return { value: null, err: `strconv.ParseFloat: parsing "${s}": invalid syntax` };
  return { value: n, err: null };
}

function parseInt10(s) {
  if (s === '') return { value: null, err: 'empty string' };
  // Strict base-10 integer parse
  if (!/^-?\d+$/.test(s.trim())) return { value: null, err: `strconv.ParseInt: parsing "${s}": invalid syntax` };
  const n = parseInt(s, 10);
  if (isNaN(n)) return { value: null, err: `strconv.ParseInt: parsing "${s}": invalid syntax` };
  return { value: n, err: null };
}

function parseIntBase0(s) {
  if (s === '') return { value: null, err: 'empty string', base: null };
  const trimmed = s.trim();
  // Go's base-0 auto-detection
  if (/^-?0[xX][0-9a-fA-F]+$/.test(trimmed)) {
    return { value: parseInt(trimmed, 16), err: null, base: 16 };
  }
  if (/^-?0[bB][01]+$/.test(trimmed)) {
    return { value: parseInt(trimmed.replace(/0[bB]/, ''), 2) * (trimmed.startsWith('-') ? -1 : 1), err: null, base: 2 };
  }
  if (/^-?0[oO]?[0-7]+$/.test(trimmed) && trimmed !== '0') {
    const cleaned = trimmed.replace(/0[oO]?/, '');
    return { value: parseInt(cleaned, 8) * (trimmed.startsWith('-') ? -1 : 1), err: null, base: 8 };
  }
  if (/^-?\d+$/.test(trimmed)) {
    return { value: parseInt(trimmed, 10), err: null, base: 10 };
  }
  return { value: null, err: `strconv.ParseInt: parsing "${s}": invalid syntax`, base: null };
}

function atoi(s) {
  if (s === '') return { value: null, err: 'empty string' };
  if (!/^-?\d+$/.test(s.trim())) return { value: null, err: `strconv.Atoi: parsing "${s}": invalid syntax` };
  const n = parseInt(s, 10);
  if (isNaN(n)) return { value: null, err: `strconv.Atoi: parsing "${s}": invalid syntax` };
  return { value: n, err: null };
}

function ResultRow({ label, goCode, result, color: accent }) {
  const isErr = result.err !== null;
  return (
    <div style={{
      padding: '10px', borderRadius: radii.md,
      background: colors.bgInput,
      border: `1px solid ${isErr ? colors.error + '30' : accent + '30'}`,
      transition: 'all 0.2s',
    }}>
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px',
      }}>
        <div style={{
          fontSize: '10px', color: accent, fontFamily: SANS, fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>
          {label}
        </div>
        <div style={{
          fontSize: '9px', padding: '2px 6px', borderRadius: radii.sm,
          background: isErr ? colors.error + '18' : colors.success + '18',
          color: isErr ? colors.error : colors.success,
          fontFamily: SANS,
        }}>
          {isErr ? 'error' : 'ok'}
        </div>
      </div>
      <div style={{
        fontFamily: MONO, fontSize: '10px', color: colors.textDim, marginBottom: '4px',
      }}>
        {goCode}
      </div>
      {isErr ? (
        <div style={{
          fontFamily: MONO, fontSize: '11px', color: colors.error,
          wordBreak: 'break-all',
        }}>
          {result.err}
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'baseline' }}>
          <div style={{
            fontFamily: MONO, fontSize: '16px', color: accent, fontWeight: 700,
          }}>
            {typeof result.value === 'number' ? (Number.isInteger(result.value) ? result.value : result.value.toFixed(6).replace(/0+$/, '').replace(/\.$/, '.0')) : String(result.value)}
          </div>
          {result.base && (
            <div style={{
              fontSize: '9px', color: colors.textDim, fontFamily: SANS,
            }}>
              (base {result.base})
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function NumParseViz({ color }) {
  const [input, setInput] = useState('3.14');

  const floatResult = parseFloat64(input);
  const int10Result = parseInt10(input);
  const intBase0Result = parseIntBase0(input);
  const atoiResult = atoi(input);

  return (
    <div>
      {/* Presets */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Test values
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {PRESETS.map(p => (
          <button
            key={p.label}
            onClick={() => setInput(p.value)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${input === p.value ? color : colors.borderSubtle}`,
              background: input === p.value ? color + '18' : colors.bgInput,
              color: input === p.value ? color : colors.textMuted,
              fontFamily: MONO, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Input string
      </div>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder='Enter a string to parse...'
        style={{
          width: '100%', boxSizing: 'border-box',
          background: '#0a0a15', border: `1px solid ${color}40`,
          borderRadius: radii.md, padding: '10px 12px',
          color: colors.textPrimary, fontFamily: MONO, fontSize: '15px', fontWeight: 600,
          outline: 'none', marginBottom: '14px',
        }}
      />

      {/* Price tag analogy */}
      <div style={{
        textAlign: 'center', marginBottom: '14px',
        background: '#0a0a15', borderRadius: radii.lg, padding: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ fontSize: '10px', color: colors.textDim, fontFamily: SANS, marginBottom: '4px' }}>
          Reading the price tag
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px' }}>
          <div style={{
            fontFamily: MONO, fontSize: '18px', color: colors.textSecondary,
            padding: '6px 14px', borderRadius: radii.md,
            background: colors.bgSecondary, border: `1px solid ${colors.borderSubtle}`,
          }}>
            {`"${input}"`}
          </div>
          <div style={{ fontSize: '18px', color: colors.textDim }}>{'\u2192'}</div>
          <div style={{
            fontFamily: MONO, fontSize: '18px', fontWeight: 700,
            color: floatResult.err ? colors.error : color,
            padding: '6px 14px', borderRadius: radii.md,
            background: floatResult.err ? colors.error + '10' : color + '10',
            border: `1px solid ${floatResult.err ? colors.error + '30' : color + '30'}`,
          }}>
            {floatResult.err ? 'ERROR' : floatResult.value}
          </div>
        </div>
      </div>

      {/* Results */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Parse results
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
        <ResultRow
          label="ParseFloat"
          goCode={`strconv.ParseFloat("${input}", 64)`}
          result={floatResult}
          color={color}
        />
        <ResultRow
          label="ParseInt (base 10)"
          goCode={`strconv.ParseInt("${input}", 10, 64)`}
          result={int10Result}
          color="#E67E22"
        />
        <ResultRow
          label="ParseInt (base 0 = auto)"
          goCode={`strconv.ParseInt("${input}", 0, 64)`}
          result={intBase0Result}
          color="#9B59B6"
        />
        <ResultRow
          label="Atoi"
          goCode={`strconv.Atoi("${input}")`}
          result={atoiResult}
          color="#3498DB"
        />
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} <span style={{ color }}>strconv.Atoi</span> is shorthand for{' '}
        <span style={{ color }}>ParseInt(s, 10, 0)</span> -- base 10 only. Use{' '}
        <span style={{ color }}>ParseInt</span> with base 0 to auto-detect hex{' '}
        (<span style={{ color }}>0x</span>), octal (<span style={{ color }}>0o</span>),
        and binary (<span style={{ color }}>0b</span>) prefixes. Always check the{' '}
        <span style={{ color }}>error</span> return value -- Go never panics on bad input,
        it returns a descriptive error.
      </div>
    </div>
  );
}
