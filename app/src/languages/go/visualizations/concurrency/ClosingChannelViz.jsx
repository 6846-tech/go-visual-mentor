/**
 * ClosingChannelViz — Closing channels and the v, ok := <-ch idiom.
 * Analogy: A store with a CLOSED sign — after closing, you get zero values with ok=false.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MAX_JOBS = 5;

export default function ClosingChannelViz({ color }) {
  const [queue, setQueue] = useState([]);       // items in the channel buffer
  const [closed, setClosed] = useState(false);
  const [log, setLog] = useState([]);
  const [sentCount, setSentCount] = useState(0);
  const [flashIdx, setFlashIdx] = useState(null);
  const flashRef = useRef(null);

  const reset = () => {
    clearTimeout(flashRef.current);
    setQueue([]);
    setClosed(false);
    setLog([]);
    setSentCount(0);
    setFlashIdx(null);
  };

  const sendJob = () => {
    if (closed) {
      setLog(l => [...l, { type: 'error', text: 'panic: send on closed channel' }]);
      return;
    }
    if (queue.length >= MAX_JOBS) {
      setLog(l => [...l, { type: 'warn', text: 'Channel buffer full (5 slots)' }]);
      return;
    }
    const id = sentCount + 1;
    setQueue(q => [...q, id]);
    setSentCount(id);
    setLog(l => [...l, { type: 'send', text: `jobs <- ${id}` }]);
  };

  const sendAll = () => {
    if (closed) return;
    let count = sentCount;
    const newItems = [];
    const newLogs = [];
    for (let i = queue.length; i < MAX_JOBS; i++) {
      count++;
      newItems.push(count);
      newLogs.push({ type: 'send', text: `jobs <- ${count}` });
    }
    setSentCount(count);
    setQueue(q => [...q, ...newItems]);
    setLog(l => [...l, ...newLogs]);
  };

  const closeChannel = () => {
    if (closed) return;
    setClosed(true);
    setLog(l => [...l, { type: 'close', text: 'close(jobs)' }]);
  };

  const receive = () => {
    if (queue.length > 0) {
      const val = queue[0];
      setQueue(q => q.slice(1));
      setLog(l => [...l, { type: 'recv', text: `j, more := <-jobs  // j=${val}, more=true` }]);
      setFlashIdx(val);
      clearTimeout(flashRef.current);
      flashRef.current = setTimeout(() => setFlashIdx(null), 500);
    } else if (closed) {
      setLog(l => [...l, { type: 'zero', text: 'j, more := <-jobs  // j=0, more=false' }]);
    } else {
      setLog(l => [...l, { type: 'warn', text: 'Channel empty — receive would block (waiting for send)' }]);
    }
  };

  useEffect(() => () => clearTimeout(flashRef.current), []);

  const logColor = (type) => {
    switch (type) {
      case 'send': return color;
      case 'recv': return colors.success;
      case 'close': return '#F6A623';
      case 'zero': return colors.error;
      case 'error': return colors.error;
      case 'warn': return '#F6A623';
      default: return colors.textMuted;
    }
  };

  return (
    <div>
      {/* Channel pipe visualization */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '8px',
        }}>
          <span style={{ fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted }}>
            sender
          </span>
          <span style={{
            fontFamily: fonts.mono, fontSize: '11px', fontWeight: 600,
            color: closed ? colors.error : color,
          }}>
            jobs {closed ? '(CLOSED)' : `(${queue.length}/${MAX_JOBS})`}
          </span>
          <span style={{ fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted }}>
            receiver
          </span>
        </div>

        {/* Buffer slots */}
        <div style={{
          display: 'flex', gap: '4px', padding: '10px', borderRadius: radii.lg,
          border: `2px solid ${closed ? colors.error + '60' : color + '40'}`,
          background: closed ? colors.error + '08' : colors.bgInput,
          position: 'relative', transition: 'all 0.3s',
          justifyContent: 'center',
        }}>
          {/* CLOSED overlay */}
          {closed && queue.length === 0 && (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              background: colors.error + '10', borderRadius: radii.lg,
              fontFamily: fonts.mono, fontSize: '14px', fontWeight: 700,
              color: colors.error, letterSpacing: '4px', zIndex: 2,
            }}>
              CLOSED
            </div>
          )}
          {Array.from({ length: MAX_JOBS }).map((_, i) => {
            const item = queue[i];
            const hasItem = item !== undefined;
            return (
              <div key={i} style={{
                width: 48, height: 48, borderRadius: radii.md,
                border: `1px solid ${hasItem ? color : '#333'}`,
                background: hasItem ? color + '20' : '#1a1a2e',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: fonts.mono, fontSize: '14px', fontWeight: 600,
                color: hasItem ? colors.textPrimary : colors.textGhost,
                transition: 'all 0.25s',
                transform: flashIdx === item ? 'scale(1.15)' : 'scale(1)',
              }}>
                {hasItem ? item : '\u00B7'}
              </div>
            );
          })}
        </div>
      </div>

      {/* v, ok idiom display */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        marginBottom: '12px', fontFamily: fonts.mono, fontSize: '11px',
        border: `1px solid ${colors.borderPrimary}`, lineHeight: '1.7',
      }}>
        <div style={{ color: '#888' }}>{"// The two-value receive idiom:"}</div>
        <div style={{ color: colors.textSecondary }}>{"j, more := <-jobs"}</div>
        <div style={{ color: '#888' }}>{"// more == true  -> channel open, j has value"}</div>
        <div style={{ color: '#888' }}>{"// more == false -> channel closed, j is zero value"}</div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <button onClick={sendJob} disabled={closed || queue.length >= MAX_JOBS} style={{
          flex: 1, minWidth: 80, padding: '9px 8px', borderRadius: radii.lg,
          border: `1px solid ${closed || queue.length >= MAX_JOBS ? colors.borderSubtle : color}`,
          background: closed || queue.length >= MAX_JOBS ? colors.borderSubtle : color + '20',
          color: closed || queue.length >= MAX_JOBS ? colors.textDim : color,
          fontSize: '11px', cursor: closed || queue.length >= MAX_JOBS ? 'default' : 'pointer',
          fontFamily: fonts.mono,
        }}>
          {"jobs <- n"}
        </button>
        <button onClick={sendAll} disabled={closed || queue.length >= MAX_JOBS} style={{
          flex: 1, minWidth: 80, padding: '9px 8px', borderRadius: radii.lg,
          border: `1px solid ${closed || queue.length >= MAX_JOBS ? colors.borderSubtle : color}`,
          background: closed || queue.length >= MAX_JOBS ? colors.borderSubtle : color + '20',
          color: closed || queue.length >= MAX_JOBS ? colors.textDim : color,
          fontSize: '11px', cursor: closed || queue.length >= MAX_JOBS ? 'default' : 'pointer',
          fontFamily: fonts.mono,
        }}>
          {"Send all 5"}
        </button>
        <button onClick={closeChannel} disabled={closed} style={{
          flex: 1, minWidth: 80, padding: '9px 8px', borderRadius: radii.lg,
          border: `1px solid ${closed ? colors.borderSubtle : '#F6A623'}`,
          background: closed ? colors.borderSubtle : '#F6A62320',
          color: closed ? colors.textDim : '#F6A623',
          fontSize: '11px', cursor: closed ? 'default' : 'pointer',
          fontFamily: fonts.mono,
        }}>
          {"close(jobs)"}
        </button>
        <button onClick={receive} style={{
          flex: 1, minWidth: 80, padding: '9px 8px', borderRadius: radii.lg,
          border: `1px solid ${colors.success}`,
          background: colors.success + '20',
          color: colors.success,
          fontSize: '11px', cursor: 'pointer',
          fontFamily: fonts.mono,
        }}>
          {"<-jobs"}
        </button>
        <button onClick={reset} style={{
          padding: '9px 12px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textMuted,
          fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Operation log */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '8px 10px',
        maxHeight: '140px', overflowY: 'auto', marginBottom: '4px',
        border: `1px solid ${colors.borderPrimary}`,
      }}>
        {log.length === 0 ? (
          <div style={{ fontFamily: fonts.mono, fontSize: '11px', color: colors.textGhost }}>
            {"// Send some jobs, close the channel, then receive..."}
          </div>
        ) : (
          log.map((entry, i) => (
            <div key={i} style={{
              fontFamily: fonts.mono, fontSize: '11px',
              color: logColor(entry.type), padding: '2px 0',
              borderBottom: i < log.length - 1 ? `1px solid ${colors.borderPrimary}` : 'none',
            }}>
              <span style={{ color: colors.textGhost, marginRight: '6px' }}>{String(i + 1).padStart(2, '0')}</span>
              {entry.text}
            </div>
          ))
        )}
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '14px', padding: '10px 12px', borderRadius: radii.lg,
        background: color + '08', border: `1px solid ${color}25`,
        fontSize: '12px', color: colors.textMuted,
      }}>
        {"Closing a channel signals that no more values will be sent. Receivers can detect this with the two-value idiom: v, ok := <-ch. After close, remaining buffered values are received with ok=true, then further receives return the zero value with ok=false. Sending to a closed channel panics."}
      </div>
    </div>
  );
}
