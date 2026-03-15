/**
 * PanicViz — Step-through visualization of panic and call stack unwinding.
 *
 * Analogy: Pulling the fire alarm — everything stops, deferred functions run, program crashes.
 * Shows: call stack growing, panic triggered, stack unwinding with defers, crash.
 */
import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const STEPS = [
  {
    label: 'main() calls funcA()',
    code: 'func main() {\n  funcA()\n}',
    stack: [
      { name: 'main()', status: 'active' },
    ],
    defers: [],
    output: [],
    phase: 'growing',
    note: 'Execution begins. main() pushes onto the call stack and calls funcA().',
  },
  {
    label: 'funcA() calls funcB()',
    code: 'func funcA() {\n  defer fmt.Println("cleanup A")\n  funcB()\n}',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'funcA()', status: 'active' },
    ],
    defers: [{ fn: 'cleanup A', owner: 'funcA' }],
    output: [],
    phase: 'growing',
    note: 'funcA() registers a deferred cleanup and calls funcB(). The defer is stacked.',
  },
  {
    label: 'funcB() registers defer',
    code: 'func funcB() {\n  defer fmt.Println("cleanup B")\n  panic("something bad")\n}',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'funcA()', status: 'waiting' },
      { name: 'funcB()', status: 'active' },
    ],
    defers: [{ fn: 'cleanup A', owner: 'funcA' }, { fn: 'cleanup B', owner: 'funcB' }],
    output: [],
    phase: 'growing',
    note: 'funcB() registers its own defer, then is about to call panic().',
  },
  {
    label: 'panic("something bad")!',
    code: 'panic("something bad")',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'funcA()', status: 'waiting' },
      { name: 'funcB()', status: 'panic' },
    ],
    defers: [{ fn: 'cleanup A', owner: 'funcA' }, { fn: 'cleanup B', owner: 'funcB' }],
    output: [],
    phase: 'panic',
    note: 'PANIC triggered! Stack unwinding begins. Deferred functions will run in LIFO order.',
  },
  {
    label: 'Unwind: cleanup B runs',
    code: '// funcB\'s defer executes\nfmt.Println("cleanup B")',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'funcA()', status: 'waiting' },
      { name: 'funcB()', status: 'unwinding' },
    ],
    defers: [{ fn: 'cleanup A', owner: 'funcA' }],
    output: ['cleanup B'],
    phase: 'unwinding',
    note: 'funcB() is removed from the stack. Its deferred "cleanup B" runs first (LIFO).',
  },
  {
    label: 'Unwind: cleanup A runs',
    code: '// funcA\'s defer executes\nfmt.Println("cleanup A")',
    stack: [
      { name: 'main()', status: 'waiting' },
      { name: 'funcA()', status: 'unwinding' },
    ],
    defers: [],
    output: ['cleanup B', 'cleanup A'],
    phase: 'unwinding',
    note: 'funcA() is removed. Its deferred "cleanup A" runs next. Unwinding continues.',
  },
  {
    label: 'CRASH -- program exits',
    code: 'goroutine 1 [running]:\nmain.funcB()\n  main.go:12\nmain.funcA()\n  main.go:7\nmain.main()\n  main.go:3',
    stack: [
      { name: 'main()', status: 'crashed' },
    ],
    defers: [],
    output: ['cleanup B', 'cleanup A', 'panic: something bad', '', '[stack trace]'],
    phase: 'crashed',
    note: 'No recover() found. The program crashes with the panic message and a goroutine stack trace.',
  },
];

const phaseColors = {
  growing: '#5DC9A3',
  panic: '#E74C3C',
  unwinding: '#F6A623',
  crashed: '#E74C3C',
};

const statusColors = {
  active: '#5DC9A3',
  waiting: '#888',
  panic: '#E74C3C',
  unwinding: '#F6A623',
  crashed: '#E74C3C',
};

