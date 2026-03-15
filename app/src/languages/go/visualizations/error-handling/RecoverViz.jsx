/**
 * RecoverViz — Step-through visualization of recover() catching panics.
 *
 * Analogy: Safety net under a trapeze — catches panics, program continues.
 * Two modes: "With recover" (caught) vs "Without recover" (crash).
 */
import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const STEPS_WITH_RECOVER = [
  {
    label: 'main() calls safeDiv(10, 0)',
    code: 'func main() {\n  result, err := safeDiv(10, 0)\n}',
    stack: [
      { name: 'main()', status: 'active' },
    ],
    safetyNet: true,
    netStatus: 'ready',
    panicValue: null,
    output: [],
    phase: 'call',
    note: 'main() calls safeDiv(). The function has a deferred recover() -- our safety net is in place.',
  },
  {
    label: 'safeDiv registers deferred recover()',
    code: 'func safeDiv(a, b int) (int, error) {\n  defer func() {\n    if r := recover(); r != nil {\n      // catch panic here\n    }\n  }()\n  return a / b, nil\n}',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'safeDiv(10, 0)', status: 'active' },
    ],
    safetyNet: true,
    netStatus: 'deployed',
    panicValue: null,
    output: [],
    phase: 'setup',
    note: 'safeDiv registers a deferred anonymous function containing recover(). The safety net is deployed.',
  },
  {
    label: 'Division by zero triggers panic!',
    code: 'return 10 / 0, nil  // runtime panic!',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'safeDiv(10, 0)', status: 'panic' },
    ],
    safetyNet: true,
    netStatus: 'catching',
    panicValue: 'runtime error: integer divide by zero',
    output: [],
    phase: 'panic',
    note: 'Division by zero causes a runtime panic! The stack begins to unwind. But the deferred recover() is waiting...',
  },
  {
    label: 'Deferred func runs, recover() catches!',
    code: 'r := recover()\n// r = "runtime error: integer divide by zero"\n// r != nil --> true!',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'safeDiv(10, 0)', status: 'recovering' },
    ],
    safetyNet: true,
    netStatus: 'caught',
    panicValue: 'runtime error: integer divide by zero',
    output: ['recover() returned: "runtime error: integer divide by zero"'],
    phase: 'recover',
    note: 'The deferred function runs during unwinding. recover() catches the panic value and stops the crash!',
  },
  {
    label: 'safeDiv returns error, not crash',
    code: '// safeDiv returns (0, error) instead of crashing\nresult, err := safeDiv(10, 0)\n// result=0, err="runtime error: ..."',
    stack: [
      { name: 'main()', status: 'active' },
    ],
    safetyNet: true,
    netStatus: 'saved',
    panicValue: null,
    output: ['recover() returned: "runtime error: integer divide by zero"', 'safeDiv returned: (0, error)'],
    phase: 'resumed',
    note: 'safeDiv returns normally with an error value. main() continues execution -- NOT crashed!',
  },
  {
    label: 'main() continues normally',
    code: 'fmt.Println("after safeDiv:", result, err)\n// Program continues running!',
    stack: [
      { name: 'main()', status: 'active' },
    ],
    safetyNet: true,
    netStatus: 'saved',
    panicValue: null,
    output: ['recover() returned: "runtime error: integer divide by zero"', 'safeDiv returned: (0, error)', 'after safeDiv: 0 runtime error: ...'],
    phase: 'running',
    note: 'main() keeps running! The panic was converted into a regular error value. Program did not crash.',
  },
];

