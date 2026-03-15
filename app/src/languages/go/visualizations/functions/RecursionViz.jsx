/**
 * RecursionViz — Factorial call stack visualization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function RecursionViz({ color }) {
  const [n, setN] = useState(5);
  const fact = (x) => x <= 1 ? 1 : x * fact(x - 1);
  const steps = [];
  for (let i = n; i >= 0; i--) steps.push(i);

  return (
    <div>
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '16px' }}>
        {[3, 4, 5, 6, 7].map(v => (
          <button key={v} onClick={() => setN(v)} style={{
            width: 40, height: 40, borderRadius: '8px',
            border: `2px solid ${v === n ? color : colors.borderSubtle}`,
            background: v === n ? color + '20' : colors.bgInput,
            color: v === n ? color : colors.textMuted,
            fontFamily: 'monospace', fontSize: '14px', cursor: 'pointer',
          }}>{v}</button>
        ))}
      </div>
      <div>
        {steps.map((s, i) => (
          <div key={i} style={{
            marginLeft: i * 16, padding: '6px 12px',
            borderLeft: `2px solid ${i === steps.length - 1 ? '#5DC9A3' : color}40`,
            marginBottom: '2px', fontFamily: 'monospace', fontSize: '12px',
          }}>
            {s === 0 ? (
              <span style={{ color: '#5DC9A3' }}>fact(0) {'\u2192'} return 1 (base case!)</span>
            ) : (
              <span style={{ color: i === 0 ? colors.white : color + 'cc' }}>
                fact({s}) {'\u2192'} {s} {'\u00D7'} fact({s - 1}){i === 0 ? ` = ${fact(n)}` : ''}
              </span>
            )}
          </div>
        ))}
      </div>
      <div style={{ marginTop: '10px', fontFamily: 'monospace', fontSize: '14px', color: '#5DC9A3', textAlign: 'center' }}>
        fact({n}) = {fact(n)}
      </div>
    </div>
  );
}
