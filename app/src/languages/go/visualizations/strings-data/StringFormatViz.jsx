/**
 * StringFormatViz — Interactive String Formatting explorer.
 *
 * Shows Go's fmt.Sprintf format verbs with live output for different value types.
 * Analogy: Fill-in-the-blanks template -- %s, %d, %f, %v are the blanks.
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const VALUE_TYPES = [
  {
    label: 'struct',
    goType: 'struct{name string; version int}',
    goValue: '{name:"Go", version:2}',
    display: '{name:"Go", version:2}',
    verbs: {
      '%v': '{Go 2}',
      '%+v': '{name:Go version:2}',
      '%#v': 'struct { name string; version int }{name:"Go", version:2}',
      '%T': 'struct { name string; version int }',
      '%d': '(invalid)',
      '%f': '(invalid)',
      '%s': '{Go 2}',
      '%q': '(invalid)',
      '%x': '(invalid)',
      '%p': '(pointer addr)',
    },
  },
  {
    label: 'int(42)',
    goType: 'int',
    goValue: '42',
    display: '42',
    verbs: {
      '%v': '42',
      '%+v': '42',
      '%#v': '42',
      '%T': 'int',
      '%d': '42',
      '%f': '(invalid)',
      '%s': '%!s(int=42)',
      '%q': '(invalid)',
      '%x': '2a',
      '%p': '(invalid)',
    },
  },
  {
    label: 'float(3.14)',
    goType: 'float64',
    goValue: '3.14',
    display: '3.14',
    verbs: {
      '%v': '3.14',
      '%+v': '3.14',
      '%#v': '3.14',
      '%T': 'float64',
      '%d': '(invalid)',
      '%f': '3.140000',
      '%s': '%!s(float64=3.14)',
      '%q': '(invalid)',
      '%x': '0x1.91eb851eb851fp+01',
      '%p': '(invalid)',
    },
  },
  {
    label: 'bool(true)',
    goType: 'bool',
    goValue: 'true',
    display: 'true',
    verbs: {
      '%v': 'true',
      '%+v': 'true',
      '%#v': 'true',
      '%T': 'bool',
      '%d': '(invalid)',
      '%f': '(invalid)',
      '%s': '%!s(bool=true)',
      '%q': '(invalid)',
      '%x': '(invalid)',
      '%p': '(invalid)',
    },
  },
  {
    label: 'string("hello")',
    goType: 'string',
    goValue: '"hello"',
    display: '"hello"',
    verbs: {
      '%v': 'hello',
      '%+v': 'hello',
      '%#v': '"hello"',
      '%T': 'string',
      '%d': '(invalid)',
      '%f': '(invalid)',
      '%s': 'hello',
      '%q': '"hello"',
      '%x': '68656c6c6f',
      '%p': '(invalid)',
    },
  },
  {
    label: '[]int{1,2,3}',
    goType: '[]int',
    goValue: '[]int{1, 2, 3}',
    display: '[1, 2, 3]',
    verbs: {
      '%v': '[1 2 3]',
      '%+v': '[1 2 3]',
      '%#v': '[]int{1, 2, 3}',
      '%T': '[]int',
      '%d': '[1 2 3]',
      '%f': '(invalid)',
      '%s': '(invalid)',
      '%q': '(invalid)',
      '%x': '[1 2 3]',
      '%p': '(pointer addr)',
    },
  },
];

const ALL_VERBS = ['%v', '%+v', '%#v', '%T', '%d', '%f', '%s', '%q', '%x', '%p'];

const VERB_DESCRIPTIONS = {
  '%v': 'Default format',
  '%+v': 'Default + field names',
  '%#v': 'Go-syntax representation',
  '%T': 'Type of the value',
  '%d': 'Integer (base 10)',
  '%f': 'Floating-point (decimal)',
  '%s': 'String',
  '%q': 'Quoted string',
  '%x': 'Hexadecimal (lowercase)',
  '%p': 'Pointer address',
};

export default function StringFormatViz({ color }) {
  const [selectedType, setSelectedType] = useState(0);
  const [selectedVerb, setSelectedVerb] = useState(0);

  const valueType = VALUE_TYPES[selectedType];
  const verb = ALL_VERBS[selectedVerb];
  const result = valueType.verbs[verb] || '(unknown)';
  const isInvalid = result.includes('invalid');
  const resultColor = isInvalid ? colors.error : color;

  return (
    <div>
      {/* Value type selector */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Select a value
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {VALUE_TYPES.map((vt, i) => (
          <button
            key={vt.label}
            onClick={() => setSelectedType(i)}
            style={{
              padding: '6px 10px', borderRadius: radii.md,
              border: `1px solid ${i === selectedType ? color : colors.borderSubtle}`,
              background: i === selectedType ? color + '18' : colors.bgInput,
              color: i === selectedType ? color : colors.textMuted,
              fontFamily: MONO, fontSize: '11px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {vt.label}
          </button>
        ))}
      </div>

      {/* Value display */}
      <div style={{
        display: 'flex', gap: '8px', marginBottom: '14px',
      }}>
        <div style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          background: colors.bgInput, border: `1px solid ${color}30`,
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '9px', color: colors.textDim, fontFamily: SANS,
            textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px',
          }}>
            Type
          </div>
          <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
            {valueType.goType}
          </div>
        </div>
        <div style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          background: colors.bgInput, border: `1px solid ${color}30`,
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: '9px', color: colors.textDim, fontFamily: SANS,
            textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px',
          }}>
            Value
          </div>
          <div style={{ fontFamily: MONO, fontSize: '12px', color }}>
            {valueType.display}
          </div>
        </div>
      </div>

      {/* Format verb selector */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Format verb
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {ALL_VERBS.map((v, i) => {
          const verbResult = valueType.verbs[v] || '';
          const isVerbInvalid = verbResult.includes('invalid');
          const isActive = i === selectedVerb;
          return (
            <button
              key={v}
              onClick={() => setSelectedVerb(i)}
              style={{
                padding: '6px 10px', borderRadius: radii.md,
                border: `1px solid ${isActive ? color : isVerbInvalid ? colors.borderSubtle + '60' : colors.borderSubtle}`,
                background: isActive ? color + '18' : colors.bgInput,
                color: isActive ? color : isVerbInvalid ? colors.textGhost : colors.textMuted,
                fontFamily: MONO, fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', transition: 'all 0.2s',
                opacity: isVerbInvalid && !isActive ? 0.5 : 1,
              }}
            >
              {v}
            </button>
          );
        })}
      </div>

      {/* Verb description */}
      <div style={{
        fontSize: '11px', color: colors.textSecondary, marginBottom: '12px',
        fontFamily: SANS,
      }}>
        <span style={{ color, fontFamily: MONO, fontWeight: 600 }}>{verb}</span>
        {' -- '}{VERB_DESCRIPTIONS[verb]}
      </div>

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
          {isInvalid ? 'Invalid for this type' : 'Output'}
        </div>
        <div style={{
          fontFamily: MONO, fontSize: '15px', fontWeight: 600,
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
        {`v := ${valueType.goValue}\nfmt.Sprintf("${verb}", v)`}
        {' '}
        <span style={{ color: colors.textDim }}>// {result}</span>
      </div>

      {/* Verb compatibility grid */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Verb compatibility
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
        overflowX: 'auto',
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: `80px repeat(${ALL_VERBS.length}, 1fr)`,
          gap: '2px', fontSize: '9px', fontFamily: MONO,
        }}>
          {/* Header row */}
          <div style={{ color: colors.textDim }} />
          {ALL_VERBS.map(v => (
            <div key={v} style={{
              color: v === verb ? color : colors.textDim,
              textAlign: 'center', padding: '3px 0',
              fontWeight: v === verb ? 700 : 400,
            }}>
              {v}
            </div>
          ))}
          {/* Value rows */}
          {VALUE_TYPES.map((vt, vi) => (
            <div key={vt.label} style={{ display: 'contents' }}>
              <div style={{
                color: vi === selectedType ? color : colors.textMuted,
                fontWeight: vi === selectedType ? 600 : 400,
                padding: '3px 4px', whiteSpace: 'nowrap', overflow: 'hidden',
                textOverflow: 'ellipsis', fontSize: '8px',
              }}>
                {vt.goType}
              </div>
              {ALL_VERBS.map(v => {
                const r = vt.verbs[v] || '';
                const inv = r.includes('invalid');
                const isActiveCell = vi === selectedType && v === verb;
                return (
                  <div
                    key={v}
                    onClick={() => { setSelectedType(vi); setSelectedVerb(ALL_VERBS.indexOf(v)); }}
                    style={{
                      textAlign: 'center', padding: '3px 2px',
                      borderRadius: '3px', cursor: 'pointer',
                      background: isActiveCell ? color + '25' : 'transparent',
                      border: isActiveCell ? `1px solid ${color}50` : '1px solid transparent',
                      color: inv ? colors.textGhost : colors.success,
                      transition: 'all 0.15s',
                    }}
                  >
                    {inv ? '\u2715' : '\u2713'}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Think of format verbs as fill-in-the-blanks.{' '}
        <span style={{ color }}>%v</span> is the universal default that works for any type.{' '}
        <span style={{ color }}>%+v</span> adds struct field names.{' '}
        <span style={{ color }}>%#v</span> shows the Go-syntax representation, which is useful for debugging.
        Using the wrong verb for a type does not crash -- Go prints an error hint like{' '}
        <span style={{ color: colors.error }}>%!s(int=42)</span> instead.
      </div>
    </div>
  );
}
