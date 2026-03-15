/**
 * RunesViz — Interactive Strings & Runes visualization.
 *
 * Shows byte-level vs rune-level string handling in Go.
 * Analogy: A necklace of beads -- some characters need multiple beads (bytes).
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

/**
 * Encode a string into UTF-8 bytes and rune info, simulating Go's behavior.
 */
function analyzeString(str) {
  const encoder = new TextEncoder();
  const bytes = Array.from(encoder.encode(str));

  const runes = [];
  let byteIdx = 0;
  for (const char of str) {
    const charBytes = Array.from(encoder.encode(char));
    const codePoint = char.codePointAt(0);
    runes.push({
      char,
      codePoint,
      hex: 'U+' + codePoint.toString(16).toUpperCase().padStart(4, '0'),
      bytes: charBytes,
      byteOffset: byteIdx,
      byteCount: charBytes.length,
    });
    byteIdx += charBytes.length;
  }

  return { bytes, runes, byteLen: bytes.length, runeCount: runes.length };
}

function getByteCountLabel(n) {
  if (n === 1) return 'ASCII (1 byte)';
  if (n === 2) return '2-byte UTF-8';
  if (n === 3) return '3-byte UTF-8 (CJK)';
  if (n === 4) return '4-byte UTF-8 (emoji)';
  return `${n}-byte`;
}

function getByteCountColor(n) {
  if (n === 1) return '#5DC9A3';
  if (n === 2) return '#3498DB';
  if (n === 3) return '#F6A623';
  if (n === 4) return '#E74C3C';
  return '#888';
}