const STEPS_WITHOUT_RECOVER = [
  {
    label: 'main() calls unsafeDiv(10, 0)',
    code: 'func main() {\n  result := unsafeDiv(10, 0)\n}',
    stack: [
      { name: 'main()', status: 'active' },
    ],
    safetyNet: false,
    netStatus: 'none',
    panicValue: null,
    output: [],
    phase: 'call',
    note: 'main() calls unsafeDiv(). This function has NO deferred recover() -- no safety net!',
  },
  {
    label: 'unsafeDiv runs -- no recover!',
    code: 'func unsafeDiv(a, b int) int {\n  // no defer + recover here!\n  return a / b\n}',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'unsafeDiv(10, 0)', status: 'active' },
    ],
    safetyNet: false,
    netStatus: 'none',
    panicValue: null,
    output: [],
    phase: 'setup',
    note: 'unsafeDiv has no deferred recover(). If a panic happens, nothing will catch it.',
  },
  {
    label: 'Division by zero triggers panic!',
    code: 'return 10 / 0  // runtime panic!',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'unsafeDiv(10, 0)', status: 'panic' },
    ],
    safetyNet: false,
    netStatus: 'none',
    panicValue: 'runtime error: integer divide by zero',
    output: [],
    phase: 'panic',
    note: 'Panic! The stack unwinds but there is NO recover() to catch it. Nothing can stop the crash.',
  },
  {
    label: 'Stack unwinds through main()',
    code: '// No recover() found anywhere in the stack',
    stack: [
      { name: 'main()', status: 'panic' },
    ],
    safetyNet: false,
    netStatus: 'none',
    panicValue: 'runtime error: integer divide by zero',
    output: [],
    phase: 'unwinding',
    note: 'The panic unwinds through every frame. No function caught it. The program is about to crash.',
  },
  {
    label: 'CRASH -- program exits',
    code: 'goroutine 1 [running]:\nmain.unsafeDiv(0xa, 0x0)\n  main.go:8\nmain.main()\n  main.go:3\nexit status 2',
    stack: [],
    safetyNet: false,
    netStatus: 'none',
    panicValue: 'runtime error: integer divide by zero',
    output: ['panic: runtime error: integer divide by zero', '', '[goroutine stack trace]', '', 'exit status 2'],
    phase: 'crashed',
    note: 'Program crashes with a stack trace. Without recover(), panics are fatal.',
  },
];

const phaseColors = {
  call: '#5DC9A3',
  setup: '#5DC9A3',
  panic: '#E74C3C',
  recover: '#F6A623',
  resumed: '#5DC9A3',
  running: '#5DC9A3',
  unwinding: '#F6A623',
  crashed: '#E74C3C',
};

const statusColors = {
  active: '#5DC9A3',
  waiting: '#888',
  panic: '#E74C3C',
  recovering: '#F6A623',
  crashed: '#E74C3C',
};

