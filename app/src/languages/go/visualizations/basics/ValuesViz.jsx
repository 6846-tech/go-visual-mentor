/**
 * ValuesViz — Interactive Go value types explorer.
 * Shows string, int, float, and bool types with live operations.
 */
import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const typeConfig = {
  string: {
    label: 'string', icon: 'Abc',
    typeColor: '#3498DB',
    defaultA: 'go', defaultB: 'lang',
    operations: [
      { op: '+', label: 'Concatenate', fn: (a, b) => `"${a}${b}"` },
      { op: 'len', label: 'Length', fn: (a) => `${a.length}` },
      { op: '==', label: 'Compare', fn: (a, b) => `${a === b}` },
    ],
  },
  int: {
    label: 'int', icon: '#',
    typeColor: '#E67E22',
    defaultA: '7', defaultB: '3',
    operations: [
      { op: '+', label: 'Add', fn: (a, b) => `${parseInt(a, 10) + parseInt(b, 10)}` },
      { op: '-', label: 'Subtract', fn: (a, b) => `${parseInt(a, 10) - parseInt(b, 10)}` },
      { op: '*', label: 'Multiply', fn: (a, b) => `${parseInt(a, 10) * parseInt(b, 10)}` },
      { op: '/', label: 'Divide', fn: (a, b) => { const bv = parseInt(b, 10); return bv === 0 ? 'error: divide by zero' : `${Math.trunc(parseInt(a, 10) / bv)}`; } },
      { op: '%', label: 'Modulo', fn: (a, b) => { const bv = parseInt(b, 10); return bv === 0 ? 'error: divide by zero' : `${parseInt(a, 10) % bv}`; } },
    ],
  },
  float: {
    label: 'float64', icon: '.',
    typeColor: '#1ABC9C',
    defaultA: '7.0', defaultB: '3.0',
    operations: [
      { op: '+', label: 'Add', fn: (a, b) => `${(parseFloat(a) + parseFloat(b)).toFixed(4)}` },
      { op: '/', label: 'Divide', fn: (a, b) => { const bv = parseFloat(b); return bv === 0 ? '+Inf' : `${(parseFloat(a) / bv).toFixed(4)}`; } },
      { op: '*', label: 'Multiply', fn: (a, b) => `${(parseFloat(a) * parseFloat(b)).toFixed(4)}` },
    ],
  },
  bool: {
    label: 'bool', icon: '?',
    typeColor: '#9B59B6',
    defaultA: 'true', defaultB: 'false',
    operations: [
      { op: '&&', label: 'AND', fn: (a, b) => `${a === 'true' && b === 'true'}` },
      { op: '||', label: 'OR', fn: (a, b) => `${a === 'true' || b === 'true'}` },
      { op: '!', label: 'NOT (a)', fn: (a) => `${a !== 'true'}` },
    ],
  },
};

const typeKeys = Object.keys(typeConfig);

const inputStyle = {
  background: '#0a0a15',
  border: `1px solid ${colors.borderSubtle}`,
  borderRadius: radii.sm,
  padding: '6px 8px',
  color: colors.textPrimary,
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: '13px',
  width: '100%',
  outline: 'none',
  boxSizing: 'border-box',
};

