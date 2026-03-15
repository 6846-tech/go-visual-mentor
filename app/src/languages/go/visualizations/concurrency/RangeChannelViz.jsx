/**
 * RangeChannelViz — Range over Channels: iterate values until closed.
 *
 * Analogy: Conveyor belt sushi — pick plates until the kitchen closes.
 * Pattern: Animated simulation with items flowing producer -> channel -> consumer.
 */
import { useState, useEffect, useRef } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const ITEMS = ['sushi-A', 'sushi-B', 'sushi-C', 'sushi-D', 'sushi-E'];

const PHASE_LABELS = {
  idle: 'Waiting to start',
  sending: 'Producer sending items...',
  closing: 'Producer calls close(ch)',
  done: 'Consumer exits range loop — Done!',
};

export default function RangeChannelViz({ color }) {
  const [phase, setPhase] = useState('idle');       // idle | sending | closing | done
  const [sentIndex, setSentIndex] = useState(-1);    // last item pushed onto belt
  const [receivedIndex, setReceivedIndex] = useState(-1); // last item picked by consumer
  const [closed, setClosed] = useState(false);
  const timerRef = useRef(null);

  const cleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(() => cleanup, []);

  const reset = () => {
    cleanup();
    setPhase('idle');
    setSentIndex(-1);
    setReceivedIndex(-1);
    setClosed(false);
  };

  const run = () => {
    reset();
    // small delay so reset state flushes
    setTimeout(() => {
      setPhase('sending');
      let si = -1;
      let ri = -1;
      let closeSent = false;
      timerRef.current = setInterval(() => {
        // alternate: send then receive
        if (si < ITEMS.length - 1 && si === ri) {
          si++;
          setSentIndex(si);
        } else if (ri < si) {
          ri++;
          setReceivedIndex(ri);
        } else if (!closeSent) {
          closeSent = true;
          setClosed(true);
          setPhase('closing');
        } else {
          setPhase('done');
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }, 600);
    }, 50);
  };

  const itemStyle = (i) => {
    const sent = i <= sentIndex;
    const received = i <= receivedIndex;
    const inTransit = sent && !received;
    return {
      width: 54,
      height: 36,
      borderRadius: radii.md,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '10px',
      fontFamily: fonts.mono,
      fontWeight: 500,
      transition: 'all 0.4s ease',
      border: `1.5px solid ${received ? colors.success : inTransit ? color : colors.borderSubtle}`,
      background: received ? colors.success + '20' : inTransit ? color + '18' : '#111',
      color: received ? colors.success : inTransit ? color : colors.textGhost,
      transform: inTransit ? 'scale(1.08)' : 'scale(1)',
    };
  };

  return (
    <div>
      {/* Header label */}
      <div style={{
        fontSize: '11px', fontFamily: fonts.mono, color: colors.textMuted,
        marginBottom: 12, textAlign: 'center',
      }}>
        {PHASE_LABELS[phase]}
      </div>

      {/* Conveyor belt area */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '18px 12px', marginBottom: 14,
        background: '#0a0a15', borderRadius: radii.lg,
      }}>
        {/* Producer */}
        <div style={{ textAlign: 'center', minWidth: 70 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', margin: '0 auto 6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '10px', fontFamily: fonts.mono,
            background: phase === 'sending' ? color + '25' : '#1a1a2e',
            border: `2px solid ${phase === 'sending' ? color : closed ? colors.success : '#444'}`,
            color: phase === 'sending' ? color : closed ? colors.success : '#888',
            transition: 'all 0.4s',
          }}>
            {closed ? 'closed' : 'producer'}
          </div>
          <div style={{ fontSize: '9px', color: colors.textDim }}>go func()</div>
        </div>

        {/* Channel / belt */}
        <div style={{ flex: 1, position: 'relative' }}>
          <div style={{
            display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap',
          }}>
            {ITEMS.map((item, i) => (
              <div key={i} style={itemStyle(i)}>
                {item.replace('sushi-', '')}
              </div>
            ))}
          </div>
          {/* Belt track */}
          <div style={{
            height: 3, background: colors.borderSubtle, borderRadius: 2,
            marginTop: 8, position: 'relative', overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute', height: '100%', borderRadius: 2,
              background: color,
              width: phase === 'idle' ? '0%' : phase === 'done' ? '100%' : `${((receivedIndex + 1) / ITEMS.length) * 100}%`,
              transition: 'width 0.5s ease',
            }} />
          </div>
          <div style={{
            textAlign: 'center', marginTop: 6, fontSize: '9px',
            fontFamily: fonts.mono, color,
          }}>
            {"for v := range ch { ... }"}
          </div>
        </div>

        {/* Consumer */}
        <div style={{ textAlign: 'center', minWidth: 70 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%', margin: '0 auto 6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '10px', fontFamily: fonts.mono,
            background: phase === 'done' ? colors.success + '25' : receivedIndex >= 0 ? color + '15' : '#1a1a2e',
            border: `2px solid ${phase === 'done' ? colors.success : receivedIndex >= 0 ? color : '#444'}`,
            color: phase === 'done' ? colors.success : receivedIndex >= 0 ? color : '#888',
            transition: 'all 0.4s',
          }}>
            {phase === 'done' ? 'done' : 'consumer'}
          </div>
          <div style={{ fontSize: '9px', color: colors.textDim }}>main()</div>
        </div>
      </div>

      {/* Received log */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.md, padding: '8px 10px',
        marginBottom: 12, fontSize: '11px', fontFamily: fonts.mono,
        color: colors.textSecondary, minHeight: 20,
      }}>
        {receivedIndex >= 0
          ? `Received: ${ITEMS.slice(0, receivedIndex + 1).join(', ')}${closed ? ' | channel closed' : ''}`
          : 'No items received yet'}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={run} disabled={phase === 'sending' || phase === 'closing'} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${phase === 'idle' || phase === 'done' ? color : colors.borderSubtle}`,
          background: phase === 'idle' || phase === 'done' ? color + '20' : '#111',
          color: phase === 'idle' || phase === 'done' ? color : colors.textGhost,
          fontSize: '12px', cursor: phase === 'sending' || phase === 'closing' ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit',
        }}>
          {"\u25B6"} Run
        </button>
        <button onClick={reset} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`,
          background: '#111', color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: 14, padding: '10px', borderRadius: radii.md,
        background: color + '10', border: `1px solid ${color}30`,
        fontSize: '11px', color: colors.textSecondary, lineHeight: 1.5,
      }}>
        {"💡 "}<strong style={{ color }}>Range over channel</strong>{" iterates values from a channel until it is closed. "}
        {"Like a sushi conveyor belt: the consumer picks plates one by one. When the kitchen calls close(ch), "}
        {"the range loop exits cleanly — no explicit break needed."}
      </div>
    </div>
  );
}
