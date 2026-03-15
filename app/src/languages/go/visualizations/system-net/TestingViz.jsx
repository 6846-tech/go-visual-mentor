/**
 * TestingViz — Interactive table-driven testing and benchmarking visualization.
 * Analogy: Quality control assembly line + speed testing.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

const defaultCases = [
  { name: 'basic add', input: [1, 2], expected: 3 },
  { name: 'zeros', input: [0, 0], expected: 0 },
  { name: 'negatives', input: [-1, -2], expected: -3 },
  { name: 'intentional fail', input: [2, 2], expected: 5 },
];

function add(a, b) { return a + b; }

export default function TestingViz({ color }) {
  const [cases, setCases] = useState(defaultCases.map(c => ({ ...c, status: 'pending' })));
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState('test'); // 'test' | 'bench'
  const [benchN, setBenchN] = useState(null);
  const timerRef = useRef(null);
  const [newCase, setNewCase] = useState({ a: '', b: '', exp: '' });

  useEffect(() => () => clearInterval(timerRef.current), []);

  const runTests = () => {
    setRunning(true);
    setBenchN(null);
    const updated = cases.map(c => ({ ...c, status: 'pending' }));
    setCases(updated);
    let i = 0;
    timerRef.current = setInterval(() => {
      if (i >= updated.length) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setCases(prev => prev.map((c, idx) => {
        if (idx === i) {
          const got = add(c.input[0], c.input[1]);
          return { ...c, status: got === c.expected ? 'pass' : 'fail', got };
        }
        return c;
      }));
      i++;
    }, 400);
  };

  const runBench = () => {
    setRunning(true);
    setBenchN(null);
    const steps = [100, 1000, 10000, 100000, 1000000];
    let i = 0;
    timerRef.current = setInterval(() => {
      if (i >= steps.length) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setBenchN(steps[i]);
      i++;
    }, 500);
  };

  const addCase = () => {
    const a = parseInt(newCase.a, 10);
    const b = parseInt(newCase.b, 10);
    const exp = parseInt(newCase.exp, 10);
    if (isNaN(a) || isNaN(b) || isNaN(exp)) return;
    setCases(prev => [...prev, { name: `custom_${prev.length}`, input: [a, b], expected: exp, status: 'pending' }]);
    setNewCase({ a: '', b: '', exp: '' });
  };

  const statusColor = (s) => s === 'pass' ? colors.success : s === 'fail' ? colors.error : colors.textMuted;
  const statusIcon = (s) => s === 'pass' ? 'PASS' : s === 'fail' ? 'FAIL' : '---';

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        {['test', 'bench'].map(m => (
          <button key={m} onClick={() => { setMode(m); setBenchN(null); }} disabled={running} style={{
            flex: 1, padding: '10px', borderRadius: '8px', cursor: running ? 'not-allowed' : 'pointer',
            border: `1px solid ${mode === m ? color : colors.borderSubtle}`,
            background: mode === m ? color + '15' : colors.bgInput,
            color: mode === m ? color : colors.textMuted,
            fontSize: '12px', fontFamily: 'inherit', fontWeight: 600,
          }}>
            {m === 'test' ? 'go test (Table-Driven)' : 'go test -bench'}
          </button>
        ))}
      </div>

      {mode === 'test' ? (
        <>
          {/* Test table */}
          <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
            <div style={{ display: 'flex', fontSize: '10px', color: colors.textMuted, marginBottom: '6px', fontFamily: 'monospace' }}>
              <div style={{ flex: 2 }}>name</div>
              <div style={{ flex: 2 }}>input</div>
              <div style={{ flex: 1 }}>expected</div>
              <div style={{ flex: 1 }}>got</div>
              <div style={{ flex: 1, textAlign: 'right' }}>status</div>
            </div>
            {cases.map((c, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', fontSize: '12px', fontFamily: 'monospace',
                padding: '6px 0', borderTop: `1px solid ${colors.borderPrimary}`,
                transition: 'all 0.3s',
                background: c.status === 'pass' ? '#5DC9A308' : c.status === 'fail' ? '#E74C3C08' : 'transparent',
              }}>
                <div style={{ flex: 2, color: colors.textSecondary }}>{c.name}</div>
                <div style={{ flex: 2, color: colors.textMuted }}>add({c.input[0]}, {c.input[1]})</div>
                <div style={{ flex: 1, color: colors.textSecondary }}>{c.expected}</div>
                <div style={{ flex: 1, color: c.got !== undefined ? statusColor(c.status) : colors.textGhost }}>
                  {c.got !== undefined ? c.got : '-'}
                </div>
                <div style={{ flex: 1, textAlign: 'right', fontWeight: 700, color: statusColor(c.status), fontSize: '11px' }}>
                  {statusIcon(c.status)}
                </div>
              </div>
            ))}
          </div>

          {/* Add custom case */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', color: colors.textMuted }}>Add:</span>
            {['a', 'b', 'exp'].map(f => (
              <input key={f} placeholder={f} value={newCase[f]}
                onChange={e => setNewCase(p => ({ ...p, [f]: e.target.value }))}
                style={{
                  width: '50px', padding: '6px', borderRadius: '6px', border: `1px solid ${colors.borderSubtle}`,
                  background: colors.bgInput, color: colors.textPrimary, fontSize: '12px', fontFamily: 'monospace',
                }}
              />
            ))}
            <button onClick={addCase} style={{
              padding: '6px 12px', borderRadius: '6px', border: `1px solid ${color}`,
              background: color + '15', color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
            }}>+</button>
          </div>

          <button onClick={runTests} disabled={running} style={{
            width: '100%', padding: '10px', borderRadius: '8px', cursor: running ? 'not-allowed' : 'pointer',
            border: `1px solid ${color}`, background: color + '20', color,
            fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
          }}>
            {running ? 'Running...' : 'Run Tests'}
          </button>
        </>
      ) : (
        <>
          <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '16px', textAlign: 'center', marginBottom: '10px' }}>
            <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '10px', fontFamily: 'monospace' }}>
              func BenchmarkAdd(b *testing.B)
            </div>
            <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px' }}>
              b.N iterations:
            </div>
            <div style={{
              fontSize: '32px', fontWeight: 700, fontFamily: 'monospace',
              color: benchN ? color : colors.textGhost, transition: 'all 0.3s',
            }}>
              {benchN ? benchN.toLocaleString() : '---'}
            </div>
            {benchN && (
              <div style={{ fontSize: '11px', color: colors.textMuted, marginTop: '8px' }}>
                Go automatically increases b.N until results stabilize
              </div>
            )}
          </div>
          <button onClick={runBench} disabled={running} style={{
            width: '100%', padding: '10px', borderRadius: '8px', cursor: running ? 'not-allowed' : 'pointer',
            border: `1px solid ${color}`, background: color + '20', color,
            fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
          }}>
            {running ? 'Benchmarking...' : 'Run Benchmark'}
          </button>
        </>
      )}

      <div style={{ marginTop: '12px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        Table-driven tests define cases as data, then loop through them. The testing framework auto-discovers functions named Test* and Benchmark*.
      </div>
    </div>
  );
}
