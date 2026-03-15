/**
 * BufferedChannelViz — Interactive buffered channel with slots.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function BufferedChannelViz({ color }) {
  const [slots, setSlots] = useState([null, null]);
  const [log, setLog] = useState(['Channel created: make(chan string, 2)']);

  const send = (val) => {
    const idx = slots.indexOf(null);
    if (idx === -1) { setLog(l => [...l, 'Buffer full! Send would block.']); return; }
    const ns = [...slots]; ns[idx] = val; setSlots(ns);
    setLog(l => [...l, `<- sent "${val}" to slot ${idx}`]);
  };
  const receive = () => {
    const idx = slots.findIndex(s => s !== null);
    if (idx === -1) { setLog(l => [...l, 'Buffer empty! Receive would block.']); return; }
    const val = slots[idx]; const ns = [...slots]; ns[idx] = null; setSlots(ns);
    setLog(l => [...l, `-> received "${val}" from slot ${idx}`]);
  };
  const reset = () => { setSlots([null, null]); setLog(['Channel created: make(chan string, 2)']); };

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '8px' }}>Buffered Channel (capacity: 2)</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          {slots.map((s, i) => (
            <div key={i} style={{
              width: 120, height: 60, borderRadius: '10px',
              border: `2px dashed ${s ? color : colors.borderSubtle}`,
              background: s ? color + '15' : colors.bgInput,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'monospace', fontSize: '14px',
              color: s ? color : colors.textGhost, transition: 'all 0.3s',
            }}>
              {s || `slot ${i}`}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px', justifyContent: 'center' }}>
        <button onClick={() => send('hello')} style={{ background: '#9B59B620', border: '1px solid #9B59B6', borderRadius: '8px', padding: '8px 16px', color: '#9B59B6', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Send "hello"</button>
        <button onClick={() => send('world')} style={{ background: '#F6A62320', border: '1px solid #F6A623', borderRadius: '8px', padding: '8px 16px', color: '#F6A623', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Send "world"</button>
        <button onClick={() => send('extra')} style={{ background: '#E74C3C20', border: '1px solid #E74C3C', borderRadius: '8px', padding: '8px 16px', color: '#E74C3C', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Send "extra"</button>
        <button onClick={receive} style={{ background: '#5DC9A320', border: '1px solid #5DC9A3', borderRadius: '8px', padding: '8px 16px', color: '#5DC9A3', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Receive</button>
        <button onClick={reset} style={{ background: '#1a1a2e', border: '1px solid #444', borderRadius: '8px', padding: '8px 16px', color: colors.textMuted, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', maxHeight: '120px', overflowY: 'auto', fontFamily: 'monospace', fontSize: '11px' }}>
        {log.map((l, i) => (
          <div key={i} style={{ color: l.includes('full') || l.includes('empty') ? '#E74C3C' : l.includes('<-') ? '#9B59B6' : l.includes('->') ? '#5DC9A3' : colors.textMuted, padding: '2px 0' }}>{l}</div>
        ))}
      </div>
    </div>
  );
}