export default function RunesViz({ color }) {
  const [inputStr, setInputStr] = useState('Hello, \u4E16\u754C');
  const [selectedRune, setSelectedRune] = useState(null);
  const [showRangeDemo, setShowRangeDemo] = useState(false);

  const analysis = analyzeString(inputStr);

  const selectedRuneData = selectedRune !== null ? analysis.runes[selectedRune] : null;

  return (
    <div>
      {/* Input field */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Enter a string
        </div>
        <input
          value={inputStr}
          onChange={e => { setInputStr(e.target.value); setSelectedRune(null); }}
          style={{
            width: '100%', boxSizing: 'border-box',
            background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
            borderRadius: radii.md, padding: '8px 10px',
            color: colors.textPrimary, fontFamily: MONO, fontSize: '14px',
            outline: 'none',
          }}
          placeholder="Type a string with multi-byte characters..."
        />
      </div>

      {/* len() vs RuneCount comparison */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <div style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          background: colors.bgInput, border: `1px solid ${color}40`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '9px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            len(s)
          </div>
          <div style={{ fontFamily: MONO, fontSize: '22px', fontWeight: 700, color }}>
            {analysis.byteLen}
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '2px' }}>bytes</div>
        </div>
        <div style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          background: colors.bgInput, border: `1px solid ${colors.warning}40`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '9px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
            RuneCount
          </div>
          <div style={{ fontFamily: MONO, fontSize: '22px', fontWeight: 700, color: colors.warning }}>
            {analysis.runeCount}
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '2px' }}>runes</div>
        </div>
        {analysis.byteLen !== analysis.runeCount && (
          <div style={{
            flex: 1, padding: '10px', borderRadius: radii.lg,
            background: colors.error + '10', border: `1px solid ${colors.error}40`,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '9px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
              Difference
            </div>
            <div style={{ fontFamily: MONO, fontSize: '22px', fontWeight: 700, color: colors.error }}>
              +{analysis.byteLen - analysis.runeCount}
            </div>
            <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '2px' }}>extra bytes</div>
          </div>
        )}
      </div>

      {/* Rune visualization -- click to inspect */}
      <div style={{ marginBottom: '4px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Runes (click to inspect)
        </div>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px',
        }}>
          {analysis.runes.map((r, i) => {
            const byteColor = getByteCountColor(r.byteCount);
            const isSelected = selectedRune === i;
            return (
              <button
                key={i}
                onClick={() => setSelectedRune(isSelected ? null : i)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  padding: '6px 8px', borderRadius: radii.md,
                  border: `2px solid ${isSelected ? byteColor : colors.borderSubtle}`,
                  background: isSelected ? byteColor + '15' : colors.bgInput,
                  cursor: 'pointer', transition: 'all 0.2s',
                  minWidth: '36px',
                }}
              >
                <div style={{
                  fontFamily: MONO, fontSize: '16px', color: colors.textPrimary,
                  marginBottom: '2px',
                }}>
                  {r.char === ' ' ? '\u2423' : r.char}
                </div>
                <div style={{
                  fontSize: '8px', color: byteColor, fontWeight: 600,
                  fontFamily: MONO,
                }}>
                  {r.byteCount}B
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Byte array visualization */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Byte array [{analysis.byteLen}]byte
        </div>
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '2px',
          padding: '8px', background: '#0a0a15', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
        }}>
          {analysis.bytes.map((b, i) => {
            // Find which rune owns this byte
            const ownerRune = analysis.runes.find(r =>
              i >= r.byteOffset && i < r.byteOffset + r.byteCount
            );
            const runeIdx = ownerRune ? analysis.runes.indexOf(ownerRune) : -1;
            const byteColor = ownerRune ? getByteCountColor(ownerRune.byteCount) : '#555';
            const isHighlighted = selectedRune !== null && runeIdx === selectedRune;

            return (
              <div
                key={i}
                onClick={() => setSelectedRune(runeIdx >= 0 ? (selectedRune === runeIdx ? null : runeIdx) : null)}
                style={{
                  padding: '3px 4px', borderRadius: '3px',
                  background: isHighlighted ? byteColor + '25' : 'transparent',
                  border: `1px solid ${isHighlighted ? byteColor : 'transparent'}`,
                  fontFamily: MONO, fontSize: '10px',
                  color: isHighlighted ? byteColor : colors.textDim,
                  cursor: 'pointer', transition: 'all 0.2s',
                  minWidth: '24px', textAlign: 'center',
                }}
              >
                {b.toString(16).padStart(2, '0')}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected rune detail */}
      {selectedRuneData && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg, padding: '12px',
          marginBottom: '14px',
          border: `1px solid ${getByteCountColor(selectedRuneData.byteCount)}40`,
          transition: 'all 0.2s',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px',
          }}>
            <div style={{
              fontSize: '32px', fontFamily: MONO, color: colors.textPrimary,
              background: getByteCountColor(selectedRuneData.byteCount) + '15',
              padding: '4px 12px', borderRadius: radii.md,
              border: `1px solid ${getByteCountColor(selectedRuneData.byteCount)}40`,
            }}>
              {selectedRuneData.char === ' ' ? '\u2423' : selectedRuneData.char}
            </div>
            <div>
              <div style={{
                fontFamily: MONO, fontSize: '13px', color: getByteCountColor(selectedRuneData.byteCount),
                fontWeight: 600, marginBottom: '2px',
              }}>
                {selectedRuneData.hex}
              </div>
              <div style={{ fontSize: '10px', color: colors.textMuted }}>
                {getByteCountLabel(selectedRuneData.byteCount)}
              </div>
            </div>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px',
          }}>
            <div style={{
              background: '#0a0a15', borderRadius: radii.md, padding: '8px',
            }}>
              <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '4px', fontFamily: SANS }}>
                CODEPOINT
              </div>
              <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
                {selectedRuneData.codePoint} (0x{selectedRuneData.codePoint.toString(16).toUpperCase()})
              </div>
            </div>
            <div style={{
              background: '#0a0a15', borderRadius: radii.md, padding: '8px',
            }}>
              <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '4px', fontFamily: SANS }}>
                UTF-8 BYTES
              </div>
              <div style={{ fontFamily: MONO, fontSize: '12px', color: getByteCountColor(selectedRuneData.byteCount) }}>
                [{selectedRuneData.bytes.map(b => '0x' + b.toString(16).toUpperCase().padStart(2, '0')).join(', ')}]
              </div>
            </div>
            <div style={{
              background: '#0a0a15', borderRadius: radii.md, padding: '8px',
            }}>
              <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '4px', fontFamily: SANS }}>
                BYTE OFFSET
              </div>
              <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
                s[{selectedRuneData.byteOffset}:{selectedRuneData.byteOffset + selectedRuneData.byteCount}]
              </div>
            </div>
            <div style={{
              background: '#0a0a15', borderRadius: radii.md, padding: '8px',
            }}>
              <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '4px', fontFamily: SANS }}>
                RUNE INDEX
              </div>
              <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
                rune #{selectedRune} of {analysis.runeCount}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Range iteration demo toggle */}
      <button
        onClick={() => setShowRangeDemo(!showRangeDemo)}
        style={{
          width: '100%', padding: '8px', borderRadius: radii.lg,
          border: `1px solid ${showRangeDemo ? color : colors.borderSubtle}`,
          background: showRangeDemo ? color + '12' : colors.bgInput,
          color: showRangeDemo ? color : colors.textMuted,
          cursor: 'pointer', fontFamily: MONO, fontSize: '11px',
          marginBottom: '12px', transition: 'all 0.2s',
        }}
      >
        {showRangeDemo ? '\u25BC' : '\u25B6'} for i, r := range s {"{ ... }"}
      </button>

      {showRangeDemo && (
        <div style={{
          background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
          fontFamily: MONO, fontSize: '11px', lineHeight: '1.7',
          marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
          maxHeight: '200px', overflowY: 'auto',
        }}>
          <div style={{ color: colors.textDim, marginBottom: '6px' }}>
            {'// range iterates by rune, not byte'}
          </div>
          {analysis.runes.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: '8px' }}>
              <span style={{ color: colors.textDim, minWidth: '20px' }}>{r.byteOffset}:</span>
              <span style={{ color: getByteCountColor(r.byteCount), minWidth: '28px' }}>
                {`'${r.char === ' ' ? ' ' : r.char}'`}
              </span>
              <span style={{ color: colors.textDim }}>
                ({r.hex}, {r.byteCount} byte{r.byteCount > 1 ? 's' : ''})
              </span>
            </div>
          ))}
          <div style={{ color: colors.textDim, marginTop: '6px', fontSize: '10px' }}>
            {'// Note: i jumps by byte count, not by 1'}
          </div>
        </div>
      )}

      {/* Byte count legend */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px',
      }}>
        {[1, 2, 3, 4].map(n => {
          const count = analysis.runes.filter(r => r.byteCount === n).length;
          if (count === 0) return null;
          return (
            <div key={n} style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              fontSize: '10px', color: getByteCountColor(n),
            }}>
              <div style={{
                width: '8px', height: '8px', borderRadius: '2px',
                background: getByteCountColor(n),
              }} />
              <span style={{ fontFamily: MONO }}>{count}x</span>
              <span style={{ color: colors.textDim }}>{getByteCountLabel(n)}</span>
            </div>
          );
        })}
      </div>

      {/* Quick presets */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '12px',
      }}>
        {[
          { label: 'ASCII', value: 'Hello, Go!' },
          { label: 'CJK', value: 'Hello, \u4E16\u754C' },
          { label: 'Emoji', value: 'Go \uD83D\uDE80\uD83C\uDF1F\u2728' },
          { label: 'Mixed', value: 'caf\u00E9 \u2615 \u{1F1EF}\u{1F1F5}' },
        ].map(p => (
          <button key={p.label} onClick={() => { setInputStr(p.value); setSelectedRune(null); }} style={{
            padding: '4px 10px', borderRadius: radii.sm,
            border: `1px solid ${inputStr === p.value ? color : colors.borderSubtle}`,
            background: inputStr === p.value ? color + '15' : 'transparent',
            color: inputStr === p.value ? color : colors.textMuted,
            fontSize: '10px', cursor: 'pointer', fontFamily: SANS,
            transition: 'all 0.2s',
          }}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Go code equivalent */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        {`s := "${inputStr}"\nfmt.Println(len(s))                    // ${analysis.byteLen} (bytes)\nfmt.Println(utf8.RuneCountInString(s)) // ${analysis.runeCount} (runes)`}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} In Go, <span style={{ color }}>len(s)</span> returns the number of <span style={{ color }}>bytes</span>, not
        characters. Use <span style={{ color: colors.warning }}>utf8.RuneCountInString(s)</span> for
        the actual character count. The <span style={{ color }}>range</span> loop iterates by rune,
        automatically handling multi-byte characters -- the index jumps by each rune's byte width.
      </div>
    </div>
  );
}
