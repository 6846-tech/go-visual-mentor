/**
 * RateLimitingViz — Rate Limiting with tickers and buffered channels.
 *
 * Analogy: Bouncer at a club — one at a time, or VIP burst then steady.
 * Pattern: Animated simulation with queued requests admitted at controlled rate.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const NUM_REQUESTS = 5;
const TICK_MS = 600; // visual rate-limit interval (200ms concept, slowed for visibility)
const BURST_SIZE = 3;

function makeRequests() {
  return Array.from({ length: NUM_REQUESTS }, (_, i) => ({
    id: i + 1,
    status: 'queued',   // queued | processing | done
    time: null,
  }));
}

export default function RateLimitingViz({ color }) {
  const [mode, setMode] = useState('steady');    // 'steady' | 'bursty'
  const [requests, setRequests] = useState(makeRequests);
  const [phase, setPhase] = useState('idle');     // idle | running | done
  const [startTime, setStartTime] = useState(null);
  const timersRef = useRef([]);

  const cleanup = useCallback(() => {
    timersRef.current.forEach(id => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const reset = () => {
    cleanup();
    setRequests(makeRequests());
    setPhase('idle');
    setStartTime(null);
  };

  const run = () => {
    reset();
    const start = Date.now();

    timersRef.current.push(setTimeout(() => {
      setStartTime(start);
      setPhase('running');

      // Build schedule: array of delays
      const delays = [];
      if (mode === 'steady') {
        for (let i = 0; i < NUM_REQUESTS; i++) {
          delays.push(i * TICK_MS);
        }
      } else {
        for (let i = 0; i < NUM_REQUESTS; i++) {
          if (i < BURST_SIZE) {
            delays.push(i * 60);
          } else {
            delays.push(delays[BURST_SIZE - 1] + (i - BURST_SIZE + 1) * TICK_MS);
          }
        }
      }

      // Schedule each request
      delays.forEach((delay, i) => {
        timersRef.current.push(setTimeout(() => {
          setRequests((prev) => prev.map((r, j) =>
            j === i ? { ...r, status: 'processing', time: delay } : r
          ));
          timersRef.current.push(setTimeout(() => {
            setRequests((prev) => prev.map((r, j) =>
              j === i ? { ...r, status: 'done' } : r
            ));
            if (i === NUM_REQUESTS - 1) {
              setPhase('done');
            }
          }, 200));
        }, delay));
      });
    }, 50));
  };

  const statusColor = (s) =>
    s === 'done' ? colors.success : s === 'processing' ? color : colors.textGhost;

  const statusIcon = (s) =>
    s === 'done' ? '\u2713' : s === 'processing' ? '\u25CF' : '\u25CB';

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, justifyContent: 'center' }}>
        {['steady', 'bursty'].map((m) => (
          <button key={m} onClick={() => { reset(); setMode(m); }} style={{
            padding: '6px 18px', borderRadius: radii.md,
            border: `1px solid ${mode === m ? color : colors.borderSubtle}`,
            background: mode === m ? color + '20' : '#111',
            color: mode === m ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {m === 'steady' ? 'Steady Rate' : 'Bursty Rate'}
          </button>
        ))}
      </div>

      {/* Bouncer / limiter visual */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '14px 10px', marginBottom: 14,
        background: '#0a0a15', borderRadius: radii.lg,
      }}>
        {/* Request queue */}
        <div style={{ flex: 1 }}>
          <div style={{
            fontSize: '9px', color: colors.textDim, marginBottom: 6,
            fontFamily: fonts.mono, textAlign: 'center',
          }}>
            requests
          </div>
          <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
            {requests.map((r) => (
              <div key={r.id} style={{
                width: 38, height: 38, borderRadius: radii.sm,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column',
                border: `1.5px solid ${statusColor(r.status)}`,
                background: r.status === 'processing' ? color + '20'
                  : r.status === 'done' ? colors.success + '15' : '#111',
                transition: 'all 0.3s',
              }}>
                <span style={{
                  fontSize: '12px', color: statusColor(r.status),
                  transition: 'color 0.3s',
                }}>
                  {statusIcon(r.status)}
                </span>
                <span style={{
                  fontSize: '8px', fontFamily: fonts.mono, color: colors.textDim,
                }}>
                  R{r.id}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Limiter gate */}
        <div style={{
          width: 40, display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: 4,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%',
            border: `2px solid ${phase === 'running' ? color : colors.borderSubtle}`,
            background: phase === 'running' ? color + '20' : '#111',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', transition: 'all 0.3s',
          }}>
            {phase === 'running' ? '\u23F1' : '\u26D4'}
          </div>
          <div style={{
            fontSize: '8px', fontFamily: fonts.mono, color: colors.textDim,
            textAlign: 'center',
          }}>
            {mode === 'bursty' ? 'burst\nlimiter' : 'rate\nlimiter'}
          </div>
        </div>
      </div>

      {/* Timing results */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.md, padding: '8px 10px',
        marginBottom: 12, minHeight: 24,
      }}>
        {requests.some((r) => r.time !== null) ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {requests.map((r) => (
              <div key={r.id} style={{
                display: 'flex', justifyContent: 'space-between',
                fontSize: '10px', fontFamily: fonts.mono,
                color: r.status === 'done' ? colors.textSecondary
                  : r.time !== null ? color : colors.textGhost,
                opacity: r.time !== null ? 1 : 0.4,
                transition: 'all 0.3s',
              }}>
                <span>Request {r.id}</span>
                <span>{r.time !== null ? `${r.time}ms` : '---'}</span>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ fontSize: '11px', color: colors.textDim, fontFamily: fonts.mono }}>
            {mode === 'steady'
              ? 'Each request waits for rate limiter tick (200ms apart)'
              : `First ${BURST_SIZE} requests pass immediately (buffered), then rate-limited`}
          </div>
        )}
      </div>

      {/* Burst buffer indicator (bursty mode) */}
      {mode === 'bursty' && (
        <div style={{
          display: 'flex', gap: 6, marginBottom: 12, alignItems: 'center',
          justifyContent: 'center',
        }}>
          <span style={{ fontSize: '9px', color: colors.textMuted, fontFamily: fonts.mono }}>
            burst buffer [{BURST_SIZE}]:
          </span>
          {Array.from({ length: BURST_SIZE }, (_, i) => {
            const used = requests.filter((r) => r.status === 'done' || r.status === 'processing').length > i;
            return (
              <div key={i} style={{
                width: 16, height: 16, borderRadius: radii.sm,
                border: `1px solid ${used ? colors.warning : color}`,
                background: used ? colors.warning + '20' : color + '15',
                transition: 'all 0.3s',
              }} />
            );
          })}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={run} disabled={phase === 'running'} style={{
          flex: 1, padding: '8px', borderRadius: radii.md,
          border: `1px solid ${phase !== 'running' ? color : colors.borderSubtle}`,
          background: phase !== 'running' ? color + '20' : '#111',
          color: phase !== 'running' ? color : colors.textGhost,
          fontSize: '12px', fontFamily: 'inherit',
          cursor: phase === 'running' ? 'not-allowed' : 'pointer',
        }}>
          {"\u25B6"} Send Requests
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
        {"💡 "}<strong style={{ color }}>Rate limiting</strong>{" controls how frequently requests are processed. "}
        {"A basic limiter uses time.Tick to space requests evenly. "}
        {"A bursty limiter pre-fills a buffered channel with tokens — the first N requests drain the buffer instantly, "}
        {"then subsequent requests wait for the ticker. Toggle between modes to see the timing difference."}
      </div>
    </div>
  );
}
