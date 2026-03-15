/**
 * SelectViz — Animated select statement with two channels.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function SelectViz({ color }) {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const timerRef = useRef(null);
  const timeline = [
    { c1: 'waiting', c2: 'waiting', sel: 'blocking', note: 'select blocks, waiting on both channels...' },
    { c1: 'waiting', c2: 'waiting', sel: 'blocking', note: 'Both goroutines sleeping... c1 needs 1s, c2 needs 2s' },
    { c1: 'ready', c2: 'waiting', sel: 'c1', note: 'c1 ready first! select picks case c1 -> receives "one"' },
    { c1: 'done', c2: 'waiting', sel: 'blocking', note: 'Back to select \u2014 waiting for c2 now...' },
    { c1: 'done', c2: 'ready', sel: 'c2', note: 'c2 ready! select picks case c2 -> receives "two"' },
    { c1: 'done', c2: 'done', sel: 'done', note: 'Both received! Program complete.' },
  ];

  const run = () => {
    setStep(0); setAuto(true);
    let s = 0;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      s++;
      if (s >= timeline.length) { clearInterval(timerRef.current); setAuto(false); return; }
      setStep(s);
    }, 800);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  const st = timeline[step];
  const chColor = (state) => state === 'ready' ? '#5DC9A3' : state === 'done' ? '#5DC9A360' : '#444';

  return (
    <div>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginBottom: '16px' }}>
        {['c1 (1s)', 'c2 (2s)'].map((ch, i) => {
          const state = i === 0 ? st.c1 : st.c2;
          return (
            <div key={i} style={{
              textAlign: 'center', padding: '16px 24px', borderRadius: '12px',
              border: `2px solid ${chColor(state)}`,
              background: state === 'ready' ? '#5DC9A315' : colors.bgInput,
              transition: 'all 0.3s', minWidth: 100,
            }}>
              <div style={{ fontFamily: 'monospace', color: chColor(state), fontSize: '13px', fontWeight: 600 }}>{ch}</div>
              <div style={{ fontSize: '18px', marginTop: '6px' }}>{state === 'ready' ? '\uD83D\uDCE8' : state === 'done' ? '\u2705' : '\u23F3'}</div>
              <div style={{ fontSize: '10px', color: chColor(state), marginTop: '4px' }}>{state}</div>
            </div>
          );
        })}
      </div>
      <div style={{
        textAlign: 'center', fontSize: '13px', fontFamily: 'monospace',
        color: st.sel === 'blocking' ? '#F6A623' : st.sel === 'done' ? '#5DC9A3' : color,
        padding: '10px', background: colors.bgInput, borderRadius: '8px',
        marginBottom: '12px', border: `1px solid ${st.sel === 'blocking' ? '#F6A62340' : '#5DC9A340'}`,
      }}>
        {'select { '}{st.sel === 'blocking' ? '\u23F3 waiting...' : st.sel === 'done' ? '\u2705 complete' : `\u2192 case ${st.sel}`}{' }'}
      </div>
      <div style={{ background: '#0a0a15', borderRadius: '8px', padding: '10px', marginBottom: '12px', fontSize: '12px', color: '#ccc' }}>{st.note}</div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={run} disabled={auto} style={{
          flex: 1, background: auto ? colors.borderSubtle : color + '20',
          border: `1px solid ${color}`, borderRadius: '8px', padding: '8px',
          color: auto ? colors.textDim : color, fontSize: '12px',
          cursor: auto ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {auto ? 'Running...' : '\u25B6 Animate'}
        </button>
        {timeline.map((_, i) => (
          <button key={i} onClick={() => { clearInterval(timerRef.current); setAuto(false); setStep(i); }} style={{
            width: 36, borderRadius: '6px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '20' : colors.bgInput,
            color: i === step ? color : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{i + 1}</button>
        ))}
      </div>
    </div>
  );
}
