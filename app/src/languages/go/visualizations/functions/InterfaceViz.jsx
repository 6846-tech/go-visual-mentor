/**
 * InterfaceViz — Shows implicit interface satisfaction with rect/circle.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function InterfaceViz({ color }) {
  const [shape, setShape] = useState('rect');
  const shapes = {
    rect: { name: 'rect', fields: 'width: 3, height: 4', area: '12.00', perim: '14.00', icon: '\u25AD' },
    circle: { name: 'circle', fields: 'radius: 5', area: '78.54', perim: '31.42', icon: '\u25CF' },
  };
  const s = shapes[shape];
  return (
    <div>
      <div style={{ border: '2px dashed #00ADD8', borderRadius: '12px', padding: '16px', textAlign: 'center', marginBottom: '16px', background: '#00ADD808' }}>
        <div style={{ fontSize: '10px', color: '#00ADD8', textTransform: 'uppercase', letterSpacing: '2px' }}>interface</div>
        <div style={{ fontFamily: 'monospace', color: '#00ADD8', fontSize: '18px', fontWeight: 600, margin: '8px 0' }}>geometry</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#00ADD890', background: '#00ADD815', padding: '4px 10px', borderRadius: '4px' }}>area() float64</span>
          <span style={{ fontFamily: 'monospace', fontSize: '11px', color: '#00ADD890', background: '#00ADD815', padding: '4px 10px', borderRadius: '4px' }}>perim() float64</span>
        </div>
      </div>
      <div style={{ textAlign: 'center', color: colors.textMuted, fontSize: '11px', marginBottom: '8px' }}>
        Click a type — same interface, different behavior:
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {['rect', 'circle'].map(sh => (
          <button key={sh} onClick={() => setShape(sh)} style={{
            flex: 1, padding: '16px', borderRadius: '10px',
            border: `2px solid ${shape === sh ? color : colors.borderSubtle}`,
            background: shape === sh ? color + '15' : colors.bgInput,
            cursor: 'pointer', textAlign: 'center', transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '28px', marginBottom: '6px' }}>{shapes[sh].icon}</div>
            <div style={{ fontFamily: 'monospace', color: shape === sh ? color : colors.textMuted, fontSize: '14px' }}>{sh}</div>
          </button>
        ))}
      </div>
      <div style={{ background: colors.bgInput, borderRadius: '10px', padding: '16px' }}>
        <div style={{ fontFamily: 'monospace', fontSize: '12px', color: colors.textMuted, marginBottom: '12px' }}>
          {'measure(g geometry) // g = '}{s.name}{`{${s.fields}}`}
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1, background: '#5DC9A315', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#5DC9A3', marginBottom: '4px' }}>area()</div>
            <div style={{ fontFamily: 'monospace', fontSize: '24px', color: '#5DC9A3', fontWeight: 700 }}>{s.area}</div>
          </div>
          <div style={{ flex: 1, background: '#F6A62315', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#F6A623', marginBottom: '4px' }}>perim()</div>
            <div style={{ fontFamily: 'monospace', fontSize: '24px', color: '#F6A623', fontWeight: 700 }}>{s.perim}</div>
          </div>
        </div>
      </div>
      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, background: '#0a0a15', borderRadius: '8px', padding: '10px' }}>
        <strong style={{ color: '#ccc' }}>No "implements" keyword!</strong> rect and circle satisfy geometry just by having both methods. This is implicit satisfaction.
      </div>
    </div>
  );
}
