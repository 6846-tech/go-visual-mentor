/**
 * RangeViz -- Animated simulation of Go range over built-in types.
 * Analogy: Tour guide walking through a collection -- gives position + item.
 * Shows range over slice, map, and string step by step.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;

const collections = {
  slice: {
    label: 'Slice',
    code: 'for i, v := range nums',
    data: [
      { key: '0', value: '10' },
      { key: '1', value: '20' },
      { key: '2', value: '30' },
      { key: '3', value: '40' },
    ],
    keyLabel: 'index (i)',
    valLabel: 'value (v)',
    declaration: 'nums := []int{10, 20, 30, 40}',
  },
  map: {
    label: 'Map',
    code: 'for k, v := range kvs',
    data: [
      { key: '"a"', value: '"apple"' },
      { key: '"b"', value: '"banana"' },
      { key: '"c"', value: '"cherry"' },
    ],
    keyLabel: 'key (k)',
    valLabel: 'value (v)',
    declaration: 'kvs := map[string]string{"a":"apple", "b":"banana", "c":"cherry"}',
    note: 'Map iteration order is random in Go!',
  },
  string: {
    label: 'String',
    code: 'for i, c := range "Go!"',
    data: [
      { key: '0', value: "'G' (71)" },
      { key: '1', value: "'o' (111)" },
      { key: '2', value: "'!' (33)" },
    ],
    keyLabel: 'byte index (i)',
    valLabel: 'rune (c)',
    declaration: 's := "Go!"',
    note: 'Range over string yields Unicode code points (runes), not bytes.',
  },
};

const collectionKeys = Object.keys(collections);

export default function RangeViz({ color }) {
  const [activeType, setActiveType] = useState('slice');
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState([]);
  const timerRef = useRef(null);

  const col = collections[activeType];

  const run = () => {
    if (running) return;
    setRunning(true);
    setStep(-1);
    setOutput([]);
    let s = -1;
    timerRef.current = setInterval(() => {
      s++;
      if (s >= col.data.length) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setStep(s);
      setOutput(prev => [...prev, `${col.data[s].key}: ${col.data[s].value}`]);
    }, 800);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setStep(-1);
    setOutput([]);
  };

  const switchType = (type) => {
    reset();
    setActiveType(type);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      {/* Type selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {collectionKeys.map(k => {
          const c = collections[k];
          const isActive = activeType === k;
          return (
            <button key={k} onClick={() => switchType(k)} style={{
              flex: 1, padding: '8px', borderRadius: radii.lg,
              border: `2px solid ${isActive ? color : colors.borderSubtle}`,
              background: isActive ? color + '15' : colors.bgInput,
              cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center',
              transition: 'all 0.2s',
            }}>
              <div style={{ fontSize: '12px', color: isActive ? color : colors.textDim, fontWeight: 600 }}>{c.label}</div>
              <div style={{ fontSize: '9px', color: colors.textMuted, marginTop: '2px', fontFamily: MONO }}>{c.code}</div>
            </button>
          );
        })}
      </div>

      {/* Declaration */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '8px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        marginBottom: '12px',
      }}>
        {col.declaration}
      </div>

      {/* Collection visualization */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        {/* Header with key/value labels */}
        <div style={{
          display: 'flex', background: color + '18',
          borderBottom: `1px solid ${color}40`,
          padding: '6px 14px', fontSize: '9px', color: colors.textMuted,
          textTransform: 'uppercase', letterSpacing: '1px',
        }}>
          <div style={{ width: '80px' }}>{col.keyLabel}</div>
          <div style={{ flex: 1 }}>{col.valLabel}</div>
          <div style={{ width: '50px', textAlign: 'center' }}>Tour</div>
        </div>

        {/* Data rows */}
        {col.data.map((item, i) => {
          const isCurrent = step === i;
          const isVisited = step > i;
          return (
            <div key={i} onClick={() => !running && setStep(i)} style={{
              display: 'flex', alignItems: 'center',
              padding: '10px 14px',
              background: isCurrent ? color + '12' : 'transparent',
              borderLeft: `3px solid ${isCurrent ? color : 'transparent'}`,
              borderBottom: i < col.data.length - 1 ? `1px solid ${colors.borderSubtle}20` : 'none',
              cursor: running ? 'default' : 'pointer',
              transition: 'all 0.3s',
            }}>
              {/* Key */}
              <div style={{
                width: '80px', fontFamily: MONO, fontSize: '13px', fontWeight: 600,
                color: isCurrent ? colors.warning : isVisited ? colors.textDim : colors.textSecondary,
                transition: 'color 0.3s',
              }}>
                {item.key}
              </div>
              {/* Value */}
              <div style={{
                flex: 1, fontFamily: MONO, fontSize: '13px',
                color: isCurrent ? color : isVisited ? colors.textDim : colors.textSecondary,
                fontWeight: isCurrent ? 600 : 400,
                transition: 'all 0.3s',
              }}>
                {item.value}
              </div>
              {/* Status indicator */}
              <div style={{
                width: '50px', textAlign: 'center', fontSize: '14px',
                transition: 'all 0.3s',
                transform: isCurrent ? 'scale(1.3)' : 'scale(1)',
              }}>
                {isCurrent ? '\uD83D\uDC49' : isVisited ? '\u2705' : '\u2B1C'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Output console */}
      <div style={{
        background: '#050508', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: MONO, fontSize: '11px', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`, minHeight: '50px',
      }}>
        <div style={{ fontSize: '9px', color: colors.textGhost, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          stdout
        </div>
        {output.length === 0 && (
          <div style={{ color: colors.textGhost }}>$ _</div>
        )}
        {output.map((line, i) => (
          <div key={i} style={{
            color: i === output.length - 1 ? colors.success : colors.textDim,
            transition: 'color 0.3s',
          }}>
            {line}
          </div>
        ))}
      </div>

      {/* Note for map */}
      {col.note && (
        <div style={{
          fontSize: '10px', color: colors.warning, marginBottom: '10px',
          fontFamily: MONO, padding: '6px 10px',
          background: colors.warning + '10', borderRadius: radii.md,
          border: `1px solid ${colors.warning}30`,
        }}>
          {col.note}
        </div>
      )}

      {/* Progress bar */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
        {col.data.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: i <= step ? color : colors.borderSubtle,
            transition: 'all 0.3s',
          }} />
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button onClick={run} disabled={running} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${running ? colors.textDim : color}`,
          background: running ? colors.bgInput : color + '20',
          color: running ? colors.textDim : color,
          cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {running ? 'Iterating...' : '\u25B6 Run Range Loop'}
        </button>
        <button onClick={reset} style={{
          padding: '8px 14px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, cursor: 'pointer', fontFamily: 'inherit',
        }}>Reset</button>
      </div>

      {/* Manual step buttons */}
      {!running && (
        <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
          {col.data.map((_, i) => (
            <button key={i} onClick={() => {
              setStep(i);
              setOutput(col.data.slice(0, i + 1).map(d => `${d.key}: ${d.value}`));
            }} style={{
              flex: 1, padding: '6px', borderRadius: radii.sm,
              border: `1px solid ${i === step ? color : colors.borderSubtle}`,
              background: i === step ? color + '20' : colors.bgInput,
              color: i === step ? color : colors.textDim,
              fontSize: '9px', cursor: 'pointer', fontFamily: 'inherit',
            }}>
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Insight */}
      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} <span style={{ color }}>range</span> is Go's universal iterator for built-in types.
        It always gives you <span style={{ color }}>index + value</span> for slices/strings
        and <span style={{ color }}>key + value</span> for maps. Use <span style={{ color }}>_</span> to discard either.
      </div>
    </div>
  );
}
