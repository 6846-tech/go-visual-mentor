/**
 * StatefulGoroutineViz — Stateful goroutines: channel-based state ownership.
 *
 * Analogy: A single librarian who owns all books. Readers and writers don't
 * touch the shelves directly — they send request slips via channels, and the
 * librarian handles one request at a time via select.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const ANIM_MS = 400;

export default function StatefulGoroutineViz({ color }) {
  const [state, setState] = useState({ 0: 42, 1: 77 }); // the owned map
  const [reads, setReads] = useState(0);
  const [writes, setWrites] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [phase, setPhase] = useState(null);
  // phase: null | 'req-read' | 'owner-read' | 'resp-read' | 'req-write' | 'owner-write' | 'resp-write'
  const [currentOp, setCurrentOp] = useState(null); // { type, key, val?, result? }
  const [log, setLog] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const animate = useCallback((phases, onDone) => {
    setAnimating(true);
    let i = 0;
    const tick = () => {
      if (i >= phases.length) { setAnimating(false); setPhase(null); onDone(); return; }
      phases[i]();
      i++;
      timerRef.current = setTimeout(tick, ANIM_MS);
    };
    tick();
  }, []);

  const doRead = useCallback(() => {
    const key = Math.floor(Math.random() * (Object.keys(state).length || 1));
    const op = { type: 'read', key };
    setCurrentOp(op);

    animate([
      () => setPhase('req-read'),
      () => setPhase('owner-read'),
      () => {
        const val = state[key] !== undefined ? state[key] : 0;
        setCurrentOp(prev => ({ ...prev, result: val }));
        setPhase('resp-read');
      },
    ], () => {
      const val = state[key] !== undefined ? state[key] : 0;
      setReads(r => r + 1);
      setLog(l => [...l, `Read key=${key} -> ${val}`]);
      setCurrentOp(null);
    });
  }, [state, animate]);

  const doWrite = useCallback(() => {
    const key = Math.floor(Math.random() * 3);
    const val = Math.floor(Math.random() * 900) + 100;
    const op = { type: 'write', key, val };
    setCurrentOp(op);

    animate([
      () => setPhase('req-write'),
      () => {
        setPhase('owner-write');
        setState(prev => ({ ...prev, [key]: val }));
      },
      () => {
        setCurrentOp(prev => ({ ...prev, result: true }));
        setPhase('resp-write');
      },
    ], () => {
      setWrites(w => w + 1);
      setLog(l => [...l, `Write key=${key} val=${val} -> ok`]);
      setCurrentOp(null);
    });
  }, [animate]);

  const reset = useCallback(() => {
    clearTimeout(timerRef.current);
    setAnimating(false);
    setPhase(null);
    setCurrentOp(null);
    setState({ 0: 42, 1: 77 });
    setReads(0);
    setWrites(0);
    setLog([]);
  }, []);

  const isRead = phase && phase.includes('read');
  const isWrite = phase && phase.includes('write');
  const isReq = phase && phase.startsWith('req');
  const isOwner = phase && phase.startsWith('owner');
  const isResp = phase && phase.startsWith('resp');

  // Channel pipe style helper
  const pipeStyle = (active, direction) => ({
    height: '3px', flex: 1, borderRadius: '2px',
    background: active ? color : colors.borderPrimary,
    position: 'relative', transition: 'background 0.2s',
  });

  const dotStyle = (active, position) => ({
    position: 'absolute', top: '-4px',
    left: position === 'start' ? '10%' : position === 'mid' ? '45%' : '80%',
    width: '10px', height: '10px', borderRadius: '50%',
    background: active ? color : 'transparent',
    boxShadow: active ? `0 0 8px ${color}` : 'none',
    transition: 'all 0.15s',
  });

  const boxStyle = (active, accent) => ({
    border: `2px solid ${active ? accent : colors.borderSubtle}`,
    borderRadius: radii.lg, padding: '10px', textAlign: 'center',
    background: active ? accent + '12' : colors.bgInput,
    transition: 'all 0.2s', minWidth: '80px',
  });

  return (
    <div>
      {/* Top row: Reader | --reads chan--> | Owner | <--writes chan-- | Writer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0px', marginBottom: '6px' }}>
        {/* Reader goroutine */}
        <div style={{ ...boxStyle(isRead, '#3498DB'), flex: '0 0 80px' }}>
          <div style={{ fontSize: '9px', fontFamily: fonts.mono, color: '#3498DB', marginBottom: '4px' }}>Reader</div>
          <div style={{ fontSize: '10px', fontFamily: fonts.mono, color: colors.textSecondary }}>
            {isRead && currentOp ? `key=${currentOp.key}` : 'idle'}
          </div>
          {isResp && isRead && currentOp && (
            <div style={{ fontSize: '11px', fontFamily: fonts.mono, color: colors.success, marginTop: '4px', fontWeight: 700 }}>
              {currentOp.result}
            </div>
          )}
        </div>

        {/* reads channel (left pipe) */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', padding: '0 4px' }}>
          {/* request arrow (reader -> owner) */}
          <div style={{ position: 'relative', marginBottom: '6px' }}>
            <div style={pipeStyle(isReq && isRead, 'right')}>
              <div style={dotStyle(isReq && isRead, 'mid')} />
            </div>
            <div style={{ fontSize: '8px', fontFamily: fonts.mono, color: isReq && isRead ? color : colors.textGhost, textAlign: 'center', marginTop: '2px' }}>
              reads chan {'\u2192'}
            </div>
          </div>
          {/* response arrow (owner -> reader) */}
          <div style={{ position: 'relative' }}>
            <div style={pipeStyle(isResp && isRead, 'left')}>
              <div style={dotStyle(isResp && isRead, 'mid')} />
            </div>
            <div style={{ fontSize: '8px', fontFamily: fonts.mono, color: isResp && isRead ? colors.success : colors.textGhost, textAlign: 'center', marginTop: '2px' }}>
              {'\u2190'} resp chan
            </div>
          </div>
        </div>

        {/* State Owner goroutine */}
        <div style={{
          ...boxStyle(isOwner, color), flex: '0 0 120px',
          borderWidth: '2px', position: 'relative',
        }}>
          <div style={{ fontSize: '9px', fontFamily: fonts.mono, color, marginBottom: '6px', fontWeight: 600 }}>
            State Owner
          </div>
          <div style={{
            background: colors.bgPrimary, borderRadius: radii.sm, padding: '6px',
            border: `1px solid ${colors.borderPrimary}`,
          }}>
            <div style={{ fontSize: '8px', color: colors.textMuted, marginBottom: '4px', fontFamily: fonts.mono }}>
              map[int]int
            </div>
            {Object.entries(state).map(([k, v]) => (
              <div key={k} style={{
                display: 'flex', justifyContent: 'space-between', padding: '1px 4px',
                fontFamily: fonts.mono, fontSize: '10px',
                background: (isOwner && currentOp && String(currentOp.key) === k) ? color + '20' : 'transparent',
                borderRadius: radii.sm, transition: 'background 0.2s',
              }}>
                <span style={{ color: colors.textMuted }}>{k}:</span>
                <span style={{ color: colors.textPrimary, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
          {isOwner && (
            <div style={{
              fontSize: '9px', fontFamily: fonts.mono, marginTop: '6px',
              color: isWrite ? colors.warning : '#3498DB',
            }}>
              {isWrite ? `state[${currentOp?.key}] = ${currentOp?.val}` : `state[${currentOp?.key}]`}
            </div>
          )}
        </div>

        {/* writes channel (right pipe) */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch', padding: '0 4px' }}>
          {/* request arrow (writer -> owner) */}
          <div style={{ position: 'relative', marginBottom: '6px' }}>
            <div style={pipeStyle(isReq && isWrite, 'left')}>
              <div style={dotStyle(isReq && isWrite, 'mid')} />
            </div>
            <div style={{ fontSize: '8px', fontFamily: fonts.mono, color: isReq && isWrite ? color : colors.textGhost, textAlign: 'center', marginTop: '2px' }}>
              {'\u2190'} writes chan
            </div>
          </div>
          {/* response arrow (owner -> writer) */}
          <div style={{ position: 'relative' }}>
            <div style={pipeStyle(isResp && isWrite, 'right')}>
              <div style={dotStyle(isResp && isWrite, 'mid')} />
            </div>
            <div style={{ fontSize: '8px', fontFamily: fonts.mono, color: isResp && isWrite ? colors.success : colors.textGhost, textAlign: 'center', marginTop: '2px' }}>
              resp chan {'\u2192'}
            </div>
          </div>
        </div>

        {/* Writer goroutine */}
        <div style={{ ...boxStyle(isWrite, colors.warning), flex: '0 0 80px' }}>
          <div style={{ fontSize: '9px', fontFamily: fonts.mono, color: colors.warning, marginBottom: '4px' }}>Writer</div>
          <div style={{ fontSize: '10px', fontFamily: fonts.mono, color: colors.textSecondary }}>
            {isWrite && currentOp ? `[${currentOp.key}]=${currentOp.val}` : 'idle'}
          </div>
          {isResp && isWrite && (
            <div style={{ fontSize: '11px', fontFamily: fonts.mono, color: colors.success, marginTop: '4px', fontWeight: 700 }}>
              ok
            </div>
          )}
        </div>
      </div>

      {/* Counters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', marginTop: '10px' }}>
        <div style={{
          flex: 1, textAlign: 'center', padding: '6px', borderRadius: radii.sm,
          background: '#3498DB10', border: `1px solid #3498DB30`,
        }}>
          <div style={{ fontSize: '9px', fontFamily: fonts.mono, color: '#3498DB' }}>reads</div>
          <div style={{ fontSize: '18px', fontFamily: fonts.mono, color: colors.textPrimary, fontWeight: 700 }}>{reads}</div>
        </div>
        <div style={{
          flex: 1, textAlign: 'center', padding: '6px', borderRadius: radii.sm,
          background: colors.warning + '10', border: `1px solid ${colors.warning}30`,
        }}>
          <div style={{ fontSize: '9px', fontFamily: fonts.mono, color: colors.warning }}>writes</div>
          <div style={{ fontSize: '18px', fontFamily: fonts.mono, color: colors.textPrimary, fontWeight: 700 }}>{writes}</div>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button onClick={doRead} disabled={animating} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: '1px solid #3498DB', background: '#3498DB18',
          color: '#3498DB', fontSize: '11px', fontFamily: fonts.mono,
          cursor: animating ? 'not-allowed' : 'pointer', opacity: animating ? 0.5 : 1,
          transition: 'all 0.2s',
        }}>Read Request</button>
        <button onClick={doWrite} disabled={animating} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${colors.warning}`, background: colors.warning + '18',
          color: colors.warning, fontSize: '11px', fontFamily: fonts.mono,
          cursor: animating ? 'not-allowed' : 'pointer', opacity: animating ? 0.5 : 1,
          transition: 'all 0.2s',
        }}>Write Request</button>
        <button onClick={reset} style={{
          padding: '10px 12px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontSize: '11px', fontFamily: fonts.mono,
          cursor: 'pointer', transition: 'all 0.2s',
        }}>Reset</button>
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg, padding: '8px',
          maxHeight: '70px', overflowY: 'auto', marginBottom: '10px',
        }}>
          {log.slice(-6).map((l, i) => (
            <div key={i} style={{
              fontFamily: fonts.mono, fontSize: '10px', padding: '1px 0',
              color: l.startsWith('Read') ? '#3498DB' : colors.warning,
            }}>{l}</div>
          ))}
        </div>
      )}

      {/* Code snippet */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
        fontFamily: fonts.mono, fontSize: '10px', color: colors.textSecondary,
        lineHeight: 1.5, marginBottom: '10px', border: `1px solid ${colors.borderPrimary}`,
      }}>
        <span style={{ color: colors.textMuted }}>// State owner goroutine</span><br/>
        <span style={{ color: color }}>select</span> {'{'}<br/>
        {'  '}<span style={{ color: color }}>case</span> read := &lt;-reads:<br/>
        {'    '}read.resp &lt;- state[read.key]<br/>
        {'  '}<span style={{ color: color }}>case</span> write := &lt;-writes:<br/>
        {'    '}state[write.key] = write.val<br/>
        {'    '}write.resp &lt;- <span style={{ color: colors.success }}>true</span><br/>
        {'}'}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, lineHeight: 1.5,
        borderLeft: `3px solid ${color}`, paddingLeft: '10px',
      }}>
        <strong style={{ color }}>Librarian analogy:</strong> Instead of many goroutines fighting over a shared
        map with mutexes, one goroutine owns the state. Others communicate via channels — like
        sending request slips to a librarian who is the only one allowed to touch the shelves.
        This "share memory by communicating" pattern avoids locks entirely.
      </div>
    </div>
  );
}
