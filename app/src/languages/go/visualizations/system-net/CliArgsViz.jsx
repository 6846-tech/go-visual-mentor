/**
 * CliArgsViz — Exploratory os.Args visualization.
 * Analogy: GPS destination typed before driving.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

const presets = [
  './myapp foo bar -v',
  './server --port 8080',
  './greet hello world',
  './tool -o output.txt input.txt',
];

export default function CliArgsViz({ color }) {
  const [input, setInput] = useState(presets[0]);
  const args = input.trim().split(/\s+/).filter(Boolean);

  const slotColor = (i) => {
    if (i === 0) return '#F6A623';
    if (args[i] && args[i].startsWith('-')) return '#E74C3C';
    return color;
  };

  return (
    <div>
      {/* Preset buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
        {presets.map((p, i) => (
          <button key={i} onClick={() => setInput(p)} style={{
            padding: '5px 10px', borderRadius: '6px', fontSize: '10px', fontFamily: 'monospace',
            border: `1px solid ${input === p ? color : colors.borderSubtle}`,
            background: input === p ? color + '15' : colors.bgInput,
            color: input === p ? color : colors.textMuted, cursor: 'pointer',
          }}>{p}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>Command line:</div>
        <input value={input} onChange={e => setInput(e.target.value)} style={{
          width: '100%', padding: '10px', borderRadius: '8px', border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textPrimary, fontSize: '13px', fontFamily: 'monospace',
          boxSizing: 'border-box',
        }} />
      </div>

      {/* Parsed args */}
      <div style={{ fontSize: '11px', color: colors.textMuted, marginBottom: '8px', fontFamily: 'monospace' }}>
        os.Args (len={args.length}):
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
        {args.map((arg, i) => (
          <div key={i} style={{
            padding: '8px 12px', borderRadius: '8px',
            border: `1px solid ${slotColor(i)}`,
            background: slotColor(i) + '12',
            transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '9px', color: slotColor(i), marginBottom: '2px', fontFamily: 'monospace' }}>
              [{i}]
            </div>
            <div style={{ fontSize: '13px', color: colors.textPrimary, fontFamily: 'monospace', fontWeight: 600 }}>
              "{arg}"
            </div>
          </div>
        ))}
      </div>

      {/* Code hint */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '11px', color: colors.textMuted }}>
        <div><span style={{ color: '#F6A623' }}>os.Args[0]</span> = program name</div>
        <div><span style={{ color: color }}>os.Args[1:]</span> = actual arguments</div>
      </div>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        os.Args is a raw string slice. For structured parsing with named flags and defaults, use the flag package instead.
      </div>
    </div>
  );
}
