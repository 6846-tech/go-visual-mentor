/**
 * ChannelSyncViz — Step-through channel synchronization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ChannelSyncViz({ color }) {
  const [step, setStep] = useState(0);
  const labels = ['go worker(done)', 'working...', 'done <- true', '<-done unblocks'];
  const notes = [
    'Main launches worker goroutine, then blocks on <-done (waiting for baton).',
    'Worker is doing its work... main is still blocked, waiting.',
    'Worker sends true on the done channel \u2014 passing the baton!',
    'Main receives from done \u2014 synchronization complete! Both can proceed.',
  ];

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '16px' }}>
        {labels.map((s, i) => (
          <div key={i} onClick={() => setStep(i)} style={{
            padding: '10px 14px', borderRadius: '8px',
            border: `1px solid ${i <= step ? color : colors.borderSubtle}`,
            background: i === step ? color + '20' : i < step ? color + '08' : colors.bgInput,
            color: i <= step ? color : colors.textDim,
            fontSize: '11px', fontFamily: 'monospace',
            transition: 'all 0.3s', cursor: 'pointer',
          }}>{s}</div>
        ))}
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '12px', fontSize: '12px', color: '#ccc' }}>
        {notes[step]}
      </div>
    </div>
  );
}
