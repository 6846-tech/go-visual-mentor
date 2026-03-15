/**
 * VariadicViz -- Interactive data visualization for Go variadic functions.
 * Analogy: Shopping bag -- throw in any number of items.
 * Shows sum(nums ...int), add/remove args, and spread syntax.
 */
import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;

export default function VariadicViz({ color }) {
  const [nums, setNums] = useState([1, 2, 3]);
  const [log, setLog] = useState(['sum(1, 2, 3) = 6']);
  const [showSpread, setShowSpread] = useState(false);
  const [nextVal, setNextVal] = useState(4);

  const sum = (arr) => arr.reduce((acc, n) => acc + n, 0);
  const total = sum(nums);

  const addNum = () => {
    const val = nextVal;
    const newNums = [...nums, val];
    setNums(newNums);
    setLog(prev => [`+ added ${val}, sum(${newNums.join(', ')}) = ${sum(newNums)}`, ...prev].slice(0, 8));
    setNextVal(val + 1);
  };

  const removeNum = (idx) => {
    const removed = nums[idx];
    const newNums = nums.filter((_, i) => i !== idx);
    setNums(newNums);
    if (newNums.length > 0) {
      setLog(prev => [`- removed ${removed}, sum(${newNums.join(', ')}) = ${sum(newNums)}`, ...prev].slice(0, 8));
    } else {
      setLog(prev => [`- removed ${removed}, sum() = 0`, ...prev].slice(0, 8));
    }
  };

  const reset = () => {
    setNums([1, 2, 3]);
    setLog(['sum(1, 2, 3) = 6']);
    setNextVal(4);
    setShowSpread(false);
  };

  return (
    <div>
      {/* Signature */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.xl, padding: '12px 16px',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ fontFamily: MONO, fontSize: '13px' }}>
          <span style={{ color }}>func</span>{' '}
          <span style={{ color: colors.textPrimary }}>sum</span>
          <span style={{ color: colors.textDim }}>(</span>
          <span style={{ color: colors.warning }}>nums</span>{' '}
          <span style={{ color }}>...</span>
          <span style={{ color: colors.info }}>int</span>
          <span style={{ color: colors.textDim }}>)</span>{' '}
          <span style={{ color: colors.success }}>int</span>
        </div>
        <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '4px' }}>
          ...int means "zero or more ints" -- nums becomes a []int inside the function
        </div>
      </div>

      {/* Shopping bag visual */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        <div style={{
          background: color + '18', padding: '8px 14px',
          borderBottom: `1px solid ${color}40`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontFamily: MONO, fontSize: '12px', color }}>
            sum({nums.length === 0 ? '' : '...'})
          </span>
          <span style={{ fontSize: '10px', color: colors.textDim }}>
            {nums.length} arg{nums.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Arguments grid */}
        <div style={{
          padding: '12px', minHeight: '60px',
          display: 'flex', flexWrap: 'wrap', gap: '6px',
          alignItems: 'center',
        }}>
          {nums.length === 0 && (
            <div style={{ color: colors.textGhost, fontSize: '12px', fontFamily: MONO, width: '100%', textAlign: 'center', padding: '10px' }}>
              No arguments -- sum() = 0
            </div>
          )}
          {nums.map((n, i) => (
            <button key={i} onClick={() => removeNum(i)} title="Click to remove" style={{
              padding: '8px 14px', borderRadius: radii.lg,
              border: `1px solid ${color}50`,
              background: color + '15',
              color: colors.textPrimary,
              fontFamily: MONO, fontSize: '16px', fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s',
              position: 'relative',
            }}>
              {n}
              <span style={{
                position: 'absolute', top: '-4px', right: '-4px',
                width: '14px', height: '14px', borderRadius: '50%',
                background: colors.error, color: '#fff', fontSize: '9px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                lineHeight: '1',
              }}>x</span>
            </button>
          ))}

          {/* Add button */}
          <button onClick={addNum} style={{
            padding: '8px 14px', borderRadius: radii.lg,
            border: `2px dashed ${colors.success}50`,
            background: 'transparent',
            color: colors.success, fontFamily: MONO, fontSize: '16px',
            cursor: 'pointer', transition: 'all 0.2s',
          }}>
            +{nextVal}
          </button>
        </div>

        {/* Sum display */}
        <div style={{
          background: colors.success + '10', padding: '12px',
          borderTop: `1px solid ${colors.success}30`, textAlign: 'center',
        }}>
          <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Return Value
          </div>
          <div style={{
            fontFamily: MONO, fontSize: '28px', fontWeight: 700, color: colors.success,
            transition: 'all 0.2s',
          }}>
            {total}
          </div>
        </div>
      </div>

      {/* Spread syntax toggle */}
      <button onClick={() => setShowSpread(!showSpread)} style={{
        width: '100%', padding: '8px', borderRadius: radii.lg, fontSize: '12px',
        border: `1px solid ${showSpread ? color : colors.borderSubtle}`,
        background: showSpread ? color + '15' : colors.bgInput,
        color: showSpread ? color : colors.textMuted,
        cursor: 'pointer', fontFamily: 'inherit', marginBottom: '10px',
      }}>
        {showSpread ? '\u2714 ' : ''}Show Slice Spread Syntax (nums...)
      </button>

      {showSpread && (
        <div style={{
          background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
          fontFamily: MONO, fontSize: '11px', lineHeight: '1.6', marginBottom: '10px',
        }}>
          <div style={{ color: colors.textDim }}>// Pass a slice to a variadic function:</div>
          <div>
            <span style={{ color: colors.textSecondary }}>nums := []</span>
            <span style={{ color: colors.info }}>int</span>
            <span style={{ color: colors.textDim }}>{`{`}</span>
            <span style={{ color: colors.warning }}>{nums.join(', ') || ''}</span>
            <span style={{ color: colors.textDim }}>{`}`}</span>
          </div>
          <div>
            <span style={{ color: colors.textSecondary }}>total := sum(nums</span>
            <span style={{ color }}>...</span>
            <span style={{ color: colors.textSecondary }}>)</span>
            <span style={{ color: colors.textMuted }}> // spread the slice</span>
          </div>
          <div style={{ marginTop: '6px', color: colors.success }}>
            // total = {total}
          </div>
        </div>
      )}

      {/* Operation log */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '8px 12px',
        marginBottom: '10px', maxHeight: '100px', overflowY: 'auto',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Log
        </div>
        {log.map((entry, i) => (
          <div key={i} style={{
            fontFamily: MONO, fontSize: '10px',
            color: i === 0 ? colors.textSecondary : colors.textDim,
            padding: '2px 0',
            opacity: 1 - (i * 0.1),
          }}>
            {entry}
          </div>
        ))}
      </div>

      {/* Reset */}
      <button onClick={reset} style={{
        width: '100%', padding: '8px', borderRadius: radii.lg, fontSize: '12px',
        border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
        color: colors.textMuted, cursor: 'pointer', fontFamily: 'inherit',
        marginBottom: '10px',
      }}>Reset</button>

      {/* Insight */}
      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Variadic functions accept <span style={{ color }}>any number of arguments</span> using the ... syntax.
        Inside the function, the variadic parameter is a <span style={{ color }}>[]slice</span>.
        To pass a slice, use the <span style={{ color }}>spread operator: nums...</span>
      </div>
    </div>
  );
}
