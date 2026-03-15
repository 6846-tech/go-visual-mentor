/**
 * WriteFileViz — Interactive comparison of os.WriteFile vs Create+bufio buffered writing.
 *
 * Analogy: Writing in a notebook — all at once vs line by line with a buffer.
 * Pattern: COMPARATIVE — WriteFile (simple) vs Create+bufio (buffered).
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const DEFAULT_LINES = [
  'Hello, Go!',
  'Buffered writing is efficient.',
  'Each line goes to the buffer first.',
  'Then Flush() writes to disk.',
];

export default function WriteFileViz({ color }) {
  const [mode, setMode] = useState('writeFile'); // writeFile | bufio
  const [phase, setPhase] = useState('idle');     // idle | writing | flushing | done
  const [inputText, setInputText] = useState(DEFAULT_LINES.join('\n'));
  const [fileContent, setFileContent] = useState([]);
  const [bufferContent, setBufferContent] = useState([]);
  const [currentLine, setCurrentLine] = useState(-1);
  const timerRef = useRef(null);

  const lines = inputText.split('\n').filter(l => l.length > 0);

  const reset = useCallback(() => {
    clearInterval(timerRef.current);
    clearTimeout(timerRef.current);
    setPhase('idle');
    setFileContent([]);
    setBufferContent([]);
    setCurrentLine(-1);
  }, []);

  useEffect(() => () => { clearInterval(timerRef.current); clearTimeout(timerRef.current); }, []);
  useEffect(() => { reset(); }, [mode, reset]);

  const runWrite = () => {
    reset();
    setPhase('writing');

    if (mode === 'writeFile') {
      // WriteFile: brief pause then write all at once
      timerRef.current = setTimeout(() => {
        setFileContent([...lines]);
        setPhase('done');
      }, 700);
    } else {
      // bufio: line by line into buffer, then flush
      let idx = 0;
      timerRef.current = setInterval(() => {
        if (idx < lines.length) {
          setBufferContent(prev => [...prev, lines[idx]]);
          setCurrentLine(idx);
          idx++;
        } else {
          clearInterval(timerRef.current);
          setPhase('flushing');
          // Flush: move buffer to file
          timerRef.current = setTimeout(() => {
            setFileContent([...lines]);
            setBufferContent([]);
            setPhase('done');
          }, 600);
        }
      }, 500);
    }
  };

  const code = mode === 'writeFile'
    ? `d := []byte("Hello, Go!\\nLine two\\n")
err := os.WriteFile("/tmp/out.txt", d, 0644)
if err != nil {
    log.Fatal(err)
}`
    : `f, err := os.Create("/tmp/out.txt")
if err != nil { log.Fatal(err) }
defer f.Close()

w := bufio.NewWriter(f)
w.WriteString("Hello, Go!\\n")
w.WriteString("Line two\\n")
w.Flush()  // Don't forget!`;

  return (
    <div>
      {/* Mode toggles */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {[
          { key: 'writeFile', label: 'os.WriteFile (all at once)' },
          { key: 'bufio', label: 'Create + bufio (buffered)' },
        ].map(m => (
          <button key={m.key} onClick={() => setMode(m.key)} style={{
            background: mode === m.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${mode === m.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '6px 14px',
            color: mode === m.key ? color : colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s',
          }}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Input area */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
          Data to Write
        </div>
        <textarea
          value={inputText}
          onChange={e => { setInputText(e.target.value); if (phase !== 'idle') reset(); }}
          style={{
            width: '100%', minHeight: 60, background: colors.bgInput,
            border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.md,
            padding: '8px 10px', fontFamily: fonts.mono, fontSize: '11px',
            color: colors.textPrimary, resize: 'vertical', boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Visualization */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Source data */}
        <div style={{
          flex: 1, minWidth: 140,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, padding: '10px',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            Source Data
          </div>
          {lines.map((line, i) => (
            <div key={i} style={{
              padding: '2px 6px', fontFamily: fonts.mono, fontSize: '11px',
              color: i === currentLine && phase === 'writing' && mode === 'bufio' ? color : colors.textSecondary,
              background: i === currentLine && phase === 'writing' && mode === 'bufio' ? color + '15' : 'transparent',
              borderRadius: radii.sm, transition: 'all 0.25s',
            }}>
              {line}
            </div>
          ))}
        </div>

        {/* Buffer (only for bufio mode) */}
        {mode === 'bufio' && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 40 }}>
              <div style={{ fontSize: 16, color: phase === 'writing' ? color : colors.textDim }}>{'\u27A1'}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: 9, color: colors.textMuted }}>Write</div>
            </div>
            <div style={{
              flex: 1, minWidth: 140,
              background: '#1a1520', borderRadius: radii.lg,
              border: `1px solid ${phase === 'flushing' ? colors.warning + '80' : color + '40'}`,
              padding: '10px', transition: 'border-color 0.3s',
            }}>
              <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.warning, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
                Buffer {bufferContent.length > 0 ? `(${bufferContent.length} lines)` : '(empty)'}
              </div>
              {bufferContent.map((line, i) => (
                <div key={i} style={{
                  padding: '2px 6px', fontFamily: fonts.mono, fontSize: '11px',
                  color: colors.warning, transition: 'all 0.2s',
                }}>
                  {line}
                </div>
              ))}
              {bufferContent.length === 0 && (
                <div style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textDim, fontStyle: 'italic' }}>
                  {phase === 'done' ? 'flushed' : 'waiting...'}
                </div>
              )}
            </div>
          </>
        )}

        {/* Arrow to file */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 40 }}>
          <div style={{ fontSize: 16, color: (phase === 'flushing' || (mode === 'writeFile' && phase === 'writing')) ? colors.success : colors.textDim, transition: 'color 0.3s' }}>
            {'\u27A1'}
          </div>
          <div style={{ fontFamily: fonts.mono, fontSize: 9, color: colors.textMuted }}>
            {mode === 'bufio' ? 'Flush' : 'Write'}
          </div>
        </div>

        {/* File on disk */}
        <div style={{
          flex: 1, minWidth: 140,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${phase === 'done' ? colors.success + '60' : colors.borderSubtle}`,
          padding: '10px', transition: 'border-color 0.3s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            /tmp/out.txt
          </div>
          {fileContent.length === 0 ? (
            <div style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textDim, fontStyle: 'italic' }}>
              {phase === 'idle' ? 'file not created yet' : 'writing...'}
            </div>
          ) : fileContent.map((line, i) => (
            <div key={i} style={{
              padding: '2px 6px', fontFamily: fonts.mono, fontSize: '11px',
              color: colors.success,
            }}>
              {line}
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button onClick={runWrite} disabled={phase === 'writing' || phase === 'flushing'} style={{
          background: (phase === 'writing' || phase === 'flushing') ? colors.bgInput : color + '20',
          border: `1px solid ${color}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color: (phase === 'writing' || phase === 'flushing') ? colors.textDim : color,
          fontSize: '13px', cursor: (phase === 'writing' || phase === 'flushing') ? 'not-allowed' : 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
        }}>
          {phase === 'writing' ? 'Writing...' : phase === 'flushing' ? 'Flushing...' : '\u25B6 Write'}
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
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>os.WriteFile</span> is
        convenient for small writes. For many small writes,{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>bufio.NewWriter</span> batches
        them in memory and writes to disk in larger chunks -- much more efficient.
        Always call <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>Flush()</span> before
        the writer goes out of scope.
      </div>
    </div>
  );
}
