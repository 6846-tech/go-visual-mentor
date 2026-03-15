/**
 * StringFuncsViz — Interactive String Functions explorer.
 *
 * Shows Go's strings package functions with live input/output.
 * Analogy: Swiss Army knife for text -- each tool does one job well.
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const STRING_FUNCS = [
  {
    name: 'Contains',
    args: [{ label: 'substr', default: 'es' }],
    exec: (s, [substr]) => String(s.includes(substr)),
    code: (s, [substr]) => `strings.Contains("${s}", "${substr}")`,
    desc: 'Reports whether substr is within s',
  },
  {
    name: 'Count',
    args: [{ label: 'substr', default: 'e' }],
    exec: (s, [substr]) => {
      if (!substr) return '0';
      let count = 0, pos = 0;
      while ((pos = s.indexOf(substr, pos)) !== -1) { count++; pos += substr.length; }
      return String(count);
    },
    code: (s, [substr]) => `strings.Count("${s}", "${substr}")`,
    desc: 'Counts non-overlapping instances of substr in s',
  },
  {
    name: 'HasPrefix',
    args: [{ label: 'prefix', default: 'te' }],
    exec: (s, [prefix]) => String(s.startsWith(prefix)),
    code: (s, [prefix]) => `strings.HasPrefix("${s}", "${prefix}")`,
    desc: 'Tests whether s begins with prefix',
  },
  {
    name: 'HasSuffix',
    args: [{ label: 'suffix', default: 'st' }],
    exec: (s, [suffix]) => String(s.endsWith(suffix)),
    code: (s, [suffix]) => `strings.HasSuffix("${s}", "${suffix}")`,
    desc: 'Tests whether s ends with suffix',
  },
  {
    name: 'Index',
    args: [{ label: 'substr', default: 'es' }],
    exec: (s, [substr]) => String(s.indexOf(substr)),
    code: (s, [substr]) => `strings.Index("${s}", "${substr}")`,
    desc: 'Returns index of first instance of substr, or -1',
  },
  {
    name: 'Join',
    args: [{ label: 'sep', default: '-' }],
    exec: (s, [sep]) => s.split(/\s+/).join(sep),
    code: (s, [sep]) => `strings.Join([]string{${s.split(/\s+/).map(w => `"${w}"`).join(', ')}}, "${sep}")`,
    desc: 'Concatenates slice elements with separator (splits input on spaces)',
  },
  {
    name: 'Repeat',
    args: [{ label: 'count', default: '3' }],
    exec: (s, [count]) => { const n = parseInt(count, 10); return isNaN(n) || n < 0 ? '(invalid count)' : n > 50 ? '(too large)' : s.repeat(n); },
    code: (s, [count]) => `strings.Repeat("${s}", ${count})`,
    desc: 'Returns s repeated count times',
  },
  {
    name: 'Replace',
    args: [{ label: 'old', default: 'e' }, { label: 'new', default: 'E' }],
    exec: (s, [old, nw]) => s.replaceAll(old, nw),
    code: (s, [old, nw]) => `strings.ReplaceAll("${s}", "${old}", "${nw}")`,
    desc: 'Replaces all occurrences of old with new',
  },
  {
    name: 'Split',
    args: [{ label: 'sep', default: '-' }],
    exec: (s, [sep]) => JSON.stringify(s.split(sep)),
    code: (s, [sep]) => `strings.Split("${s}", "${sep}")`,
    desc: 'Slices s into substrings separated by sep',
  },
  {
    name: 'ToUpper',
    args: [],
    exec: (s) => s.toUpperCase(),
    code: (s) => `strings.ToUpper("${s}")`,
    desc: 'Returns s with all Unicode letters mapped to upper case',
  },
  {
    name: 'ToLower',
    args: [],
    exec: (s) => s.toLowerCase(),
    code: (s) => `strings.ToLower("${s}")`,
    desc: 'Returns s with all Unicode letters mapped to lower case',
  },
  {
    name: 'TrimSpace',
    args: [],
    exec: (s) => s.trim(),
    code: (s) => `strings.TrimSpace("${s}")`,
    desc: 'Returns s with leading and trailing whitespace removed',
  },
];

export default function StringFuncsViz({ color }) {
  const [selectedFunc, setSelectedFunc] = useState(0);
  const [inputStr, setInputStr] = useState('test string');
  const [argValues, setArgValues] = useState(
    STRING_FUNCS.map(f => f.args.map(a => a.default))
  );

  const func = STRING_FUNCS[selectedFunc];
  const args = argValues[selectedFunc] || [];
  const result = (() => {
    try { return func.exec(inputStr, args); }
    catch { return '(error)'; }
  })();
  const goCode = (() => {
    try { return func.code(inputStr, args); }
    catch { return '// error'; }
  })();

  const isBool = result === 'true' || result === 'false';
  const resultColor = isBool
    ? (result === 'true' ? colors.success : colors.error)
    : color;

  const updateArg = (funcIdx, argIdx, value) => {
    setArgValues(prev => {
      const next = prev.map(a => [...a]);
      next[funcIdx][argIdx] = value;
      return next;
    });
  };

  return (
    <div>
      {/* Function selector bar */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Pick a function
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {STRING_FUNCS.map((f, i) => (
          <button
            key={f.name}
            onClick={() => setSelectedFunc(i)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${i === selectedFunc ? color : colors.borderSubtle}`,
              background: i === selectedFunc ? color + '18' : colors.bgInput,
              color: i === selectedFunc ? color : colors.textMuted,
              fontFamily: MONO, fontSize: '11px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {f.name}
          </button>
        ))}
      </div>

      {/* Description */}
      <div style={{
        fontSize: '11px', color: colors.textSecondary, marginBottom: '12px',
        fontFamily: SANS, lineHeight: '1.5',
      }}>
        <span style={{ color, fontWeight: 600, fontFamily: MONO }}>strings.{func.name}</span>
        {' -- '}{func.desc}
      </div>

      {/* Input string */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Input string
        </div>
        <input
          value={inputStr}
          onChange={e => setInputStr(e.target.value)}
          style={{
            width: '100%', boxSizing: 'border-box',
            background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
            borderRadius: radii.md, padding: '8px 10px',
            color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
            outline: 'none',
          }}
        />
      </div>

      {/* Additional args */}
      {func.args.length > 0 && (
        <div style={{
          display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap',
        }}>
          {func.args.map((arg, ai) => (
            <div key={ai} style={{ flex: 1, minWidth: '100px' }}>
              <div style={{
                fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
                textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
              }}>
                {arg.label}
              </div>
              <input
                value={args[ai] || ''}
                onChange={e => updateArg(selectedFunc, ai, e.target.value)}
                style={{
                  width: '100%', boxSizing: 'border-box',
                  background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
                  borderRadius: radii.md, padding: '8px 10px',
                  color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
                  outline: 'none',
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Result display */}
      <div style={{
        background: resultColor + '10', border: `1px solid ${resultColor}40`,
        borderRadius: radii.lg, padding: '14px', marginBottom: '12px',
        transition: 'all 0.3s',
      }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Result
        </div>
        <div style={{
          fontFamily: MONO, fontSize: '16px', fontWeight: 600,
          color: resultColor, wordBreak: 'break-all',
        }}>
          {result}
        </div>
      </div>

      {/* Go code equivalent */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: '1.6',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {goCode}{' '}
        <span style={{ color: colors.textDim }}>// {result}</span>
      </div>

      {/* Quick presets */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px',
      }}>
        <span style={{ fontSize: '9px', color: colors.textDim, fontFamily: SANS, alignSelf: 'center', marginRight: '4px' }}>
          TRY:
        </span>
        {[
          { label: 'test string', value: 'test string' },
          { label: 'a-b-c-d', value: 'a-b-c-d' },
          { label: 'Hello Go', value: 'Hello Go' },
          { label: '  spaces  ', value: '  spaces  ' },
        ].map(p => (
          <button
            key={p.label}
            onClick={() => setInputStr(p.value)}
            style={{
              padding: '3px 8px', borderRadius: radii.sm,
              border: `1px solid ${inputStr === p.value ? color : colors.borderSubtle}`,
              background: inputStr === p.value ? color + '15' : 'transparent',
              color: inputStr === p.value ? color : colors.textMuted,
              fontSize: '10px', cursor: 'pointer', fontFamily: MONO,
              transition: 'all 0.2s',
            }}
          >
            {`"${p.label}"`}
          </button>
        ))}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go's <span style={{ color }}>strings</span> package is your Swiss Army knife
        for text. Every function is a pure operation that returns a new string --
        Go strings are <span style={{ color }}>immutable</span>.
        For heavy string building, use <span style={{ color }}>strings.Builder</span> instead of repeated concatenation.
      </div>
    </div>
  );
}
