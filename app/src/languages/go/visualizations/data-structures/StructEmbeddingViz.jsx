/**
 * StructEmbeddingViz — Interactive struct embedding / composition visualization.
 *
 * Shows: field promotion, method promotion, explicit vs promoted access,
 * and Go's "composition over inheritance" philosophy.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const MONO = "'JetBrains Mono', monospace";

export default function StructEmbeddingViz({ color }) {
  const [accessMode, setAccessMode] = useState('promoted'); // 'promoted' | 'explicit'
  const [highlightField, setHighlightField] = useState(null); // 'num' | 'describe' | null
  const [step, setStep] = useState(0);

  const baseColor = '#3498DB';

  const steps = [
    {
      label: 'Define base struct',
      code: `type base struct {\n  num int\n}`,
      note: 'The base struct has a single field "num" and a method "describe()".',
    },
    {
      label: 'Embed in container',
      code: `type container struct {\n  base       // embedded!\n  str string\n}`,
      note: 'Container embeds base (no field name). All of base\'s fields and methods are "promoted" to container.',
    },
    {
      label: 'Access promoted fields',
      code: accessMode === 'promoted'
        ? `co := container{base{1}, "name"}\nfmt.Println(co.num)       // 1`
        : `co := container{base{1}, "name"}\nfmt.Println(co.base.num)  // 1`,
      note: accessMode === 'promoted'
        ? 'co.num works directly — the field is promoted from base to container.'
        : 'co.base.num also works — you can always access the embedded struct explicitly.',
    },
    {
      label: 'Call promoted method',
      code: accessMode === 'promoted'
        ? `co.describe()  // "base with num=1"`
        : `co.base.describe()  // "base with num=1"`,
      note: 'Methods are promoted too. co.describe() calls base\'s describe() method.',
    },
  ];

  return (
    <div>
      {/* Struct diagram */}
      <div style={{ marginBottom: '14px' }}>
        {/* Container box */}
        <div style={{
          border: `2px solid ${color}`, borderRadius: radii.xxl,
          overflow: 'hidden',
        }}>
          {/* Container header */}
          <div style={{
            background: color + '18', padding: '8px 14px',
            borderBottom: `1px solid ${color}40`,
            fontFamily: MONO, fontSize: '12px', color,
          }}>
            type container struct
          </div>

          <div style={{ padding: '10px 14px' }}>
            {/* Embedded base struct */}
            <div style={{
              border: `2px dashed ${baseColor}`, borderRadius: radii.lg,
              marginBottom: '8px', overflow: 'hidden',
              transition: 'all 0.3s',
              boxShadow: highlightField === 'num' || highlightField === 'describe'
                ? `0 0 12px ${baseColor}40` : 'none',
            }}>
              <div style={{
                background: baseColor + '15', padding: '6px 10px',
                borderBottom: `1px solid ${baseColor}30`,
                fontFamily: MONO, fontSize: '11px', color: baseColor,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span>base <span style={{ color: colors.textDim }}>(embedded)</span></span>
                <span style={{ fontSize: '9px', color: colors.textDim }}>promoted fields &#8593;</span>
              </div>

              <div style={{ padding: '8px 10px' }}>
                {/* num field */}
                <div
                  onClick={() => setHighlightField(highlightField === 'num' ? null : 'num')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '6px 8px', borderRadius: radii.md, cursor: 'pointer',
                    background: highlightField === 'num' ? baseColor + '15' : 'transparent',
                    border: `1px solid ${highlightField === 'num' ? baseColor : 'transparent'}`,
                    transition: 'all 0.2s', marginBottom: '4px',
                  }}
                >
                  <span style={{ fontFamily: MONO, fontSize: '12px', color: baseColor, fontWeight: 600 }}>num</span>
                  <span style={{ fontSize: '11px', color: colors.textDim }}>int</span>
                  <span style={{ fontSize: '13px', color: colors.textMuted, fontWeight: 600 }}>= 1</span>
                  {highlightField === 'num' && (
                    <span style={{ fontSize: '10px', color: colors.warning, marginLeft: 'auto' }}>
                      &#9733; promoted
                    </span>
                  )}
                </div>

                {/* describe method */}
                <div
                  onClick={() => setHighlightField(highlightField === 'describe' ? null : 'describe')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '6px 8px', borderRadius: radii.md, cursor: 'pointer',
                    background: highlightField === 'describe' ? baseColor + '15' : 'transparent',
                    border: `1px solid ${highlightField === 'describe' ? baseColor : 'transparent'}`,
                    transition: 'all 0.2s',
                  }}
                >
                  <span style={{ fontFamily: MONO, fontSize: '12px', color: '#F6A623', fontWeight: 600 }}>describe()</span>
                  <span style={{ fontSize: '11px', color: colors.textDim }}>string</span>
                  {highlightField === 'describe' && (
                    <span style={{ fontSize: '10px', color: colors.warning, marginLeft: 'auto' }}>
                      &#9733; promoted
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Container's own field */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '6px 8px',
            }}>
              <span style={{ fontFamily: MONO, fontSize: '12px', color, fontWeight: 600 }}>str</span>
              <span style={{ fontSize: '11px', color: colors.textDim }}>string</span>
              <span style={{ fontSize: '13px', color: colors.textMuted, fontWeight: 600 }}>= "name"</span>
            </div>
          </div>
        </div>
      </div>

      {/* Access mode toggle */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '12px',
        background: colors.bgPrimary, borderRadius: radii.lg, padding: '3px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        {['promoted', 'explicit'].map(mode => (
          <button key={mode} onClick={() => setAccessMode(mode)} style={{
            flex: 1, padding: '7px', borderRadius: radii.md, fontSize: '11px',
            border: 'none',
            background: accessMode === mode ? color + '20' : 'transparent',
            color: accessMode === mode ? color : colors.textMuted,
            cursor: 'pointer', fontFamily: MONO, transition: 'all 0.2s',
          }}>
            {mode === 'promoted' ? 'co.num' : 'co.base.num'}
          </button>
        ))}
      </div>

      {/* Access demonstration */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
        fontFamily: MONO, fontSize: '12px', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        {accessMode === 'promoted' ? (
          <div>
            <div style={{ color: colors.textSecondary, marginBottom: '4px' }}>
              co.<span style={{ color: baseColor }}>num</span>
              <span style={{ color: colors.textDim }}> {'//'} accesses base.num directly</span>
            </div>
            <div style={{ color: colors.textSecondary }}>
              co.<span style={{ color: '#F6A623' }}>describe()</span>
              <span style={{ color: colors.textDim }}> {'//'} calls base.describe()</span>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ color: colors.textSecondary, marginBottom: '4px' }}>
              co.<span style={{ color }}>base</span>.<span style={{ color: baseColor }}>num</span>
              <span style={{ color: colors.textDim }}> {'//'} explicit path through base</span>
            </div>
            <div style={{ color: colors.textSecondary }}>
              co.<span style={{ color }}>base</span>.<span style={{ color: '#F6A623' }}>describe()</span>
              <span style={{ color: colors.textDim }}> {'//'} explicit method call</span>
            </div>
          </div>
        )}
      </div>

      {/* Step walkthrough */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
        {steps.map((s, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '6px 2px', borderRadius: radii.md, fontSize: '10px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '15' : 'transparent',
            color: i === step ? color : colors.textDim,
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
          }}>{i + 1}. {s.label}</button>
        ))}
      </div>

      {/* Step code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre', lineHeight: '1.6', marginBottom: '8px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        {steps[step].code}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px',
      }}>
        {steps[step].note}
        {step === 1 && (
          <div style={{ marginTop: '6px', color: colors.warning, fontSize: '10px' }}>
            Go favors composition over inheritance. Embedding gives you reuse without class hierarchies.
          </div>
        )}
      </div>
    </div>
  );
}
