/**
 * StructViz — Interactive struct field editing visualization.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

export default function StructViz({ color }) {
  const [name, setName] = useState('Bob');
  const [age, setAge] = useState(20);

  return (
    <div>
      <div style={{ border: `2px solid ${color}`, borderRadius: radii.xxl, overflow: 'hidden', marginBottom: '12px' }}>
        <div style={{ background: color + '20', padding: '10px 16px', borderBottom: `1px solid ${color}40`, fontFamily: 'monospace', fontSize: '13px', color }}>
          type person struct
        </div>
        <div style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontFamily: 'monospace', color: colors.white, fontSize: '13px', width: '50px' }}>name</span>
            <span style={{ color: colors.textMuted, fontSize: '11px', width: '50px' }}>string</span>
            <input value={name} onChange={e => setName(e.target.value)} style={{
              flex: 1, background: colors.bgInput, border: `1px solid ${color}40`,
              borderRadius: '6px', padding: '6px 10px', color,
              fontFamily: 'monospace', fontSize: '13px', outline: 'none',
            }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'monospace', color: colors.white, fontSize: '13px', width: '50px' }}>age</span>
            <span style={{ color: colors.textMuted, fontSize: '11px', width: '50px' }}>int</span>
            <input type="number" value={age} onChange={e => setAge(+e.target.value)} style={{
              flex: 1, background: colors.bgInput, border: `1px solid ${color}40`,
              borderRadius: '6px', padding: '6px 10px', color,
              fontFamily: 'monospace', fontSize: '13px', outline: 'none',
            }} />
          </div>
        </div>
      </div>
      <div style={{ background: colors.bgInput, borderRadius: radii.lg, padding: '10px', fontFamily: 'monospace', fontSize: '12px', color: '#ccc' }}>
        <span>{'fmt.Println(person{'}</span>
        <span style={{ color }}>{'"'}{name}{'"'}, {age}</span>
        <span>{'}) \u2192 {'}{name} {age}{'}'}</span>
      </div>
    </div>
  );
}
