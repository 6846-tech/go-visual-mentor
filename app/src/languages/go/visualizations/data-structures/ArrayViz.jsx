/**
 * ArrayViz — Fixed-size array visualization with lockers metaphor.
 *
 * Shows: fixed slots, zero-value init, index-based access, type identity
 * ([5]int != [4]int), and a 2D array grid.
 */

import { useState } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const MONO = "'JetBrains Mono', monospace";

export default function ArrayViz({ color }) {
  const [tab, setTab] = useState('basics'); // 'basics' | 'types' | '2d'

  // --- Basics tab state ---
  const [slots, setSlots] = useState([0, 0, 0, 0, 0]);
  const [editing, setEditing] = useState(null);
  const [editVal, setEditVal] = useState('');
  const [lastAction, setLastAction] = useState('All slots initialized to zero value (0)');

  const startEdit = (i) => {
    setEditing(i);
    setEditVal(String(slots[i]));
  };

  const commitEdit = () => {
    if (editing === null) return;
    const num = parseInt(editVal, 10);
    if (!isNaN(num)) {
      setSlots(prev => {
        const next = [...prev];
        next[editing] = num;
        return next;
      });
      setLastAction(`arr[${editing}] = ${num}`);
    }
    setEditing(null);
  };

  const resetArray = () => {
    setSlots([0, 0, 0, 0, 0]);
    setEditing(null);
    setLastAction('Array reset to zero values');
  };

  // --- 2D tab state ---
  const [grid, setGrid] = useState([
    [0, 0, 0],
    [0, 0, 0],
  ]);
  const [gridEditing, setGridEditing] = useState(null);
  const [gridVal, setGridVal] = useState('');

  const startGridEdit = (r, c) => {
    setGridEditing({ r, c });
    setGridVal(String(grid[r][c]));
  };

  const commitGridEdit = () => {
    if (!gridEditing) return;
    const num = parseInt(gridVal, 10);
    if (!isNaN(num)) {
      setGrid(prev => {
        const next = prev.map(row => [...row]);
        next[gridEditing.r][gridEditing.c] = num;
        return next;
      });
    }
    setGridEditing(null);
  };

  // --- Tabs ---
  const tabs = [
    { key: 'basics', label: '[5]int Basics' },
    { key: 'types', label: 'Type Identity' },
    { key: '2d', label: '2D Array' },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            flex: 1, padding: '7px', borderRadius: radii.lg, fontSize: '11px',
            border: `1px solid ${tab === t.key ? color : colors.borderSubtle}`,
            background: tab === t.key ? color + '18' : colors.bgPrimary,
            color: tab === t.key ? color : colors.textMuted,
            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      {/* === BASICS TAB === */}
      {tab === 'basics' && (
        <div>
          {/* Type label */}
          <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textMuted, marginBottom: '10px' }}>
            <span style={{ color }}>var</span> arr <span style={{ color: colors.textDim }}>[5]int</span>
          </div>

          {/* Fixed locker slots */}
          <div style={{ display: 'flex', gap: '5px', marginBottom: '14px' }}>
            {slots.map((val, i) => {
              const isEditing = editing === i;
              return (
                <div key={i} onClick={() => !isEditing && startEdit(i)} style={{
                  flex: 1, minWidth: 0, height: 60, borderRadius: radii.lg,
                  border: `2px solid ${isEditing ? colors.warning : color}`,
                  background: isEditing ? colors.warning + '12' : color + '0a',
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', cursor: isEditing ? 'default' : 'pointer',
                  transition: 'all 0.25s', position: 'relative',
                }}>
                  <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '2px' }}>[{i}]</div>
                  {isEditing ? (
                    <input
                      autoFocus
                      value={editVal}
                      onChange={e => setEditVal(e.target.value)}
                      onBlur={commitEdit}
                      onKeyDown={e => e.key === 'Enter' && commitEdit()}
                      style={{
                        width: '36px', textAlign: 'center', background: 'transparent',
                        border: 'none', outline: 'none', color: colors.warning,
                        fontFamily: MONO, fontSize: '16px', fontWeight: 600,
                      }}
                    />
                  ) : (
                    <div style={{ fontFamily: MONO, fontSize: '16px', fontWeight: 600, color: val === 0 ? colors.textDim : color }}>
                      {val}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Lock icon row — fixed size emphasis */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            marginBottom: '12px', fontSize: '11px', color: colors.textMuted,
          }}>
            <span style={{ fontSize: '14px' }}>&#128274;</span>
            Fixed size: exactly 5 slots. Cannot grow or shrink.
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
            <button onClick={resetArray} style={{
              flex: 1, padding: '8px', borderRadius: radii.lg,
              border: `1px solid ${colors.borderSubtle}`, background: '#1a1a2e',
              color: colors.textMuted, fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
            }}>Reset to zero values</button>
          </div>

          {/* Log */}
          <div style={{
            fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
            borderRadius: radii.lg, padding: '10px', fontFamily: MONO,
          }}>
            {lastAction}
          </div>
        </div>
      )}

      {/* === TYPE IDENTITY TAB === */}
      {tab === 'types' && <TypeIdentityPanel color={color} />}

      {/* === 2D ARRAY TAB === */}
      {tab === '2d' && (
        <div>
          <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.textMuted, marginBottom: '10px' }}>
            <span style={{ color }}>var</span> grid <span style={{ color: colors.textDim }}>[2][3]int</span>
          </div>

          {/* Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '14px' }}>
            {grid.map((row, r) => (
              <div key={r} style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <div style={{ fontSize: '10px', color: colors.textDim, width: '24px', textAlign: 'right', fontFamily: MONO }}>[{r}]</div>
                {row.map((val, c) => {
                  const isEd = gridEditing && gridEditing.r === r && gridEditing.c === c;
                  return (
                    <div key={c} onClick={() => !isEd && startGridEdit(r, c)} style={{
                      width: 56, height: 48, borderRadius: radii.md,
                      border: `2px solid ${isEd ? colors.warning : color}`,
                      background: isEd ? colors.warning + '12' : color + '08',
                      display: 'flex', flexDirection: 'column', alignItems: 'center',
                      justifyContent: 'center', cursor: isEd ? 'default' : 'pointer',
                      transition: 'all 0.25s',
                    }}>
                      <div style={{ fontSize: '8px', color: colors.textDim }}>[{r}][{c}]</div>
                      {isEd ? (
                        <input autoFocus value={gridVal}
                          onChange={e => setGridVal(e.target.value)}
                          onBlur={commitGridEdit}
                          onKeyDown={e => e.key === 'Enter' && commitGridEdit()}
                          style={{
                            width: '32px', textAlign: 'center', background: 'transparent',
                            border: 'none', outline: 'none', color: colors.warning,
                            fontFamily: MONO, fontSize: '14px', fontWeight: 600,
                          }}
                        />
                      ) : (
                        <div style={{ fontFamily: MONO, fontSize: '14px', fontWeight: 600, color: val === 0 ? colors.textDim : color }}>
                          {val}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{
            fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
            borderRadius: radii.lg, padding: '10px',
          }}>
            A 2D array is an array of arrays. Each inner [3]int is a contiguous block. Click any cell to edit its value.
          </div>
        </div>
      )}
    </div>
  );
}

/* --- Type Identity sub-panel --- */
function TypeIdentityPanel({ color }) {
  const [highlight, setHighlight] = useState(null);

  const types = [
    { name: '[5]int', slots: 5, color: color },
    { name: '[4]int', slots: 4, color: '#E74C3C' },
    { name: '[5]int', slots: 5, color: color },
  ];

  return (
    <div>
      <div style={{ fontSize: '12px', color: colors.textMuted, marginBottom: '12px' }}>
        Click two types to compare. In Go, the length is part of the type.
      </div>

      {types.map((t, i) => (
        <div key={i} onClick={() => setHighlight(i)} style={{
          display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px',
          padding: '8px 10px', borderRadius: radii.lg,
          border: `1px solid ${highlight === i ? t.color : colors.borderSubtle}`,
          background: highlight === i ? t.color + '10' : 'transparent',
          cursor: 'pointer', transition: 'all 0.2s',
        }}>
          <span style={{ fontFamily: MONO, fontSize: '13px', color: t.color, minWidth: '60px' }}>{t.name}</span>
          <div style={{ display: 'flex', gap: '3px' }}>
            {Array.from({ length: t.slots }).map((_, j) => (
              <div key={j} style={{
                width: 22, height: 22, borderRadius: radii.sm,
                border: `1.5px solid ${t.color}60`,
                background: t.color + '15',
              }} />
            ))}
          </div>
        </div>
      ))}

      {/* Comparison results */}
      <div style={{
        marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '6px',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
          borderRadius: radii.lg, background: colors.success + '10',
          border: `1px solid ${colors.success}30`,
        }}>
          <span style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
            [5]int == [5]int
          </span>
          <span style={{ fontSize: '12px', color: colors.success, fontWeight: 600 }}>
            &#10003; same type
          </span>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px',
          borderRadius: radii.lg, background: colors.error + '10',
          border: `1px solid ${colors.error}30`,
        }}>
          <span style={{ fontFamily: MONO, fontSize: '12px', color: colors.textSecondary }}>
            [5]int == [4]int
          </span>
          <span style={{ fontSize: '12px', color: colors.error, fontWeight: 600 }}>
            &#10007; different types!
          </span>
        </div>
      </div>

      <div style={{
        marginTop: '12px', fontSize: '11px', color: colors.textMuted,
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px',
      }}>
        Unlike slices, an array's length is baked into its type at compile time. [5]int and [4]int are completely different types and cannot be assigned to each other.
      </div>
    </div>
  );
}
