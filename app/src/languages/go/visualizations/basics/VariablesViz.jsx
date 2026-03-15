/**
 * VariablesViz — Interactive comparison of var vs := declarations,
 * with zero-value visualization and animated "box filling" metaphor.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const declarations = [
  { varStyle: 'var a string = "hello"', shortStyle: 'a := "hello"', name: 'a', type: 'string', value: '"hello"', zero: '""' },
  { varStyle: 'var b int = 42', shortStyle: 'b := 42', name: 'b', type: 'int', value: '42', zero: '0' },
  { varStyle: 'var c bool = true', shortStyle: 'c := true', name: 'c', type: 'bool', value: 'true', zero: 'false' },
  { varStyle: 'var d float64 = 3.14', shortStyle: 'd := 3.14', name: 'd', type: 'float64', value: '3.14', zero: '0' },
];

const typeColors = {
  string: '#3498DB',
  int: '#E67E22',
  bool: '#9B59B6',
  float64: '#1ABC9C',
};

export default function VariablesViz({ color }) {
  const [mode, setMode] = useState('var');
  const [showZero, setShowZero] = useState(false);
  const [filledBoxes, setFilledBoxes] = useState([]);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);

  const animate = () => {
    setFilledBoxes([]);
    setAnimating(true);
    let idx = 0;
    timerRef.current = setInterval(() => {
      if (idx >= declarations.length) {
        clearInterval(timerRef.current);
        setAnimating(false);
        return;
      }
      setFilledBoxes(prev => [...prev, idx]);
      idx++;
    }, 600);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setAnimating(false);
    setFilledBoxes([]);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const modes = [
    { k: 'var', l: 'var (explicit)' },
    { k: 'short', l: ':= (shorthand)' },
  ];

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        {modes.map(m => (
          <button key={m.k} onClick={() => { setMode(m.k); reset(); }} style={{
            flex: 1, padding: '10px', borderRadius: radii.lg,
            border: `2px solid ${mode === m.k ? color : colors.borderSubtle}`,
            background: mode === m.k ? color + '15' : colors.bgInput,
            color: mode === m.k ? color : colors.textMuted,
            fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            <div style={{ fontFamily: "'JetBrains Mono', monospace" }}>{m.k === 'var' ? 'var x T = v' : 'x := v'}</div>
            <div style={{ fontSize: '10px', fontWeight: 400, marginTop: '4px', fontFamily: "'Space Grotesk', sans-serif" }}>{m.l}</div>
          </button>
        ))}
      </div>

      {/* Zero value toggle (only for var mode) */}
      {mode === 'var' && (
        <div style={{ marginBottom: '12px' }}>
          <button onClick={() => { setShowZero(!showZero); reset(); }} style={{
            width: '100%', padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${showZero ? colors.warning + '60' : colors.borderSubtle}`,
            background: showZero ? colors.warning + '10' : colors.bgInput,
            color: showZero ? colors.warning : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            {showZero ? '\u2705 Showing zero values (no initializer)' : 'Show zero values -- what happens without initialization?'}
          </button>
        </div>
      )}

      {/* Variable boxes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
        {declarations.map((d, i) => {
          const isFilled = filledBoxes.includes(i);
          const tc = typeColors[d.type];
          const displayValue = showZero ? d.zero : d.value;
          const showValue = isFilled || filledBoxes.length === 0;

          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: colors.bgInput, borderRadius: radii.lg, padding: '10px 14px',
              border: `1px solid ${isFilled ? tc + '60' : colors.borderSubtle}`,
              transition: 'all 0.4s ease',
            }}>
              {/* Variable name */}
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: '14px',
                fontWeight: 700, color: tc, minWidth: '16px',
              }}>
                {d.name}
              </div>

              {/* Type badge */}
              <div style={{
                fontSize: '9px', padding: '2px 8px', borderRadius: '10px',
                background: tc + '20', color: tc, border: `1px solid ${tc}40`,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                {d.type}
              </div>

              {/* Arrow */}
              <div style={{ color: colors.textGhost, fontSize: '14px' }}>=</div>

              {/* Value box */}
              <div style={{
                flex: 1, fontFamily: "'JetBrains Mono', monospace", fontSize: '14px',
                padding: '6px 10px', borderRadius: radii.sm,
                background: isFilled ? tc + '15' : '#0a0a15',
                color: showValue ? (showZero && mode === 'var' ? colors.warning : tc) : colors.textGhost,
                border: `1px dashed ${isFilled ? tc + '60' : colors.borderSubtle}`,
                transition: 'all 0.4s ease',
                textAlign: 'center',
              }}>
                {showValue ? displayValue : '...'}
              </div>

              {/* Zero value indicator */}
              {showZero && mode === 'var' && (
                <div style={{ fontSize: '9px', color: colors.warning, whiteSpace: 'nowrap' }}>
                  zero
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Code preview */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: "'JetBrains Mono', monospace", fontSize: '11px',
        marginBottom: '12px', lineHeight: '1.6',
      }}>
        {declarations.map((d, i) => {
          const isFilled = filledBoxes.includes(i);
          const tc = typeColors[d.type];
          let code;
          if (mode === 'var') {
            code = showZero ? `var ${d.name} ${d.type}` : d.varStyle;
          } else {
            code = d.shortStyle;
          }
          return (
            <div key={i} style={{
              color: isFilled ? tc : colors.textDim,
              transition: 'color 0.3s',
            }}>
              {code}
            </div>
          );
        })}
      </div>

      {/* Animate button */}
      <div style={{ display: 'flex', gap: '6px' }}>
        <button onClick={animate} disabled={animating} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg,
          border: `1px solid ${color}`,
          background: animating ? colors.borderSubtle : color + '20',
          color: animating ? colors.textDim : color,
          fontSize: '12px', cursor: animating ? 'default' : 'pointer',
          fontFamily: 'inherit',
        }}>
          {animating ? 'Declaring...' : '\u25B6 Declare Variables'}
        </button>
        <button onClick={reset} style={{
          padding: '8px 14px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      <div style={{ marginTop: '12px', fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} <span style={{ color }}>:=</span> can only be used inside functions.{' '}
        <span style={{ color }}>var</span> works everywhere and gives you{' '}
        <span style={{ color: colors.warning }}>zero values</span> when you skip the initializer:{' '}
        0 for numbers, {'"" for strings, false for booleans.'}
      </div>
    </div>
  );
}
