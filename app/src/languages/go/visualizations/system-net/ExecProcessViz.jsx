/**
 * ExecProcessViz — Comparative spawn vs exec visualization.
 * Analogy: Shape-shifting — process replaces itself.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ExecProcessViz({ color }) {
  const [mode, setMode] = useState('spawn'); // spawn | exec
  const [phase, setPhase] = useState('idle'); // idle, running, done
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const run = () => {
    setPhase('running');
    timerRef.current = setTimeout(() => setPhase('done'), 1500);
  };
  const reset = () => setPhase('idle');

  const spawnSteps = [
    { label: 'Go process (PID 100)', alive: true, color },
    { label: 'Spawns child (PID 101)', alive: true, color: colors.warning },
    { label: 'Both exist. Parent waits.', alive: true, color },
    { label: 'Child exits. Parent continues.', alive: true, color },
  ];

  const execSteps = [
    { label: 'Go process (PID 100)', alive: true, color },
    { label: 'syscall.Exec("ls")', alive: true, color: colors.error },
    { label: 'PID 100 is now "ls"!', alive: false, color: colors.warning },
    { label: 'Go process is GONE. No return.', alive: false, color: colors.error },
  ];

  const steps = mode === 'spawn' ? spawnSteps : execSteps;

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        {[
          { key: 'spawn', label: 'exec.Command (Spawn)', desc: 'Parent + Child' },
          { key: 'exec', label: 'syscall.Exec (Replace)', desc: 'Process replaced' },
        ].map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); setPhase('idle'); }} style={{
            flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
            border: `1px solid ${mode === m.key ? color : colors.borderSubtle}`,
            background: mode === m.key ? color + '15' : colors.bgInput,
            color: mode === m.key ? color : colors.textMuted,
            fontSize: '11px', fontFamily: 'inherit',
          }}>
            <div style={{ fontWeight: 600 }}>{m.label}</div>
            <div style={{ fontSize: '10px', marginTop: '2px', opacity: 0.7 }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Process lifecycle */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '12px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {steps.map((s, i) => {
            const visible = phase === 'idle' ? i === 0 : phase === 'running' ? i <= 2 : true;
            if (!visible) return null;
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '10px', padding: '8px',
                borderRadius: '6px', border: `1px solid ${s.color}30`,
                background: s.color + '08', transition: 'all 0.3s',
              }}>
                <div style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: s.alive ? colors.success : colors.error,
                }} />
                <div style={{ fontSize: '11px', fontFamily: 'monospace', color: s.color }}>
                  {s.label}
                </div>
                {mode === 'spawn' && i > 0 && i < 3 && (
                  <div style={{ marginLeft: 'auto', fontSize: '9px', color: colors.textGhost }}>
                    {i === 1 ? 'PID 100 + PID 101' : 'parent waits'}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {phase === 'done' && (
          <div style={{
            marginTop: '10px', padding: '8px', borderRadius: '6px', textAlign: 'center',
            background: mode === 'spawn' ? colors.success + '15' : colors.error + '15',
            border: `1px solid ${mode === 'spawn' ? colors.success : colors.error}30`,
            fontSize: '11px', fontWeight: 600,
            color: mode === 'spawn' ? colors.success : colors.error,
          }}>
            {mode === 'spawn'
              ? 'Parent process survives. Code after exec.Command continues.'
              : 'Go process is replaced. Code after syscall.Exec NEVER runs.'}
          </div>
        )}
      </div>

      {/* Control */}
      <button onClick={phase === 'idle' ? run : reset} disabled={phase === 'running'} style={{
        width: '100%', padding: '10px', borderRadius: '8px',
        cursor: phase === 'running' ? 'not-allowed' : 'pointer',
        border: `1px solid ${color}`, background: color + '20', color,
        fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
      }}>
        {phase === 'idle' ? 'Run' : phase === 'running' ? 'Running...' : 'Reset'}
      </button>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        exec.Command spawns a child while the parent lives on. syscall.Exec replaces the current process entirely -- the Go program ceases to exist and becomes the new command. Use exec for "become this other program" scenarios.
      </div>
    </div>
  );
}
