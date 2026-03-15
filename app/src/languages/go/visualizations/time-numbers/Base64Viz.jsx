/**
 * Base64Viz — Interactive base64 encoding/decoding visualization.
 *
 * Analogy: Packing binary into a text-safe envelope.
 * Pattern: COMPARATIVE — input left, encoded right. Toggle Standard vs URL encoding.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

// URL-safe base64 (RawURLEncoding): replace + with -, / with _, remove padding =
function toBase64Url(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  let s = str.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return atob(s);
}

function safeEncode(text, urlSafe) {
  try {
    if (urlSafe) {
      return { result: toBase64Url(text), error: null };
    }
    return { result: btoa(text), error: null };
  } catch (e) {
    return { result: null, error: 'Cannot encode (contains non-Latin1 characters). Use TextEncoder for Unicode.' };
  }
}

function safeDecode(text, urlSafe) {
  try {
    if (urlSafe) {
      return { result: fromBase64Url(text), error: null };
    }
    return { result: atob(text), error: null };
  } catch (e) {
    return { result: null, error: 'Invalid base64 input' };
  }
}

const PRESETS = [
  { label: 'Hello', text: 'Hello, Go!' },
  { label: 'JSON', text: '{"user":"gopher","id":42}' },
  { label: 'URL', text: 'https://go.dev/play/?v=2' },
  { label: 'Binary-ish', text: '\x00\x01\x02\xFF\xFE' },
  { label: 'Emoji text', text: 'Go is fun' },
];

const ALPHABET_STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const ALPHABET_URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export default function Base64Viz({ color }) {
  const [input, setInput] = useState('Hello, Go!');
  const [urlSafe, setUrlSafe] = useState(false);
  const [direction, setDirection] = useState('encode'); // 'encode' or 'decode'

  const result = useMemo(() => {
    if (direction === 'encode') {
      return safeEncode(input, urlSafe);
    } else {
      return safeDecode(input, urlSafe);
    }
  }, [input, direction, urlSafe]);

  // For the encoding visualization, show both standard and url-safe side by side
  const stdResult = useMemo(() => direction === 'encode' ? safeEncode(input, false) : null, [input, direction]);
  const urlResult = useMemo(() => direction === 'encode' ? safeEncode(input, true) : null, [input, direction]);

  // Byte representation of input (for encode mode)
  const inputBytes = useMemo(() => {
    if (direction !== 'encode') return [];
    try {
      const bytes = [];
      for (let i = 0; i < input.length; i++) {
        bytes.push(input.charCodeAt(i));
      }
      return bytes;
    } catch {
      return [];
    }
  }, [input, direction]);

  const sizeRatio = useMemo(() => {
    if (!result.result || direction === 'decode') return null;
    return ((result.result.length / Math.max(input.length, 1)) * 100).toFixed(0);
  }, [result, input, direction]);

  return (
    <div>
      {/* Mode toggles */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', borderRadius: radii.md, overflow: 'hidden', border: `1px solid ${colors.borderSubtle}` }}>
          {['encode', 'decode'].map(d => (
            <button
              key={d}
              onClick={() => { setDirection(d); setInput(d === 'encode' ? 'Hello, Go!' : 'SGVsbG8sIEdvIQ=='); }}
              style={{
                padding: '6px 14px', border: 'none',
                background: direction === d ? color + '20' : colors.bgInput,
                color: direction === d ? color : colors.textMuted,
                fontFamily: SANS, fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                borderRight: d === 'encode' ? `1px solid ${colors.borderSubtle}` : 'none',
              }}
            >
              {d === 'encode' ? 'Encode' : 'Decode'}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', borderRadius: radii.md, overflow: 'hidden', border: `1px solid ${colors.borderSubtle}` }}>
          {[
            { key: false, label: 'Standard' },
            { key: true, label: 'URL-safe' },
          ].map(m => (
            <button
              key={String(m.key)}
              onClick={() => setUrlSafe(m.key)}
              style={{
                padding: '6px 14px', border: 'none',
                background: urlSafe === m.key ? '#E67E22' + '20' : colors.bgInput,
                color: urlSafe === m.key ? '#E67E22' : colors.textMuted,
                fontFamily: SANS, fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                borderRight: !m.key ? `1px solid ${colors.borderSubtle}` : 'none',
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Presets (encode mode only) */}
      {direction === 'encode' && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Test inputs
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => setInput(p.text)}
                style={{
                  padding: '5px 10px', borderRadius: radii.md,
                  border: `1px solid ${input === p.text ? color : colors.borderSubtle}`,
                  background: input === p.text ? color + '18' : colors.bgInput,
                  color: input === p.text ? color : colors.textMuted,
                  fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Input */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        {direction === 'encode' ? 'Plain text input' : 'Base64 input'}
      </div>
      <textarea
        value={input}
        onChange={e => setInput(e.target.value)}
        rows={2}
        style={{
          width: '100%', boxSizing: 'border-box', resize: 'vertical',
          background: '#0a0a15', border: `1px solid ${color}40`,
          borderRadius: radii.md, padding: '8px 10px',
          color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
          outline: 'none', marginBottom: '6px',
        }}
      />

      {/* Visual: envelope metaphor */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px',
        justifyContent: 'center',
      }}>
        <div style={{
          padding: '8px 14px', borderRadius: radii.md,
          background: color + '10', border: `1px solid ${color}30`,
          fontFamily: MONO, fontSize: '12px', color,
          maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {direction === 'encode' ? `"${input}"` : input.slice(0, 20)}
        </div>
        <div style={{ fontSize: '20px', color: colors.textDim }}>
          {direction === 'encode' ? '\u2192' : '\u2190'}
        </div>
        <div style={{
          padding: '8px 14px', borderRadius: radii.md,
          background: result.error ? colors.error + '10' : '#E67E22' + '10',
          border: `1px solid ${result.error ? colors.error + '30' : '#E67E2230'}`,
          fontFamily: MONO, fontSize: '12px',
          color: result.error ? colors.error : '#E67E22',
          maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {result.error ? 'ERROR' : (direction === 'encode' ? result.result : `"${result.result}"`)}
        </div>
      </div>

      {/* Output */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        display: 'flex', justifyContent: 'space-between',
      }}>
        <span>{direction === 'encode' ? 'Encoded output' : 'Decoded output'}</span>
        {result.error && <span style={{ color: colors.error }}>error</span>}
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        border: `1px solid ${result.error ? colors.error + '40' : colors.borderSubtle}`,
        fontFamily: MONO, fontSize: '13px', marginBottom: '14px',
        wordBreak: 'break-all', lineHeight: '1.6', minHeight: '36px',
        color: result.error ? colors.error : colors.textSecondary,
      }}>
        {result.error || result.result || '(empty)'}
      </div>

      {/* Standard vs URL-safe comparison (encode mode) */}
      {direction === 'encode' && stdResult && urlResult && !stdResult.error && !urlResult.error && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Standard vs URL-safe
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px',
          }}>
            <div style={{
              padding: '8px', borderRadius: radii.md,
              background: colors.bgInput, border: `1px solid ${urlSafe ? colors.borderSubtle : color + '40'}`,
            }}>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '3px' }}>
                StdEncoding
              </div>
              <div style={{
                fontFamily: MONO, fontSize: '11px', wordBreak: 'break-all',
                color: urlSafe ? colors.textMuted : color,
              }}>
                {stdResult.result}
              </div>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, marginTop: '4px' }}>
                Alphabet: ...+/ padding: =
              </div>
            </div>
            <div style={{
              padding: '8px', borderRadius: radii.md,
              background: colors.bgInput, border: `1px solid ${urlSafe ? '#E67E22' + '40' : colors.borderSubtle}`,
            }}>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '3px' }}>
                RawURLEncoding
              </div>
              <div style={{
                fontFamily: MONO, fontSize: '11px', wordBreak: 'break-all',
                color: urlSafe ? '#E67E22' : colors.textMuted,
              }}>
                {urlResult.result}
              </div>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, marginTop: '4px' }}>
                Alphabet: ...-_ (no padding)
              </div>
            </div>
          </div>
        </>
      )}

      {/* Byte visualization (encode mode) */}
      {direction === 'encode' && inputBytes.length > 0 && inputBytes.length <= 20 && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Bytes ({inputBytes.length} bytes {'\u2192'} {result.result ? result.result.length : '?'} chars)
            {sizeRatio && <span style={{ color: colors.textDim }}> ({sizeRatio}% of original)</span>}
          </div>
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '3px', marginBottom: '14px',
          }}>
            {inputBytes.map((b, i) => (
              <div key={i} style={{
                padding: '4px 6px', borderRadius: radii.sm,
                background: color + '10', border: `1px solid ${color}30`,
                fontFamily: MONO, fontSize: '10px', color, textAlign: 'center',
              }}>
                <div style={{ fontSize: '8px', color: colors.textDim }}>
                  {input[i] === ' ' ? '\u2423' : input[i]}
                </div>
                <div>{b.toString(16).padStart(2, '0')}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Stats */}
      {direction === 'encode' && result.result && (
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '14px',
        }}>
          {[
            { label: 'Input size', value: `${input.length} bytes` },
            { label: 'Output size', value: `${result.result.length} chars` },
            { label: 'Overhead', value: `${sizeRatio}%` },
          ].map(s => (
            <div key={s.label} style={{
              padding: '6px 8px', borderRadius: radii.md,
              background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase' }}>
                {s.label}
              </div>
              <div style={{ fontFamily: MONO, fontSize: '12px', color, fontWeight: 600, marginTop: '2px' }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {direction === 'encode' ? (
          <>
            {urlSafe ? (
              `encoded := base64.RawURLEncoding.EncodeToString([]byte("${input}"))`
            ) : (
              `encoded := base64.StdEncoding.EncodeToString([]byte("${input}"))`
            )}
            {'\n'}
            <span style={{ color: colors.textDim }}>// "{result.result || '...'}"</span>
          </>
        ) : (
          <>
            {urlSafe ? (
              `decoded, err := base64.RawURLEncoding.DecodeString("${input}")`
            ) : (
              `decoded, err := base64.StdEncoding.DecodeString("${input}")`
            )}
            {'\n'}
            <span style={{ color: colors.textDim }}>// {result.error ? 'error: ' + result.error : `"${result.result || ''}"`}</span>
          </>
        )}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Base64 encodes binary data into a 64-character alphabet so it can be safely
        transmitted as text. Go's <span style={{ color }}>encoding/base64</span> package offers{' '}
        <span style={{ color }}>StdEncoding</span> (uses +/ with = padding) and{' '}
        <span style={{ color }}>URLEncoding</span> (uses -_ with = padding) and{' '}
        <span style={{ color }}>RawURLEncoding</span> (same but without padding, safe for URLs).
        The output is always ~33% larger than the input because 3 bytes become 4 characters.
      </div>
    </div>
  );
}
