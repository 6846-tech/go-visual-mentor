/**
 * NonBlockingViz — Non-blocking channel operations with select + default.
 * Analogy: Checking your mailbox without waiting — default case falls through instantly.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const EXAMPLES = [
  {
    title: 'Non-blocking receive',
    code: `select {
case msg := <-messages:
    fmt.Println("received", msg)
default:
    fmt.Println("no message received")
}`,
    hasDefault: true,
  },
  {
    title: 'Non-blocking send',
    code: `select {
case messages <- "hi":
    fmt.Println("sent message")
default:
    fmt.Println("no message sent")
}`,
    hasDefault: true,
  },
  {
    title: 'Multi-way non-blocking',
    code: `select {
case msg := <-messages:
    fmt.Println("received", msg)
case sig := <-signals:
    fmt.Println("received", sig)
default:
    fmt.Println("no activity")
}`,
    hasDefault: true,
  },
];

export default function NonBlockingViz({ color }) {
  const [mode, setMode] = useState('nonblocking'); // 'nonblocking' or 'blocking'
  const [exampleIdx, setExampleIdx] = useState(0);
  const [mailboxHasItem, setMailboxHasItem] = useState(false);
  const [animState, setAnimState] = useState('idle'); // 'idle', 'checking', 'found', 'default', 'waiting'
  const timerRef = useRef(null);

  const reset = () => {
    clearTimeout(timerRef.current);
    setAnimState('idle');
  };

  const checkMailbox = () => {
    reset();
    setAnimState('checking');

    timerRef.current = setTimeout(() => {
      if (mailboxHasItem) {
        setAnimState('found');
        setMailboxHasItem(false);
      } else if (mode === 'nonblocking') {
        setAnimState('default');
      } else {
        setAnimState('waiting');
      }
    }, 600);
  };

  const putItem = () => {
    setMailboxHasItem(true);
    // If currently waiting (blocking mode), auto-resolve
    if (animState === 'waiting') {
      timerRef.current = setTimeout(() => {
        setAnimState('found');
        setMailboxHasItem(false);
      }, 400);
    }
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const mailboxBg = mailboxHasItem ? color + '25' : colors.bgInput;
  const mailboxBorder = mailboxHasItem ? color : animState === 'checking' ? '#F6A623' : animState === 'waiting' ? colors.error : '#444';

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        {[
          { key: 'nonblocking', label: 'With default (non-blocking)' },
          { key: 'blocking', label: 'Without default (blocking)' },
        ].map(m => (
          <button key={m.key} onClick={() => { reset(); setMode(m.key); setMailboxHasItem(false); }} style={{
            flex: 1, padding: '8px 10px', borderRadius: radii.lg,
            border: `1px solid ${mode === m.key ? color : colors.borderSubtle}`,
            background: mode === m.key ? color + '20' : colors.bgInput,
            color: mode === m.key ? color : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Mailbox visualization */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '20px', padding: '20px', marginBottom: '14px',
      }}>
        {/* select block */}
        <div style={{
          padding: '14px 18px', borderRadius: radii.lg,
          border: `1px solid ${animState === 'checking' ? '#F6A623' : animState === 'found' ? colors.success : animState === 'default' ? '#3498DB' : animState === 'waiting' ? colors.error : '#444'}`,
          background: colors.bgInput, textAlign: 'center',
          transition: 'all 0.3s',
        }}>
          <div style={{ fontFamily: fonts.mono, fontSize: '12px', color: colors.textSecondary, marginBottom: '4px' }}>select</div>
          <div style={{ fontSize: '20px' }}>
            {animState === 'checking' ? '\uD83D\uDD0D' : animState === 'found' ? '\u2705' : animState === 'default' ? '\uD83D\uDCA8' : animState === 'waiting' ? '\u23F3' : '\uD83D\uDC64'}
          </div>
        </div>

        {/* Arrow */}
        <div style={{ fontFamily: fonts.mono, color: animState === 'checking' ? '#F6A623' : '#555', fontSize: '16px', transition: 'color 0.3s' }}>
          {'-->'}
        </div>

        {/* Mailbox / Channel */}
        <div style={{
          width: 100, height: 80, borderRadius: radii.xl,
          border: `2px solid ${mailboxBorder}`,
          background: mailboxBg,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          transition: 'all 0.3s',
        }}>
          <div style={{ fontSize: '24px' }}>{mailboxHasItem ? '\uD83D\uDCE8' : '\uD83D\uDCED'}</div>
          <div style={{ fontFamily: fonts.mono, fontSize: '10px', color: mailboxHasItem ? color : colors.textGhost, marginTop: '4px' }}>
            {mailboxHasItem ? 'has message' : 'empty'}
          </div>
        </div>
      </div>

      {/* Status banner */}
      <div style={{
        background: animState === 'found' ? colors.success + '15'
          : animState === 'default' ? '#3498DB15'
          : animState === 'waiting' ? colors.error + '15'
          : animState === 'checking' ? '#F6A62315'
          : colors.bgInput,
        border: `1px solid ${
          animState === 'found' ? colors.success + '40'
          : animState === 'default' ? '#3498DB40'
          : animState === 'waiting' ? colors.error + '40'
          : animState === 'checking' ? '#F6A62340'
          : colors.borderPrimary
        }`,
        borderRadius: radii.lg, padding: '10px 12px', marginBottom: '12px',
        fontFamily: fonts.mono, fontSize: '12px', textAlign: 'center',
        color: animState === 'found' ? colors.success
          : animState === 'default' ? '#3498DB'
          : animState === 'waiting' ? colors.error
          : animState === 'checking' ? '#F6A623'
          : colors.textMuted,
        transition: 'all 0.3s',
      }}>
        {animState === 'idle' && 'Click "Check Channel" to try receiving'}
        {animState === 'checking' && 'Checking channel...'}
        {animState === 'found' && 'case msg := <-messages  // received message!'}
        {animState === 'default' && 'default: "no message received"  // fell through instantly!'}
        {animState === 'waiting' && 'BLOCKED! Waiting for a message... (click "Send Message")'}
      </div>

      {/* Code panel */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        marginBottom: '12px', fontFamily: fonts.mono, fontSize: '11px',
        border: `1px solid ${colors.borderPrimary}`, lineHeight: '1.7',
      }}>
        <div style={{ color: '#888' }}>{"select {"}</div>
        <div style={{
          color: animState === 'found' ? colors.success : colors.textSecondary,
          paddingLeft: '12px', transition: 'color 0.3s',
        }}>
          {"case msg := <-messages:"}
          {animState === 'found' && <span style={{ color: colors.success }}>{" // MATCHED"}</span>}
        </div>
        {mode === 'nonblocking' && (
          <div style={{
            color: animState === 'default' ? '#3498DB' : colors.textSecondary,
            paddingLeft: '12px', transition: 'color 0.3s',
          }}>
            {"default:"}
            {animState === 'default' && <span style={{ color: '#3498DB' }}>{" // MATCHED"}</span>}
          </div>
        )}
        <div style={{ color: '#888' }}>{"}"}</div>
        {mode === 'blocking' && (
          <div style={{ color: '#666', fontSize: '10px', marginTop: '4px' }}>{"// No default case — select BLOCKS until a case is ready"}</div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <button onClick={putItem} disabled={mailboxHasItem} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${mailboxHasItem ? colors.borderSubtle : color}`,
          background: mailboxHasItem ? colors.borderSubtle : color + '20',
          color: mailboxHasItem ? colors.textDim : color,
          fontSize: '12px', cursor: mailboxHasItem ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {mailboxHasItem ? 'Message in channel' : '\uD83D\uDCE8 Send Message'}
        </button>
        <button onClick={checkMailbox} disabled={animState === 'checking' || animState === 'waiting'} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${animState === 'checking' || animState === 'waiting' ? colors.borderSubtle : '#3498DB'}`,
          background: animState === 'checking' || animState === 'waiting' ? colors.borderSubtle : '#3498DB20',
          color: animState === 'checking' || animState === 'waiting' ? colors.textDim : '#3498DB',
          fontSize: '12px', cursor: animState === 'checking' || animState === 'waiting' ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {'\uD83D\uDD0D Check Channel'}
        </button>
        <button onClick={() => { reset(); setMailboxHasItem(false); }} style={{
          padding: '10px 14px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Example tabs */}
      <div style={{ marginBottom: '8px' }}>
        <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '6px', fontFamily: fonts.sans }}>
          Go examples with default:
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          {EXAMPLES.map((ex, i) => (
            <button key={i} onClick={() => setExampleIdx(i)} style={{
              flex: 1, padding: '6px', borderRadius: radii.md,
              border: `1px solid ${exampleIdx === i ? color : colors.borderSubtle}`,
              background: exampleIdx === i ? color + '15' : colors.bgInput,
              color: exampleIdx === i ? color : colors.textMuted,
              fontSize: '10px', cursor: 'pointer', fontFamily: fonts.mono,
            }}>
              {ex.title}
            </button>
          ))}
        </div>
        <div style={{
          background: '#0a0a15', borderRadius: radii.lg, padding: '8px 12px',
          marginTop: '6px', fontFamily: fonts.mono, fontSize: '10px',
          color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
          border: `1px solid ${colors.borderPrimary}`,
          lineHeight: '1.6',
        }}>
          {EXAMPLES[exampleIdx].code}
        </div>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '14px', padding: '10px 12px', borderRadius: radii.lg,
        background: color + '08', border: `1px solid ${color}25`,
        fontSize: '12px', color: colors.textMuted,
      }}>
        {"The default case in a select statement makes channel operations non-blocking. Without default, select waits indefinitely. This is essential for polling patterns, try-send operations, and implementing timeouts without blocking the goroutine."}
      </div>
    </div>
  );
}
