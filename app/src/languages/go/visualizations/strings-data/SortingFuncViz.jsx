/**
 * SortingFuncViz — Interactive custom sort criteria visualization.
 *
 * Analogy: Sorting students by height instead of name — different criteria, same data.
 * Pattern: EXPLORATORY — toggle between sort criteria, see same data reorder.
 */

import { useState, useEffect, useRef } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const initialFruits = ['peach', 'kiwi', 'banana', 'apple', 'fig'];

const criteria = [
  {
    key: 'alpha',
    label: 'Alphabetical',
    sort: (a, b) => a < b ? -1 : a > b ? 1 : 0,
    code: `slices.SortFunc(fruits, func(a, b string) int {
    return cmp.Compare(a, b)
})`,
    desc: 'cmp.Compare(a, b) returns -1, 0, or 1',
  },
  {
    key: 'length',
    label: 'By Length',
    sort: (a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0),
    code: `slices.SortFunc(fruits, func(a, b string) int {
    return cmp.Compare(len(a), len(b))
})`,
    desc: 'Shorter strings first; ties broken alphabetically',
  },
  {
    key: 'reverse',
    label: 'Reverse',
    sort: (a, b) => a < b ? 1 : a > b ? -1 : 0,
    code: `slices.SortFunc(fruits, func(a, b string) int {
    return cmp.Compare(b, a) // swap a and b
})`,
    desc: 'Flip the arguments to cmp.Compare for reverse order',
  },
  {
    key: 'lastChar',
    label: 'By Last Letter',
    sort: (a, b) => {
      const la = a[a.length - 1], lb = b[b.length - 1];
      return la < lb ? -1 : la > lb ? 1 : 0;
    },
    code: `slices.SortFunc(fruits, func(a, b string) int {
    la := a[len(a)-1]
    lb := b[len(b)-1]
    return cmp.Compare(la, lb)
})`,
    desc: 'Sort by the last character of each string',
  },
];

export default function SortingFuncViz({ color }) {
  const [activeCriteria, setActiveCriteria] = useState('alpha');
  const [displayOrder, setDisplayOrder] = useState([...initialFruits].sort());
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const switchCriteria = (key) => {
    if (key === activeCriteria || animating) return;
    setActiveCriteria(key);
    setAnimating(true);

    const crit = criteria.find(c => c.key === key);
    const sorted = [...initialFruits].sort(crit.sort);

    // Brief flash then reorder
    timerRef.current = setTimeout(() => {
      setDisplayOrder(sorted);
      timerRef.current = setTimeout(() => setAnimating(false), 350);
    }, 150);
  };

  const active = criteria.find(c => c.key === activeCriteria);

  const getSortKey = (item) => {
    switch (activeCriteria) {
      case 'alpha': return item;
      case 'length': return `len=${item.length}`;
      case 'reverse': return item;
      case 'lastChar': return `'${item[item.length - 1]}'`;
      default: return item;
    }
  };

  return (
    <div>
      {/* Criteria toggles */}
      <div style={{
        display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap',
      }}>
        {criteria.map(c => (
          <button key={c.key} onClick={() => switchCriteria(c.key)} disabled={animating} style={{
            background: activeCriteria === c.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${activeCriteria === c.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '7px 14px',
            color: activeCriteria === c.key ? color : colors.textMuted,
            fontSize: '12px',
            cursor: animating ? 'not-allowed' : 'pointer',
            fontFamily: fonts.sans, transition: 'all 0.2s',
            opacity: animating && activeCriteria !== c.key ? 0.5 : 1,
          }}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Sorted display */}
      <div style={{
        fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted, marginBottom: 8,
      }}>
        fruits := []string{'{'}...{'}'} // sorted by: {active.label.toLowerCase()}
      </div>

      <div style={{
        display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16,
      }}>
        {displayOrder.map((item, idx) => (
          <div key={item} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: colors.bgInput,
            border: `1px solid ${animating ? color + '40' : colors.borderSubtle}`,
            borderRadius: radii.lg,
            padding: '10px 16px',
            transition: 'all 0.35s ease',
            transform: animating ? 'translateX(4px)' : 'translateX(0)',
          }}>
            {/* Index */}
            <span style={{
              fontFamily: fonts.mono, fontSize: '10px', color: colors.textDim,
              minWidth: 20,
            }}>
              [{idx}]
            </span>
            {/* Value */}
            <span style={{
              fontFamily: fonts.mono, fontSize: '14px', color: colors.textPrimary,
              flex: 1,
            }}>
              "{item}"
            </span>
            {/* Sort key indicator */}
            <span style={{
              fontFamily: fonts.mono, fontSize: '10px',
              padding: '2px 8px',
              background: color + '15',
              border: `1px solid ${color}30`,
              borderRadius: radii.sm,
              color,
            }}>
              {getSortKey(item)}
            </span>
          </div>
        ))}
      </div>

      {/* Criteria description */}
      <div style={{
        fontFamily: fonts.sans, fontSize: '12px', color: colors.textMuted,
        marginBottom: 12, padding: '8px 12px',
        background: colors.bgSecondary, borderRadius: radii.md,
        border: `1px solid ${colors.borderPrimary}`,
      }}>
        {active.desc}
      </div>

      {/* Comparison function code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12,
      }}>
        {active.code}
      </div>

      {/* General pattern */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '10px',
        color: colors.textDim, marginBottom: 12,
      }}>
        {'// The comparison function returns:\n//   negative  if a should come before b\n//   zero      if a and b are equal\n//   positive  if a should come after b'}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>slices.SortFunc</span> takes
        a comparison function that returns an int. Use{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>cmp.Compare</span> from
        the standard library as your building block. The same data can be reordered by any criteria
        just by changing the comparison function.
      </div>
    </div>
  );
}
