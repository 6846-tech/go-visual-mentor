/**
 * AtomicViz — Atomic counters: safe vs unsafe concurrent increments.
 *
 * Analogy: Turnstile counter at a stadium — each click is one indivisible
 * operation. With atomic ops the count is always exact; without them,
 * simultaneous writes can silently lose increments.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const GOROUTINE_COUNT = 5;
const OPS_PER_GOROUTINE = 100;
const EXPECTED_TOTAL = GOROUTINE_COUNT * OPS_PER_GOROUTINE;
const TICK_MS = 35;

const goroutineNames = Array.from({ length: GOROUTINE_COUNT }, (_, i) => `G${i}`);

export default function AtomicViz({ color }) {
  const [mode, setMode] = useState('safe');   // 'safe' | 'unsafe'
  const [running, setRunning] = useState(false);
  const [counter, setCounter] = useState(0);
  const [progress, setProgress] = useState(() => goroutineNames.map(() => 0)); // per-goroutine ops done
  const [collisions, setCollisions] = useState([]);  // indices of goroutines that collided
  const [log, setLog] = useState([]);
  const timerRef = useRef(null);

  const reset = useCallback(() => {
    clearInterval(timerRef.current);
    setRunning(false);
    setCounter(0);
    setProgress(goroutineNames.map(() => 0));
    setCollisions([]);
    setLog([]);
  }, []);

  // Clean up on unmount
  useEffect(() => () => clearInterval(timerRef.current), []);

  const run = useCallback(() => {
    reset();
    // Need a tick to let reset state settle before starting
    setTimeout(() => {
      setRunning(true);
      const isSafe = mode === 'safe';

      // Local mutable state for the simulation
      let localCounter = 0;
      let localProgress = goroutineNames.map(() => 0);
      let localLog = [];
      const batchSize = 5; // ops per tick per goroutine

      timerRef.current = setInterval(() => {
        let collided = [];
        let activeCount = 0;

        goroutineNames.forEach((name, idx) => {
          if (localProgress[idx] >= OPS_PER_GOROUTINE) return;
          activeCount++;
          const opsThisTick = Math.min(batchSize, OPS_PER_GOROUTINE - localProgress[idx]);
          localProgress[idx] += opsThisTick;

          if (isSafe) {
            localCounter += opsThisTick;
          } else {
            // Simulate race: occasionally two goroutines "read the same value"
            // and one increment is lost
            const loseOps = Math.random() < 0.35 ? Math.ceil(opsThisTick * 0.4) : 0;
            localCounter += (opsThisTick - loseOps);
            if (loseOps > 0) {
              collided.push(idx);
            }
          }
        });

        setCounter(localCounter);
        setProgress([...localProgress]);
        setCollisions(collided);

        if (collided.length > 0) {
          const names = collided.map(i => goroutineNames[i]).join(', ');
          localLog.push(`Race! ${names} wrote at same time — lost increments`);
          setLog([...localLog]);
        }

        if (activeCount === 0 || localProgress.every(p => p >= OPS_PER_GOROUTINE)) {
          clearInterval(timerRef.current);
          setRunning(false);
          setCollisions([]);
          const final = isSafe
            ? `Done: ops.Load() = ${localCounter} (exactly ${EXPECTED_TOTAL})`
            : `Done: counter = ${localCounter} (expected ${EXPECTED_TOTAL}, lost ${EXPECTED_TOTAL - localCounter})`;
          localLog.push(final);
          setLog([...localLog]);
        }
      }, TICK_MS);
    }, 20);
  }, [mode, reset]);

  const isSafe = mode === 'safe';

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        {['safe', 'unsafe'].map(m => (
          <button key={m} onClick={() => { if (!running) setMode(m); reset(); }}
            disabled={running}
            style={{
              flex: 1, padding: '8px 12px', borderRadius: radii.lg,
              border: `1px solid ${mode === m ? (m === 'safe' ? colors.success : colors.error) : colors.borderSubtle}`,
              background: mode === m
                ? (m === 'safe' ? colors.success + '18' : colors.error + '18')
                : colors.bgInput,
              color: mode === m
                ? (m === 'safe' ? colors.success : colors.error)
                : colors.textMuted,
              fontSize: '11px', fontFamily: fonts.mono, cursor: running ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s', opacity: running && mode !== m ? 0.4 : 1,
            }}>
            {m === 'safe' ? 'Safe (atomic)' : 'Unsafe (race)'}
          </button>
        ))}
      </div>

      {/* Counter display */}
      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <div style={{
          display: 'inline-block', padding: '16px 36px', borderRadius: radii.xl,
          border: `2px solid ${isSafe ? colors.success : (collisions.length > 0 ? colors.error : colors.warning)}`,
          background: isSafe ? colors.success + '10' : (collisions.length > 0 ? colors.error + '12' : colors.warning + '10'),
          transition: 'all 0.15s',
        }}>
          <div style={{
            fontSize: '9px', fontFamily: fonts.mono, letterSpacing: '1px',
            color: isSafe ? colors.success : colors.warning, marginBottom: '2px',
          }}>
            {isSafe ? 'ops.Load()' : 'counter'}
          </div>
          <div style={{
            fontFamily: fonts.mono, fontSize: '30px', fontWeight: 700,
            color: colors.textPrimary, transition: 'all 0.1s',
          }}>{counter}</div>
          <div style={{ fontSize: '9px', color: colors.textMuted, marginTop: '2px' }}>
            target: {EXPECTED_TOTAL}
          </div>
        </div>
      </div>

      {/* Goroutine progress bars */}
      <div style={{ marginBottom: '12px' }}>
        {goroutineNames.map((name, idx) => {
          const pct = (progress[idx] / OPS_PER_GOROUTINE) * 100;
          const isColliding = collisions.includes(idx);
          return (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <div style={{
                width: '24px', fontSize: '10px', fontFamily: fonts.mono,
                color: isColliding ? colors.error : color, textAlign: 'right',
              }}>{name}</div>
              <div style={{
                flex: 1, height: '14px', background: colors.bgInput, borderRadius: radii.sm,
                border: `1px solid ${isColliding ? colors.error : colors.borderPrimary}`,
                overflow: 'hidden', transition: 'border-color 0.15s',
              }}>
                <div style={{
                  width: `${pct}%`, height: '100%',
                  background: isColliding
                    ? `linear-gradient(90deg, ${colors.error}90, ${colors.error})`
                    : `linear-gradient(90deg, ${color}60, ${color})`,
                  transition: 'width 0.05s linear, background 0.15s',
                  borderRadius: radii.sm,
                }} />
              </div>
              <div style={{
                width: '32px', fontSize: '9px', fontFamily: fonts.mono,
                color: isColliding ? colors.error : colors.textMuted, textAlign: 'right',
              }}>{progress[idx]}</div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        <button onClick={run} disabled={running} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${color}`, background: color + '18',
          color, fontSize: '12px', fontFamily: fonts.mono,
          cursor: running ? 'not-allowed' : 'pointer', opacity: running ? 0.5 : 1,
          transition: 'all 0.2s',
        }}>
          {running ? 'Running...' : `\u25B6 Launch ${GOROUTINE_COUNT} Goroutines`}
        </button>
        <button onClick={reset} style={{
          padding: '10px 14px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontSize: '12px', fontFamily: fonts.mono,
          cursor: 'pointer', transition: 'all 0.2s',
        }}>Reset</button>
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg, padding: '8px',
          maxHeight: '80px', overflowY: 'auto', marginBottom: '12px',
        }}>
          {log.slice(-8).map((l, i) => (
            <div key={i} style={{
              fontFamily: fonts.mono, fontSize: '10px', padding: '1px 0',
              color: l.startsWith('Race') ? colors.error : l.startsWith('Done') ? colors.success : colors.textMuted,
            }}>{l}</div>
          ))}
        </div>
      )}

      {/* Code snippet */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
        fontFamily: fonts.mono, fontSize: '10px', color: colors.textSecondary,
        lineHeight: 1.5, marginBottom: '10px', border: `1px solid ${colors.borderPrimary}`,
      }}>
        <span style={{ color: colors.textMuted }}>// Modern API (Go 1.19+)</span><br/>
        <span style={{ color: color }}>var</span> ops atomic.Uint64<br/>
        ops.<span style={{ color: colors.success }}>Add</span>(1){'  '}
        <span style={{ color: colors.textMuted }}>// indivisible increment</span><br/>
        ops.<span style={{ color: colors.success }}>Load</span>(){'  '}
        <span style={{ color: colors.textMuted }}>// read current value safely</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, lineHeight: 1.5,
        borderLeft: `3px solid ${color}`, paddingLeft: '10px',
      }}>
        <strong style={{ color }}>Turnstile analogy:</strong> An atomic Add is like a mechanical turnstile click
        — the counter advances exactly once per person, even when thousands push through simultaneously.
        Without atomics, two goroutines can read the same value, both add 1, and write back the same
        result — losing an increment.
      </div>
    </div>
  );
}
