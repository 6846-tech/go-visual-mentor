/**
 * SwitchViz — Interactive switch statement visualization.
 *
 * Visual metaphor: A mail sorting machine. Input enters at the top
 * and gets routed to the matching case slot via animation.
 *
 * Features:
 *   - Three switch forms: value, expressionless (time-based), type switch
 *   - Animated routing from input to matching case
 *   - Auto-break highlight (Go vs C comparison)
 *   - Fallthrough toggle to show explicit fallthrough behavior
 */

import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MODES = [
  { key: 'value', label: 'Value Switch' },
  { key: 'expressionless', label: 'Expressionless' },
  { key: 'type', label: 'Type Switch' },
];

// Value switch data
const VALUE_CASES = [
  { match: 1, label: 'case 1:', body: 'fmt.Println("one")' },
  { match: 2, label: 'case 2:', body: 'fmt.Println("two")' },
  { match: 3, label: 'case 3:', body: 'fmt.Println("three")' },
  { match: null, label: 'default:', body: 'fmt.Println("other")' },
];

// Expressionless switch simulates time-of-day routing
const EXPR_CASES = [
  { check: (h) => h < 12, label: 'case hour < 12:', body: '"Good morning"', tag: 'AM' },
  { check: (h) => h < 17, label: 'case hour < 17:', body: '"Good afternoon"', tag: 'PM' },
  { check: () => true, label: 'default:', body: '"Good evening"', tag: 'EVE' },
];

// Type switch data
const TYPE_CASES = [
  { type: 'bool', label: 'case bool:', body: '"Boolean!"', example: 'true' },
  { type: 'int', label: 'case int:', body: '"Integer!"', example: '42' },
  { type: 'string', label: 'case string:', body: '"String!"', example: '"hello"' },
  { type: null, label: 'default:', body: '"Unknown type"', example: '[]int{}' },
];

