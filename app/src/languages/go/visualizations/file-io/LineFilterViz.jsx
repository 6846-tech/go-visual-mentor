/**
 * LineFilterViz — Interactive line filter pipeline visualization.
 *
 * Analogy: Conveyor belt inspector — stdin in, transform, stdout out.
 * Pattern: FLOW ANIMATION — input lines flow through transform to output.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const SAMPLE_LINES = [
  'hello world',
  'go is awesome',
  'learn go today',
  'python is fun',
  'go routines rock',
  'channels are cool',
];

const TRANSFORMS = [
  { key: 'upper', label: 'UPPER', desc: 'strings.ToUpper', fn: l => l.toUpperCase() },
  { key: 'filter', label: 'Filter "go"', desc: 'strings.Contains "go"', fn: l => l.toLowerCase().includes('go') ? l : null },
  { key: 'number', label: 'Line Numbers', desc: 'fmt.Fprintf(i, line)', fn: (l, i) => `${i + 1}: ${l}` },
  { key: 'reverse', label: 'Reverse', desc: 'reverse each line', fn: l => l.split('').reverse().join('') },
];

export default function LineFilterViz({ color }) {
  const [transform, setTransform] = useState('upper');
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const [processedIdx, setProcessedIdx] = useState(-1);
  const [outputLines, setOutputLines] = useState([]);
  const [inputLines, setInputLines] = useState(SAMPLE_LINES);
  const [customInput, setCustomInput] = useState(SAMPLE_LINES.join('\n'));
  const timerRef = useRef(null);

  const currentTransform = TRANSFORMS.find(t => t.key === transform);

  const reset = useCallback(() => {
    clearInterval(timerRef.current);
    setPhase('idle');
    setProcessedIdx(-1);
    setOutputLines([]);
  }, []);

  useEffect(() => () => clearInterval(timerRef.current), []);
  useEffect(() => { reset(); }, [transform, reset]);

  const run = () => {
    reset();
    setPhase('running');
    let idx = -1;
    const results = [];
    timerRef.current = setInterval(() => {
      idx++;
      if (idx >= inputLines.length) {
        clearInterval(timerRef.current);
        setPhase('done');
        return;
      }
      setProcessedIdx(idx);
      const result = currentTransform.fn(inputLines[idx], idx);
      if (result !== null) {
        results.push(result);
        setOutputLines([...results]);
      }
    }, 450);
  };

  const handleInputChange = (val) => {
    setCustomInput(val);
    setInputLines(val.split('\n').filter(l => l.length > 0));
    if (phase !== 'idle') reset();
  };

  const code = transform === 'upper'
    ? `scanner := bufio.NewScanner(os.Stdin)
for scanner.Scan() {
    ucl := strings.ToUpper(scanner.Text())
    fmt.Println(ucl)
}`
    : transform === 'filter'
    ? `scanner := bufio.NewScanner(os.Stdin)
for scanner.Scan() {
    if strings.Contains(scanner.Text(), "go") {
        fmt.Println(scanner.Text())
    }
}`
    : transform === 'number'
    ? `scanner := bufio.NewScanner(os.Stdin)
i := 1
for scanner.Scan() {
    fmt.Fprintf(os.Stdout, "%d: %s\\n", i, scanner.Text())
    i++
}`
    : `scanner := bufio.NewScanner(os.Stdin)
for scanner.Scan() {
    runes := []rune(scanner.Text())
    // reverse runes
    for i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {
        runes[i], runes[j] = runes[j], runes[i]
    }
    fmt.Println(string(runes))
}`;

  return (
    <div>
      {/* Transform picker */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {TRANSFORMS.map(t => (
          <button key={t.key} onClick={() => setTransform(t.key)} style={{
            background: transform === t.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${transform === t.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '5px 12px',
            color: transform === t.key ? color : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Pipeline visualization */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* STDIN */}
        <div style={{
          flex: 1, minWidth: 150,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, padding: '10px',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            stdin (input)
          </div>
          {inputLines.map((line, i) => {
            const isActive = i === processedIdx && phase === 'running';
            const isProcessed = i < processedIdx || phase === 'done';
            return (
              <div key={i} style={{
                padding: '3px 6px', fontFamily: fonts.mono, fontSize: '11px',
                color: isActive ? color : isProcessed ? colors.textDim : colors.textSecondary,
                background: isActive ? color + '20' : 'transparent',
                borderRadius: radii.sm, transition: 'all 0.3s',
                textDecoration: isProcessed ? 'none' : 'none',
              }}>
                {line}
              </div>
            );
          })}
        </div>

        {/* Transform box */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 90 }}>
          <div style={{ fontSize: 14, color: phase === 'running' ? color : colors.textDim }}>{'\u27A1'}</div>
          <div style={{
            background: color + '15', border: `1px solid ${color}40`,
            borderRadius: radii.lg, padding: '8px 10px', margin: '4px 0',
            fontFamily: fonts.mono, fontSize: '10px', color, textAlign: 'center',
          }}>
            {currentTransform.desc}
          </div>
          <div style={{ fontSize: 14, color: phase === 'running' ? color : colors.textDim }}>{'\u27A1'}</div>
        </div>

        {/* STDOUT */}
        <div style={{
          flex: 1, minWidth: 150,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${phase === 'done' ? colors.success + '60' : colors.borderSubtle}`,
          padding: '10px', transition: 'border-color 0.3s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            stdout (output)
          </div>
          {outputLines.length === 0 ? (
            <div style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textDim, fontStyle: 'italic' }}>
              {phase === 'idle' ? 'waiting...' : 'processing...'}
            </div>
          ) : outputLines.map((line, i) => (
            <div key={i} style={{
              padding: '3px 6px', fontFamily: fonts.mono, fontSize: '11px',
              color: colors.success,
            }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <button onClick={run} disabled={phase === 'running'} style={{
          background: phase === 'running' ? colors.bgInput : color + '20',
          border: `1px solid ${color}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color: phase === 'running' ? colors.textDim : color,
          fontSize: '13px', cursor: phase === 'running' ? 'not-allowed' : 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
        }}>
          {phase === 'running' ? 'Processing...' : '\u25B6 Run Filter'}
        </button>
        <button onClick={reset} style={{
          background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
          borderRadius: radii.lg, padding: '8px 14px',
          color: colors.textMuted, fontSize: '12px', cursor: 'pointer',
          fontFamily: fonts.sans,
        }}>
          Reset
        </button>
      </div>

      {/* Editable input */}
      <details style={{ marginBottom: 12 }}>
        <summary style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, cursor: 'pointer', marginBottom: 4 }}>
          Edit input lines
        </summary>
        <textarea
          value={customInput}
          onChange={e => handleInputChange(e.target.value)}
          style={{
            width: '100%', minHeight: 60, background: colors.bgInput,
            border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.md,
            padding: '8px 10px', fontFamily: fonts.mono, fontSize: '11px',
            color: colors.textPrimary, resize: 'vertical', boxSizing: 'border-box',
          }}
        />
      </details>

      {/* Code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12, lineHeight: 1.5,
      }}>
        {code}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        Line filters are a classic Unix pattern. In Go,{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>bufio.Scanner</span> makes
        it easy to read stdin line by line. Pipe programs together:{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>cat file.txt | go run filter.go</span>.
        Check <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>scanner.Err()</span> after
        the loop for I/O errors.
      </div>
    </div>
  );
}
