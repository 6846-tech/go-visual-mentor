/**
 * PointerViz — Value vs pointer passing visualization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function PointerViz({ color }) {
  const [step, setStep] = useState(0);
  const steps = [
    { label: 'i := 1', val: 1, addr: '0xc0000b4008', note: 'Variable i created with value 1 at memory address', highlight: 'none' },
    { label: 'zeroval(i)', val: 1, addr: '0xc0000b4008', note: 'Passes a COPY of i. The copy becomes 0, but original i is unchanged!', highlight: 'copy' },
    { label: 'zeroptr(&i)', val: 0, addr: '0xc0000b4008', note: 'Passes the ADDRESS of i. Function modifies the original through the pointer!', highlight: 'ptr' },
  ];
  const s = steps[step];
  return (
    <div>
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', alignItems: 'start', marginBottom: '20px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px' }}>Memory</div>
          <div style={{
            width: 140, padding: '16px', borderRadius: '12px',
            border: `2px solid ${s.highlight === 'ptr' ? '#E74C3C' : color}`,
            background: s.highlight === 'ptr' ? '#E74C3C15' : colors.bgInput,
            transition: 'all 0.4s',
          }}>
            <div style={{ fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>{s.addr}</div>
            <div style={{ fontFamily: 'monospace', fontSize: '28px', fontWeight: 700, color: s.highlight === 'ptr' ? '#E74C3C' : color }}>{s.val}</div>
            <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#ccc', marginTop: '4px' }}>i (int)</div>
          </div>
        </div>
        {s.highlight === 'copy' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#F6A623', marginBottom: '6px' }}>Copy (discarded)</div>
            <div style={{ width: 140, padding: '16px', borderRadius: '12px', border: '2px dashed #F6A623', background: '#F6A62310', opacity: 0.7 }}>
              <div style={{ fontFamily: 'monospace', fontSize: '10px', color: '#F6A623', marginBottom: '4px' }}>different addr</div>
              <div style={{ fontFamily: 'monospace', fontSize: '28px', fontWeight: 700, color: '#F6A623', textDecoration: 'line-through' }}>0</div>
              <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#F6A623', marginTop: '4px' }}>ival (copy)</div>
            </div>
          </div>
        )}
        {s.highlight === 'ptr' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#E74C3C', marginBottom: '6px' }}>Pointer</div>
            <div style={{ width: 140, padding: '16px', borderRadius: '12px', border: '2px solid #E74C3C', background: '#E74C3C10' }}>
              <div style={{ fontFamily: 'monospace', fontSize: '10px', color: '#E74C3C', marginBottom: '4px' }}>iptr *int</div>
              <div style={{ fontFamily: 'monospace', fontSize: '14px', color: '#E74C3C' }}>{s.addr}</div>
              <div style={{ fontSize: '12px', color: '#E74C3C', marginTop: '4px' }}>{'\u2192'} points to i</div>
            </div>
          </div>
        )}
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '12px', marginBottom: '12px' }}>
        <div style={{ color, fontFamily: 'monospace', fontSize: '14px', marginBottom: '4px' }}>{s.label}</div>
        <div style={{ color: '#aaa', fontSize: '12px' }}>{s.note}</div>
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {steps.map((st, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '10px', borderRadius: '8px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '20' : colors.bgInput,
            color: i === step ? color : colors.textDim,
            fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{st.label}</button>
        ))}
      </div>
    </div>
  );
}
