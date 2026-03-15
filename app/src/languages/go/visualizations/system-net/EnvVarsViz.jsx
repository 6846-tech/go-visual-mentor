/**
 * EnvVarsViz — Interactive environment variables visualization.
 * Analogy: Settings written on walls before entering a room.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function EnvVarsViz({ color }) {
  const [env, setEnv] = useState({ FOO: '1', BAR: 'hello' });
  const [log, setLog] = useState([]);
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [getKey, setGetKey] = useState('');

  const doSet = () => {
    if (!keyInput) return;
    setEnv(prev => ({ ...prev, [keyInput]: valInput }));
    setLog(prev => [...prev, { op: 'Setenv', detail: `${keyInput}=${valInput}`, ok: true }]);
    setKeyInput(''); setValInput('');
  };

  const doGet = () => {
    if (!getKey) return;
    const val = env[getKey];
    setLog(prev => [...prev, {
      op: 'Getenv', detail: `${getKey} -> ${val !== undefined ? `"${val}"` : '""  (not set)'}`,
      ok: val !== undefined,
    }]);
    setGetKey('');
  };

  const doList = () => {
    const entries = Object.entries(env);
    setLog(prev => [...prev, { op: 'Environ', detail: `${entries.length} vars listed`, ok: true }]);
  };

  return (
    <div>
      {/* Current env display */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px' }}>Environment (os.Environ):</div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {Object.entries(env).map(([k, v]) => (
            <div key={k} style={{
              padding: '6px 10px', borderRadius: '6px',
              border: `1px solid ${color}40`, background: color + '10',
              fontFamily: 'monospace', fontSize: '11px',
            }}>
              <span style={{ color }}>{k}</span>
              <span style={{ color: colors.textMuted }}>=</span>
              <span style={{ color: colors.textPrimary }}>"{v}"</span>
            </div>
          ))}
          {Object.keys(env).length === 0 && (
            <div style={{ fontSize: '11px', color: colors.textGhost, fontStyle: 'italic' }}>empty</div>
          )}
        </div>
      </div>

      {/* Setenv */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '10px', color: colors.textMuted, minWidth: '50px' }}>Setenv:</span>
        <input placeholder="KEY" value={keyInput} onChange={e => setKeyInput(e.target.value.toUpperCase())} style={{
          flex: 1, padding: '6px', borderRadius: '6px', border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textPrimary, fontSize: '11px', fontFamily: 'monospace',
        }} />
        <input placeholder="value" value={valInput} onChange={e => setValInput(e.target.value)} style={{
          flex: 1, padding: '6px', borderRadius: '6px', border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textPrimary, fontSize: '11px', fontFamily: 'monospace',
        }} />
        <button onClick={doSet} style={{
          padding: '6px 12px', borderRadius: '6px', border: `1px solid ${color}`,
          background: color + '15', color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>Set</button>
      </div>

      {/* Getenv */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '8px', alignItems: 'center' }}>
        <span style={{ fontSize: '10px', color: colors.textMuted, minWidth: '50px' }}>Getenv:</span>
        <input placeholder="KEY" value={getKey} onChange={e => setGetKey(e.target.value.toUpperCase())} style={{
          flex: 1, padding: '6px', borderRadius: '6px', border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textPrimary, fontSize: '11px', fontFamily: 'monospace',
        }} />
        <button onClick={doGet} style={{
          padding: '6px 12px', borderRadius: '6px', border: `1px solid ${color}`,
          background: color + '15', color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>Get</button>
      </div>

      {/* Environ */}
      <button onClick={doList} style={{
        width: '100%', padding: '8px', borderRadius: '6px', border: `1px solid ${color}`,
        background: color + '15', color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        marginBottom: '10px',
      }}>os.Environ() - List All</button>

      {/* Log */}
      {log.length > 0 && (
        <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '8px', maxHeight: '120px', overflowY: 'auto' }}>
          {log.slice(-6).map((l, i) => (
            <div key={i} style={{
              fontSize: '11px', fontFamily: 'monospace', padding: '3px 0',
              color: l.ok ? colors.success : colors.warning,
            }}>
              <span style={{ color: colors.textMuted }}>{l.op}:</span> {l.detail}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        Environment variables are key-value pairs inherited from the parent process. Getenv returns "" for unset keys -- use LookupEnv to distinguish missing from empty.
      </div>
    </div>
  );
}
