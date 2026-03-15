/**
 * DeferViz — Step-through defer stack visualization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function DeferViz({ color }) {
  const [step, setStep] = useState(0);
  const steps = [
    { code: 'f := createFile(...)', stack: [], note: 'Create file \u2014 runs immediately', status: 'running' },
    { code: 'defer closeFile(f)', stack: ['closeFile(f)'], note: 'DEFER: closeFile pushed onto stack \u2014 will run LAST', status: 'deferred' },
    { code: 'writeFile(f)', stack: ['closeFile(f)'], note: 'Write data \u2014 runs immediately', status: 'running' },
    { code: '\u2192 return from main()', stack: ['closeFile(f)'], note: 'Function ending \u2014 time to unwind the defer stack!', status: 'unwinding' },
    { code: '\u2192 closeFile(f) runs!', stack: [], note: 'Deferred function executes now! File properly closed.', status: 'cleanup' },
  ];
  const s = steps[step];

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>Execution</div>
          <div style={{
            fontFamily: 'monospace', fontSize: '13px',
            color: s.status === 'deferred' ? '#F6A623' : s.status === 'cleanup' ? '#5DC9A3' : color,
            background: colors.bgInput, borderRadius: '8px', padding: '12px',
            border: `1px solid ${s.status === 'deferred' ? '#F6A623' : colors.borderSubtle}40`,
            minHeight: 48,
          }}>{s.code}</div>
        </div>
        <div style={{ width: 140 }}>
          <div style={{ fontSize: '10px', color: '#F6A623', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>Defer Stack</div>
          <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '8px', minHeight: 48, border: '1px solid #F6A62340' }}>
            {s.stack.length === 0 ? (
              <div style={{ color: colors.textGhost, fontSize: '11px', textAlign: 'center' }}>empty</div>
            ) : s.stack.map((d, i) => (
              <div key={i} style={{ fontFamily: 'monospace', fontSize: '11px', color: '#F6A623', padding: '4px', background: '#F6A62315', borderRadius: '4px' }}>{d}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: '#0a0a15', borderRadius: '8px', padding: '10px', marginBottom: '12px', fontSize: '12px', color: '#ccc' }}>{s.note}</div>
      <div style={{ display: 'flex', gap: '4px' }}>
        {steps.map((_, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '8px', borderRadius: '6px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '20' : colors.bgInput,
            color: i === step ? color : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}
