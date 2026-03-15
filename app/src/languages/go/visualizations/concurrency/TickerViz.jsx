/**
 * TickerViz — Go Tickers: repeating pulses at a fixed interval.
 *
 * Analogy: Metronome / heartbeat — repeats until explicitly stopped.
 * Pattern: Animated simulation with repeating pulse dots and tick counter.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MAX_TICKS = 12;
const INTERVALS = [300, 500, 800]; // ms

export default function TickerViz({ color }) {
  const [interval, setIntervalMs] = useState(500);
  const [running, setRunning] = useState(false);
  const [ticks, setTicks] = useState([]);       // array of elapsed-ms timestamps
  const [stopped, setStopped] = useState(false);
  const [pulse, setPulse] = useState(false);
  const timerRef = useRef(null);
  const startRef = useRef(null);

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const reset = () => {
    cleanup();
    setRunning(false);
    setTicks([]);
    setStopped(false);
    setPulse(false);
  };

  const start = () => {
    reset();
    setTimeout(() => {
      setRunning(true);
      startRef.current = Date.now();
      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - startRef.current;
        setTicks((prev) => {
          if (prev.length >= MAX_TICKS - 1) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            setRunning(false);
            setStopped(true);
            return [...prev, elapsed];
          }
          return [...prev, elapsed];
        });
        setPulse(true);
        setTimeout(() => setPulse(false), 150);
      }, interval);
    }, 50);
  };

  const stop = () => {
    cleanup();
    setRunning(false);
    setStopped(true);
  };

  return (
    <div>
      {/* Status bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 14, padding: '8px 10px',
        background: '#0a0a15', borderRadius: radii.md,
      }}>
        <span style={{ fontSize: '11px', fontFamily: fonts.mono, color: colors.textMuted }}>
          {running ? 'ticker running...' : stopped ? 'ticker.Stop() called' : 'ticker idle'}
        </span>
        <span style={{
          fontSize: '13px', fontFamily: fonts.mono, fontWeight: 600,
          color: running ? color : stopped ? colors.warning : colors.textDim,
        }}>
          {ticks.length} ticks
        </span>
      </div>

      {/* Heartbeat line */}
      <div style={{
        position: 'relative', height: 60, marginBottom: 14,
        background: '#0a0a15', borderRadius: radii.md, overflow: 'hidden',
        border: `1px solid ${running ? color + '40' : colors.borderSubtle}`,
        transition: 'border 0.3s',
      }}>
        {/* Center line */}
        <div style={{
          position: 'absolute', top: '50%', left: 0, right: 0,
          height: 1, background: colors.borderSubtle,
        }} />
        {/* Tick dots */}
        {ticks.map((t, i) => {
          const x = ((i + 1) / MAX_TICKS) * 100;
          return (
            <div key={i} style={{
              position: 'absolute',
              left: `${x}%`, top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 10, height: 10, borderRadius: '50%',
              background: color,
              opacity: i === ticks.length - 1 && pulse ? 1 : 0.7,
              boxShadow: i === ticks.length - 1 && pulse ? `0 0 12px ${color}` : 'none',
              transition: 'all 0.15s',
            }} />
          );
        })}
        {/* Pulse spike at latest tick */}
        {ticks.length > 0 && (
          <div style={{
            position: 'absolute',
            left: `${((ticks.length) / MAX_TICKS) * 100}%`,
            bottom: '50%',
            width: 2,
            height: pulse ? 24 : 0,
            background: color,
            transform: 'translateX(-50%)',
            transition: 'height 0.1s ease-out',
            borderRadius: 1,
          }} />
        )}
      </div>

      {/* Tick log */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14,
        minHeight: 24,
      }}>
        {ticks.map((t, i) => (
          <span key={i} style={{
            fontSize: '9px', fontFamily: fonts.mono,
            padding: '2px 6px', borderRadius: radii.sm,
            background: color + '15', color,
            border: `1px solid ${color}30`,
          }}>
            {`${(t / 1000).toFixed(1)}s`}
          </span>
        ))}
      </div>

      {/* Interval selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10, alignItems: 'center' }}>
        <span style={{ fontSize: '10px', color: colors.textMuted, marginRight: 4 }}>
          Interval:
        </span>
        {INTERVALS.map((ms) => (
          <button key={ms} onClick={() => { reset(); setIntervalMs(ms); }} style={{
            padding: '5px 10px', borderRadius: radii.sm,
            border: `1px solid ${interval === ms ? color : colors.borderSubtle}`,
            background: interval === ms ? color + '15' : '#111',
            color: interval === ms ? color : colors.textGhost,
            fontSize: '10px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {ms}ms
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={start} disabled={running} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${!running ? color : colors.borderSubtle}`,
          background: !running ? color + '20' : '#111',
          color: !running ? color : colors.textGhost,
          fontSize: '12px', fontFamily: 'inherit',
          cursor: running ? 'not-allowed' : 'pointer',
        }}>
          {"\u25B6"} Start Ticker
        </button>
        <button onClick={stop} disabled={!running} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${running ? colors.warning : colors.borderSubtle}`,
          background: running ? colors.warning + '20' : '#111',
          color: running ? colors.warning : colors.textGhost,
          fontSize: '12px', fontFamily: 'inherit',
          cursor: !running ? 'not-allowed' : 'pointer',
        }}>
          Stop
        </button>
        <button onClick={reset} style={{
          padding: '8px 12px', borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`,
          background: '#111', color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Timer vs Ticker comparison */}
      <div style={{
        display: 'flex', gap: 8, marginTop: 12,
      }}>
        <div style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
          fontSize: '10px', fontFamily: fonts.mono, color: colors.textDim, textAlign: 'center',
        }}>
          Timer = fires <strong style={{ color: colors.textSecondary }}>once</strong>
        </div>
        <div style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          background: color + '10', border: `1px solid ${color}30`,
          fontSize: '10px', fontFamily: fonts.mono, color, textAlign: 'center',
        }}>
          Ticker = fires <strong>repeatedly</strong>
        </div>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: 12, padding: '10px', borderRadius: radii.md,
        background: color + '10', border: `1px solid ${color}30`,
        fontSize: '11px', color: colors.textSecondary, lineHeight: 1.5,
      }}>
        {"💡 "}<strong style={{ color }}>time.NewTicker(d)</strong>{" sends the current time on its .C channel "}
        {"at every interval d. Unlike a Timer (one-shot), a Ticker repeats until you call ticker.Stop(). "}
        {"Always stop Tickers when done to release resources."}
      </div>
    </div>
  );
}
