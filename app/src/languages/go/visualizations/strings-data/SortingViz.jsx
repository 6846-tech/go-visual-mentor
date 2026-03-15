/**
 * SortingViz — Interactive sorting animation for slices.Sort.
 *
 * Analogy: Alphabetizing books on a shelf.
 * Pattern: ANIMATED SIMULATION — elements animate into sorted position.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const initialStrings = ['peach', 'cherry', 'apple', 'banana'];
const initialInts = [7, 2, 9, 4, 1];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function bubbleSortSteps(arr, cmp) {
  const steps = [{ arr: [...arr], swapping: [-1, -1], sorted: false }];
  const a = [...arr];
  let swapped = true;
  while (swapped) {
    swapped = false;
    for (let i = 0; i < a.length - 1; i++) {
      steps.push({ arr: [...a], swapping: [i, i + 1], sorted: false });
      if (cmp(a[i], a[i + 1]) > 0) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swapped = true;
        steps.push({ arr: [...a], swapping: [i, i + 1], sorted: false });
      }
    }
  }
  steps.push({ arr: [...a], swapping: [-1, -1], sorted: true });
  return steps;
}

export default function SortingViz({ color }) {
  const [dataType, setDataType] = useState('strings'); // strings | ints
  const [data, setData] = useState(initialStrings);
  const [step, setStep] = useState(0);
  const [steps, setSteps] = useState([]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const isSorted = steps.length > 0 && step === steps.length - 1 && steps[step].sorted;
  const currentDisplay = steps.length > 0 ? steps[step] : { arr: data, swapping: [-1, -1], sorted: false };

  const cleanup = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const switchType = (type) => {
    cleanup();
    setRunning(false);
    setStep(0);
    setSteps([]);
    setDataType(type);
    setData(type === 'strings' ? initialStrings : initialInts);
  };

  const doShuffle = () => {
    cleanup();
    setRunning(false);
    setStep(0);
    setSteps([]);
    setData(shuffle(data));
  };

  const doSort = () => {
    cleanup();
    const cmp = dataType === 'strings'
      ? (a, b) => a < b ? -1 : a > b ? 1 : 0
      : (a, b) => a - b;
    const sortSteps = bubbleSortSteps(data, cmp);
    setSteps(sortSteps);
    setStep(0);
    setRunning(true);

    let s = 0;
    timerRef.current = setInterval(() => {
      s++;
      if (s >= sortSteps.length) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        setRunning(false);
        return;
      }
      setStep(s);
    }, 350);
  };

  const reset = () => {
    cleanup();
    setRunning(false);
    setStep(0);
    setSteps([]);
    setData(dataType === 'strings' ? initialStrings : initialInts);
  };

  const itemColor = (idx) => {
    if (isSorted) return colors.success;
    if (currentDisplay.swapping.includes(idx)) return color;
    return colors.textPrimary;
  };

  const itemBorder = (idx) => {
    if (isSorted) return colors.success;
    if (currentDisplay.swapping.includes(idx)) return color;
    return colors.borderSubtle;
  };

  const goCode = dataType === 'strings'
    ? 'strs := []string{"peach", "cherry", "apple", "banana"}\nslices.Sort(strs)\nfmt.Println(strs)      // [apple banana cherry peach]\nfmt.Println(slices.IsSorted(strs)) // true'
    : 'ints := []int{7, 2, 9, 4, 1}\nslices.Sort(ints)\nfmt.Println(ints)      // [1 2 4 7 9]\nfmt.Println(slices.IsSorted(ints)) // true';

  return (
    <div>
      {/* Type toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        {[
          { key: 'strings', label: '[]string' },
          { key: 'ints', label: '[]int' },
        ].map(t => (
          <button key={t.key} onClick={() => switchType(t.key)} disabled={running} style={{
            background: dataType === t.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${dataType === t.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '6px 14px',
            color: dataType === t.key ? color : colors.textMuted,
            fontSize: '12px', cursor: running ? 'not-allowed' : 'pointer',
            fontFamily: fonts.mono, transition: 'all 0.2s',
            opacity: running ? 0.5 : 1,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Slice label */}
      <div style={{
        fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted, marginBottom: 8,
      }}>
        {dataType === 'strings' ? 'strs' : 'ints'} := {dataType === 'strings' ? '[]string' : '[]int'}
      </div>

      {/* Visual elements */}
      <div style={{
        display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap',
        minHeight: 60, alignItems: 'center',
      }}>
        {currentDisplay.arr.map((item, idx) => (
          <div key={idx} style={{
            background: colors.bgInput,
            border: `2px solid ${itemBorder(idx)}`,
            borderRadius: radii.lg,
            padding: '12px 18px',
            fontFamily: fonts.mono, fontSize: '14px',
            color: itemColor(idx),
            transition: 'all 0.3s ease',
            transform: currentDisplay.swapping.includes(idx) ? 'translateY(-6px)' : 'translateY(0)',
            boxShadow: currentDisplay.swapping.includes(idx) ? `0 4px 12px ${color}30` : 'none',
            minWidth: 50, textAlign: 'center',
          }}>
            {dataType === 'strings' ? `"${item}"` : item}
          </div>
        ))}
      </div>

      {/* Status */}
      <div style={{
        fontFamily: fonts.mono, fontSize: '11px', marginBottom: 12,
        color: isSorted ? colors.success : running ? color : colors.textDim,
      }}>
        {isSorted
          ? `slices.IsSorted() = true`
          : running
            ? `Sorting... (step ${step + 1}/${steps.length})`
            : 'Ready to sort'}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        <button onClick={doSort} disabled={running} style={{
          background: color + '20', border: `1px solid ${color}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color, fontSize: '12px', cursor: running ? 'not-allowed' : 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
          opacity: running ? 0.5 : 1,
        }}>
          {'\u25B6'} Sort
        </button>
        <button onClick={doShuffle} disabled={running} style={{
          background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color: colors.textMuted, fontSize: '12px',
          cursor: running ? 'not-allowed' : 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
          opacity: running ? 0.5 : 1,
        }}>
          Shuffle
        </button>
        <button onClick={reset} style={{
          background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color: colors.textMuted, fontSize: '12px',
          cursor: 'pointer', fontFamily: fonts.sans, transition: 'all 0.2s',
        }}>
          Reset
        </button>
      </div>

      {/* Go code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12,
      }}>
        {goCode}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        Go 1.21+ provides <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>slices.Sort</span> which
        is type-safe and ~15% faster than the older <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>sort.Strings/sort.Ints</span>.
        Use <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>slices.IsSorted</span> to verify
        sort order without re-sorting.
      </div>
    </div>
  );
}
