/**
 * EpochViz — Interactive Unix epoch timestamp visualization.
 *
 * Analogy: Counting seconds since Unix birthday (Jan 1, 1970).
 * Pattern: EXPLORATORY — live ticking timestamp, convert back to date.
 */

import { useState, useEffect, useRef } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const LANDMARKS = [
  { label: 'Unix Epoch', ts: 0 },
  { label: 'Y2K', ts: 946684800 },
  { label: 'Go v1.0', ts: 1332374400 },
  { label: 'Unix 2038 Bug', ts: 2147483647 },
  { label: '1 Billion', ts: 1000000000 },
  { label: '2 Billion', ts: 2000000000 },
];

export default function EpochViz({ color }) {
  const [liveTs, setLiveTs] = useState(Math.floor(Date.now() / 1000));
  const [inputTs, setInputTs] = useState(String(Math.floor(Date.now() / 1000)));
  const [livePaused, setLivePaused] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!livePaused) {
      timerRef.current = setInterval(() => {
        setLiveTs(Math.floor(Date.now() / 1000));
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [livePaused]);

  const parsedTs = parseInt(inputTs, 10);
  const isValidTs = !isNaN(parsedTs) && parsedTs >= -62167219200 && parsedTs <= 253402300799;
  const convertedDate = isValidTs ? new Date(parsedTs * 1000) : null;

  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  const nowMilli = nowMs;
  const nowNano = BigInt(nowMs) * BigInt(1000000);

  return (
    <div>
      {/* Live clock */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Live unix timestamp
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '14px',
        border: `1px solid ${color}30`, marginBottom: '14px',
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: MONO, fontSize: '28px', fontWeight: 700,
          color, letterSpacing: '2px', transition: 'all 0.3s',
        }}>
          {liveTs}
        </div>
        <div style={{
          fontFamily: MONO, fontSize: '11px', color: colors.textMuted, marginTop: '4px',
        }}>
          {new Date(liveTs * 1000).toUTCString()}
        </div>
        <button
          onClick={() => setLivePaused(!livePaused)}
          style={{
            marginTop: '8px', padding: '5px 14px', borderRadius: radii.md,
            border: `1px solid ${livePaused ? colors.warning : colors.borderSubtle}`,
            background: livePaused ? colors.warning + '18' : colors.bgInput,
            color: livePaused ? colors.warning : colors.textMuted,
            fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
          }}
        >
          {livePaused ? '\u25B6 Resume' : '\u275A\u275A Pause'}
        </button>
      </div>

      {/* Three representations */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Go time representations
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px' }}>
        {[
          { label: '.Unix()', value: String(nowSec), note: 'seconds since epoch' },
          { label: '.UnixMilli()', value: String(nowMilli), note: 'milliseconds' },
          { label: '.UnixNano()', value: nowNano.toString(), note: 'nanoseconds' },
        ].map(item => (
          <div key={item.label} style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '7px 10px', borderRadius: radii.md,
            background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
          }}>
            <div style={{
              fontFamily: MONO, fontSize: '11px', color, fontWeight: 600, minWidth: '100px',
            }}>
              {item.label}
            </div>
            <div style={{
              fontFamily: MONO, fontSize: '11px', color: colors.textSecondary, flex: 1,
              wordBreak: 'break-all',
            }}>
              {item.value}
            </div>
            <div style={{
              fontSize: '9px', color: colors.textDim, fontFamily: SANS, whiteSpace: 'nowrap',
            }}>
              {item.note}
            </div>
          </div>
        ))}
      </div>

      {/* Converter */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Timestamp converter
      </div>
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '12px',
        border: `1px solid ${colors.borderSubtle}`, marginBottom: '10px',
      }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
          <input
            value={inputTs}
            onChange={e => setInputTs(e.target.value)}
            placeholder="Enter Unix timestamp..."
            style={{
              flex: 1, background: '#0a0a15',
              border: `1px solid ${isValidTs || inputTs === '' ? color + '40' : colors.error + '60'}`,
              borderRadius: radii.md, padding: '7px 10px',
              color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
              outline: 'none',
            }}
          />
          <button
            onClick={() => setInputTs(String(Math.floor(Date.now() / 1000)))}
            style={{
              padding: '7px 12px', borderRadius: radii.md,
              border: `1px solid ${colors.borderSubtle}`,
              background: color + '18', color,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer', whiteSpace: 'nowrap',
            }}
          >
            Use Now
          </button>
        </div>
        {isValidTs && convertedDate && (
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px',
          }}>
            <div style={{
              padding: '6px 8px', borderRadius: radii.sm,
              background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
            }}>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '2px' }}>
                UTC
              </div>
              <div style={{ fontFamily: MONO, fontSize: '11px', color: colors.textSecondary }}>
                {convertedDate.toUTCString()}
              </div>
            </div>
            <div style={{
              padding: '6px 8px', borderRadius: radii.sm,
              background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
            }}>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '2px' }}>
                Local
              </div>
              <div style={{ fontFamily: MONO, fontSize: '11px', color: colors.textSecondary }}>
                {convertedDate.toLocaleString()}
              </div>
            </div>
          </div>
        )}
        {!isValidTs && inputTs !== '' && (
          <div style={{ fontSize: '10px', color: colors.error, fontFamily: MONO }}>
            Invalid timestamp
          </div>
        )}
      </div>

      {/* Landmark timestamps */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Notable timestamps
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {LANDMARKS.map(lm => (
          <button
            key={lm.label}
            onClick={() => setInputTs(String(lm.ts))}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${String(lm.ts) === inputTs ? color : colors.borderSubtle}`,
              background: String(lm.ts) === inputTs ? color + '18' : colors.bgInput,
              color: String(lm.ts) === inputTs ? color : colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {lm.label}
          </button>
        ))}
      </div>

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {'now := time.Now()\n'}
        {'now.Unix()'}{'      '}<span style={{ color: colors.textDim }}>// {nowSec}</span>{'\n'}
        {'now.UnixMilli()'}{' '}<span style={{ color: colors.textDim }}>// {nowMilli}</span>{'\n'}
        {'now.UnixNano()'}{' '}<span style={{ color: colors.textDim }}>// {nowNano.toString()}</span>{'\n\n'}
        <span style={{ color: colors.textDim }}>// Convert timestamp back to time.Time</span>{'\n'}
        {`t := time.Unix(${isValidTs ? parsedTs : '0'}, 0)`}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Unix timestamps count seconds since <span style={{ color }}>January 1, 1970 UTC</span>.
        Go provides <span style={{ color }}>time.Unix(sec, nsec)</span> to convert back.
        Use <span style={{ color }}>.UnixMilli()</span> for JavaScript interop and{' '}
        <span style={{ color }}>.UnixNano()</span> for high-precision timing. Be aware of the{' '}
        <span style={{ color }}>Year 2038 problem</span> -- 32-bit systems overflow at 2,147,483,647.
      </div>
    </div>
  );
}
