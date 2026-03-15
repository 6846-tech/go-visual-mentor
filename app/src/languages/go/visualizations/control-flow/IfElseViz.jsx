/**
 * IfElseViz — Interactive if/else branching visualization.
 *
 * Visual metaphor: A fork in the road. A value enters at the top,
 * hits a condition checkpoint, then flows down the true or false path.
 *
 * Features:
 *   - Number input to test conditions
 *   - Step-by-step condition evaluation animation
 *   - Go's init-statement scoping highlight (if num := 9; num < 0)
 *   - No-parentheses comparison with C/Java
 */

import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const EXAMPLES = [
  {
    key: 'basic',
    label: 'Basic if/else',
    goCode: (n) => `if ${n} % 2 == 0 {\n  fmt.Println("even")\n} else {\n  fmt.Println("odd")\n}`,
    condition: (n) => n % 2 === 0,
    trueLabel: 'even',
    falseLabel: 'odd',
    condText: (n) => `${n} % 2 == 0`,
  },
  {
    key: 'init',
    label: 'Init Statement',
    goCode: () => `if num := 9; num < 0 {\n  fmt.Println("negative")\n} else if num < 10 {\n  fmt.Println("1 digit")\n} else {\n  fmt.Println("multi")\n}`,
    condition: (n) => n < 0 ? 'negative' : n < 10 ? '1 digit' : 'multi',
    trueLabel: 'negative',
    midLabel: '1 digit',
    falseLabel: 'multi',
    condText: (n) => `num := ${n}; num < 0`,
    isThreeWay: true,
  },
  {
    key: 'syntax',
    label: 'Go vs C/Java',
    goCode: () => 'Go:    if x > 5 { ... }\nC:     if (x > 5) { ... }\nJava:  if (x > 5) { ... }',
    isSyntaxCompare: true,
  },
];

