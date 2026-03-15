/**
 * SignalsViz — Animated signal handling and graceful shutdown.
 * Analogy: Fire alarm system.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function SignalsViz({ color }) {
  const [phase, setPhase] = useState('running'); // running, signaled, shutting, done
  const [ticks, setTicks] = useState(0);
  const tickRef = useRef(null);
  const shutdownRef = useRef(null);

  useEffect(() => {
    if (phase === 'running') {
      tickRef.current = setInterval(() => {
        setTicks(t => t + 1);
      }, 600);
    } else {
      clearInterval(tickRef.current);
    }
    return () => clearInterval(tickRef.current);
  }, [phase]);

  useEffect(() => () => clearTimeout(shutdownRef.current), []);

  const sendSignal = () => {
    setPhase('signaled');
    shutdownRef.current = setTimeout(() => {
      setPhase('shutting');
      shutdownRef.current = setTimeout(() => {
        setPhase('done');
      }, 1200);
    }, 800);
  };

  const reset = () => { setPhase('running'); setTicks(0); };

  const phaseConfig = {
    running: { color: colors.success, label: 'Running', icon: 'OK' },
    signaled: { color: colors.error, label: 'SIGINT received!', icon: '!!' },
    shutting: { color: colors.warning, label: 'Graceful shutdown...', icon: '..' },
    done: { color: colors.textGhost, label: 'Exited cleanly', icon: 'XX' },
  };

  const cfg = phaseConfig[phase];

  return (
    <div>
      {/* Program status */}
      <div style={{
        background: colors.bgInput, borderRadius: '8px', padding: '14px', marginBottom: '10px',
        border: `1px solid ${cfg.color}40`, textAlign: 'center', transition: 'all 0.3s',
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%', margin: '0 auto 8px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: cfg.color + '20', border: `2px solid ${cfg.color}`,
          fontSize: '14px', fontWeight: 700, color: cfg.color, transition: 'all 0.3s',
        }}>
          {cfg.icon}
        </div>
        <div style={{ fontSize: '13px', fontWeight: 600, color: cfg.color }}>{cfg.label}</div>
        {phase === 'running' && (
          <div style={{ fontSize: '11px', color: colors.textMuted, marginTop: '4px', fontFamily: 'monospace' }}>
            work tick: {ticks}
          </div>
        )}
      </div>

      {/* Signal flow */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '8px', fontFamily: 'monospace' }}>
          signal.Notify(sigs, syscall.SIGINT, syscall.SIGTERM)
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[
            { label: 'OS Signal', active: phase !== 'running', c: colors.error },
            { label: '->', active: false, c: colors.textGhost },
            { label: 'sigs channel', active: phase === 'signaled' || phase === 'shutting', c: color },
            { label: '->', active: false, c: colors.textGhost },
            { label: '<-sigs (blocks)', active: phase === 'shutting', c: colors.warning },
            { label: '->', active: false, c: colors.textGhost },
            { label: 'cleanup()', active: phase === 'done', c: colors.success },
          ].map((s, i) => (
            <div key={i} style={{
              fontSize: s.label === '->' ? '10px' : '10px',
              fontFamily: 'monospace', fontWeight: s.active ? 700 : 400,
              color: s.active ? s.c : colors.textGhost,
              padding: s.label === '->' ? '0' : '4px 6px',
              borderRadius: '4px',
              background: s.active && s.label !== '->' ? s.c + '15' : 'transparent',
              transition: 'all 0.3s',
            }}>
              {s.label}
            </div>
          ))}
        </div>
      </div>

      {/* Shutdown log */}
      {(phase === 'shutting' || phase === 'done') && (
        <div style={{
          background: colors.bgInput, borderRadius: '8px', padding: '8px', marginBottom: '10px',
          fontFamily: 'monospace', fontSize: '10px',
        }}>
          <div style={{ color: colors.error }}>Received: interrupt</div>
          {phase === 'shutting' && <div style={{ color: colors.warning }}>Draining connections...</div>}
          {phase === 'done' && (
            <>
              <div style={{ color: colors.warning }}>Draining connections... done</div>
              <div style={{ color: colors.success }}>Flushing buffers... done</div>
              <div style={{ color: colors.success }}>Server stopped gracefully.</div>
            </>
          )}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={sendSignal} disabled={phase !== 'running'} style={{
          flex: 1, padding: '10px', borderRadius: '8px',
          cursor: phase !== 'running' ? 'not-allowed' : 'pointer',
          border: `1px solid ${colors.error}`, background: colors.error + '20', color: colors.error,
          fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
        }}>
          Send SIGINT (Ctrl+C)
        </button>
        {phase === 'done' && (
          <button onClick={reset} style={{
            padding: '10px 16px', borderRadius: '8px', cursor: 'pointer',
            border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
            color: colors.textMuted, fontSize: '12px', fontFamily: 'inherit',
          }}>Reset</button>
        )}
      </div>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        signal.Notify routes OS signals to a channel. The program blocks on that channel, then runs cleanup code when a signal arrives. This enables graceful shutdown -- drain connections, flush buffers, then exit.
      </div>
    </div>
  );
}
