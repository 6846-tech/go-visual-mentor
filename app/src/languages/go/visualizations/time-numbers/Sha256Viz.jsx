/**
 * Sha256Viz — Interactive SHA-256 hashing with avalanche effect demo.
 *
 * Analogy: Fingerprint for data -- tiny change = completely different hash.
 * Pattern: EXPLORATORY — input text, see hash. Side-by-side avalanche comparison.
 * Uses Web Crypto API (SubtleCrypto.digest) for real SHA-256.
 */

import { useState, useEffect, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function diffHashes(h1, h2) {
  if (!h1 || !h2) return 0;
  let diff = 0;
  for (let i = 0; i < h1.length; i++) {
    if (h1[i] !== h2[i]) diff++;
  }
  return diff;
}

function renderHashComparison(hash1, hash2) {
  if (!hash1 || !hash2) return null;
  return hash1.split('').map((ch, i) => ({
    char: ch,
    changed: hash2[i] !== ch,
  }));
}

export default function Sha256Viz({ color }) {
  const [inputA, setInputA] = useState('Hello, Go!');
  const [inputB, setInputB] = useState('Hello, Go.');
  const [hashA, setHashA] = useState('');
  const [hashB, setHashB] = useState('');

  const computeHashes = useCallback(async () => {
    const [ha, hb] = await Promise.all([sha256(inputA), sha256(inputB)]);
    setHashA(ha);
    setHashB(hb);
  }, [inputA, inputB]);

  useEffect(() => {
    computeHashes();
  }, [computeHashes]);

  const diffCount = diffHashes(hashA, hashB);
  const diffPercent = hashA && hashB ? Math.round((diffCount / 64) * 100) : 0;
  const charsA = renderHashComparison(hashA, hashB);
  const charsB = renderHashComparison(hashB, hashA);

  const inputDiff = (() => {
    if (inputA === inputB) return 'identical';
    let diffs = 0;
    const maxLen = Math.max(inputA.length, inputB.length);
    for (let i = 0; i < maxLen; i++) {
      if (inputA[i] !== inputB[i]) diffs++;
    }
    return `${diffs} char${diffs !== 1 ? 's' : ''} different`;
  })();

  return (
    <div>
      {/* Side by side inputs */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Compare two inputs (try changing 1 character)
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '140px' }}>
          <div style={{ fontSize: '8px', color, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '3px', fontWeight: 600 }}>
            Input A
          </div>
          <input
            value={inputA}
            onChange={e => setInputA(e.target.value)}
            style={{
              width: '100%', boxSizing: 'border-box',
              background: '#0a0a15', border: `1px solid ${color}40`,
              borderRadius: radii.md, padding: '8px 10px',
              color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
              outline: 'none',
            }}
          />
        </div>
        <div style={{ flex: 1, minWidth: '140px' }}>
          <div style={{ fontSize: '8px', color: '#E67E22', fontFamily: SANS, textTransform: 'uppercase', marginBottom: '3px', fontWeight: 600 }}>
            Input B
          </div>
          <input
            value={inputB}
            onChange={e => setInputB(e.target.value)}
            style={{
              width: '100%', boxSizing: 'border-box',
              background: '#0a0a15', border: `1px solid #E67E2240`,
              borderRadius: radii.md, padding: '8px 10px',
              color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
              outline: 'none',
            }}
          />
        </div>
      </div>

      {/* Input diff indicator */}
      <div style={{
        textAlign: 'center', marginBottom: '14px',
        fontSize: '10px', fontFamily: SANS, color: colors.textDim,
      }}>
        Inputs: <span style={{ color: inputA === inputB ? colors.success : colors.warning }}>{inputDiff}</span>
      </div>

      {/* Avalanche meter */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Avalanche effect
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '12px',
        border: `1px solid ${colors.borderSubtle}`, marginBottom: '14px',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px',
        }}>
          <span style={{ fontFamily: SANS, fontSize: '11px', color: colors.textSecondary }}>
            Hash characters changed
          </span>
          <span style={{
            fontFamily: MONO, fontSize: '14px', fontWeight: 700,
            color: inputA === inputB ? colors.success : colors.error,
          }}>
            {diffCount}/64 ({diffPercent}%)
          </span>
        </div>
        <div style={{
          height: '8px', borderRadius: '4px', background: colors.bgSecondary,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', borderRadius: '4px',
            background: inputA === inputB ? colors.success : (diffPercent > 30 ? colors.error : colors.warning),
            width: `${diffPercent}%`,
            transition: 'width 0.3s, background 0.3s',
          }} />
        </div>
      </div>

      {/* Hash A */}
      <div style={{
        fontSize: '9px', color, marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS, fontWeight: 600,
      }}>
        SHA-256(A)
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
        border: `1px solid ${color}30`, marginBottom: '8px',
        fontFamily: MONO, fontSize: '12px', lineHeight: '1.8',
        wordBreak: 'break-all', letterSpacing: '1px',
      }}>
        {charsA ? charsA.map((c, i) => (
          <span key={i} style={{
            color: c.changed ? colors.error : color,
            fontWeight: c.changed ? 700 : 400,
            background: c.changed ? colors.error + '20' : 'transparent',
            borderRadius: '2px',
          }}>
            {c.char}
          </span>
        )) : (
          <span style={{ color: colors.textDim }}>computing...</span>
        )}
      </div>

      {/* Hash B */}
      <div style={{
        fontSize: '9px', color: '#E67E22', marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS, fontWeight: 600,
      }}>
        SHA-256(B)
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px',
        border: `1px solid #E67E2230`, marginBottom: '14px',
        fontFamily: MONO, fontSize: '12px', lineHeight: '1.8',
        wordBreak: 'break-all', letterSpacing: '1px',
      }}>
        {charsB ? charsB.map((c, i) => (
          <span key={i} style={{
            color: c.changed ? colors.error : '#E67E22',
            fontWeight: c.changed ? 700 : 400,
            background: c.changed ? colors.error + '20' : 'transparent',
            borderRadius: '2px',
          }}>
            {c.char}
          </span>
        )) : (
          <span style={{ color: colors.textDim }}>computing...</span>
        )}
      </div>

      {/* Quick test buttons */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Quick tests
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {[
          { label: '1 char diff', a: 'Hello, Go!', b: 'Hello, Go.' },
          { label: 'Case change', a: 'password', b: 'Password' },
          { label: 'Space added', a: 'abc', b: 'abc ' },
          { label: 'Identical', a: 'same', b: 'same' },
          { label: 'Empty vs A', a: '', b: 'a' },
        ].map(t => (
          <button
            key={t.label}
            onClick={() => { setInputA(t.a); setInputB(t.b); }}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${colors.borderSubtle}`,
              background: colors.bgInput, color: colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {t.label}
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
        {'h := sha256.New()\n'}
        {`h.Write([]byte("${inputA}"))\n`}
        {'hash := fmt.Sprintf("%x", h.Sum(nil))\n'}
        <span style={{ color: colors.textDim }}>// {hashA ? hashA.slice(0, 32) + '...' : '...'}</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} SHA-256 produces a 256-bit (32-byte) hash, shown as 64 hex chars. The{' '}
        <span style={{ color }}>avalanche effect</span> means even a 1-bit input change flips ~50%
        of output bits. In Go, use <span style={{ color }}>sha256.Sum256(data)</span> for a one-shot
        hash or <span style={{ color }}>sha256.New()</span> for streaming data. Hashes are one-way --
        you cannot reverse them to get the original input.
      </div>
    </div>
  );
}