export default function SwitchViz({ color }) {
  const [mode, setMode] = useState('value');
  const [fallthrough, setFallthrough] = useState(false);
  const [animStep, setAnimStep] = useState(-1); // -1=idle, 0=enter, 1=scanning, 2=matched, 3=execute, 4=fall(optional)
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  // Inputs per mode
  const [valueInput, setValueInput] = useState(2);
  const [hourInput, setHourInput] = useState(14);
  const [typeInput, setTypeInput] = useState('int');

  useEffect(() => () => clearInterval(timerRef.current), []);

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setAnimStep(-1);
  };

  const runAnimation = () => {
    reset();
    setRunning(true);
    let s = -1;
    const maxStep = fallthrough ? 4 : 3;
    timerRef.current = setInterval(() => {
      s++;
      if (s > maxStep) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setAnimStep(s);
    }, 600);
  };

  // Determine which case matches
  const getMatchIndex = () => {
    if (mode === 'value') {
      const idx = VALUE_CASES.findIndex(c => c.match === valueInput);
      return idx >= 0 ? idx : VALUE_CASES.length - 1; // default
    }
    if (mode === 'expressionless') {
      return EXPR_CASES.findIndex(c => c.check(hourInput));
    }
    if (mode === 'type') {
      const idx = TYPE_CASES.findIndex(c => c.type === typeInput);
      return idx >= 0 ? idx : TYPE_CASES.length - 1;
    }
    return 0;
  };

  const matchIdx = getMatchIndex();

  return (
    <div>
      {/* Mode tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        {MODES.map(m => (
          <button
            key={m.key}
            onClick={() => { setMode(m.key); reset(); }}
            style={{
              flex: 1, padding: '8px', borderRadius: radii.lg,
              border: `1px solid ${mode === m.key ? color : colors.borderSubtle}`,
              background: mode === m.key ? color + '20' : colors.bgInput,
              color: mode === m.key ? color : colors.textMuted,
              fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Input selectors */}
      {mode === 'value' && renderValueInputs(valueInput, setValueInput, color, reset)}
      {mode === 'expressionless' && renderHourInputs(hourInput, setHourInput, color, reset)}
      {mode === 'type' && renderTypeInputs(typeInput, setTypeInput, color, reset)}

      {/* Mail sorting machine visualization */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.xl, padding: '16px',
        marginBottom: '12px', position: 'relative',
      }}>
        {/* Input funnel */}
        <div style={{
          textAlign: 'center', marginBottom: '12px',
          transition: 'all 0.3s',
        }}>
          <div style={{ fontSize: '10px', color: colors.textDim, marginBottom: '4px' }}>
            {mode === 'value' && 'switch i {'}
            {mode === 'expressionless' && 'switch {'}
            {mode === 'type' && 'switch v := i.(type) {'}
          </div>
          <div style={{
            display: 'inline-block', padding: '6px 20px', borderRadius: '20px',
            background: animStep >= 0 ? color + '25' : '#1a1f2b',
            border: `2px solid ${animStep >= 0 ? color : colors.borderSubtle}`,
            fontFamily: fonts.mono, fontSize: '15px', fontWeight: 700,
            color: animStep >= 0 ? color : colors.textDim,
            transition: 'all 0.4s',
          }}>
            {mode === 'value' && `i = ${valueInput}`}
            {mode === 'expressionless' && `hour = ${hourInput}`}
            {mode === 'type' && `type: ${typeInput}`}
          </div>
        </div>

        {/* Sorting chutes (cases) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {getCasesForMode(mode).map((c, idx) => {
            const isMatch = idx === matchIdx;
            const isFallTarget = fallthrough && idx === matchIdx + 1 && idx < getCasesForMode(mode).length;
            const isScanning = animStep === 1 && idx <= matchIdx;
            const isMatched = animStep >= 2 && isMatch;
            const isExecuting = animStep >= 3 && isMatch;
            const isFalling = animStep >= 4 && isFallTarget;

            // Scanning highlight color
            let bgColor = '#1a1f2b';
            let borderColor = colors.borderSubtle;
            let textColor = colors.textDim;

            if (isScanning && !isMatch) {
              bgColor = colors.warning + '08';
              borderColor = colors.warning + '40';
              textColor = colors.textMuted;
            }
            if (isMatched) {
              bgColor = colors.success + '15';
              borderColor = colors.success;
              textColor = colors.success;
            }
            if (isExecuting) {
              bgColor = colors.success + '20';
            }
            if (isFalling) {
              bgColor = colors.warning + '18';
              borderColor = colors.warning;
              textColor = colors.warning;
            }

            return (
              <div key={idx} style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '8px 12px', borderRadius: radii.lg,
                background: bgColor,
                border: `1.5px solid ${borderColor}`,
                transition: 'all 0.35s',
              }}>
                {/* Route indicator */}
                <div style={{
                  width: '24px', height: '24px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '12px', flexShrink: 0,
                  background: isExecuting ? colors.success + '30' : isFalling ? colors.warning + '30' : '#1a1f2b',
                  border: `1px solid ${isExecuting ? colors.success : isFalling ? colors.warning : colors.borderSubtle}`,
                  color: isExecuting ? colors.success : isFalling ? colors.warning : colors.textGhost,
                  transition: 'all 0.3s',
                }}>
                  {isExecuting ? '\u2713' : isFalling ? '\u2193' : isScanning && !isMatch ? '\u00B7' : '\u00B7'}
                </div>

                {/* Case label */}
                <div style={{
                  fontFamily: fonts.mono, fontSize: '12px',
                  color: textColor, fontWeight: isMatched ? 600 : 400,
                  transition: 'all 0.3s', minWidth: '110px',
                }}>
                  {c.label}
                </div>

                {/* Case body */}
                <div style={{
                  fontFamily: fonts.mono, fontSize: '11px',
                  color: isExecuting || isFalling ? colors.textSecondary : colors.textGhost,
                  transition: 'all 0.3s',
                }}>
                  {c.body}
                </div>

                {/* Auto-break indicator */}
                {isExecuting && !fallthrough && (
                  <div style={{
                    marginLeft: 'auto', fontSize: '9px',
                    color: colors.success, background: colors.success + '15',
                    padding: '2px 6px', borderRadius: radii.sm,
                    whiteSpace: 'nowrap',
                  }}>
                    auto break
                  </div>
                )}
                {isFalling && (
                  <div style={{
                    marginLeft: 'auto', fontSize: '9px',
                    color: colors.warning, background: colors.warning + '15',
                    padding: '2px 6px', borderRadius: radii.sm,
                    whiteSpace: 'nowrap',
                  }}>
                    fallthrough
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Closing brace */}
        <div style={{
          textAlign: 'center', marginTop: '8px',
          fontSize: '10px', color: colors.textDim,
        }}>
          {'}'}
        </div>
      </div>

      {/* Fallthrough toggle + Go vs C note */}
      <div style={{
        display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'stretch',
      }}>
        <button
          onClick={() => { setFallthrough(f => !f); reset(); }}
          style={{
            flex: 1, padding: '8px 12px', borderRadius: radii.lg,
            border: `1px solid ${fallthrough ? colors.warning : colors.borderSubtle}`,
            background: fallthrough ? colors.warning + '15' : colors.bgInput,
            color: fallthrough ? colors.warning : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
            textAlign: 'left',
          }}
        >
          {fallthrough ? '\u2713 fallthrough ON' : 'Toggle fallthrough'}
        </button>
        <div style={{
          flex: 1, padding: '8px 12px', borderRadius: radii.lg,
          background: '#0a0a15', fontSize: '10px', color: colors.textMuted,
          display: 'flex', alignItems: 'center',
          lineHeight: '1.4',
        }}>
          {fallthrough
            ? 'Go: must explicitly say "fallthrough" to continue to next case'
            : 'Go auto-breaks after each case. C/Java fall through by default.'
          }
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={runAnimation}
          disabled={running}
          style={{
            flex: 1, padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${color}`,
            background: running ? colors.borderSubtle : color + '20',
            color: running ? colors.textDim : color,
            fontSize: '12px', cursor: running ? 'default' : 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {running ? 'Sorting...' : '\u25B6 Sort Mail'}
        </button>
        <button
          onClick={reset}
          style={{
            padding: '8px 16px', borderRadius: radii.lg,
            border: `1px solid ${colors.borderSubtle}`,
            background: colors.bgInput, color: colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          Reset
        </button>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '12px', fontSize: '11px', color: colors.textMuted,
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
        borderLeft: `3px solid ${color}`,
      }}>
        Go's switch is cleaner than C/Java: no automatic fall-through, no break needed,
        and the expressionless form replaces long if/else-if chains.
        Type switches let you branch on an interface's concrete type.
      </div>
    </div>
  );
}

// ---- Helpers ----

function getCasesForMode(mode) {
  if (mode === 'value') return VALUE_CASES;
  if (mode === 'expressionless') return EXPR_CASES;
  if (mode === 'type') return TYPE_CASES;
  return VALUE_CASES;
}

function renderValueInputs(value, setValue, color, reset) {
  const options = [1, 2, 3, 7];
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px' }}>
        Select a value for the switch:
      </div>
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {options.map(v => (
          <button
            key={v}
            onClick={() => { setValue(v); reset(); }}
            style={{
              padding: '8px 16px', borderRadius: radii.lg,
              border: `2px solid ${value === v ? color : colors.borderSubtle}`,
              background: value === v ? color + '15' : colors.bgInput,
              color: value === v ? color : colors.textMuted,
              fontFamily: fonts.mono, fontSize: '15px', cursor: 'pointer',
              fontWeight: 600, transition: 'all 0.2s',
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div style={{ fontSize: '10px', color: colors.textDim, textAlign: 'center', marginTop: '4px' }}>
        7 will hit the default case
      </div>
    </div>
  );
}

function renderHourInputs(hour, setHour, color, reset) {
  const options = [8, 14, 20];
  const labels = { 8: '8 AM', 14: '2 PM', 20: '8 PM' };
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px' }}>
        Select time of day (24h):
      </div>
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {options.map(v => (
          <button
            key={v}
            onClick={() => { setHour(v); reset(); }}
            style={{
              padding: '8px 16px', borderRadius: radii.lg,
              border: `2px solid ${hour === v ? color : colors.borderSubtle}`,
              background: hour === v ? color + '15' : colors.bgInput,
              color: hour === v ? color : colors.textMuted,
              fontFamily: fonts.mono, fontSize: '13px', cursor: 'pointer',
              fontWeight: 600, transition: 'all 0.2s',
            }}
          >
            {labels[v]}
          </button>
        ))}
      </div>
    </div>
  );
}

function renderTypeInputs(type, setType, color, reset) {
  const options = [
    { key: 'bool', label: 'bool' },
    { key: 'int', label: 'int' },
    { key: 'string', label: 'string' },
    { key: null, label: 'other' },
  ];
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px' }}>
        Select the type to switch on:
      </div>
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {options.map(v => (
          <button
            key={v.key || 'default'}
            onClick={() => { setType(v.key); reset(); }}
            style={{
              padding: '8px 16px', borderRadius: radii.lg,
              border: `2px solid ${type === v.key ? color : colors.borderSubtle}`,
              background: type === v.key ? color + '15' : colors.bgInput,
              color: type === v.key ? color : colors.textMuted,
              fontFamily: fonts.mono, fontSize: '13px', cursor: 'pointer',
              fontWeight: 600, transition: 'all 0.2s',
            }}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}
