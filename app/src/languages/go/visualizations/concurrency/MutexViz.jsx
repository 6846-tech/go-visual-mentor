/**
 * MutexViz — Interactive mutex lock/unlock with competing goroutines.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function MutexViz({ color }) {
  const [locked, setLocked] = useState(false);
  const [counter, setCounter] = useState(0);
  const [log, setLog] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const inc = (name) => {
    if (locked) { setLog(l => [...l, `${name} blocked \u2014 mutex locked!`]); return; }
    setLocked(true);
    setLog(l => [...l, `${name} acquired lock`]);
    timerRef.current = setTimeout(() => {
      setCounter(c => c + 1); setLocked(false);
      setLog(l => [...l, `${name} released lock. counter++`]);
    }, 600);
  };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{
          display: 'inline-block', padding: '20px 40px', borderRadius: '12px',
          border: `2px solid ${locked ? '#E74C3C' : '#5DC9A3'}`,
          background: locked ? '#E74C3C15' : '#5DC9A315', transition: 'all 0.3s',
        }}>
          <div style={{ fontSize: '10px', color: locked ? '#E74C3C' : '#5DC9A3', marginBottom: '4px' }}>
            {locked ? 'LOCKED' : 'UNLOCKED'}
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '32px', color: colors.white, fontWeight: 700 }}>{counter}</div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        {['goroutine A', 'goroutine B', 'goroutine C'].map(g => (
          <button key={g} onClick={() => inc(g)} style={{
            flex: 1, padding: '10px', borderRadius: '8px',
            border: `1px solid ${color}`, background: color + '15',
            color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{g}<br/>inc()</button>
        ))}
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '8px', maxHeight: '100px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '10px' }}>
        {log.slice(-6).map((l, i) => (
          <div key={i} style={{ color: l.includes('blocked') ? '#E74C3C' : l.includes('acquired') ? '#F6A623' : '#5DC9A3', padding: '2px 0' }}>{l}</div>
        ))}
      </div>
    </div>
  );
}
