/**
 * ForLoopViz — Interactive visualization of Go's three for-loop modes.
 * Shows classic 3-part, while-style, and infinite loop with break.
 */

import { useState, useRef, useEffect } from 'react';
import { colors, radii } from '../../../../styles/tokens';

export default function ForLoopViz({ color }) {
  const [mode, setMode] = useState('classic');
  const [i, setI] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const run = () => {
    setI(0);
    setRunning(true);
    let val = 0;
    timerRef.current = setInterval(() => {
      val++;
      if (val > 5) { clearInterval(timerRef.current); setRunning(false); return; }
      setI(val);
    }, 400);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const modes = [
    { k: 'classic', l: 'Classic' },
    { k: 'while', l: 'While-style' },
    { k: 'infinite', l: 'Infinite' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        {modes.map(m => (
          <button
            key={m.k}
            onClick={() => { setMode(m.k); setI(0); clearInterval(timerRef.current); setRunning(false); }}
            style={{
              flex: 1, padding: '8px', borderRadius: radii.lg,
              border: `1px solid ${mode === m.k ? color : colors.borderSubtle}`,
              background: mode === m.k ? color + '20' : colors.bgInput,
              color: mode === m.k ? color : colors.textMuted,
              fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {m.l}
          </button>
        ))}
      </div>

      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        padding: '16px', fontFamily: "'JetBrains Mono', monospace",
        fontSize: '13px', marginBottom: '12px', textAlign: 'center',
      }}>
        <div style={{ color: colors.textMuted, marginBottom: '8px' }}>
          {mode === 'classic' && 'for i := 0; i < 5; i++'}
          {mode === 'while' && 'for n < 32 { n *= 2 }'}
          {mode === 'infinite' && 'for { ... break }'}
        </div>
        <div style={{ fontSize: '32px', color, fontWeight: 700 }}>
          {mode === 'classic' ? `i = ${i}` : mode === 'while' ? `n = ${Math.pow(2, i)}` : i > 0 ? 'break!' : '...'}
        </div>
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', marginTop: '8px' }}>
          {[0, 1, 2, 3, 4, 5].map(v => (
            <div key={v} style={{
              width: 24, height: 4, borderRadius: '2px',
              background: v < i ? color : colors.borderSubtle,
              transition: 'all 0.3s',
            }} />
          ))}
        </div>
      </div>

      <button
        onClick={run}
        disabled={running}
        style={{
          width: '100%', padding: '8px', borderRadius: radii.lg,
          border: `1px solid ${color}`,
          background: running ? colors.borderSubtle : color + '20',
          color: running ? colors.textDim : color,
          fontSize: '12px', cursor: running ? 'default' : 'pointer',
          fontFamily: 'inherit',
        }}
      >
        {running ? 'Looping...' : '\u25B6 Run Loop'}
      </button>
    </div>
  );
}
