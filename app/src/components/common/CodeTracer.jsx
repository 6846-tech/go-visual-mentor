/**
 * CodeTracer — Interactive step-through execution tracer for Go code.
 *
 * Displays Go code with line-by-line highlighting, step explanations,
 * simulated stdout output, and Run/Reset controls.
 *
 * Props:
 *   steps: Array<{ id: string, label: string, desc: string, icon: string, output: string|null }>
 *   codeLines: Array<{ text: string, stepIdx: number }>  (-1 = no step mapping)
 *   color: string — accent color
 *   filename: string — displayed filename (optional)
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii } from '../../styles/tokens';

export default function CodeTracer({ steps, codeLines, color, filename = 'main.go' }) {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const getStepDelay = (stepIndex) => {
    if (stepIndex < 0 || stepIndex >= steps.length) return 3000;
    const descLength = (steps[stepIndex].desc || '').length;
    if (descLength <= 60) return 3000;
    if (descLength <= 100) return 4000;
    if (descLength <= 140) return 5000;
    return 6000;
  };

  const run = () => {
    setStep(-1);
    setRunning(true);
    let s = -1;
    const advance = () => {
      s++;
      if (s >= steps.length) {
        setRunning(false);
        return;
      }
      setStep(s);
      timerRef.current = setTimeout(advance, getStepDelay(s));
    };
    timerRef.current = setTimeout(advance, 1000);
  };

  const reset = () => {
    clearTimeout(timerRef.current);
    setRunning(false);
    setStep(-1);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const current = step >= 0 ? steps[step] : null;

  // Build cumulative stdout output
  const outputLines = [];
  if (step >= 0) {
    for (let i = 0; i <= step; i++) {
      if (steps[i].output != null) {
        outputLines.push(steps[i].output);
      }
    }
  }
  const hasOutput = outputLines.length > 0;

  return (
    <div>
      {/* Filename chrome */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.error }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.warning }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.success }} />
        <span style={{ color: colors.textFaint, fontSize: '10px', marginLeft: '6px' }}>{filename}</span>
      </div>

      {/* Code block with line highlighting */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.xl, padding: '14px 16px',
        fontFamily: "'JetBrains Mono', monospace", fontSize: '12px',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
        overflowX: 'auto',
      }}>
        {codeLines.map((line, i) => {
          const isActive = step >= 0 && line.stepIdx === step;
          const isPast = step >= 0 && line.stepIdx >= 0 && line.stepIdx < step;
          return (
            <div key={i} style={{
              padding: '2px 8px', borderRadius: radii.sm,
              background: isActive ? color + '20' : 'transparent',
              borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
              color: isActive ? color : isPast ? colors.success : line.text ? colors.textSecondary : 'transparent',
              transition: 'all 0.3s ease',
              minHeight: line.text ? 'auto' : '14px',
              whiteSpace: 'pre',
            }}>
              {line.text || '\u00A0'}
            </div>
          );
        })}
      </div>

      {/* Current step explanation */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '12px',
        marginBottom: '12px', minHeight: '52px',
        border: `1px solid ${step >= 0 ? color + '40' : colors.borderSubtle}`,
        transition: 'border-color 0.3s',
      }}>
        {current ? (
          <div>
            <div style={{ fontSize: '12px', color, fontWeight: 600, marginBottom: '4px' }}>
              {current.icon}{' '}{current.label}
            </div>
            <div style={{ fontSize: '11px', color: '#ccc', lineHeight: '1.4' }}>
              {current.desc}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '11px', color: colors.textMuted, textAlign: 'center', paddingTop: '6px' }}>
            Press Run to trace the execution flow of a Go program
          </div>
        )}
      </div>

      {/* Output terminal */}
      <div style={{
        background: '#050508', borderRadius: radii.lg, padding: '10px 14px',
        marginBottom: '12px', fontFamily: "'JetBrains Mono', monospace",
        fontSize: '12px', border: `1px solid ${colors.borderSubtle}`,
        minHeight: '36px',
      }}>
        <div style={{ fontSize: '9px', color: colors.textGhost, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          stdout
        </div>
        {hasOutput ? (
          outputLines.map((line, i) => (
            <div key={i} style={{ color: colors.success, transition: 'color 0.3s' }}>
              {'$ '}{line}
            </div>
          ))
        ) : (
          <div style={{ color: colors.textGhost, transition: 'color 0.3s' }}>
            $ _
          </div>
        )}
      </div>

      {/* Step indicators */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
        {steps.map((s, i) => (
          <div key={i} style={{
            flex: 1, height: '4px', borderRadius: '2px',
            background: i <= step ? color : colors.borderSubtle,
            transition: 'all 0.3s',
          }} />
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px' }}>
        <button
          onClick={run}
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
          {running ? 'Running...' : '\u25B6 Run Program'}
        </button>
        <button
          onClick={reset}
          style={{
            padding: '8px 14px', borderRadius: radii.lg,
            border: `1px solid ${colors.borderSubtle}`,
            background: colors.bgInput, color: colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          Reset
        </button>
      </div>

      {/* Manual step buttons */}
      {!running && (
        <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
          {steps.map((s, i) => (
            <button key={i} onClick={() => setStep(i)} style={{
              flex: steps.length <= 10 ? 1 : '0 0 auto',
              minWidth: steps.length > 10 ? '28px' : 'auto',
              padding: '6px', borderRadius: radii.sm,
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
    </div>
  );
}
