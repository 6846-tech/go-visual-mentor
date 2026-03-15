/**
 * ErrorViz — Interactive error handling with input selection.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ErrorViz({ color }) {
  const [input, setInput] = useState(7);
  const result = input === 42
    ? { val: -1, err: "can't work with 42", ok: false }
    : { val: input + 3, err: null, ok: true };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '8px' }}>Try different inputs \u2014 42 triggers an error:</div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          {[7, 42, 100, 0].map(v => (
            <button key={v} onClick={() => setInput(v)} style={{
              padding: '10px 20px', borderRadius: '8px',
              border: `2px solid ${input === v ? (v === 42 ? '#E74C3C' : color) : colors.borderSubtle}`,
              background: input === v ? (v === 42 ? '#E74C3C15' : color + '15') : colors.bgInput,
              color: input === v ? (v === 42 ? '#E74C3C' : color) : colors.textMuted,
              fontFamily: 'monospace', fontSize: '16px', cursor: 'pointer', fontWeight: 600,
            }}>{v}</button>
          ))}
        </div>
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '10px', padding: '16px', fontFamily: 'monospace' }}>
        <div style={{ fontSize: '12px', color: colors.textMuted, marginBottom: '8px' }}>{'r, e := f1('}{input}{')'}</div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{
            flex: 1, borderRadius: '8px', padding: '12px', textAlign: 'center',
            background: result.ok ? '#5DC9A315' : '#E74C3C15',
            border: `1px solid ${result.ok ? '#5DC9A3' : '#E74C3C'}40`,
          }}>
            <div style={{ fontSize: '10px', color: result.ok ? '#5DC9A3' : '#E74C3C', marginBottom: '4px' }}>result</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: result.ok ? '#5DC9A3' : '#E74C3C' }}>{result.val}</div>
          </div>
          <div style={{
            flex: 1, borderRadius: '8px', padding: '12px', textAlign: 'center',
            background: result.err ? '#E74C3C15' : '#5DC9A315',
            border: `1px solid ${result.err ? '#E74C3C' : '#5DC9A3'}40`,
          }}>
            <div style={{ fontSize: '10px', color: result.err ? '#E74C3C' : '#5DC9A3', marginBottom: '4px' }}>error</div>
            <div style={{ fontSize: '14px', color: result.err ? '#E74C3C' : '#5DC9A3' }}>{result.err || 'nil \u2713'}</div>
          </div>
        </div>
        <div style={{ marginTop: '10px', fontSize: '12px', color: result.ok ? '#5DC9A3' : '#E74C3C' }}>
          {result.ok ? `if err != nil \u2192 false \u2192 use result: ${result.val}` : 'if err != nil \u2192 true \u2192 handle error!'}
        </div>
      </div>
    </div>
  );
}