export default function IfElseViz({ color }) {
  const [mode, setMode] = useState('basic');
  const [inputVal, setInputVal] = useState(7);
  const [animStep, setAnimStep] = useState(0); // 0=idle, 1=enter, 2=condition, 3=branch, 4=result
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const example = EXAMPLES.find(e => e.key === mode);

  const runAnimation = () => {
    setAnimStep(0);
    setRunning(true);
    let s = 0;
    timerRef.current = setInterval(() => {
      s++;
      if (s > 4) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setAnimStep(s);
    }, 600);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setAnimStep(0);
  };

  // --- Syntax comparison mode ---
  if (mode === 'syntax') {
    return (
      <div>
        {renderModeTabs(mode, setMode, color, reset)}
        <div style={{
          background: colors.bgInput, borderRadius: radii.xl, padding: '20px',
          fontFamily: fonts.mono, fontSize: '13px', lineHeight: '2',
        }}>
          <div style={{ marginBottom: '12px', fontSize: '11px', color: colors.textMuted }}>
            Go does NOT require parentheses around conditions:
          </div>
          {[
            { lang: 'Go', code: 'if x > 5 { ... }', highlight: true },
            { lang: 'C', code: 'if (x > 5) { ... }', highlight: false },
            { lang: 'Java', code: 'if (x > 5) { ... }', highlight: false },
          ].map((row) => (
            <div key={row.lang} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px 12px', marginBottom: '4px', borderRadius: radii.lg,
              background: row.highlight ? color + '12' : 'transparent',
              border: `1px solid ${row.highlight ? color + '40' : 'transparent'}`,
            }}>
              <span style={{
                color: row.highlight ? color : colors.textMuted,
                fontWeight: 600, minWidth: '40px',
              }}>
                {row.lang}
              </span>
              <span style={{ color: row.highlight ? colors.textPrimary : colors.textDim }}>
                {row.code}
              </span>
              {row.highlight && (
                <span style={{
                  marginLeft: 'auto', fontSize: '10px', color: colors.success,
                  background: colors.success + '15', padding: '2px 8px',
                  borderRadius: radii.sm,
                }}>
                  No parens
                </span>
              )}
              {!row.highlight && (
                <span style={{
                  marginLeft: 'auto', fontSize: '10px', color: colors.textDim,
                }}>
                  {'( ) required'}
                </span>
              )}
            </div>
          ))}
          <div style={{
            marginTop: '16px', fontSize: '11px', color: colors.textMuted,
            background: '#0a0a15', padding: '10px', borderRadius: radii.lg,
          }}>
            Go also requires braces {'{ }'} even for single-line bodies. No dangling-else bugs.
          </div>
        </div>
        {renderInsight(color)}
      </div>
    );
  }

  // --- Init statement mode ---
  if (mode === 'init') {
    const result = example.condition(inputVal);
    const isNeg = inputVal < 0;
    const isSingle = !isNeg && inputVal < 10;
    const isMulti = !isNeg && inputVal >= 10;

    return (
      <div>
        {renderModeTabs(mode, setMode, color, reset)}
        {renderNumberInput(inputVal, setInputVal, color, reset)}

        {/* Init statement scoping highlight */}
        <div style={{
          background: colors.bgInput, borderRadius: radii.xl, padding: '16px',
          fontFamily: fonts.mono, fontSize: '12px', marginBottom: '12px',
        }}>
          <div style={{ marginBottom: '8px', fontSize: '10px', color: colors.textMuted }}>
            Init statement creates a scoped variable:
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{
              background: color + '10', border: `1px dashed ${color}40`,
              borderRadius: radii.lg, padding: '10px', marginBottom: '4px',
            }}>
              <span style={{ color: colors.textDim }}>{'if '}</span>
              <span style={{
                color: color, fontWeight: 600,
                background: color + '20', padding: '1px 4px', borderRadius: '3px',
              }}>
                {`num := ${inputVal}`}
              </span>
              <span style={{ color: colors.textDim }}>{'; '}</span>
              <span style={{ color: isNeg ? colors.success : colors.textMuted }}>
                {'num < 0'}
              </span>
              <span style={{ color: colors.textDim }}>{' {'}</span>
              <div style={{ paddingLeft: '16px', color: isNeg ? colors.success : colors.textGhost }}>
                {`fmt.Println("negative")`}
              </div>
              <span style={{ color: colors.textDim }}>{'} '}</span>
              <span style={{ color: colors.textDim }}>{'else if '}</span>
              <span style={{ color: isSingle ? colors.success : colors.textMuted }}>
                {'num < 10'}
              </span>
              <span style={{ color: colors.textDim }}>{' {'}</span>
              <div style={{ paddingLeft: '16px', color: isSingle ? colors.success : colors.textGhost }}>
                {`fmt.Println("1 digit")`}
              </div>
              <span style={{ color: colors.textDim }}>{'} else {'}</span>
              <div style={{ paddingLeft: '16px', color: isMulti ? colors.success : colors.textGhost }}>
                {`fmt.Println("multi")`}
              </div>
              <span style={{ color: colors.textDim }}>{'}'}</span>
              <div style={{
                position: 'absolute', top: '4px', right: '8px',
                fontSize: '9px', color: color, opacity: 0.7,
              }}>
                num scoped here
              </div>
            </div>
          </div>
          <div style={{
            marginTop: '8px', fontSize: '11px', color: colors.textDim,
            fontFamily: fonts.sans,
          }}>
            <span style={{ color: color }}>num</span> only exists inside this if/else chain.
            Accessing it outside causes a compile error.
          </div>
        </div>

        {/* Result */}
        <div style={{
          background: colors.success + '15', border: `1px solid ${colors.success}40`,
          borderRadius: radii.lg, padding: '12px', textAlign: 'center',
          fontFamily: fonts.mono, fontSize: '14px', color: colors.success,
        }}>
          {`num = ${inputVal} => "${result}"`}
        </div>
        {renderInsight(color)}
      </div>
    );
  }

  // --- Basic if/else mode with fork-in-the-road animation ---
  const condResult = example.condition(inputVal);
  const condStr = example.condText(inputVal);

  return (
    <div>
      {renderModeTabs(mode, setMode, color, reset)}
      {renderNumberInput(inputVal, setInputVal, color, reset)}

      {/* Fork-in-the-road visualization */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.xl, padding: '16px',
        marginBottom: '12px', position: 'relative', minHeight: '220px',
      }}>
        {/* Entry point */}
        <div style={{
          textAlign: 'center', marginBottom: '8px',
          transition: 'all 0.3s',
          opacity: animStep >= 1 ? 1 : 0.3,
        }}>
          <div style={{
            display: 'inline-block', padding: '6px 20px', borderRadius: '20px',
            background: animStep >= 1 ? color + '20' : '#1a1f2b',
            border: `2px solid ${animStep >= 1 ? color : colors.borderSubtle}`,
            fontFamily: fonts.mono, fontSize: '16px', fontWeight: 700,
            color: animStep >= 1 ? color : colors.textDim,
            transition: 'all 0.4s',
          }}>
            {inputVal}
          </div>
        </div>

        {/* Down arrow */}
        <div style={{
          textAlign: 'center', fontSize: '18px',
          color: animStep >= 1 ? color : colors.textGhost,
          transition: 'all 0.3s',
        }}>
          |
        </div>

        {/* Condition diamond */}
        <div style={{
          textAlign: 'center', marginBottom: '8px',
          transition: 'all 0.3s',
        }}>
          <div style={{
            display: 'inline-block', padding: '8px 16px', borderRadius: radii.lg,
            background: animStep >= 2 ? '#F6A62318' : '#1a1f2b',
            border: `2px solid ${animStep >= 2 ? colors.warning : colors.borderSubtle}`,
            fontFamily: fonts.mono, fontSize: '12px',
            color: animStep >= 2 ? colors.warning : colors.textDim,
            transition: 'all 0.4s',
          }}>
            {condStr}
            {animStep >= 2 && (
              <span style={{
                marginLeft: '8px', fontWeight: 700,
                color: condResult ? colors.success : colors.error,
              }}>
                {condResult ? '= true' : '= false'}
              </span>
            )}
          </div>
        </div>

        {/* Fork branches */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: '40px',
          marginTop: '4px',
        }}>
          {/* True branch */}
          <div style={{
            textAlign: 'center', flex: '0 0 auto', minWidth: '90px',
            transition: 'all 0.4s',
          }}>
            <div style={{
              fontSize: '12px', color: colors.success, marginBottom: '4px',
              opacity: animStep >= 2 ? 1 : 0.3,
              transition: 'all 0.3s',
            }}>
              true
            </div>
            <div style={{
              fontSize: '20px',
              color: animStep >= 3 && condResult ? colors.success : colors.textGhost,
              transition: 'all 0.3s',
            }}>
              |
            </div>
            <div style={{
              padding: '10px 16px', borderRadius: radii.lg,
              background: animStep >= 3 && condResult ? colors.success + '18' : '#1a1f2b',
              border: `2px solid ${animStep >= 3 && condResult ? colors.success : colors.borderSubtle}`,
              fontFamily: fonts.mono, fontSize: '12px',
              color: animStep >= 3 && condResult ? colors.success : colors.textDim,
              transition: 'all 0.4s',
              transform: animStep >= 3 && condResult ? 'scale(1.05)' : 'scale(1)',
            }}>
              {`"${example.trueLabel}"`}
            </div>
          </div>

          {/* False branch */}
          <div style={{
            textAlign: 'center', flex: '0 0 auto', minWidth: '90px',
            transition: 'all 0.4s',
          }}>
            <div style={{
              fontSize: '12px', color: colors.error, marginBottom: '4px',
              opacity: animStep >= 2 ? 1 : 0.3,
              transition: 'all 0.3s',
            }}>
              false
            </div>
            <div style={{
              fontSize: '20px',
              color: animStep >= 3 && !condResult ? colors.error : colors.textGhost,
              transition: 'all 0.3s',
            }}>
              |
            </div>
            <div style={{
              padding: '10px 16px', borderRadius: radii.lg,
              background: animStep >= 3 && !condResult ? colors.error + '18' : '#1a1f2b',
              border: `2px solid ${animStep >= 3 && !condResult ? colors.error : colors.borderSubtle}`,
              fontFamily: fonts.mono, fontSize: '12px',
              color: animStep >= 3 && !condResult ? colors.error : colors.textDim,
              transition: 'all 0.4s',
              transform: animStep >= 3 && !condResult ? 'scale(1.05)' : 'scale(1)',
            }}>
              {`"${example.falseLabel}"`}
            </div>
          </div>
        </div>

        {/* Result output */}
        {animStep >= 4 && (
          <div style={{
            textAlign: 'center', marginTop: '12px',
            fontFamily: fonts.mono, fontSize: '13px',
            color: condResult ? colors.success : colors.error,
            background: (condResult ? colors.success : colors.error) + '12',
            padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${(condResult ? colors.success : colors.error)}30`,
          }}>
            {`Output: "${condResult ? example.trueLabel : example.falseLabel}"`}
          </div>
        )}
      </div>

      {/* Code display */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted,
        marginBottom: '12px', whiteSpace: 'pre', lineHeight: '1.6',
      }}>
        {example.goCode(inputVal)}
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
          {running ? 'Evaluating...' : '\u25B6 Evaluate'}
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
      {renderInsight(color)}
    </div>
  );
}

// ---- Shared sub-components ----

function renderModeTabs(mode, setMode, color, reset) {
  return (
    <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
      {EXAMPLES.map(e => (
        <button
          key={e.key}
          onClick={() => { setMode(e.key); reset(); }}
          style={{
            flex: 1, padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${mode === e.key ? color : colors.borderSubtle}`,
            background: mode === e.key ? color + '20' : colors.bgInput,
            color: mode === e.key ? color : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          {e.label}
        </button>
      ))}
    </div>
  );
}

function renderNumberInput(inputVal, setInputVal, color, reset) {
  const presets = [-3, 0, 7, 12, 42];
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px' }}>
        Choose a value to test:
      </div>
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
        {presets.map(v => (
          <button
            key={v}
            onClick={() => { setInputVal(v); reset(); }}
            style={{
              padding: '8px 14px', borderRadius: radii.lg,
              border: `2px solid ${inputVal === v ? color : colors.borderSubtle}`,
              background: inputVal === v ? color + '15' : colors.bgInput,
              color: inputVal === v ? color : colors.textMuted,
              fontFamily: fonts.mono, fontSize: '14px', cursor: 'pointer',
              fontWeight: 600, transition: 'all 0.2s',
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

function renderInsight(color) {
  return (
    <div style={{
      marginTop: '12px', fontSize: '11px', color: colors.textMuted,
      background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
      borderLeft: `3px solid ${color}`,
    }}>
      In Go, if/else has no parentheses around conditions, braces are always required,
      and the init statement lets you scope variables to the if/else chain — keeping
      your namespace clean.
    </div>
  );
}
