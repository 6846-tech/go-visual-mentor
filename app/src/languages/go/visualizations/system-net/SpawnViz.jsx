/**
 * SpawnViz — Flow animation for exec.Command spawning child processes.
 * Analogy: Hiring a contractor to do a job.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

const commands = [
  { cmd: 'date', args: [], output: 'Thu Jan 15 10:30:45 UTC 2024', desc: 'Print current date' },
  { cmd: 'ls', args: ['-l', '/tmp'], output: 'total 8\ndrwx------ 3 user user 4096 Jan 15 file1\n-rw-r--r-- 1 user user  128 Jan 15 file2', desc: 'List directory' },
  { cmd: 'grep', args: ['hello', 'test.txt'], output: 'hello world\nhello gopher', desc: 'Search in file' },
  { cmd: 'echo', args: ['hello', 'go'], output: 'hello go', desc: 'Print text' },
];

export default function SpawnViz({ color }) {
  const [selected, setSelected] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle, spawning, running, done
  const timerRef = useRef(null);

  useEffect(() => () => { clearTimeout(timerRef.current); }, []);

  const run = () => {
    setPhase('spawning');
    timerRef.current = setTimeout(() => {
      setPhase('running');
      timerRef.current = setTimeout(() => {
        setPhase('done');
      }, 1000);
    }, 600);
  };

  const reset = () => setPhase('idle');
  const cmd = commands[selected];

  return (
    <div>
      {/* Command selector */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {commands.map((c, i) => (
          <button key={i} onClick={() => { setSelected(i); setPhase('idle'); }} style={{
            padding: '6px 12px', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace',
            border: `1px solid ${selected === i ? color : colors.borderSubtle}`,
            background: selected === i ? color + '15' : colors.bgInput,
            color: selected === i ? color : colors.textMuted, cursor: 'pointer',
          }}>{c.cmd}</button>
        ))}
      </div>

      {/* Process visualization */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'stretch' }}>
        {/* Parent process */}
        <div style={{
          flex: 1, padding: '12px', borderRadius: '8px', textAlign: 'center',
          border: `1px solid ${color}40`, background: color + '08',
        }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color }}>Parent (Go)</div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '4px', fontFamily: 'monospace' }}>
            exec.Command("{cmd.cmd}")
          </div>
          <div style={{
            marginTop: '8px', fontSize: '10px', fontFamily: 'monospace',
            color: phase === 'done' ? colors.success : phase === 'running' ? colors.warning : colors.textGhost,
          }}>
            {phase === 'idle' ? 'ready' : phase === 'spawning' ? 'spawning...' : phase === 'running' ? 'waiting...' : 'output received'}
          </div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ fontSize: '10px', color: phase !== 'idle' ? color : colors.textGhost, marginBottom: '2px' }}>
            {phase === 'spawning' ? 'fork' : phase === 'running' ? 'exec' : phase === 'done' ? 'stdout' : ''}
          </div>
          <div style={{
            width: '40px', height: '2px',
            background: phase !== 'idle' ? color : colors.borderSubtle,
            transition: 'all 0.4s',
          }} />
        </div>

        {/* Child process */}
        <div style={{
          flex: 1, padding: '12px', borderRadius: '8px', textAlign: 'center',
          border: `1px solid ${phase !== 'idle' ? colors.warning : colors.borderSubtle}40`,
          background: phase === 'running' ? colors.warning + '10' : phase === 'done' ? colors.success + '08' : colors.bgInput,
          transition: 'all 0.4s',
          opacity: phase === 'idle' ? 0.4 : 1,
        }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: phase !== 'idle' ? colors.warning : colors.textGhost }}>
            Child Process
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '4px', fontFamily: 'monospace' }}>
            {cmd.cmd} {cmd.args.join(' ')}
          </div>
          <div style={{ fontSize: '10px', marginTop: '4px', color: phase === 'done' ? colors.success : colors.textGhost }}>
            {phase === 'running' ? 'executing...' : phase === 'done' ? 'exit 0' : ''}
          </div>
        </div>
      </div>

      {/* Output */}
      {phase === 'done' && (
        <div style={{
          background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px',
          border: `1px solid ${colors.success}30`,
        }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>CombinedOutput():</div>
          <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.success, whiteSpace: 'pre-wrap' }}>
            {cmd.output}
          </div>
        </div>
      )}

      {/* Controls */}
      <button onClick={phase === 'idle' ? run : reset} disabled={phase === 'spawning' || phase === 'running'} style={{
        width: '100%', padding: '10px', borderRadius: '8px',
        cursor: (phase === 'spawning' || phase === 'running') ? 'not-allowed' : 'pointer',
        border: `1px solid ${color}`, background: color + '20', color,
        fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
      }}>
        {phase === 'idle' ? 'Run Command' : phase === 'done' ? 'Reset' : 'Running...'}
      </button>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        exec.Command spawns a separate child process. The parent can capture stdout/stderr via CombinedOutput() or pipe stdin/stdout independently. The parent continues to exist alongside the child.
      </div>
    </div>
  );
}
