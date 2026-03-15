/**
 * RandomViz — Interactive random number generation visualization.
 *
 * Analogy: Rolling dice.
 * Pattern: EXPLORATORY — generate random numbers with configurable range.
 */

import { useState, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const DICE_FACES = ['\u2680', '\u2681', '\u2682', '\u2683', '\u2684', '\u2685'];

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

export default function RandomViz({ color }) {
  const [maxN, setMaxN] = useState(100);
  const [currentInt, setCurrentInt] = useState(null);
  const [currentFloat, setCurrentFloat] = useState(null);
  const [history, setHistory] = useState([]);
  const [rolling, setRolling] = useState(false);
  const [diceIdx, setDiceIdx] = useState(0);

  const roll = useCallback(() => {
    setRolling(true);
    setDiceIdx(randomInt(6));
    // Brief animation feel
    const intVal = randomInt(maxN);
    const floatVal = Math.random();
    setTimeout(() => {
      setCurrentInt(intVal);
      setCurrentFloat(floatVal);
      setHistory(prev => [
        { int: intVal, float: floatVal, max: maxN, id: Date.now() },
        ...prev.slice(0, 9),
      ]);
      setRolling(false);
    }, 150);
  }, [maxN]);

  const rollMany = useCallback(() => {
    const newEntries = [];
    for (let i = 0; i < 5; i++) {
      newEntries.push({
        int: randomInt(maxN),
        float: Math.random(),
        max: maxN,
        id: Date.now() + i,
      });
    }
    setCurrentInt(newEntries[0].int);
    setCurrentFloat(newEntries[0].float);
    setDiceIdx(randomInt(6));
    setHistory(prev => [...newEntries, ...prev].slice(0, 10));
  }, [maxN]);

  return (
    <div>
      {/* Dice display */}
      <div style={{
        textAlign: 'center', marginBottom: '14px',
      }}>
        <div style={{
          fontSize: '64px', lineHeight: '1',
          transition: 'transform 0.15s',
          transform: rolling ? 'rotate(20deg)' : 'rotate(0deg)',
          display: 'inline-block',
        }}>
          {DICE_FACES[diceIdx]}
        </div>
        {currentInt !== null && (
          <div style={{
            fontFamily: MONO, fontSize: '32px', fontWeight: 700,
            color, marginTop: '6px',
            transition: 'all 0.2s',
          }}>
            {currentInt}
          </div>
        )}
        {currentFloat !== null && (
          <div style={{
            fontFamily: MONO, fontSize: '14px', color: colors.textMuted, marginTop: '2px',
          }}>
            float: {currentFloat.toFixed(8)}
          </div>
        )}
      </div>

      {/* Range control */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Range (IntN max)
      </div>
      <div style={{
        display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px',
      }}>
        <input
          type="range"
          min={2}
          max={1000}
          value={maxN}
          onChange={e => setMaxN(Number(e.target.value))}
          style={{ flex: 1, accentColor: color }}
        />
        <div style={{
          fontFamily: MONO, fontSize: '14px', color, fontWeight: 600, minWidth: '50px',
          textAlign: 'right',
        }}>
          {maxN}
        </div>
      </div>

      {/* Quick range buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {[6, 10, 20, 100, 256, 1000].map(n => (
          <button
            key={n}
            onClick={() => setMaxN(n)}
            style={{
              padding: '4px 10px', borderRadius: radii.md,
              border: `1px solid ${maxN === n ? color : colors.borderSubtle}`,
              background: maxN === n ? color + '18' : colors.bgInput,
              color: maxN === n ? color : colors.textMuted,
              fontFamily: MONO, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {n}
          </button>
        ))}
      </div>

      {/* Roll buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        <button
          onClick={roll}
          disabled={rolling}
          style={{
            flex: 1, padding: '10px', borderRadius: radii.lg,
            border: `1px solid ${color}`,
            background: color + '20', color,
            fontFamily: SANS, fontSize: '13px', fontWeight: 600,
            cursor: rolling ? 'wait' : 'pointer',
            transition: 'all 0.2s',
          }}
        >
          {'\uD83C\uDFB2'} Roll
        </button>
        <button
          onClick={rollMany}
          style={{
            padding: '10px 16px', borderRadius: radii.lg,
            border: `1px solid ${colors.borderSubtle}`,
            background: colors.bgInput, color: colors.textMuted,
            fontFamily: SANS, fontSize: '13px', cursor: 'pointer',
          }}
        >
          Roll x5
        </button>
      </div>

      {/* Results grid */}
      {currentInt !== null && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Go function results
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '14px',
          }}>
            {[
              { label: 'rand.IntN(n)', value: String(currentInt), note: `[0, ${maxN})` },
              { label: 'rand.Float64()', value: currentFloat.toFixed(6), note: '[0.0, 1.0)' },
              { label: 'rand.IntN(2)', value: String(randomInt(2)), note: 'coin flip' },
            ].map(item => (
              <div key={item.label} style={{
                padding: '8px', borderRadius: radii.md,
                background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
              }}>
                <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', marginBottom: '2px' }}>
                  {item.label}
                </div>
                <div style={{ fontFamily: MONO, fontSize: '13px', color, fontWeight: 600 }}>
                  {item.value}
                </div>
                <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, marginTop: '2px' }}>
                  {item.note}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* History */}
      {history.length > 0 && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Roll history (last 10)
          </div>
          <div style={{
            background: '#0a0a15', borderRadius: radii.lg, padding: '8px',
            border: `1px solid ${colors.borderSubtle}`, marginBottom: '14px',
            maxHeight: '160px', overflowY: 'auto',
          }}>
            {history.map((entry, i) => (
              <div key={entry.id} style={{
                display: 'flex', gap: '12px', padding: '4px 6px',
                borderBottom: i < history.length - 1 ? `1px solid ${colors.borderPrimary}` : 'none',
                fontFamily: MONO, fontSize: '11px',
                opacity: 1 - i * 0.07,
              }}>
                <span style={{ color: colors.textDim, minWidth: '16px' }}>#{history.length - i}</span>
                <span style={{ color }}>IntN({entry.max}) = {entry.int}</span>
                <span style={{ color: colors.textMuted }}>Float64() = {entry.float.toFixed(6)}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent (math/rand/v2)</span>{'\n'}
        {`n := rand.IntN(${maxN})`}{'  '}<span style={{ color: colors.textDim }}>// [0, {maxN})</span>{'\n'}
        {'f := rand.Float64()'}{'  '}<span style={{ color: colors.textDim }}>// [0.0, 1.0)</span>{'\n'}
        {'coin := rand.IntN(2)'}{'  '}<span style={{ color: colors.textDim }}>// 0 or 1</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go 1.22+ uses <span style={{ color }}>math/rand/v2</span> with automatic seeding --
        no more <span style={{ color }}>rand.Seed()</span> needed. Use{' '}
        <span style={{ color }}>rand.IntN(n)</span> for integers in [0, n) and{' '}
        <span style={{ color }}>rand.Float64()</span> for floats in [0.0, 1.0). For
        cryptographic randomness, use <span style={{ color }}>crypto/rand</span> instead.
      </div>
    </div>
  );
}