export default function RecoverViz({ color }) {
  const [mode, setMode] = useState('with');
  const [step, setStep] = useState(0);

  const steps = mode === 'with' ? STEPS_WITH_RECOVER : STEPS_WITHOUT_RECOVER;
  const s = steps[Math.min(step, steps.length - 1)];
  const phaseColor = phaseColors[s.phase] || color;

  const switchMode = (newMode) => {
    setMode(newMode);
    setStep(0);
  };

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        <button onClick={() => switchMode('with')} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `2px solid ${mode === 'with' ? '#5DC9A3' : colors.borderSubtle}`,
          background: mode === 'with' ? '#5DC9A315' : colors.bgInput,
          color: mode === 'with' ? '#5DC9A3' : colors.textDim,
          fontFamily: fonts.mono, fontSize: '12px', cursor: 'pointer',
          fontWeight: mode === 'with' ? 600 : 400, transition: 'all 0.2s',
        }}>
          With recover()
        </button>
        <button onClick={() => switchMode('without')} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `2px solid ${mode === 'without' ? '#E74C3C' : colors.borderSubtle}`,
          background: mode === 'without' ? '#E74C3C15' : colors.bgInput,
          color: mode === 'without' ? '#E74C3C' : colors.textDim,
          fontFamily: fonts.mono, fontSize: '12px', cursor: 'pointer',
          fontWeight: mode === 'without' ? 600 : 400, transition: 'all 0.2s',
        }}>
          Without recover()
        </button>
      </div>

      {/* Phase + label */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px',
      }}>
        <div style={{
          padding: '3px 10px', borderRadius: radii.md,
          background: phaseColor + '20', border: `1px solid ${phaseColor}40`,
          fontSize: '10px', fontFamily: fonts.mono, color: phaseColor,
          textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600,
        }}>
          {s.phase}
        </div>
        <div style={{ fontSize: '12px', color: colors.textSecondary }}>{s.label}</div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        {/* Call stack */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Call Stack
          </div>
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
            minHeight: 90, display: 'flex', flexDirection: 'column-reverse', gap: '4px',
            border: `1px solid ${s.phase === 'panic' || s.phase === 'crashed' ? '#E74C3C40' : colors.borderSubtle + '40'}`,
          }}>
            {s.stack.length === 0 ? (
              <div style={{ color: '#E74C3C', fontSize: '11px', textAlign: 'center', fontFamily: fonts.mono }}>
                [stack destroyed]
              </div>
            ) : s.stack.map((frame, i) => (
              <div key={i} style={{
                padding: '8px 10px', borderRadius: radii.sm,
                background: (statusColors[frame.status] || '#888') + '12',
                border: `1px solid ${statusColors[frame.status] || '#888'}35`,
                fontFamily: fonts.mono, fontSize: '12px',
                color: statusColors[frame.status] || '#888',
                transition: 'all 0.3s',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span>{frame.name}</span>
                {frame.status === 'panic' && <span>!!!</span>}
                {frame.status === 'recovering' && <span style={{ fontSize: '10px' }}>recovering</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Safety net indicator */}
        <div style={{ width: 120 }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Safety Net
          </div>
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
            minHeight: 90, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${s.safetyNet ? (s.netStatus === 'caught' || s.netStatus === 'saved' ? '#5DC9A3' : s.netStatus === 'catching' ? '#F6A623' : color) : '#E74C3C'}30`,
          }}>
            {s.safetyNet ? (
              <>
                <div style={{
                  fontSize: '24px', marginBottom: '4px',
                  transition: 'all 0.3s',
                }}>
                  {s.netStatus === 'ready' ? '\u{1F6E1}' : s.netStatus === 'deployed' ? '\u{1F6E1}' : s.netStatus === 'catching' ? '\u{1F6E1}' : s.netStatus === 'caught' ? '\u2705' : '\u2705'}
                </div>
                <div style={{
                  fontFamily: fonts.mono, fontSize: '10px',
                  color: s.netStatus === 'caught' || s.netStatus === 'saved' ? '#5DC9A3' : s.netStatus === 'catching' ? '#F6A623' : color,
                  textAlign: 'center',
                }}>
                  {s.netStatus === 'ready' ? 'recover()' : s.netStatus === 'deployed' ? 'defer + recover()' : s.netStatus === 'catching' ? 'catching...' : s.netStatus === 'caught' ? 'CAUGHT!' : 'Saved!'}
                </div>
              </>
            ) : (
              <>
                <div style={{ fontSize: '24px', marginBottom: '4px' }}>{s.phase === 'crashed' ? '\u274C' : '\u26A0\uFE0F'}</div>
                <div style={{ fontFamily: fonts.mono, fontSize: '10px', color: '#E74C3C', textAlign: 'center' }}>
                  No recover()
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Panic value */}
      {s.panicValue && (
        <div style={{
          background: '#E74C3C12', borderRadius: radii.md, padding: '8px 10px',
          border: '1px solid #E74C3C30', marginBottom: '10px',
          fontFamily: fonts.mono, fontSize: '11px',
        }}>
          <span style={{ color: '#E74C3C', fontWeight: 600 }}>panic value: </span>
          <span style={{ color: '#E74C3C' }}>"{s.panicValue}"</span>
        </div>
      )}

      {/* Code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: fonts.mono, fontSize: '11px', marginBottom: '10px',
        border: `1px solid ${s.phase === 'crashed' ? '#E74C3C30' : colors.borderSubtle + '30'}`,
        minHeight: 44, whiteSpace: 'pre-wrap',
        color: s.phase === 'crashed' ? '#E74C3C' : s.phase === 'panic' ? '#E74C3C' : colors.textSecondary,
      }}>
        {s.code}
      </div>

      {/* Output */}
      {s.output.length > 0 && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg, padding: '8px 10px',
          marginBottom: '10px', fontFamily: fonts.mono, fontSize: '11px',
          border: `1px solid ${colors.borderSubtle}40`,
        }}>
          <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Output
          </div>
          {s.output.map((line, i) => (
            <div key={i} style={{
              color: line.startsWith('panic') || line === 'exit status 2' ? '#E74C3C'
                : line.startsWith('recover') || line.startsWith('safeDiv') || line.startsWith('after') ? '#5DC9A3'
                : line.startsWith('[') ? '#E74C3C80' : colors.textDim,
              minHeight: line === '' ? 8 : undefined,
            }}>{line}</div>
          ))}
        </div>
      )}

      {/* Note */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        marginBottom: '12px', fontSize: '12px', color: '#ccc', lineHeight: 1.5,
      }}>
        {s.note}
      </div>

      {/* Step buttons */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {steps.map((_, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '8px', borderRadius: radii.md,
            border: `1px solid ${i === step ? phaseColors[steps[i].phase] || color : colors.borderSubtle}`,
            background: i === step ? (phaseColors[steps[i].phase] || color) + '20' : colors.bgInput,
            color: i === step ? phaseColors[steps[i].phase] || color : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '12px', background: '#0a0a15', borderRadius: radii.lg,
        padding: '10px 12px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5,
        borderLeft: `3px solid ${color}`,
      }}>
        <span style={{ fontFamily: fonts.mono, color }}>recover()</span> is a safety net --
        it MUST be called inside a deferred function. It catches the panic value, stops the
        crash, and lets the function return normally. Without it, panics are fatal. In Go,
        prefer returning errors over panicking -- reserve panic/recover for truly exceptional
        situations.
      </div>
    </div>
  );
}
