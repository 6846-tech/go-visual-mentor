/**
 * TimerViz — Go Timers: single-use countdown that fires once on .C channel.
 *
 * Analogy: Single-use alarm clock — rings once, then done.
 * Pattern: Animated simulation with countdown ring, fire/stop modes.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const DURATIONS = [1, 2, 3]; // seconds

export default function TimerViz({ color }) {
  const [duration, setDuration] = useState(2);
  const [mode, setMode] = useState('fire');        // 'fire' | 'stop'
  const [phase, setPhase] = useState('idle');       // idle | running | fired | stopped
  const [elapsed, setElapsed] = useState(0);        // 0..duration in tenths
  const [stopResult, setStopResult] = useState(null); // true | false | null
  const intervalRef = useRef(null);
  const stopTimeoutRef = useRef(null);

  const cleanup = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (stopTimeoutRef.current) clearTimeout(stopTimeoutRef.current);
    intervalRef.current = null;
    stopTimeoutRef.current = null;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const reset = () => {
    cleanup();
    setPhase('idle');
    setElapsed(0);
    setStopResult(null);
  };

  const start = () => {
    reset();
    const totalTicks = duration * 10; // 100ms resolution
    let tick = 0;

    setTimeout(() => {
      setPhase('running');

      intervalRef.current = setInterval(() => {
        tick++;
        setElapsed(tick);
        if (tick >= totalTicks) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setPhase('fired');
        }
      }, 100);

      // If stop mode, cancel halfway
      if (mode === 'stop') {
        const stopAt = Math.floor(totalTicks * 0.4) * 100; // 40% through
        stopTimeoutRef.current = setTimeout(() => {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            setPhase('stopped');
            setStopResult(true); // was still active
          } else {
            setStopResult(false); // already fired
          }
        }, stopAt);
      }
    }, 50);
  };

  const progress = phase === 'idle' ? 0 : Math.min(elapsed / (duration * 10), 1);
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - progress);

  const ringColor = phase === 'fired' ? colors.success
    : phase === 'stopped' ? colors.warning
    : phase === 'running' ? color
    : colors.borderSubtle;

  return (
    <div>
      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, justifyContent: 'center' }}>
        {['fire', 'stop'].map((m) => (
          <button key={m} onClick={() => { reset(); setMode(m); }} style={{
            padding: '6px 16px', borderRadius: radii.md,
            border: `1px solid ${mode === m ? color : colors.borderSubtle}`,
            background: mode === m ? color + '20' : '#111',
            color: mode === m ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {m === 'fire' ? 'Let it fire' : 'Stop before fire'}
          </button>
        ))}
      </div>

      {/* Timer ring */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
        <div style={{ position: 'relative', width: 110, height: 110 }}>
          <svg width="110" height="110" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="55" cy="55" r="44" fill="none" stroke={colors.borderSubtle} strokeWidth="5" />
            <circle cx="55" cy="55" r="44" fill="none" stroke={ringColor}
              strokeWidth="5" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 0.12s linear, stroke 0.3s' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              fontSize: '20px', fontFamily: fonts.mono, fontWeight: 700,
              color: ringColor, transition: 'color 0.3s',
            }}>
              {phase === 'fired' ? '!!!' : phase === 'stopped' ? 'X' : `${(progress * duration).toFixed(1)}s`}
            </div>
            <div style={{ fontSize: '9px', color: colors.textDim, fontFamily: fonts.mono }}>
              {phase === 'idle' ? `${duration}s timer` : phase === 'running' ? 'counting...' : phase === 'fired' ? 'FIRED' : 'STOPPED'}
            </div>
          </div>
        </div>
      </div>

      {/* .C channel indicator */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        marginBottom: 14,
      }}>
        <div style={{
          fontSize: '10px', fontFamily: fonts.mono, color: colors.textMuted,
        }}>
          {"<-timer.C"}
        </div>
        <div style={{
          width: 14, height: 14, borderRadius: '50%',
          background: phase === 'fired' ? colors.success : phase === 'stopped' ? colors.warning + '40' : '#222',
          border: `1.5px solid ${phase === 'fired' ? colors.success : '#444'}`,
          transition: 'all 0.3s',
          boxShadow: phase === 'fired' ? `0 0 10px ${colors.success}80` : 'none',
        }} />
        <div style={{
          fontSize: '10px', fontFamily: fonts.mono,
          color: phase === 'fired' ? colors.success : phase === 'stopped' ? colors.warning : colors.textDim,
        }}>
          {phase === 'fired' ? 'value received!' : phase === 'stopped' ? 'never fires' : 'blocked'}
        </div>
      </div>

      {/* Stop result */}
      {stopResult !== null && (
        <div style={{
          background: '#0a0a15', borderRadius: radii.md, padding: '8px 10px',
          marginBottom: 12, fontSize: '11px', fontFamily: fonts.mono,
          color: stopResult ? colors.warning : colors.textMuted,
        }}>
          {"timer.Stop() returned "}
          <strong>{String(stopResult)}</strong>
          {stopResult ? ' — timer was active, cancelled successfully' : ' — timer already fired'}
        </div>
      )}

      {/* Duration selector + controls */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
        <span style={{ fontSize: '10px', color: colors.textMuted, alignSelf: 'center', marginRight: 4 }}>
          Duration:
        </span>
        {DURATIONS.map((d) => (
          <button key={d} onClick={() => { reset(); setDuration(d); }} style={{
            padding: '5px 10px', borderRadius: radii.sm,
            border: `1px solid ${duration === d ? color : colors.borderSubtle}`,
            background: duration === d ? color + '15' : '#111',
            color: duration === d ? color : colors.textGhost,
            fontSize: '10px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {d}s
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={start} disabled={phase === 'running'} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${phase !== 'running' ? color : colors.borderSubtle}`,
          background: phase !== 'running' ? color + '20' : '#111',
          color: phase !== 'running' ? color : colors.textGhost,
          fontSize: '12px', fontFamily: 'inherit',
          cursor: phase === 'running' ? 'not-allowed' : 'pointer',
        }}>
          {"\u25B6"} Start Timer
        </button>
        <button onClick={reset} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`,
          background: '#111', color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: 14, padding: '10px', borderRadius: radii.md,
        background: color + '10', border: `1px solid ${color}30`,
        fontSize: '11px', color: colors.textSecondary, lineHeight: 1.5,
      }}>
        {"💡 "}<strong style={{ color }}>time.NewTimer(d)</strong>{" creates a one-shot countdown. "}
        {"Reading <-timer.C blocks until it fires. "}
        {"timer.Stop() cancels it — returns true if the timer was still active, false if it already fired. "}
        {"Unlike Tickers, Timers fire exactly once."}
      </div>
    </div>
  );
}
