/**
 * SliceViz — Interactive slice visualization showing len, cap, append, reslice.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

export default function SliceViz({ color }) {
  const [data, setData] = useState(['a', 'b', 'c']);
  const [cap, setCap] = useState(4);

  const doAppend = () => {
    const v = String.fromCharCode(97 + data.length);
    if (data.length >= cap) setCap(c => c * 2);
    setData(d => [...d, v]);
  };

  const removeL = () => { if (data.length > 0) setData(d => d.slice(1)); };
  const reset = () => { setData(['a', 'b', 'c']); setCap(4); };

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', fontSize: '11px' }}>
        <span style={{ background: '#00ADD820', color: '#00ADD8', padding: '4px 10px', borderRadius: '6px' }}>len: {data.length}</span>
        <span style={{ background: '#9B59B620', color: '#9B59B6', padding: '4px 10px', borderRadius: '6px' }}>cap: {cap}</span>
      </div>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', minHeight: '56px', flexWrap: 'wrap' }}>
        {Array.from({ length: cap }).map((_, i) => (
          <div key={i} style={{
            width: 56, height: 50, borderRadius: radii.lg,
            border: `2px ${i < data.length ? 'solid' : 'dashed'} ${i < data.length ? color : colors.borderSubtle}`,
            background: i < data.length ? color + '12' : colors.bgPrimary,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '9px', color: colors.textDim }}>[{i}]</div>
            <div style={{ fontFamily: 'monospace', fontSize: '16px', color: i < data.length ? color : colors.borderSubtle, fontWeight: 600 }}>
              {data[i] || '_'}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button onClick={doAppend} style={{ flex: 1, padding: '8px', borderRadius: radii.lg, border: '1px solid #5DC9A3', background: '#5DC9A320', color: '#5DC9A3', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>append()</button>
        <button onClick={removeL} style={{ flex: 1, padding: '8px', borderRadius: radii.lg, border: '1px solid #E74C3C', background: '#E74C3C20', color: '#E74C3C', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>s[1:] (reslice)</button>
        <button onClick={reset} style={{ flex: 1, padding: '8px', borderRadius: radii.lg, border: '1px solid #666', background: '#1a1a2e', color: colors.textMuted, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Reset</button>
      </div>
      <div style={{ fontSize: '11px', color: colors.textMuted, background: colors.bgInput, borderRadius: radii.lg, padding: '10px' }}>
        Solid borders = active elements (len). Dashed = capacity reserve. When len exceeds cap, Go allocates a new, larger array (cap doubles).
      </div>
    </div>
  );
}
