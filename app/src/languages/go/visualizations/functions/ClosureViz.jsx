/**
 * ClosureViz — Shows independent closure instances with captured state.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ClosureViz({ color }) {
  const [counters, setCounters] = useState([{ name: 'nextInt', calls: 0, val: 0 }]);
  const call = (idx) => {
    setCounters(c => c.map((ct, i) => i === idx ? { ...ct, calls: ct.calls + 1, val: ct.val + 1 } : ct));
  };
  const addCounter = () => {
    setCounters(c => [...c, { name: `counter${c.length + 1}`, calls: 0, val: 0 }]);
  };
  return (
    <div>
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '12px', textAlign: 'center' }}>
        Each closure captures its own independent copy of 'i'. Click to increment:
      </div>
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '16px', justifyContent: 'center' }}>
        {counters.map((ct, i) => (
          <div key={i} onClick={() => call(i)} style={{
            width: 140, borderRadius: '12px', border: `2px solid ${color}`,
            background: color + '10', padding: '16px', textAlign: 'center',
            cursor: 'pointer', transition: 'all 0.2s', userSelect: 'none',
          }}>
            <div style={{ fontSize: '10px', color, textTransform: 'uppercase', letterSpacing: '1px' }}>{ct.name}()</div>
            <div style={{ fontFamily: 'monospace', fontSize: '36px', fontWeight: 700, color, margin: '8px 0' }}>{ct.val}</div>
            <div style={{ fontSize: '10px', color: colors.textMuted }}>captured i = {ct.val}</div>
            <div style={{ fontSize: '9px', color: colors.textFaint, marginTop: '4px' }}>called {ct.calls}x</div>
          </div>
        ))}
      </div>
      <button onClick={addCounter} style={{
        width: '100%', padding: '8px', borderRadius: '8px',
        border: `1px dashed ${color}`, background: 'transparent',
        color, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
      }}>
        + New closure (intSeq()) — gets its own i = 0
      </button>
    </div>
  );
}