export default function PanicViz({ color }) {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const phaseColor = phaseColors[s.phase] || color;

  return (
    <div>
      {/* Phase indicator */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px',
      }}>
        <div style={{
          padding: '3px 10px', borderRadius: radii.md,
          background: phaseColor + '20', border: `1px solid ${phaseColor}40`,
          fontSize: '10px', fontFamily: fonts.mono, color: phaseColor,
          textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600,
        }}>
          {s.phase === 'growing' ? 'Building Stack' : s.phase === 'panic' ? 'PANIC!' : s.phase === 'unwinding' ? 'Unwinding' : 'Crashed'}
        </div>
        <div style={{ fontSize: '12px', color: colors.textSecondary }}>{s.label}</div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
        {/* Call stack visual */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Call Stack
          </div>
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
            minHeight: 120, display: 'flex', flexDirection: 'column-reverse', gap: '4px',
            border: `1px solid ${s.phase === 'panic' || s.phase === 'crashed' ? '#E74C3C40' : colors.borderSubtle + '40'}`,
          }}>
            {s.stack.length === 0 ? (
              <div style={{ color: colors.textGhost, fontSize: '11px', textAlign: 'center' }}>empty</div>
            ) : s.stack.map((frame, i) => (
              <div key={i} style={{
                padding: '8px 10px', borderRadius: radii.sm,
                background: statusColors[frame.status] + '12',
                border: `1px solid ${statusColors[frame.status]}35`,
                fontFamily: fonts.mono, fontSize: '12px',
                color: statusColors[frame.status],
                transition: 'all 0.3s',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span>{frame.name}</span>
                {frame.status === 'panic' && <span style={{ fontSize: '14px' }}>!!!</span>}
                {frame.status === 'unwinding' && <span style={{ fontSize: '10px', opacity: 0.7 }}>unwinding</span>}
                {frame.status === 'crashed' && <span style={{ fontSize: '10px' }}>crashed</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Defer stack */}
        <div style={{ width: 130 }}>
          <div style={{ fontSize: '10px', color: '#F6A623', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Defer Stack
          </div>
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg, padding: '8px',
            minHeight: 120, border: '1px solid #F6A62330',
            display: 'flex', flexDirection: 'column', gap: '4px',
          }}>
            {s.defers.length === 0 ? (
              <div style={{ color: colors.textGhost, fontSize: '11px', textAlign: 'center' }}>empty</div>
            ) : s.defers.slice().reverse().map((d, i) => (
              <div key={i} style={{
                padding: '6px 8px', borderRadius: radii.sm,
                background: '#F6A62312', border: '1px solid #F6A62330',
                fontFamily: fonts.mono, fontSize: '10px', color: '#F6A623',
                transition: 'all 0.3s',
              }}>
                <div>{d.fn}</div>
                <div style={{ fontSize: '9px', color: colors.textDim }}>{d.owner}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Code / output */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: fonts.mono, fontSize: '11px', marginBottom: '10px',
        border: `1px solid ${s.phase === 'crashed' ? '#E74C3C30' : colors.borderSubtle + '30'}`,
        minHeight: 44, whiteSpace: 'pre-wrap',
        color: s.phase === 'crashed' ? '#E74C3C' : s.phase === 'panic' ? '#E74C3C' : colors.textSecondary,
      }}>
        {s.code}
      </div>

      {/* Output log */}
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
              color: line.startsWith('panic') ? '#E74C3C' : line === '[stack trace]' ? '#E74C3C80' : '#5DC9A3',
              minHeight: line === '' ? 8 : undefined,
            }}>{line}</div>
          ))}
        </div>
      )}

      {/* Explanation */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        marginBottom: '12px', fontSize: '12px', color: '#ccc', lineHeight: 1.5,
      }}>
        {s.note}
      </div>

      {/* Step buttons */}
      <div style={{ display: 'flex', gap: '4px' }}>
        {STEPS.map((_, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '8px', borderRadius: radii.md,
            border: `1px solid ${i === step ? phaseColors[STEPS[i].phase] || color : colors.borderSubtle}`,
            background: i === step ? (phaseColors[STEPS[i].phase] || color) + '20' : colors.bgInput,
            color: i === step ? phaseColors[STEPS[i].phase] || color : colors.textDim,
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
        <span style={{ fontFamily: fonts.mono, color }}>panic()</span> is like pulling the
        fire alarm -- the call stack unwinds, deferred functions run in LIFO order, and then
        the program crashes. Defers always run, even during panic. Use{' '}
        <span style={{ fontFamily: fonts.mono, color }}>recover()</span> in a deferred
        function to catch the panic before the crash.
      </div>
    </div>
  );
}
