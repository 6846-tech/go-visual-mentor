/**
 * FunctionViz -- Exploratory visualization of Go function declaration.
 * Analogy: Vending machine -- inputs in, processing, output out.
 * Shows function signature anatomy and parameter shorthand.
 */
import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;

export default function FunctionViz({ color }) {
  const [a, setA] = useState(3);
  const [b, setB] = useState(7);
  const [showShorthand, setShowShorthand] = useState(false);

  const result = a + b;

  const signatureParts = showShorthand
    ? [
        { text: 'func ', color: color },
        { text: 'plus', color: colors.textPrimary },
        { text: '(', color: colors.textDim },
        { text: 'a', color: colors.warning },
        { text: ', ', color: colors.textDim },
        { text: 'b', color: colors.warning },
        { text: ' int', color: colors.info },
        { text: ')', color: colors.textDim },
        { text: ' int', color: colors.success },
      ]
    : [
        { text: 'func ', color: color },
        { text: 'plus', color: colors.textPrimary },
        { text: '(', color: colors.textDim },
        { text: 'a', color: colors.warning },
        { text: ' int', color: colors.info },
        { text: ', ', color: colors.textDim },
        { text: 'b', color: colors.warning },
        { text: ' int', color: colors.info },
        { text: ')', color: colors.textDim },
        { text: ' int', color: colors.success },
      ];

  const presets = [
    { a: 3, b: 7 },
    { a: 10, b: 20 },
    { a: -5, b: 12 },
    { a: 0, b: 0 },
    { a: 99, b: 1 },
  ];

  return (
    <div>
      {/* Signature anatomy */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.xl, padding: '14px 16px',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Function Signature
        </div>
        <div style={{ fontFamily: MONO, fontSize: '14px', lineHeight: '1.6' }}>
          {signatureParts.map((p, i) => (
            <span key={i} style={{ color: p.color }}>{p.text}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
          {[
            { label: 'keyword', c: color, text: 'func' },
            { label: 'name', c: colors.textPrimary, text: 'plus' },
            { label: 'params', c: colors.warning, text: 'a, b' },
            { label: 'param type', c: colors.info, text: 'int' },
            { label: 'return type', c: colors.success, text: 'int' },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '10px', fontFamily: MONO, color: item.c, fontWeight: 600 }}>{item.text}</div>
              <div style={{ fontSize: '8px', color: colors.textDim, marginTop: '2px' }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Vending machine visual */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        {/* Header */}
        <div style={{
          background: color + '18', padding: '8px 14px',
          borderBottom: `1px solid ${color}40`,
          fontFamily: MONO, fontSize: '12px', color,
          textAlign: 'center', fontWeight: 600,
        }}>
          plus(a, b int) int
        </div>

        {/* Inputs */}
        <div style={{ padding: '14px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Input: a
            </div>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <button onClick={() => setA(a - 1)} style={{
                width: '28px', height: '28px', borderRadius: radii.sm,
                border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
                color: colors.textMuted, cursor: 'pointer', fontSize: '14px', fontFamily: 'inherit',
              }}>-</button>
              <div style={{
                flex: 1, textAlign: 'center', fontFamily: MONO, fontSize: '18px',
                fontWeight: 700, color: colors.warning,
                background: colors.warning + '10', borderRadius: radii.md, padding: '4px',
                border: `1px solid ${colors.warning}30`,
              }}>
                {a}
              </div>
              <button onClick={() => setA(a + 1)} style={{
                width: '28px', height: '28px', borderRadius: radii.sm,
                border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
                color: colors.textMuted, cursor: 'pointer', fontSize: '14px', fontFamily: 'inherit',
              }}>+</button>
            </div>
          </div>

          <div style={{
            fontSize: '20px', color: colors.textDim, paddingTop: '14px',
            fontFamily: MONO, fontWeight: 700,
          }}>+</div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Input: b
            </div>
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              <button onClick={() => setB(b - 1)} style={{
                width: '28px', height: '28px', borderRadius: radii.sm,
                border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
                color: colors.textMuted, cursor: 'pointer', fontSize: '14px', fontFamily: 'inherit',
              }}>-</button>
              <div style={{
                flex: 1, textAlign: 'center', fontFamily: MONO, fontSize: '18px',
                fontWeight: 700, color: colors.warning,
                background: colors.warning + '10', borderRadius: radii.md, padding: '4px',
                border: `1px solid ${colors.warning}30`,
              }}>
                {b}
              </div>
              <button onClick={() => setB(b + 1)} style={{
                width: '28px', height: '28px', borderRadius: radii.sm,
                border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
                color: colors.textMuted, cursor: 'pointer', fontSize: '14px', fontFamily: 'inherit',
              }}>+</button>
            </div>
          </div>
        </div>

        {/* Processing arrow */}
        <div style={{
          textAlign: 'center', padding: '4px', color: colors.textDim, fontSize: '12px',
          fontFamily: MONO,
        }}>
          {'\u2193'} return a + b {'\u2193'}
        </div>

        {/* Output */}
        <div style={{
          background: colors.success + '10', padding: '12px',
          borderTop: `1px solid ${colors.success}30`, textAlign: 'center',
        }}>
          <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Output (return value)
          </div>
          <div style={{
            fontFamily: MONO, fontSize: '28px', fontWeight: 700, color: colors.success,
            transition: 'all 0.2s',
          }}>
            {result}
          </div>
          <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '2px' }}>type: int</div>
        </div>
      </div>

      {/* Preset quick picks */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '10px', color: colors.textDim, paddingTop: '6px', marginRight: '4px' }}>Try:</span>
        {presets.map((p, i) => (
          <button key={i} onClick={() => { setA(p.a); setB(p.b); }} style={{
            padding: '5px 10px', borderRadius: radii.md,
            border: `1px solid ${a === p.a && b === p.b ? color : colors.borderSubtle}`,
            background: a === p.a && b === p.b ? color + '20' : colors.bgInput,
            color: a === p.a && b === p.b ? color : colors.textDim,
            fontSize: '11px', fontFamily: MONO, cursor: 'pointer',
          }}>
            plus({p.a}, {p.b})
          </button>
        ))}
      </div>

      {/* Shorthand toggle */}
      <button onClick={() => setShowShorthand(!showShorthand)} style={{
        width: '100%', padding: '8px', borderRadius: radii.lg, fontSize: '12px',
        border: `1px solid ${showShorthand ? color : colors.borderSubtle}`,
        background: showShorthand ? color + '15' : colors.bgInput,
        color: showShorthand ? color : colors.textMuted,
        cursor: 'pointer', fontFamily: 'inherit', marginBottom: '10px',
      }}>
        {showShorthand ? '\u2714 ' : ''}Parameter Shorthand: (a, b int) instead of (a int, b int)
      </button>

      {/* Code preview */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        marginBottom: '10px', lineHeight: '1.6',
      }}>
        <div><span style={{ color }}>func</span> plus(<span style={{ color: colors.warning }}>a</span>, <span style={{ color: colors.warning }}>b</span> <span style={{ color: colors.info }}>int</span>) <span style={{ color: colors.success }}>int</span> {'{'}</div>
        <div>{'    '}<span style={{ color }}>return</span> a + b</div>
        <div>{'}'}</div>
        <div style={{ marginTop: '6px', color: colors.textDim }}>
          res := plus({a}, {b}) <span style={{ color: colors.textMuted }}>// res = {result}</span>
        </div>
      </div>

      {/* Insight */}
      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Go functions are like <span style={{ color }}>vending machines</span> -- put values in (parameters), get a result out (return value).
        When consecutive parameters share a type, you can write <span style={{ color }}>a, b int</span> instead of repeating the type.
      </div>
    </div>
  );
}
