/**
 * ChannelViz — Unbuffered channel send/receive visualization.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

export default function ChannelViz({ color }) {
  const [step, setStep] = useState(0);
  const states = [
    { label: 'Channel created', sender: 'idle', channel: 'empty', receiver: 'idle', msg: 'make(chan string) \u2014 creates an unbuffered channel', arrow: 0 },
    { label: 'Goroutine started', sender: 'ready', channel: 'empty', receiver: 'blocked', msg: 'go func() starts \u2014 main blocks on <-messages', arrow: 0 },
    { label: 'Send: messages <- "ping"', sender: 'sending', channel: 'transferring', receiver: 'blocked', msg: 'Goroutine sends "ping" \u2014 since main is waiting, transfer happens', arrow: 1 },
    { label: 'Receive: msg := <-messages', sender: 'done', channel: 'empty', receiver: 'received', msg: 'Main receives "ping" \u2014 both sides synchronized!', arrow: 2 },
  ];
  const s = states[step];
  const chColor = (state) => state === 'sending' || state === 'ready' ? '#9B59B6' : state === 'done' || state === 'received' ? '#5DC9A3' : state === 'blocked' ? '#E74C3C' : '#666';

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', padding: '24px', marginBottom: '16px' }}>
        <div style={{ width: 120, textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '11px', fontFamily: 'monospace',
            background: s.sender === 'sending' ? '#9B59B640' : s.sender === 'done' ? '#5DC9A320' : '#1a1a2e',
            border: `2px solid ${chColor(s.sender)}`, transition: 'all 0.4s',
          }}>
            <span style={{ color: chColor(s.sender) }}>goroutine</span>
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted }}>sender</div>
        </div>
        <div style={{ flex: 1, maxWidth: 160, position: 'relative' }}>
          <div style={{ height: 4, background: colors.borderSubtle, borderRadius: '2px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', height: '100%', borderRadius: '2px', background: s.channel === 'transferring' ? color : 'transparent', width: '100%', transition: 'all 0.4s' }} />
          </div>
          <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '10px', color, fontFamily: 'monospace' }}>chan string</div>
        </div>
        <div style={{ width: 120, textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', margin: '0 auto 8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '11px', fontFamily: 'monospace',
            background: s.receiver === 'received' ? '#5DC9A340' : s.receiver === 'blocked' ? '#E74C3C20' : '#1a1a2e',
            border: `2px solid ${chColor(s.receiver)}`, transition: 'all 0.4s',
          }}>
            <span style={{ color: chColor(s.receiver) }}>{s.receiver === 'blocked' ? 'waiting...' : 'main()'}</span>
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted }}>receiver</div>
        </div>
      </div>
      <div style={{ background: '#0a0a15', borderRadius: '8px', padding: '10px', marginBottom: '12px', fontSize: '12px', color: '#ccc' }}>{s.msg}</div>
      <div style={{ display: 'flex', gap: '4px' }}>
        {states.map((st, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            flex: 1, padding: '8px', borderRadius: '6px',
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            background: i === step ? color + '20' : colors.bgInput,
            color: i === step ? color : colors.textDim,
            fontSize: '10px', cursor: 'pointer', fontFamily: 'inherit',
          }}>{i + 1}. {st.label.split(':')[0]}</button>
        ))}
      </div>
    </div>
  );
}
