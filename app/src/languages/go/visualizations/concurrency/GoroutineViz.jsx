/**
 * GoroutineViz — Animated goroutine execution timeline.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function GoroutineViz({ color }) {
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState([
    { id: 'main', label: 'main()', steps: ['f("direct")', 'go f("async")', 'go func(){...}', 'Sleep(1s)', 'done'], current: -1, color: '#00ADD8' },
    { id: 'g1', label: 'goroutine 1', steps: ['print 0', 'print 1', 'print 2'], current: -1, color: '#9B59B6' },
    { id: 'g2', label: 'goroutine 2', steps: ['print "going"'], current: -1, color: '#F6A623' },
  ]);
  const timerRef = useRef(null);

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setTasks(t => t.map(tk => ({ ...tk, current: -1 })));
  };

  const run = () => {
    reset();
    setRunning(true);
    const timeline = [[0,-1,-1],[0,-1,-1],[1,0,0],[1,1,-1],[2,2,-1],[3,-1,-1],[4,-1,-1]];
    let step = 0;
    timerRef.current = setInterval(() => {
      if (step >= timeline.length) { clearInterval(timerRef.current); setRunning(false); return; }
      const [m, g1, g2] = timeline[step];
      setTasks(t => t.map((tk, i) => ({ ...tk, current: i === 0 ? m : i === 1 ? g1 : g2 })));
      step++;
    }, 700);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button onClick={run} disabled={running} style={{
          background: running ? colors.borderSubtle : color + '30',
          border: `1px solid ${color}`, borderRadius: '8px', padding: '8px 20px',
          color: running ? colors.textDim : color, fontSize: '13px',
          cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {running ? '\u25B6 Running...' : '\u25B6 Run Simulation'}
        </button>
        <button onClick={reset} style={{
          background: '#1a1a2e', border: '1px solid #333', borderRadius: '8px',
          padding: '8px 16px', color: '#999', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit',
        }}>Reset</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {tasks.map(tk => (
          <div key={tk.id} style={{
            border: `1px solid ${tk.color}40`, borderRadius: '10px',
            padding: '12px', background: tk.color + '08',
          }}>
            <div style={{ color: tk.color, fontSize: '11px', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>{tk.label}</div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {tk.steps.map((s, i) => (
                <div key={i} style={{
                  padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace',
                  background: i === tk.current ? tk.color + '30' : colors.bgInput,
                  border: `1px solid ${i === tk.current ? tk.color : colors.borderSubtle}`,
                  color: i <= tk.current ? tk.color : colors.textFaint,
                  transition: 'all 0.3s ease',
                  transform: i === tk.current ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: i === tk.current ? `0 0 12px ${tk.color}30` : 'none',
                }}>{s}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: '12px', padding: '10px', background: colors.bgInput, borderRadius: '8px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.6 }}>
        <strong style={{ color: '#ccc' }}>Key insight:</strong> main runs synchronously first. Goroutines (go f()) run concurrently — their exact execution order is non-deterministic.
      </div>
    </div>
  );
}
