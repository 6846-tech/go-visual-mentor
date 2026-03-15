/**
 * WaitGroupViz — Animated WaitGroup counter with 5 workers.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function WaitGroupViz({ color }) {
  const [counter, setCounter] = useState(0);
  const [workers, setWorkers] = useState([0, 0, 0, 0, 0]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const run = () => {
    setCounter(5); setWorkers([0, 0, 0, 0, 0]); setRunning(true);
    const order = [2, 0, 4, 1, 3];
    let s = 0;
    timerRef.current = setInterval(() => {
      if (s >= order.length) { clearInterval(timerRef.current); setRunning(false); return; }
      const idx = order[s];
      setWorkers(w => w.map((v, i) => i === idx ? 1 : v));
      setCounter(c => c - 1); s++;
    }, 600);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '12px', fontFamily: 'monospace', fontSize: '14px', color: counter === 0 && !running ? '#5DC9A3' : '#F6A623' }}>
        wg counter: {counter} {counter === 0 && !running && '\u2192 Wait() unblocks! \u2713'}
      </div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', justifyContent: 'center' }}>
        {workers.map((done, i) => (
          <div key={i} style={{
            width: 60, height: 60, borderRadius: '10px',
            border: `2px solid ${done ? '#5DC9A3' : '#9B59B6'}`,
            background: done ? '#5DC9A320' : '#9B59B620',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '16px' }}>{done ? '\u2705' : '\u2699\uFE0F'}</div>
            <div style={{ fontSize: '9px', color: done ? '#5DC9A3' : '#9B59B6' }}>w{i + 1}</div>
          </div>
        ))}
      </div>
      <button onClick={run} disabled={running} style={{
        width: '100%', padding: '10px', borderRadius: '8px',
        border: `1px solid ${color}`,
        background: running ? colors.borderSubtle : color + '20',
        color: running ? colors.textDim : color,
        fontSize: '12px', cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
      }}>
        {running ? 'Waiting...' : '\u25B6 wg.Add(5) \u2192 Launch Workers'}
      </button>
    </div>
  );
}
