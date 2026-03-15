/**
 * TempFileViz — Step-through visualization of temporary files and directories.
 *
 * Analogy: Scratch paper — create it, use it, throw it away.
 * Pattern: STEP-THROUGH — CreateTemp -> write -> use -> defer Remove.
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

function randomSuffix() {
  return Math.random().toString(36).substring(2, 10);
}

export default function TempFileViz({ color }) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState('file'); // file | dir
  const [suffix, setSuffix] = useState(randomSuffix);

  const tempPath = mode === 'file'
    ? `/tmp/sample${suffix}`
    : `/tmp/sampledir${suffix}`;

  const steps = mode === 'file' ? [
    {
      label: 'CreateTemp',
      note: 'os.CreateTemp creates a file in the OS temp directory with a unique random suffix. The pattern "sample" gets a random suffix appended.',
      visual: 'create',
      code: `f, err := os.CreateTemp("", "sample")
if err != nil { log.Fatal(err) }
// f.Name() == "${tempPath}"`,
    },
    {
      label: 'defer Remove',
      note: 'Schedule cleanup immediately. defer os.Remove ensures the temp file is deleted when the function returns, even on error.',
      visual: 'defer',
      code: `defer os.Remove(f.Name())
// Scheduled: will run when function exits`,
    },
    {
      label: 'Write Data',
      note: 'Use the temp file like any other file -- write bytes to it. The data is written to the temporary path on disk.',
      visual: 'write',
      code: `data := []byte{1, 2, 3, 4}
if _, err := f.Write(data); err != nil {
    log.Fatal(err)
}`,
    },
    {
      label: 'Use & Close',
      note: 'Read back, process, or pass the file path to another function. Close the file when done writing. The deferred Remove will clean up.',
      visual: 'done',
      code: `f.Close()
// Read it back, pass path to other funcs, etc.
dat, _ := os.ReadFile(f.Name())
fmt.Println(dat) // [1 2 3 4]
// When function returns: os.Remove runs`,
    },
  ] : [
    {
      label: 'MkdirTemp',
      note: 'os.MkdirTemp creates a directory in the OS temp directory with a unique random suffix.',
      visual: 'create',
      code: `dir, err := os.MkdirTemp("", "sampledir")
if err != nil { log.Fatal(err) }
// dir == "${tempPath}"`,
    },
    {
      label: 'defer RemoveAll',
      note: 'Schedule cleanup of the entire directory tree. RemoveAll removes the directory and all its contents.',
      visual: 'defer',
      code: `defer os.RemoveAll(dir)
// Scheduled: removes dir + contents on exit`,
    },
    {
      label: 'Use Directory',
      note: 'Create files inside the temp directory. Use filepath.Join to build paths within it.',
      visual: 'write',
      code: `fpath := filepath.Join(dir, "file.txt")
err = os.WriteFile(fpath, []byte("hello"), 0644)
if err != nil { log.Fatal(err) }`,
    },
    {
      label: 'Cleanup',
      note: 'When the function returns, defer os.RemoveAll deletes the temp directory and everything inside it.',
      visual: 'done',
      code: `// Function returns...
// defer os.RemoveAll(dir) executes
// "${tempPath}" is gone`,
    },
  ];

  const currentStep = steps[step];

  const renderVisual = () => {
    const phases = {
      create: { fileColor: color, fileLabel: tempPath, status: 'Created', statusColor: color },
      defer: { fileColor: color, fileLabel: tempPath, status: 'defer Remove scheduled', statusColor: colors.warning },
      write: { fileColor: colors.success, fileLabel: tempPath, status: 'Data written', statusColor: colors.success },
      done: { fileColor: colors.textDim, fileLabel: tempPath, status: step === 3 ? 'Removed (cleanup)' : 'In use', statusColor: step === 3 ? colors.error : colors.success },
    };

    const p = phases[currentStep.visual];
    const isRemoved = step === 3;

    return (
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`, padding: '16px',
        marginBottom: 14, textAlign: 'center',
      }}>
        {/* Temp file/dir icon */}
        <div style={{
          display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
          padding: '16px 24px', borderRadius: radii.xl,
          background: isRemoved ? colors.error + '10' : p.fileColor + '10',
          border: `2px ${isRemoved ? 'dashed' : 'solid'} ${isRemoved ? colors.error + '50' : p.fileColor + '50'}`,
          transition: 'all 0.3s',
          opacity: isRemoved ? 0.5 : 1,
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>
            {mode === 'file' ? '\uD83D\uDCC4' : '\uD83D\uDCC1'}
          </div>
          <div style={{
            fontFamily: fonts.mono, fontSize: '11px', color: p.fileColor,
            maxWidth: 220, wordBreak: 'break-all',
          }}>
            {p.fileLabel}
          </div>
          {isRemoved && (
            <div style={{
              fontFamily: fonts.mono, fontSize: '18px', color: colors.error,
              position: 'relative', marginTop: -40,
            }}>
              {'\u2716'}
            </div>
          )}
        </div>

        {/* Status */}
        <div style={{
          marginTop: 12, fontFamily: fonts.sans, fontSize: '12px',
          color: p.statusColor, fontWeight: 500,
        }}>
          {p.status}
        </div>

        {/* Defer stack indicator */}
        {step >= 1 && !isRemoved && (
          <div style={{
            marginTop: 10, display: 'inline-block',
            background: colors.warning + '15', border: `1px solid ${colors.warning}40`,
            borderRadius: radii.md, padding: '4px 12px',
            fontFamily: fonts.mono, fontSize: '10px', color: colors.warning,
          }}>
            defer stack: [{mode === 'file' ? 'os.Remove' : 'os.RemoveAll'}]
          </div>
        )}

        {/* Write indicator */}
        {step >= 2 && !isRemoved && (
          <div style={{
            marginTop: 8, display: 'flex', justifyContent: 'center', gap: 4,
          }}>
            {[1, 2, 3, 4].map(b => (
              <div key={b} style={{
                width: 20, height: 20, borderRadius: radii.sm,
                background: colors.success + '30', border: `1px solid ${colors.success}60`,
                fontFamily: fonts.mono, fontSize: 9, color: colors.success,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {b}
              </div>
            ))}
            <span style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textDim, alignSelf: 'center', marginLeft: 4 }}>bytes</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* File vs Dir toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {[
          { key: 'file', label: 'os.CreateTemp (file)' },
          { key: 'dir', label: 'os.MkdirTemp (directory)' },
        ].map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); setStep(0); setSuffix(randomSuffix()); }} style={{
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

      {/* Visual */}
      {renderVisual()}

      {/* Step buttons */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
        {steps.map((s, i) => (
          <button key={i} onClick={() => setStep(i)} style={{
            background: i === step ? color + '20' : colors.bgInput,
            border: `1px solid ${i === step ? color : colors.borderSubtle}`,
            borderRadius: radii.md, padding: '6px 12px',
            color: i === step ? color : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s', flex: '1 1 auto', textAlign: 'center',
          }}>
            {i + 1}. {s.label}
          </button>
        ))}
      </div>

      {/* Step note */}
      <div style={{
        background: colors.bgSecondary, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSecondary}`, padding: '10px 14px',
        marginBottom: 12, fontFamily: fonts.sans, fontSize: '12px',
        color: colors.textSecondary, lineHeight: 1.5,
      }}>
        {currentStep.note}
      </div>

      {/* Code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12, lineHeight: 1.5,
      }}>
        {currentStep.code}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        Always <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>defer os.Remove</span> (or{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>RemoveAll</span> for dirs)
        immediately after creating temp files. The first argument to CreateTemp/MkdirTemp is the
        directory ("" means os.TempDir()). The second is a name pattern -- Go appends a random
        suffix to ensure uniqueness.
      </div>
    </div>
  );
}
