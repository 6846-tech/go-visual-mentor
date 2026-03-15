/**
 * ExitViz — Comparative normal return vs os.Exit visualization.
 * Analogy: Emergency exit -- defers don't run.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

const deferStack = ['defer fmt.Println("cleanup 3")', 'defer fmt.Println("cleanup 2")', 'defer fmt.Println("cleanup 1")'];

export default function ExitViz({ color }) {
  const [mode, setMode] = useState('return'); // return | exit
  const [phase, setPhase] = useState('idle'); // idle, running, done
  const [step, setStep] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const run = () => {
    setPhase('running');
    setStep(0);
    let s = 0;
    const maxSteps = mode === 'return' ? deferStack.length + 1 : 1;
    timerRef.current = setInterval(() => {
      s++;
      if (s >= maxSteps) {
        clearInterval(timerRef.current);
        setPhase('done');
        setStep(s);
        return;
      }
      setStep(s);
    }, 500);
  };

  const reset = () => { setPhase('idle'); setStep(0); };

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        {[
          { key: 'return', label: 'Normal Return', desc: 'Defers run (LIFO)' },
          { key: 'exit', label: 'os.Exit(3)', desc: 'Defers SKIPPED' },
        ].map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); setPhase('idle'); setStep(0); }} style={{
            flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
            border: `1px solid ${mode === m.key ? (m.key === 'exit' ? colors.error : color) : colors.borderSubtle}`,
            background: mode === m.key ? (m.key === 'exit' ? colors.error + '15' : color + '15') : colors.bgInput,
            color: mode === m.key ? (m.key === 'exit' ? colors.error : color) : colors.textMuted,
            fontSize: '11px', fontFamily: 'inherit',
          }}>
            <div style={{ fontWeight: 600 }}>{m.label}</div>
            <div style={{ fontSize: '10px', marginTop: '2px', opacity: 0.7 }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Defer stack */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '8px' }}>Defer stack (LIFO):</div>
        {deferStack.map((d, i) => {
          let status = 'pending';
          if (phase === 'done' || phase === 'running') {
            if (mode === 'return') {
              if (step > i) status = 'executed';
            } else {
              status = 'skipped';
            }
          }
          const sc = status === 'executed' ? colors.success : status === 'skipped' ? colors.error : colors.textGhost;
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '6px 8px', borderRadius: '4px', marginBottom: '4px',
              border: `1px solid ${sc}30`,
              background: status !== 'pending' ? sc + '08' : 'transparent',
              transition: 'all 0.3s',
            }}>
              <div style={{
                width: '16px', height: '16px', borderRadius: '3px', display: 'flex',
                alignItems: 'center', justifyContent: 'center', fontSize: '10px',
                background: sc + '20', color: sc, fontWeight: 700,
              }}>
                {status === 'executed' ? 'V' : status === 'skipped' ? 'X' : '-'}
              </div>
              <div style={{ fontSize: '11px', fontFamily: 'monospace', color: sc, transition: 'all 0.3s' }}>
                {d}
              </div>
              {status !== 'pending' && (
                <div style={{ marginLeft: 'auto', fontSize: '9px', color: sc, fontWeight: 600 }}>
                  {status === 'executed' ? 'ran' : 'SKIPPED'}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Exit result */}
      {phase === 'done' && (
        <div style={{
          padding: '10px', borderRadius: '8px', textAlign: 'center', marginBottom: '10px',
          background: mode === 'return' ? colors.success + '10' : colors.error + '10',
          border: `1px solid ${mode === 'return' ? colors.success : colors.error}30`,
        }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: mode === 'return' ? colors.success : colors.error }}>
            {mode === 'return' ? 'All defers executed. Clean exit.' : 'os.Exit(3) -- immediate termination! Exit code: 3'}
          </div>
          {mode === 'exit' && (
            <div style={{ fontSize: '10px', color: colors.error, marginTop: '4px' }}>
              Defers, finalizers, and cleanup code -- all skipped.
            </div>
          )}
        </div>
      )}

      {/* Control */}
      <button onClick={phase === 'idle' ? run : reset} disabled={phase === 'running'} style={{
        width: '100%', padding: '10px', borderRadius: '8px',
        cursor: phase === 'running' ? 'not-allowed' : 'pointer',
        border: `1px solid ${mode === 'exit' ? colors.error : color}`,
        background: (mode === 'exit' ? colors.error : color) + '20',
        color: mode === 'exit' ? colors.error : color,
        fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
      }}>
        {phase === 'idle' ? (mode === 'exit' ? 'Call os.Exit(3)' : 'Return from main()') : phase === 'running' ? 'Running...' : 'Reset'}
      </button>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        os.Exit terminates immediately with the given status code. Unlike a normal return, deferred functions do NOT execute. Use os.Exit only when you need immediate termination -- prefer returning from main() for clean shutdown.
      </div>
    </div>
  );
}
