/**
 * ContextViz — Step-through context cancellation visualization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ContextViz({ color }) {
  const [step, setStep] = useState(0);
  const steps = [
    { label: 'Request arrives', icon: '\uD83D\uDCE8', note: 'HTTP request comes in. req.Context() carries a cancellation signal.' },
    { label: 'Handler starts work', icon: '\u2699\uFE0F', note: 'select waits on either work completion OR context cancellation.' },
    { label: 'Client disconnects!', icon: '\uD83D\uDD0C', note: 'Client closes connection \u2192 ctx.Done() fires \u2192 handler cleans up gracefully.' },
    { label: 'Graceful cleanup', icon: '\uD83E\uDDF9', note: 'Handler notices cancellation via ctx.Err(), logs it, stops work. No wasted resources!' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
        {steps.map((s, i) => (
          <div key={i} onClick={() => setStep(i)} style={{
            flex: 1, textAlign: 'center', padding: '12px 8px', borderRadius: '10px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '15' : colors.bgInput,
            cursor: 'pointer', transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '20px', marginBottom: '4px' }}>{s.icon}</div>
            <div style={{ fontSize: '10px', color: i === step ? color : colors.textMuted }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '12px', fontSize: '12px', color: '#ccc' }}>
        {steps[step].note}
      </div>
    </div>
  );
}
