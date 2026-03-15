/**
 * ChannelDirectionViz — Send-only (chan<-) and receive-only (<-chan) channel directions.
 * Analogy: One-way streets with arrows showing allowed direction of data flow.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const STEPS = [
  {
    label: 'Setup',
    code: 'pings := make(chan string, 1)\npongs := make(chan string, 1)',
    note: 'Two channels created. No direction restrictions yet — both are bidirectional at this point.',
    pings: { value: null, arrow: null },
    pongs: { value: null, arrow: null },
    highlight: null,
    error: null,
  },
  {
    label: 'ping() signature',
    code: 'func ping(pings chan<- string, msg string)',
    note: 'ping() receives pings as chan<- string (send-only). The arrow points INTO the channel — this function can only SEND, never receive.',
    pings: { value: null, arrow: 'send' },
    pongs: { value: null, arrow: null },
    highlight: 'ping',
    error: null,
  },
  {
    label: 'ping sends',
    code: 'pings <- "passed message"',
    note: 'ping() sends "passed message" into the pings channel. This is allowed because pings is chan<- (send-only).',
    pings: { value: '"passed message"', arrow: 'send' },
    pongs: { value: null, arrow: null },
    highlight: 'ping',
    error: null,
  },
  {
    label: 'pong() signature',
    code: 'func pong(pings <-chan string, pongs chan<- string)',
    note: 'pong() receives pings as <-chan (receive-only) and pongs as chan<- (send-only). Each parameter has a clear one-way contract.',
    pings: { value: '"passed message"', arrow: 'recv' },
    pongs: { value: null, arrow: 'send' },
    highlight: 'pong',
    error: null,
  },
  {
    label: 'pong relays',
    code: 'msg := <-pings\npongs <- msg',
    note: 'pong reads from pings (allowed: receive-only) and sends to pongs (allowed: send-only). The message flows through the pipeline.',
    pings: { value: null, arrow: 'recv' },
    pongs: { value: '"passed message"', arrow: 'send' },
    highlight: 'pong',
    error: null,
  },
  {
    label: 'main receives',
    code: 'fmt.Println(<-pongs)',
    note: 'Main receives "passed message" from pongs. The message traveled: ping() -> pings -> pong() -> pongs -> main.',
    pings: { value: null, arrow: null },
    pongs: { value: null, arrow: 'recv' },
    highlight: 'main',
    error: null,
  },
  {
    label: 'Wrong direction!',
    code: '// Inside ping(): msg := <-pings  // COMPILE ERROR!',
    note: 'Trying to RECEIVE from a send-only channel is a compile error. The compiler enforces direction constraints at build time — not at runtime.',
    pings: { value: null, arrow: 'send' },
    pongs: { value: null, arrow: null },
    highlight: 'error',
    error: 'invalid operation: cannot receive from send-only channel',
  },
];

export default function ChannelDirectionViz({ color }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const timerRef = useRef(null);
  const st = STEPS[step];

  const run = () => {
    setStep(0);
    setAuto(true);
    let s = 0;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      s++;
      if (s >= STEPS.length) { clearInterval(timerRef.current); setAuto(false); return; }
      setStep(s);
    }, 1200);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const Arrow = ({ direction, active }) => {
    const c = active ? color : '#555';
    if (direction === 'send') return <span style={{ color: c, fontSize: '18px', fontFamily: fonts.mono }}>{'-->'}</span>;
    if (direction === 'recv') return <span style={{ color: c, fontSize: '18px', fontFamily: fonts.mono }}>{'<--'}</span>;
    return <span style={{ color: '#333', fontSize: '18px', fontFamily: fonts.mono }}>{'---'}</span>;
  };

  const ChannelBox = ({ name, ch, isActive }) => {
    const hasValue = ch.value !== null;
    const borderC = st.error && name === 'pings' ? colors.error : isActive ? color : '#333';
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
      }}>
        <div style={{
          fontFamily: fonts.mono, fontSize: '11px',
          color: isActive ? color : colors.textMuted,
        }}>
          {name === 'pings' ? (ch.arrow === 'send' ? 'chan<- string' : ch.arrow === 'recv' ? '<-chan string' : 'chan string') : (ch.arrow === 'send' ? 'chan<- string' : ch.arrow === 'recv' ? '<-chan string' : 'chan string')}
        </div>
        <div style={{
          width: 120, height: 48, borderRadius: radii.lg,
          border: `2px solid ${borderC}`,
          background: hasValue ? color + '15' : colors.bgInput,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: fonts.mono, fontSize: '11px',
          color: hasValue ? colors.textPrimary : colors.textGhost,
          transition: 'all 0.3s',
        }}>
          {hasValue ? ch.value : `${name} (empty)`}
        </div>
        {ch.arrow && (
          <div style={{
            fontSize: '10px', fontFamily: fonts.mono,
            color: ch.arrow === 'send' ? '#5DC9A3' : '#3498DB',
          }}>
            {ch.arrow === 'send' ? 'send-only' : 'receive-only'}
          </div>
        )}
      </div>
    );
  };

  const fnColor = (name) => {
    if (st.highlight === name) return color;
    return colors.textGhost;
  };

  return (
    <div>
      {/* Function boxes */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '8px', padding: '16px 8px', flexWrap: 'wrap', marginBottom: '12px',
      }}>
        {/* ping() */}
        <div style={{
          textAlign: 'center', padding: '10px 14px', borderRadius: radii.lg,
          border: `1px solid ${fnColor('ping')}`,
          background: st.highlight === 'ping' ? color + '10' : colors.bgInput,
          transition: 'all 0.3s', minWidth: 60,
        }}>
          <div style={{ fontFamily: fonts.mono, fontSize: '12px', color: fnColor('ping'), fontWeight: 600 }}>ping()</div>
        </div>

        <Arrow direction={st.pings.arrow === 'send' ? 'send' : null} active={st.highlight === 'ping'} />

        <ChannelBox name="pings" ch={st.pings} isActive={st.highlight === 'ping' || st.highlight === 'pong'} />

        <Arrow direction={st.pings.arrow === 'recv' ? 'send' : null} active={st.highlight === 'pong'} />

        {/* pong() */}
        <div style={{
          textAlign: 'center', padding: '10px 14px', borderRadius: radii.lg,
          border: `1px solid ${fnColor('pong')}`,
          background: st.highlight === 'pong' ? color + '10' : colors.bgInput,
          transition: 'all 0.3s', minWidth: 60,
        }}>
          <div style={{ fontFamily: fonts.mono, fontSize: '12px', color: fnColor('pong'), fontWeight: 600 }}>pong()</div>
        </div>

        <Arrow direction={st.pongs.arrow === 'send' ? 'send' : null} active={st.highlight === 'pong'} />

        <ChannelBox name="pongs" ch={st.pongs} isActive={st.highlight === 'pong' || st.highlight === 'main'} />

        <Arrow direction={st.pongs.arrow === 'recv' ? 'send' : null} active={st.highlight === 'main'} />

        {/* main() */}
        <div style={{
          textAlign: 'center', padding: '10px 14px', borderRadius: radii.lg,
          border: `1px solid ${fnColor('main')}`,
          background: st.highlight === 'main' ? color + '10' : colors.bgInput,
          transition: 'all 0.3s', minWidth: 60,
        }}>
          <div style={{ fontFamily: fonts.mono, fontSize: '12px', color: fnColor('main'), fontWeight: 600 }}>main()</div>
        </div>
      </div>

      {/* Code display */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        marginBottom: '8px', fontFamily: fonts.mono, fontSize: '12px',
        color: st.error ? colors.error : '#8BE9FD',
        whiteSpace: 'pre', overflowX: 'auto',
        border: st.error ? `1px solid ${colors.error}40` : '1px solid #1a1f2b',
      }}>
        {st.code}
      </div>

      {/* Error banner */}
      {st.error && (
        <div style={{
          background: colors.error + '15', border: `1px solid ${colors.error}40`,
          borderRadius: radii.lg, padding: '8px 12px', marginBottom: '8px',
          fontFamily: fonts.mono, fontSize: '11px', color: colors.error,
        }}>
          {"compile error: "}{st.error}
        </div>
      )}

      {/* Note */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px 12px',
        marginBottom: '12px', fontSize: '12px', color: '#ccc',
        borderLeft: `3px solid ${st.error ? colors.error : color}`,
      }}>
        {st.note}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <button onClick={run} disabled={auto} style={{
          padding: '8px 16px', borderRadius: radii.lg,
          border: `1px solid ${color}`,
          background: auto ? colors.borderSubtle : color + '20',
          color: auto ? colors.textDim : color,
          fontSize: '12px', cursor: auto ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {auto ? 'Running...' : '\u25B6 Animate'}
        </button>
        {STEPS.map((s, i) => (
          <button key={i} onClick={() => { clearInterval(timerRef.current); setAuto(false); setStep(i); }} style={{
            width: 32, height: 32, borderRadius: radii.md,
            border: `1px solid ${i === step ? (s.error ? colors.error : color) : colors.borderSubtle}`,
            background: i === step ? (s.error ? colors.error + '20' : color + '20') : colors.bgInput,
            color: i === step ? (s.error ? colors.error : color) : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{i + 1}</button>
        ))}
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '14px', padding: '10px 12px', borderRadius: radii.lg,
        background: color + '08', border: `1px solid ${color}25`,
        fontSize: '12px', color: colors.textMuted,
      }}>
        {"Channel directions are like one-way streets: chan<- only allows sending, <-chan only allows receiving. The compiler enforces this at build time, making your concurrent APIs safer by design."}
      </div>
    </div>
  );
}
