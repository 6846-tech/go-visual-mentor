/**
 * ReadFileViz — Interactive comparison of os.ReadFile vs os.Open+Read streaming.
 *
 * Analogy: Opening a book — read the whole thing at once, or page by page.
 * Pattern: COMPARATIVE — toggle between whole-file and streaming approaches.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const FILE_CONTENT = [
  'package main',
  '',
  'import "fmt"',
  '',
  'func main() {',
  '    fmt.Println("Hello, Go!")',
  '    fmt.Println("Line two")',
  '    fmt.Println("Line three")',
  '    fmt.Println("Line four")',
  '}',
];

const CHUNK_SIZE = 3; // lines per chunk for streaming demo

export default function ReadFileViz({ color }) {
  const [mode, setMode] = useState('readFile'); // readFile | openRead
  const [phase, setPhase] = useState('idle');    // idle | reading | done | error
  const [visibleLines, setVisibleLines] = useState([]);
  const [currentChunk, setCurrentChunk] = useState(0);
  const [showDefer, setShowDefer] = useState(false);
  const [errorDemo, setErrorDemo] = useState(false);
  const timerRef = useRef(null);

  const reset = useCallback(() => {
    clearInterval(timerRef.current);
    setPhase('idle');
    setVisibleLines([]);
    setCurrentChunk(0);
    setShowDefer(false);
    setErrorDemo(false);
  }, []);

  useEffect(() => () => clearInterval(timerRef.current), []);
  useEffect(() => { reset(); }, [mode, reset]);

  const runRead = () => {
    if (errorDemo) {
      setPhase('error');
      return;
    }

    setPhase('reading');
    setVisibleLines([]);
    setCurrentChunk(0);
    setShowDefer(false);

    if (mode === 'readFile') {
      // ReadFile: small delay then show all at once
      timerRef.current = setTimeout(() => {
        setVisibleLines(FILE_CONTENT);
        setPhase('done');
      }, 800);
    } else {
      // Open+Read: show chunk by chunk
      setShowDefer(true);
      let chunk = 0;
      const totalChunks = Math.ceil(FILE_CONTENT.length / CHUNK_SIZE);
      timerRef.current = setInterval(() => {
        chunk++;
        const end = chunk * CHUNK_SIZE;
        setVisibleLines(FILE_CONTENT.slice(0, end));
        setCurrentChunk(chunk);
        if (chunk >= totalChunks) {
          clearInterval(timerRef.current);
          setPhase('done');
        }
      }, 600);
    }
  };

  const totalChunks = Math.ceil(FILE_CONTENT.length / CHUNK_SIZE);

  const code = mode === 'readFile'
    ? `dat, err := os.ReadFile("/tmp/main.go")
if err != nil {
    log.Fatal(err)
}
fmt.Print(string(dat))`
    : `f, err := os.Open("/tmp/main.go")
if err != nil {
    log.Fatal(err)
}
defer f.Close()

buf := make([]byte, 128)
for {
    n, err := f.Read(buf)
    if err == io.EOF { break }
    fmt.Print(string(buf[:n]))
}`;

  return (
    <div>
      {/* Mode toggles */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {[
          { key: 'readFile', label: 'os.ReadFile (whole file)' },
          { key: 'openRead', label: 'os.Open + Read (streaming)' },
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

      {/* Main visualization */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        {/* File on disk */}
        <div style={{
          flex: 1, minWidth: 180,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
          padding: '12px',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
            File on Disk
          </div>
          <div style={{ fontFamily: fonts.mono, fontSize: '11px', color: colors.textDim }}>
            {FILE_CONTENT.map((line, i) => (
              <div key={i} style={{ padding: '1px 4px', minHeight: 16 }}>
                <span style={{ color: colors.textDim, marginRight: 8, fontSize: 10, userSelect: 'none' }}>{String(i + 1).padStart(2, ' ')}</span>
                <span style={{ color: colors.textSecondary }}>{line}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Arrow / status */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: 60 }}>
          <div style={{ fontSize: 20, color: phase === 'reading' ? color : colors.textDim, transition: 'color 0.3s' }}>
            {phase === 'error' ? '\u274C' : '\u27A1'}
          </div>
          <div style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textMuted, textAlign: 'center', marginTop: 4 }}>
            {phase === 'idle' && 'ready'}
            {phase === 'reading' && (mode === 'readFile' ? 'reading all...' : `chunk ${currentChunk}/${totalChunks}`)}
            {phase === 'done' && 'complete'}
            {phase === 'error' && 'err != nil'}
          </div>
        </div>

        {/* Memory / output */}
        <div style={{
          flex: 1, minWidth: 180,
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${phase === 'done' ? colors.success + '60' : phase === 'error' ? colors.error + '60' : colors.borderSubtle}`,
          padding: '12px', transition: 'border-color 0.3s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
            {mode === 'readFile' ? '[]byte in Memory' : 'Streamed Output'}
          </div>
          {phase === 'error' ? (
            <div style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.error, padding: 8 }}>
              open /tmp/main.go: no such file or directory
            </div>
          ) : (
            <div style={{ fontFamily: fonts.mono, fontSize: '11px', minHeight: 100 }}>
              {visibleLines.length === 0 && phase === 'idle' && (
                <div style={{ color: colors.textDim, fontStyle: 'italic', fontSize: 11 }}>Press Read to start...</div>
              )}
              {visibleLines.map((line, i) => (
                <div key={i} style={{
                  padding: '1px 4px', minHeight: 16,
                  color: colors.textPrimary,
                  background: mode === 'openRead' && i >= (currentChunk - 1) * CHUNK_SIZE && i < currentChunk * CHUNK_SIZE && phase === 'reading'
                    ? color + '15' : 'transparent',
                  transition: 'background 0.3s',
                  borderRadius: radii.sm,
                }}>
                  {line || '\u00A0'}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Defer indicator for streaming mode */}
      {mode === 'openRead' && showDefer && (
        <div style={{
          background: colors.warning + '15', border: `1px solid ${colors.warning}40`,
          borderRadius: radii.md, padding: '6px 12px', marginBottom: 10,
          fontFamily: fonts.mono, fontSize: '11px', color: colors.warning,
          transition: 'opacity 0.3s', opacity: showDefer ? 1 : 0,
        }}>
          defer f.Close() {phase === 'done' ? '\u2192 f.Close() called (function returned)' : '\u2192 scheduled (will run when function returns)'}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={runRead} disabled={phase === 'reading'} style={{
          background: phase === 'reading' ? colors.bgInput : color + '20',
          border: `1px solid ${color}`,
          borderRadius: radii.lg, padding: '8px 18px',
          color: phase === 'reading' ? colors.textDim : color,
          fontSize: '13px', cursor: phase === 'reading' ? 'not-allowed' : 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
        }}>
          {phase === 'reading' ? 'Reading...' : '\u25B6 Read'}
        </button>
        <button onClick={reset} style={{
          background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
          borderRadius: radii.lg, padding: '8px 14px',
          color: colors.textMuted, fontSize: '12px', cursor: 'pointer',
          fontFamily: fonts.sans, transition: 'all 0.2s',
        }}>
          Reset
        </button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', marginLeft: 8 }}>
          <input type="checkbox" checked={errorDemo} onChange={e => { setErrorDemo(e.target.checked); if (phase !== 'idle') reset(); }} />
          <span style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted }}>Simulate file-not-found error</span>
        </label>
      </div>

      {/* Code example */}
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
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>os.ReadFile</span> is
        the simplest approach for small files (reads everything into memory).
        For large files, use <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>os.Open</span> +
        chunked <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>Read</span> to
        control memory usage. Always <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>defer f.Close()</span> when
        using os.Open.
      </div>
    </div>
  );
}
