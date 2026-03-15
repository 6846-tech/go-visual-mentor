/**
 * GenericsViz — Generics type parameter visualization.
 *
 * Shows: universal adapter metaphor, type parameter switching,
 * constraints (comparable vs any), generic List[T], before/after comparison.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const MONO = "'JetBrains Mono', monospace";

const TYPE_COLORS = {
  int: '#3498DB',
  string: '#E74C3C',
  float64: '#F6A623',
};

const TYPE_EXAMPLES = {
  int: { mapKeys: ['1', '2', '3'], mapVals: ['"one"', '"two"', '"three"'], listItems: ['10', '20', '30'] },
  string: { mapKeys: ['"a"', '"b"', '"c"'], mapVals: ['1', '2', '3'], listItems: ['"hello"', '"world"', '"go"'] },
  float64: { mapKeys: ['1.1', '2.2', '3.3'], mapVals: ['"x"', '"y"', '"z"'], listItems: ['3.14', '2.71', '1.41'] },
};

export default function GenericsViz({ color }) {
  const [tab, setTab] = useState('adapter'); // 'adapter' | 'list' | 'before-after'
  const [selectedType, setSelectedType] = useState('int');
  const [constraint, setConstraint] = useState('comparable'); // 'comparable' | 'any'

  const typeColor = TYPE_COLORS[selectedType];
  const examples = TYPE_EXAMPLES[selectedType];

  const tabs = [
    { key: 'adapter', label: 'MapKeys[K,V]' },
    { key: 'list', label: 'List[T]' },
    { key: 'before-after', label: 'Before / After' },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            flex: 1, padding: '7px', borderRadius: radii.lg, fontSize: '11px',
            border: `1px solid ${tab === t.key ? color : colors.borderSubtle}`,
            background: tab === t.key ? color + '18' : colors.bgPrimary,
            color: tab === t.key ? color : colors.textMuted,
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      {/* Type selector (shared across tabs) */}
      {tab !== 'before-after' && (
        <div style={{
          display: 'flex', gap: '6px', marginBottom: '14px', alignItems: 'center',
        }}>
          <span style={{ fontSize: '11px', color: colors.textDim }}>T =</span>
          {Object.keys(TYPE_COLORS).map(t => (
            <button key={t} onClick={() => setSelectedType(t)} style={{
              padding: '5px 14px', borderRadius: radii.lg, fontFamily: MONO, fontSize: '12px',
              border: `1.5px solid ${selectedType === t ? TYPE_COLORS[t] : colors.borderSubtle}`,
              background: selectedType === t ? TYPE_COLORS[t] + '18' : 'transparent',
              color: selectedType === t ? TYPE_COLORS[t] : colors.textDim,
              cursor: 'pointer', transition: 'all 0.2s',
            }}>{t}</button>
          ))}
        </div>
      )}

      {/* === ADAPTER TAB: MapKeys[K,V] === */}
      {tab === 'adapter' && (
        <div>
          {/* Function signature */}
          <div style={{
            background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
            fontFamily: MONO, fontSize: '12px', marginBottom: '12px',
            border: `1px solid ${colors.borderSubtle}`, lineHeight: '1.7',
          }}>
            <span style={{ color: colors.textDim }}>func </span>
            <span style={{ color }}>MapKeys</span>
            <span style={{ color: colors.textDim }}>[</span>
            <span style={{ color: typeColor }}>K comparable</span>
            <span style={{ color: colors.textDim }}>, </span>
            <span style={{ color: colors.textMuted }}>V any</span>
            <span style={{ color: colors.textDim }}>]</span>
            <span style={{ color: colors.textDim }}>(m map[K]V) []K</span>
          </div>

          {/* Constraint toggle */}
          <div style={{
            display: 'flex', gap: '4px', marginBottom: '12px',
          }}>
            {['comparable', 'any'].map(c => (
              <button key={c} onClick={() => setConstraint(c)} style={{
                flex: 1, padding: '6px', borderRadius: radii.md, fontSize: '11px',
                border: `1px solid ${constraint === c ? color : colors.borderSubtle}`,
                background: constraint === c ? color + '12' : 'transparent',
                color: constraint === c ? color : colors.textDim,
                cursor: 'pointer', fontFamily: MONO, transition: 'all 0.2s',
              }}>
                {c}
                <span style={{ fontSize: '9px', color: colors.textDim, display: 'block' }}>
                  {c === 'comparable' ? '==, != allowed' : 'no operators'}
                </span>
              </button>
            ))}
          </div>

          {/* Map visualization */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px',
          }}>
            {/* Input map */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '10px', color: colors.textDim, marginBottom: '4px', textAlign: 'center' }}>
                map[<span style={{ color: typeColor }}>{selectedType}</span>]string
              </div>
              <div style={{
                border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.lg,
                padding: '6px', background: colors.bgPrimary,
              }}>
                {examples.mapKeys.map((k, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '4px',
                    padding: '3px 6px', fontSize: '12px', fontFamily: MONO,
                  }}>
                    <span style={{ color: typeColor }}>{k}</span>
                    <span style={{ color: colors.textDim }}>{'\u2192'}</span>
                    <span style={{ color: colors.textMuted }}>{examples.mapVals[i]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Arrow */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
            }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                border: `2px solid ${color}`, background: color + '15',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: MONO, fontSize: '10px', color,
              }}>fn</div>
              <span style={{ fontSize: '16px', color: colors.textDim }}>{'\u2192'}</span>
            </div>

            {/* Output keys */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '10px', color: colors.textDim, marginBottom: '4px', textAlign: 'center' }}>
                []<span style={{ color: typeColor }}>{selectedType}</span>
              </div>
              <div style={{
                border: `1px solid ${typeColor}40`, borderRadius: radii.lg,
                padding: '6px', background: typeColor + '08',
              }}>
                {examples.mapKeys.map((k, i) => (
                  <div key={i} style={{
                    padding: '3px 6px', fontSize: '12px', fontFamily: MONO, color: typeColor,
                  }}>{k}</div>
                ))}
              </div>
            </div>
          </div>

          <div style={{
            fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
            borderRadius: radii.lg, padding: '10px',
          }}>
            One function, multiple types. Switch T above to see MapKeys work with {Object.keys(TYPE_COLORS).join(', ')}. The "comparable" constraint means K must support == and !=.
          </div>
        </div>
      )}

      {/* === LIST TAB: List[T] === */}
      {tab === 'list' && (
        <div>
          {/* Struct definition */}
          <div style={{
            background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
            fontFamily: MONO, fontSize: '12px', marginBottom: '12px',
            border: `1px solid ${colors.borderSubtle}`, lineHeight: '1.7', whiteSpace: 'pre',
          }}>
{`type List[`}<span style={{ color: typeColor }}>T any</span>{`] struct {\n  head *element[`}<span style={{ color: typeColor }}>T</span>{`]\n}`}
          </div>

          {/* List visual */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontFamily: MONO, fontSize: '11px', color: colors.textDim }}>
              List[<span style={{ color: typeColor }}>{selectedType}</span>]:
            </span>
            {examples.listItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{
                  padding: '8px 14px', borderRadius: radii.lg,
                  border: `2px solid ${typeColor}`,
                  background: typeColor + '12',
                  fontFamily: MONO, fontSize: '14px', color: typeColor, fontWeight: 600,
                  transition: 'all 0.3s',
                }}>
                  {item}
                </div>
                {i < examples.listItems.length - 1 && (
                  <span style={{ color: colors.textDim, fontSize: '14px' }}>{'\u2192'}</span>
                )}
              </div>
            ))}
            <div style={{
              padding: '8px 12px', borderRadius: radii.lg,
              border: `2px dashed ${colors.borderSubtle}`,
              fontFamily: MONO, fontSize: '12px', color: colors.textDim,
            }}>nil</div>
          </div>

          {/* Push method */}
          <div style={{
            background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
            fontFamily: MONO, fontSize: '11px', marginBottom: '12px',
            border: `1px solid ${colors.borderSubtle}`, lineHeight: '1.6',
          }}>
            <span style={{ color: colors.textDim }}>func (lst *List[<span style={{ color: typeColor }}>T</span>]) </span>
            <span style={{ color }}>Push</span>
            <span style={{ color: colors.textDim }}>(v <span style={{ color: typeColor }}>T</span>)</span>
            <div style={{ color: colors.textMuted, marginTop: '4px' }}>
              // Push works with any type T. The compiler enforces type safety.
            </div>
          </div>

          <div style={{
            fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
            borderRadius: radii.lg, padding: '10px',
          }}>
            A generic linked list. The type parameter T is decided when you create the list:
            <span style={{ fontFamily: MONO, color: typeColor }}> List[{selectedType}]</span>.
            You cannot push a string into a List[int] — the compiler prevents it.
          </div>
        </div>
      )}

      {/* === BEFORE/AFTER TAB === */}
      {tab === 'before-after' && (
        <div>
          <div style={{ fontSize: '12px', color: colors.textMuted, marginBottom: '12px' }}>
            Without generics, you need a separate function per type. With generics, one function handles all.
          </div>

          {/* Before: duplicate functions */}
          <div style={{
            marginBottom: '14px',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px',
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%', background: colors.error,
              }} />
              <span style={{ fontSize: '12px', color: colors.error, fontWeight: 600 }}>Before generics (Go 1.17)</span>
            </div>
            <div style={{
              background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
              fontFamily: MONO, fontSize: '11px', lineHeight: '1.6',
              border: `1px solid ${colors.error}20`, whiteSpace: 'pre',
            }}>
              <span style={{ color: colors.textDim }}>func </span><span style={{ color: TYPE_COLORS.int }}>MapKeysInt</span><span style={{ color: colors.textDim }}>(m map[int]string) []int</span>{'\n'}
              <span style={{ color: colors.textDim }}>func </span><span style={{ color: TYPE_COLORS.string }}>MapKeysString</span><span style={{ color: colors.textDim }}>(m map[string]string) []string</span>{'\n'}
              <span style={{ color: colors.textDim }}>func </span><span style={{ color: TYPE_COLORS.float64 }}>MapKeysFloat</span><span style={{ color: colors.textDim }}>(m map[float64]string) []float64</span>{'\n'}
              <span style={{ color: colors.textMuted }}>// Same logic, 3x the code</span>
            </div>
          </div>

          {/* After: one generic function */}
          <div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px',
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%', background: colors.success,
              }} />
              <span style={{ fontSize: '12px', color: colors.success, fontWeight: 600 }}>After generics (Go 1.18+)</span>
            </div>
            <div style={{
              background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
              fontFamily: MONO, fontSize: '11px', lineHeight: '1.6',
              border: `1px solid ${colors.success}20`, whiteSpace: 'pre',
            }}>
              <span style={{ color: colors.textDim }}>func </span><span style={{ color }}>MapKeys</span><span style={{ color: colors.textDim }}>[K comparable, V any](m map[K]V) []K</span>{'\n'}
              <span style={{ color: colors.textMuted }}>// One function handles int, string, float64, and more</span>
            </div>
          </div>

          {/* Visual comparison */}
          <div style={{
            display: 'flex', gap: '10px', marginTop: '14px', marginBottom: '12px',
          }}>
            {/* Before */}
            <div style={{ flex: 1, textAlign: 'center' }}>
              {Object.entries(TYPE_COLORS).map(([t, c]) => (
                <div key={t} style={{
                  padding: '6px', margin: '4px 0', borderRadius: radii.md,
                  border: `1px solid ${c}40`, background: c + '08',
                  fontFamily: MONO, fontSize: '11px', color: c,
                }}>MapKeys{t.charAt(0).toUpperCase() + t.slice(1)}</div>
              ))}
            </div>

            {/* Arrow */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', color: colors.textDim,
            }}>{'\u2192'}</div>

            {/* After */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{
                padding: '16px', borderRadius: radii.xl,
                border: `2px solid ${color}`, background: color + '12',
                fontFamily: MONO, fontSize: '13px', color, fontWeight: 600,
                textAlign: 'center',
              }}>
                MapKeys[K, V]
                <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px', fontWeight: 400 }}>
                  works with all types
                </div>
              </div>
            </div>
          </div>

          <div style={{
            fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
            borderRadius: radii.lg, padding: '10px',
          }}>
            Generics eliminate copy-paste code. The compiler generates type-safe versions at compile time — no runtime cost, no interface{"{}"} boxing.
          </div>
        </div>
      )}
    </div>
  );
}
