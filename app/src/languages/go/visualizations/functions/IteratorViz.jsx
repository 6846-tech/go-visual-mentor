/**
 * IteratorViz -- Animated simulation of Go 1.23+ range over iterators.
 * Analogy: Custom conveyor belt -- define how items are produced, consumers use range.
 * Shows push iterator with yield returning true/false.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;

const listItems = [10, 20, 30, 40, 50];

const phases = [
  { label: 'range calls All()', desc: 'The range keyword calls the iterator function returned by All().', yieldState: null, currentIdx: -1, conveyor: [], breakAt: false },
  { label: 'yield(10)', desc: 'Iterator calls yield with first element. yield returns true = keep going.', yieldState: true, currentIdx: 0, conveyor: [10], breakAt: false },
  { label: 'yield(20)', desc: 'Iterator calls yield with second element. yield returns true.', yieldState: true, currentIdx: 1, conveyor: [10, 20], breakAt: false },
  { label: 'yield(30)', desc: 'Iterator calls yield with third element. yield returns true.', yieldState: true, currentIdx: 2, conveyor: [10, 20, 30], breakAt: false },
  { label: 'yield(40)', desc: 'Iterator calls yield with fourth element. yield returns true.', yieldState: true, currentIdx: 3, conveyor: [10, 20, 30, 40], breakAt: false },
  { label: 'yield(50)', desc: 'Iterator calls yield with last element. yield returns true.', yieldState: true, currentIdx: 4, conveyor: [10, 20, 30, 40, 50], breakAt: false },
  { label: 'Done', desc: 'No more elements. Iterator function returns. Range loop ends.', yieldState: null, currentIdx: -1, conveyor: [10, 20, 30, 40, 50], breakAt: false },
];

const breakPhases = [
  { label: 'range calls All()', desc: 'The range keyword calls the iterator function returned by All().', yieldState: null, currentIdx: -1, conveyor: [], breakAt: false },
  { label: 'yield(10)', desc: 'yield returns true -- consumer wants more values.', yieldState: true, currentIdx: 0, conveyor: [10], breakAt: false },
  { label: 'yield(20)', desc: 'yield returns true -- consumer wants more values.', yieldState: true, currentIdx: 1, conveyor: [10, 20], breakAt: false },
  { label: 'yield(30) -- BREAK', desc: 'Consumer uses break! yield returns false, telling iterator to stop.', yieldState: false, currentIdx: 2, conveyor: [10, 20, 30], breakAt: true },
  { label: 'Iterator stops', desc: 'yield returned false, so the iterator exits early. Items 40, 50 are never visited.', yieldState: null, currentIdx: -1, conveyor: [10, 20, 30], breakAt: true },
];

export default function IteratorViz({ color }) {
  const [mode, setMode] = useState('full'); // 'full' or 'break'
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const timeline = mode === 'full' ? phases : breakPhases;
  const current = timeline[step];

  const run = () => {
    if (running) return;
    setRunning(true);
    setStep(0);
    let s = 0;
    timerRef.current = setInterval(() => {
      s++;
      if (s >= timeline.length) {
        clearInterval(timerRef.current);
        setRunning(false);
        return;
      }
      setStep(s);
    }, 900);
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setRunning(false);
    setStep(0);
  };

  const switchMode = (m) => {
    reset();
    setMode(m);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      {/* Mode selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {[
          { key: 'full', label: 'Full Iteration' },
          { key: 'break', label: 'Break Early' },
        ].map(m => (
          <button key={m.key} onClick={() => switchMode(m.key)} style={{
            flex: 1, padding: '8px', borderRadius: radii.lg, fontSize: '12px',
            border: `2px solid ${mode === m.key ? color : colors.borderSubtle}`,
            background: mode === m.key ? color + '15' : colors.bgInput,
            color: mode === m.key ? color : colors.textDim,
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Type signature */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: MONO, fontSize: '11px', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`, lineHeight: '1.6',
      }}>
        <div style={{ color: colors.textDim }}>// List type with push iterator</div>
        <div>
          <span style={{ color }}>func</span>
          <span style={{ color: colors.textSecondary }}> (lst *List[T]) </span>
          <span style={{ color: colors.textPrimary }}>All</span>
          <span style={{ color: colors.textDim }}>() </span>
          <span style={{ color: colors.info }}>iter.Seq[T]</span>
        </div>
        <div style={{ color: colors.textDim, marginTop: '4px' }}>
          // Returns: func(yield func(T) bool)
        </div>
      </div>

      {/* Conveyor belt visual */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        {/* Header */}
        <div style={{
          background: color + '18', padding: '8px 14px',
          borderBottom: `1px solid ${color}40`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontFamily: MONO, fontSize: '12px', color, fontWeight: 600 }}>
            {current.label}
          </span>
          {current.yieldState !== null && (
            <span style={{
              fontSize: '10px', fontFamily: MONO, fontWeight: 600,
              padding: '2px 8px', borderRadius: radii.sm,
              background: current.yieldState ? colors.success + '20' : colors.error + '20',
              color: current.yieldState ? colors.success : colors.error,
              border: `1px solid ${current.yieldState ? colors.success : colors.error}40`,
            }}>
              yield {'\u2192'} {current.yieldState ? 'true' : 'false'}
            </span>
          )}
        </div>

        {/* List items as conveyor */}
        <div style={{ padding: '12px', display: 'flex', gap: '6px', justifyContent: 'center' }}>
          {listItems.map((item, i) => {
            const isDelivered = current.conveyor.includes(item);
            const isCurrent = current.currentIdx === i;
            const isSkipped = current.breakAt && i > current.currentIdx && current.currentIdx >= 0;
            const isAfterBreak = mode === 'break' && step >= 3 && i >= 3;

            return (
              <div key={i} style={{
                width: '48px', height: '48px',
                borderRadius: radii.lg,
                border: `2px solid ${
                  isCurrent ? color
                    : isSkipped || isAfterBreak ? colors.error + '40'
                    : isDelivered ? colors.success + '60'
                    : colors.borderSubtle
                }`,
                background: isCurrent ? color + '20'
                  : isSkipped || isAfterBreak ? colors.error + '08'
                  : isDelivered ? colors.success + '10'
                  : colors.bgInput,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                fontFamily: MONO, transition: 'all 0.4s',
                transform: isCurrent ? 'scale(1.15)' : 'scale(1)',
              }}>
                <div style={{
                  fontSize: '16px', fontWeight: 700,
                  color: isCurrent ? color
                    : isSkipped || isAfterBreak ? colors.textGhost
                    : isDelivered ? colors.success
                    : colors.textDim,
                  textDecoration: isSkipped || isAfterBreak ? 'line-through' : 'none',
                }}>
                  {item}
                </div>
                <div style={{ fontSize: '8px', color: colors.textGhost }}>[{i}]</div>
              </div>
            );
          })}
        </div>

        {/* Explanation */}
        <div style={{
          padding: '10px 14px', fontSize: '11px', color: colors.textSecondary,
          borderTop: `1px solid ${colors.borderSubtle}20`,
          background: current.breakAt ? colors.error + '08' : 'transparent',
          transition: 'background 0.3s',
          lineHeight: '1.4',
        }}>
          {current.desc}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
        {timeline.map((_, i) => (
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
          {running ? 'Iterating...' : '\u25B6 Run Iterator'}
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
          {timeline.map((_, i) => (
            <button key={i} onClick={() => setStep(i)} style={{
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

      {/* Code example */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: MONO, fontSize: '10px', color: colors.textSecondary,
        marginBottom: '10px', lineHeight: '1.6', whiteSpace: 'pre',
      }}>
{`for v := range lst.All() {
    fmt.Println(v)${mode === 'break' ? `
    if v == 30 {
        break  // yield returns false
    }` : ''}
}`}
      </div>

      {/* Insight */}
      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Go 1.23 introduced <span style={{ color }}>range over function iterators</span>.
        An iterator is a function that calls <span style={{ color }}>yield(value)</span> for each element.
        When yield returns <span style={{ color: colors.success }}>true</span>, keep going.
        When yield returns <span style={{ color: colors.error }}>false</span> (consumer used break), stop immediately.
      </div>
    </div>
  );
}