export default function ValuesViz({ color }) {
  const [activeType, setActiveType] = useState('string');
  const [valA, setValA] = useState(typeConfig.string.defaultA);
  const [valB, setValB] = useState(typeConfig.string.defaultB);
  const [selectedOp, setSelectedOp] = useState(0);

  const cfg = typeConfig[activeType];
  const op = cfg.operations[selectedOp];

  const switchType = (type) => {
    const c = typeConfig[type];
    setActiveType(type);
    setValA(c.defaultA);
    setValB(c.defaultB);
    setSelectedOp(0);
  };

  const handleA = (e) => {
    let v = e.target.value;
    if (activeType === 'bool') v = v === 'true' ? 'false' : 'true';
    setValA(v);
  };

  const handleB = (e) => {
    let v = e.target.value;
    if (activeType === 'bool') v = v === 'true' ? 'false' : 'true';
    setValB(v);
  };

  let result;
  try { result = op.fn(valA, valB); } catch { result = 'error'; }
  const isError = typeof result === 'string' && result.startsWith('error');

  return (
    <div>
      {/* Type selector cards */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        {typeKeys.map(k => {
          const c = typeConfig[k];
          const isActive = activeType === k;
          return (
            <button key={k} onClick={() => switchType(k)} style={{
              flex: 1, padding: '10px 4px', borderRadius: radii.lg,
              border: `2px solid ${isActive ? c.typeColor : colors.borderSubtle}`,
              background: isActive ? c.typeColor + '15' : colors.bgInput,
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center',
              transition: 'all 0.2s',
            }}>
              <div style={{ fontSize: '16px', marginBottom: '2px', color: isActive ? c.typeColor : colors.textDim }}>{c.icon}</div>
              <div style={{ fontSize: '10px', color: isActive ? c.typeColor : colors.textMuted, fontWeight: 600 }}>{c.label}</div>
            </button>
          );
        })}
      </div>

      {/* Input values */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Value A</div>
          {activeType === 'bool' ? (
            <button onClick={() => setValA(valA === 'true' ? 'false' : 'true')} style={{
              ...inputStyle, cursor: 'pointer', textAlign: 'center',
              color: valA === 'true' ? colors.success : colors.error,
              border: `1px solid ${valA === 'true' ? colors.success + '60' : colors.error + '60'}`,
            }}>
              {valA}
            </button>
          ) : (
            <input value={valA} onChange={handleA} style={inputStyle} />
          )}
        </div>
        <div style={{
          fontSize: '18px', fontWeight: 700, color: cfg.typeColor,
          paddingTop: '14px', minWidth: '28px', textAlign: 'center',
        }}>
          {op.op}
        </div>
        {op.fn.length > 1 && (
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Value B</div>
            {activeType === 'bool' ? (
              <button onClick={() => setValB(valB === 'true' ? 'false' : 'true')} style={{
                ...inputStyle, cursor: 'pointer', textAlign: 'center',
                color: valB === 'true' ? colors.success : colors.error,
                border: `1px solid ${valB === 'true' ? colors.success + '60' : colors.error + '60'}`,
              }}>
                {valB}
              </button>
            ) : (
              <input value={valB} onChange={handleB} style={inputStyle} />
            )}
          </div>
        )}
      </div>

      {/* Operations selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {cfg.operations.map((o, i) => (
          <button key={i} onClick={() => setSelectedOp(i)} style={{
            flex: 1, padding: '6px', borderRadius: radii.sm,
            border: `1px solid ${i === selectedOp ? cfg.typeColor : colors.borderSubtle}`,
            background: i === selectedOp ? cfg.typeColor + '20' : colors.bgInput,
            color: i === selectedOp ? cfg.typeColor : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
          }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', fontWeight: 700 }}>{o.op}</div>
            <div style={{ fontSize: '9px', marginTop: '2px' }}>{o.label}</div>
          </button>
        ))}
      </div>

      {/* Result display */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '14px',
        textAlign: 'center', border: `1px solid ${isError ? colors.error + '60' : cfg.typeColor + '40'}`,
        transition: 'all 0.2s',
      }}>
        <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>Result</div>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '22px', fontWeight: 700,
          color: isError ? colors.error : cfg.typeColor,
          transition: 'color 0.2s',
        }}>
          {result}
        </div>
        <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px' }}>
          type: {cfg.label}
        </div>
      </div>

      {/* Code preview */}
      <div style={{
        marginTop: '12px', background: '#0a0a15', borderRadius: radii.lg,
        padding: '10px 14px', fontFamily: "'JetBrains Mono', monospace",
        fontSize: '11px', color: colors.textSecondary,
      }}>
        {activeType === 'string' && `fmt.Println("${valA}" ${op.op === 'len' ? '); fmt.Println(len("' + valA + '"))' : `${op.op} "${valB}")`}`}
        {activeType === 'int' && `fmt.Println(${valA} ${op.op} ${valB})`}
        {activeType === 'float' && `fmt.Println(${valA} ${op.op} ${valB})`}
        {activeType === 'bool' && (op.op === '!' ? `fmt.Println(!${valA})` : `fmt.Println(${valA} ${op.op} ${valB})`)}
      </div>

      <div style={{ marginTop: '12px', fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Go is <span style={{ color }}>statically typed</span> -- you cannot add a string and an int.
        Integer division <span style={{ color }}>truncates</span> (7/3 = 2, not 2.33). Use float64 for decimal precision.
      </div>
    </div>
  );
}
