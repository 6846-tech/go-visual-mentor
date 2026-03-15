/**
 * MultiReturnViz -- Flow animation of Go multiple return values.
 * Analogy: Package AND receipt -- function returns result + error.
 * Shows vals(), divide() with error, and blank identifier _.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;

const scenarios = [
  {
    id: 'vals',
    label: 'vals()',
    signature: 'func vals() (int, int)',
    desc: 'Returns two integers -- no error handling needed.',
    a: null, b: null,
    results: [
      { value: '3', type: 'int', label: 'first', color: colors.info },
      { value: '7', type: 'int', label: 'second', color: colors.warning },
    ],
    code: 'a, b := vals()\nfmt.Println(a) // 3\nfmt.Println(b) // 7',
    isError: false,
  },
  {
    id: 'divide-ok',
    label: 'divide(10, 3)',
    signature: 'func divide(a, b float64) (float64, error)',
    desc: 'Returns result + nil error -- the Go error idiom.',
    a: 10, b: 3,
    results: [
      { value: '3.33', type: 'float64', label: 'result', color: colors.success },
      { value: 'nil', type: 'error', label: 'err', color: colors.textDim },
    ],
    code: 'val, err := divide(10, 3)\nif err != nil {\n    log.Fatal(err)\n}\nfmt.Println(val) // 3.33',
    isError: false,
  },
  {
    id: 'divide-err',
    label: 'divide(10, 0)',
    signature: 'func divide(a, b float64) (float64, error)',
    desc: 'Division by zero -- returns zero value + error.',
    a: 10, b: 0,
    results: [
      { value: '0', type: 'float64', label: 'result', color: colors.textDim },
      { value: 'division by zero', type: 'error', label: 'err', color: colors.error },
    ],
    code: 'val, err := divide(10, 0)\nif err != nil {\n    log.Fatal(err) // exits!\n}',
    isError: true,
  },
  {
    id: 'blank',
    label: 'Blank identifier _',
    signature: '_, b := vals()',
    desc: 'Use _ to discard a return value you don\'t need.',
    a: null, b: null,
    results: [
      { value: '3', type: 'int', label: '_  (discarded)', color: colors.textGhost },
      { value: '7', type: 'int', label: 'b', color: colors.warning },
    ],
    code: '_, b := vals()\nfmt.Println(b) // 7\n// first value is discarded',
    isError: false,
  },
];

export default function MultiReturnViz({ color }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [animPhase, setAnimPhase] = useState(0); // 0=idle, 1=enter-func, 2=processing, 3=result1, 4=result2, 5=done
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const scenario = scenarios[activeIdx];

  const animate = () => {
    if (running) return;
    setRunning(true);
    setAnimPhase(1);
    let phase = 1;
    timerRef.current = setInterval(() => {
      phase++;
      if (phase > 5) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setAnimPhase(phase);
    }, 600);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setAnimPhase(0);
  };

  const switchScenario = (idx) => {
    reset();
    setActiveIdx(idx);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const r1 = scenario.results[0];
  const r2 = scenario.results[1];
  const isBlank = scenario.id === 'blank';

  return (
    <div>
      {/* Scenario tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {scenarios.map((s, i) => (
          <button key={i} onClick={() => switchScenario(i)} style={{
            flex: 1, padding: '6px 4px', borderRadius: radii.md, fontSize: '10px',
            border: `1px solid ${i === activeIdx ? color : colors.borderSubtle}`,
            background: i === activeIdx ? color + '20' : colors.bgInput,
            color: i === activeIdx ? color : colors.textDim,
            cursor: 'pointer', fontFamily: MONO, minWidth: '70px',
          }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Signature */}
      <div style={{
        fontFamily: MONO, fontSize: '12px', color: colors.textSecondary,
        marginBottom: '4px',
      }}>
        {scenario.signature}
      </div>
      <div style={{ fontSize: '11px', color: colors.textDim, marginBottom: '12px' }}>
        {scenario.desc}
      </div>

      {/* Animation box */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        {/* Function box */}
        <div style={{
          background: animPhase >= 1 && animPhase <= 4 ? color + '18' : color + '08',
          padding: '10px 14px', textAlign: 'center',
          borderBottom: `1px solid ${color}40`,
          transition: 'background 0.3s',
        }}>
          <div style={{ fontFamily: MONO, fontSize: '13px', color, fontWeight: 600 }}>
            {animPhase >= 2 ? 'Processing...' : scenario.label}
          </div>
          {animPhase >= 2 && animPhase < 5 && (
            <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px' }}>
              {scenario.isError ? 'Error detected!' : 'Computing return values...'}
            </div>
          )}
        </div>

        {/* Output slots */}
        <div style={{ display: 'flex', gap: '0px' }}>
          {/* Result 1 */}
          <div style={{
            flex: 1, padding: '14px', textAlign: 'center',
            borderRight: `1px solid ${colors.borderSubtle}`,
            background: animPhase >= 3 ? (isBlank ? colors.textGhost + '08' : r1.color + '10') : 'transparent',
            transition: 'all 0.4s',
            opacity: animPhase >= 3 ? 1 : 0.3,
          }}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {r1.label}
            </div>
            <div style={{
              fontFamily: MONO, fontSize: '22px', fontWeight: 700,
              color: animPhase >= 3 ? r1.color : colors.textGhost,
              transition: 'all 0.3s',
              transform: animPhase >= 3 ? 'scale(1)' : 'scale(0.5)',
              textDecoration: isBlank && animPhase >= 3 ? 'line-through' : 'none',
            }}>
              {animPhase >= 3 ? r1.value : '?'}
            </div>
            <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px' }}>
              {r1.type}
            </div>
          </div>

          {/* Result 2 */}
          <div style={{
            flex: 1, padding: '14px', textAlign: 'center',
            background: animPhase >= 4 ? r2.color + '10' : 'transparent',
            transition: 'all 0.4s',
            opacity: animPhase >= 4 ? 1 : 0.3,
          }}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {r2.label}
            </div>
            <div style={{
              fontFamily: MONO, fontSize: '22px', fontWeight: 700,
              color: animPhase >= 4 ? r2.color : colors.textGhost,
              transition: 'all 0.3s',
              transform: animPhase >= 4 ? 'scale(1)' : 'scale(0.5)',
            }}>
              {animPhase >= 4 ? r2.value : '?'}
            </div>
            <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px' }}>
              {r2.type}
            </div>
          </div>
        </div>

        {/* Status bar */}
        {animPhase === 5 && (
          <div style={{
            padding: '8px 14px', textAlign: 'center', fontSize: '11px',
            background: scenario.isError ? colors.error + '15' : colors.success + '15',
            color: scenario.isError ? colors.error : colors.success,
            borderTop: `1px solid ${scenario.isError ? colors.error : colors.success}30`,
          }}>
            {scenario.isError
              ? 'err != nil -- handle error before using result!'
              : isBlank
                ? 'First value discarded with _ (blank identifier)'
                : 'Both values received successfully'
            }
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button onClick={animate} disabled={running} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${running ? colors.textDim : color}`,
          background: running ? colors.bgInput : color + '20',
          color: running ? colors.textDim : color,
          cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {running ? 'Returning...' : '\u25B6 Call Function'}
        </button>
        <button onClick={reset} style={{
          padding: '8px 14px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, cursor: 'pointer', fontFamily: 'inherit',
        }}>Reset</button>
      </div>

      {/* Code preview */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        marginBottom: '10px', lineHeight: '1.6', whiteSpace: 'pre',
      }}>
        {scenario.code}
      </div>

      {/* Insight */}
      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Go functions can return <span style={{ color }}>multiple values</span> -- most commonly a result + error.
        Always check <span style={{ color }}>err != nil</span> before using the result.
        Use <span style={{ color }}>_</span> to discard values you do not need.
      </div>
    </div>
  );
}
