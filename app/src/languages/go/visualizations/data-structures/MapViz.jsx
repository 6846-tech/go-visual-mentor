/**
 * MapViz — Interactive map visualization with add, delete, lookup.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

export default function MapViz({ color }) {
  const [m, setM] = useState({ k1: 7, k2: 13 });
  const [lookup, setLookup] = useState(null);
  const [nextKey, setNextKey] = useState('k3');
  const [nextVal, setNextVal] = useState(42);

  const add = () => {
    setM(prev => ({ ...prev, [nextKey]: nextVal }));
    setNextKey('k' + (Object.keys(m).length + 2));
    setNextVal(Math.floor(Math.random() * 100));
  };

  const del = (k) => { setM(prev => { const n = { ...prev }; delete n[k]; return n; }); };
  const doLookup = (k) => { setLookup({ key: k, value: m[k], ok: k in m }); };

  return (
    <div>
      <div style={{ marginBottom: '12px' }}>
        {Object.entries(m).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <div onClick={() => doLookup(k)} style={{
              background: color + '15', border: `1px solid ${color}`,
              borderRadius: radii.lg, padding: '8px 16px', fontFamily: 'monospace',
              fontSize: '13px', color, cursor: 'pointer', minWidth: '60px', textAlign: 'center',
            }}>"{k}"</div>
            <span style={{ color: colors.textDim }}>{'\u2192'}</span>
            <div style={{
              background: '#1a1a2e', border: '1px solid #444',
              borderRadius: radii.lg, padding: '8px 16px', fontFamily: 'monospace',
              fontSize: '13px', color: colors.white, minWidth: '50px', textAlign: 'center',
            }}>{v}</div>
            <button onClick={() => del(k)} style={{
              background: '#E74C3C20', border: '1px solid #E74C3C',
              borderRadius: '6px', padding: '4px 10px', color: '#E74C3C',
              fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
            }}>delete</button>
          </div>
        ))}
        {Object.keys(m).length === 0 && (
          <div style={{ color: colors.textGhost, fontSize: '12px', textAlign: 'center', padding: '16px' }}>Map is empty</div>
        )}
      </div>
      {lookup && (
        <div style={{
          background: lookup.ok ? '#5DC9A315' : '#E74C3C15',
          borderRadius: radii.lg, padding: '10px', marginBottom: '12px',
          fontFamily: 'monospace', fontSize: '12px',
          border: `1px solid ${lookup.ok ? '#5DC9A3' : '#E74C3C'}40`,
        }}>
          <span style={{ color: colors.white }}>v, ok := m["{lookup.key}"]</span>
          <span style={{ color: colors.textMuted }}> {'\u2192'} </span>
          <span style={{ color: lookup.ok ? '#5DC9A3' : '#E74C3C' }}>
            {lookup.ok ? `${lookup.value}, true` : '0, false'}
          </span>
        </div>
      )}
      <div style={{ display: 'flex', gap: '6px' }}>
        <button onClick={add} style={{ flex: 1, padding: '8px', borderRadius: radii.lg, border: `1px solid ${color}`, background: color + '20', color, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Add entry</button>
        <button onClick={() => doLookup('missing')} style={{ flex: 1, padding: '8px', borderRadius: radii.lg, border: '1px solid #E74C3C', background: '#E74C3C20', color: '#E74C3C', fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit' }}>Lookup missing key</button>
      </div>
    </div>
  );
}
