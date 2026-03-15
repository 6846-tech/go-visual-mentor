/**
 * HttpClientViz — Animated HTTP client request/response flow.
 * Analogy: Ordering food online.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

const endpoints = [
  { url: '/api/users', status: 200, body: '{"users": ["alice","bob"]}', time: '45ms' },
  { url: '/api/health', status: 200, body: '{"status": "ok"}', time: '12ms' },
  { url: '/api/missing', status: 404, body: 'Not Found', time: '8ms' },
  { url: '/api/error', status: 500, body: 'Internal Server Error', time: '120ms' },
];

export default function HttpClientViz({ color }) {
  const [phase, setPhase] = useState('idle'); // idle, sending, received
  const [selected, setSelected] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const sendRequest = () => {
    setPhase('sending');
    timerRef.current = setTimeout(() => {
      setPhase('received');
    }, 1200);
  };

  const reset = () => { setPhase('idle'); };

  const ep = endpoints[selected];
  const isOk = ep.status >= 200 && ep.status < 400;

  return (
    <div>
      {/* Endpoint selector */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {endpoints.map((e, i) => (
          <button key={i} onClick={() => { setSelected(i); setPhase('idle'); }} style={{
            padding: '6px 10px', borderRadius: '6px', fontSize: '11px', fontFamily: 'monospace',
            border: `1px solid ${selected === i ? color : colors.borderSubtle}`,
            background: selected === i ? color + '15' : colors.bgInput,
            color: selected === i ? color : colors.textMuted, cursor: 'pointer',
          }}>GET {e.url}</button>
        ))}
      </div>

      {/* Flow visualization */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        {/* Client */}
        <div style={{
          flex: 1, padding: '14px', borderRadius: '8px', textAlign: 'center',
          border: `1px solid ${color}40`, background: color + '10',
        }}>
          <div style={{ fontSize: '18px', marginBottom: '4px' }}>Client</div>
          <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace' }}>http.Get()</div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '60px' }}>
          {phase === 'sending' && (
            <div style={{ fontSize: '10px', color, fontWeight: 600, marginBottom: '2px' }}>GET --{'>'}</div>
          )}
          <div style={{
            width: '60px', height: '2px',
            background: phase === 'idle' ? colors.borderSubtle : phase === 'sending' ? color : (isOk ? colors.success : colors.error),
            transition: 'all 0.5s',
          }} />
          {phase === 'received' && (
            <div style={{ fontSize: '10px', color: isOk ? colors.success : colors.error, fontWeight: 600, marginTop: '2px' }}>
              {'<'}-- {ep.status}
            </div>
          )}
        </div>

        {/* Server */}
        <div style={{
          flex: 1, padding: '14px', borderRadius: '8px', textAlign: 'center',
          border: `1px solid ${phase === 'received' ? (isOk ? colors.success : colors.error) : colors.borderSubtle}40`,
          background: phase === 'sending' ? color + '08' : phase === 'received' ? (isOk ? '#5DC9A308' : '#E74C3C08') : colors.bgInput,
          transition: 'all 0.5s',
        }}>
          <div style={{ fontSize: '18px', marginBottom: '4px' }}>Server</div>
          <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: 'monospace' }}>{ep.url}</div>
        </div>
      </div>

      {/* Response detail */}
      {phase === 'received' && (
        <div style={{
          background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px',
          border: `1px solid ${isOk ? colors.success : colors.error}30`,
          transition: 'all 0.3s',
        }}>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
            <div>
              <div style={{ fontSize: '9px', color: colors.textMuted }}>Status</div>
              <div style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'monospace', color: isOk ? colors.success : colors.error }}>
                {ep.status}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '9px', color: colors.textMuted }}>Time</div>
              <div style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'monospace', color: colors.textSecondary }}>{ep.time}</div>
            </div>
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>Body:</div>
          <div style={{ fontFamily: 'monospace', fontSize: '11px', color: colors.textPrimary, wordBreak: 'break-all' }}>
            {ep.body}
          </div>
          <div style={{ marginTop: '8px', fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted }}>
            defer resp.Body.Close() // always close!
          </div>
        </div>
      )}

      {/* Controls */}
      <button onClick={phase === 'idle' ? sendRequest : reset} style={{
        width: '100%', padding: '10px', borderRadius: '8px', cursor: 'pointer',
        border: `1px solid ${color}`, background: color + '20', color,
        fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
      }}>
        {phase === 'idle' ? 'Send GET Request' : phase === 'sending' ? 'Sending...' : 'Reset'}
      </button>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        Always check the error, then defer resp.Body.Close(), then read the body. The response status code tells you if the request succeeded.
      </div>
    </div>
  );
}
