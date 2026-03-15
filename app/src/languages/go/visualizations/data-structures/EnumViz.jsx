/**
 * EnumViz — Enum with iota visualization.
 *
 * Shows: const block with iota counting, custom type pattern,
 * String() representation, auto-increment animation, adding new values.
 */

import { useState, useRef, useEffect } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const MONO = "'JetBrains Mono', monospace";

const DEFAULT_ENUMS = [
  { name: 'StateIdle', value: 0, stringVal: '"idle"' },
  { name: 'StateRunning', value: 1, stringVal: '"running"' },
  { name: 'StateStopped', value: 2, stringVal: '"stopped"' },
];

export default function EnumViz({ color }) {
  const [enums, setEnums] = useState(DEFAULT_ENUMS);
  const [selected, setSelected] = useState(null);
  const [animating, setAnimating] = useState(false);
  const [animIdx, setAnimIdx] = useState(-1);
  const [newName, setNewName] = useState('');
  const [showString, setShowString] = useState(false);
  const timerRef = useRef(null);

  // Animate iota counting
  const runAnimation = () => {
    if (animating) return;
    setAnimating(true);
    setAnimIdx(-1);
    setSelected(null);
    let i = 0;
    timerRef.current = setInterval(() => {
      if (i >= enums.length) {
        clearInterval(timerRef.current);
        setAnimating(false);
        setAnimIdx(-1);
        return;
      }
      setAnimIdx(i);
      i++;
    }, 600);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const addEnum = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const nextVal = enums.length;
    setEnums(prev => [...prev, {
      name: trimmed,
      value: nextVal,
      stringVal: `"${trimmed.toLowerCase()}"`,
    }]);
    setNewName('');
  };

  const reset = () => {
    clearInterval(timerRef.current);
    setEnums(DEFAULT_ENUMS);
    setSelected(null);
    setAnimating(false);
    setAnimIdx(-1);
    setShowString(false);
  };

  return (
    <div>
      {/* Type definition header */}
      <div style={{
        fontFamily: MONO, fontSize: '12px', color: colors.textSecondary,
        marginBottom: '4px',
      }}>
        <span style={{ color }}>type</span> ServerState <span style={{ color: colors.textDim }}>int</span>
      </div>
      <div style={{
        fontFamily: MONO, fontSize: '11px', color: colors.textDim,
        marginBottom: '12px',
      }}>
        <span style={{ color: colors.textMuted }}>// Custom type backed by int</span>
      </div>

      {/* Const block visualization */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '12px',
      }}>
        <div style={{
          background: color + '18', padding: '8px 14px',
          borderBottom: `1px solid ${color}40`,
          fontFamily: MONO, fontSize: '12px', color,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>const (</span>
          <span style={{ fontSize: '10px', color: colors.textDim }}>iota = auto-incrementing</span>
        </div>

        <div style={{ padding: '6px 0' }}>
          {enums.map((e, i) => {
            const isAnimHere = animIdx === i;
            const isSelected = selected === i;
            const isActive = isAnimHere || isSelected;

            return (
              <div
                key={i}
                onClick={() => !animating && setSelected(isSelected ? null : i)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 14px', cursor: animating ? 'default' : 'pointer',
                  background: isActive ? color + '12' : 'transparent',
                  borderLeft: `3px solid ${isActive ? color : 'transparent'}`,
                  transition: 'all 0.25s',
                }}
              >
                {/* Name */}
                <span style={{
                  fontFamily: MONO, fontSize: '13px', flex: 1,
                  color: isActive ? color : colors.textSecondary, fontWeight: isActive ? 600 : 400,
                }}>
                  {e.name}
                </span>

                {/* iota label on first row */}
                {i === 0 && (
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: colors.textDim }}>
                    = iota
                  </span>
                )}

                {/* Value badge */}
                <div style={{
                  minWidth: '28px', textAlign: 'center', padding: '3px 8px',
                  borderRadius: radii.md, fontFamily: MONO, fontSize: '12px',
                  fontWeight: 600,
                  background: isAnimHere ? colors.warning + '25' : (isActive ? color + '20' : colors.bgPrimary),
                  color: isAnimHere ? colors.warning : (isActive ? color : colors.textDim),
                  border: `1px solid ${isAnimHere ? colors.warning : (isActive ? color + '60' : colors.borderSubtle)}`,
                  transition: 'all 0.3s',
                  transform: isAnimHere ? 'scale(1.15)' : 'scale(1)',
                }}>
                  {e.value}
                </div>

                {/* String() value */}
                {showString && (
                  <span style={{
                    fontFamily: MONO, fontSize: '11px', color: colors.success,
                    transition: 'opacity 0.3s', opacity: isActive ? 1 : 0.6,
                  }}>
                    {'\u2192'} {e.stringVal}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div style={{
          padding: '4px 14px 8px', fontFamily: MONO, fontSize: '12px', color,
        }}>
          )
        </div>
      </div>

      {/* Selected detail */}
      {selected !== null && !animating && (
        <div style={{
          background: color + '10', border: `1px solid ${color}30`,
          borderRadius: radii.lg, padding: '10px', marginBottom: '12px',
          fontFamily: MONO, fontSize: '12px',
        }}>
          <div style={{ color: colors.textSecondary, marginBottom: '4px' }}>
            {enums[selected].name} <span style={{ color: colors.textDim }}>ServerState</span> = <span style={{ color }}>{enums[selected].value}</span>
          </div>
          <div style={{ color: colors.textDim, fontSize: '11px' }}>
            .String() {'\u2192'} <span style={{ color: colors.success }}>{enums[selected].stringVal}</span>
          </div>
        </div>
      )}

      {/* Add new enum value */}
      <div style={{
        display: 'flex', gap: '6px', marginBottom: '10px',
      }}>
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addEnum()}
          placeholder="StatePaused"
          style={{
            flex: 1, background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
            borderRadius: radii.md, padding: '7px 10px', color: colors.textSecondary,
            fontFamily: MONO, fontSize: '12px', outline: 'none',
          }}
        />
        <button onClick={addEnum} style={{
          padding: '7px 14px', borderRadius: radii.md,
          border: `1px solid ${colors.success}`, background: colors.success + '15',
          color: colors.success, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          + Add (iota={enums.length})
        </button>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        <button onClick={runAnimation} disabled={animating} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${animating ? colors.textDim : colors.warning}`,
          background: animating ? colors.bgPrimary : colors.warning + '15',
          color: animating ? colors.textDim : colors.warning,
          cursor: animating ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {animating ? 'Counting...' : '\u25B6 Animate iota'}
        </button>
        <button onClick={() => setShowString(s => !s)} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${showString ? colors.success : colors.borderSubtle}`,
          background: showString ? colors.success + '15' : colors.bgPrimary,
          color: showString ? colors.success : colors.textMuted,
          cursor: 'pointer', fontFamily: 'inherit',
        }}>
          {showString ? 'Hide' : 'Show'} String()
        </button>
        <button onClick={reset} style={{
          padding: '8px 14px', borderRadius: radii.lg, fontSize: '12px',
          border: `1px solid ${colors.borderSubtle}`, background: '#1a1a2e',
          color: colors.textMuted, cursor: 'pointer', fontFamily: 'inherit',
        }}>Reset</button>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px',
      }}>
        Go has no enum keyword. Instead, use a custom type + const block with iota. Each constant auto-increments from 0. Add a String() method for readable output.
      </div>
    </div>
  );
}
