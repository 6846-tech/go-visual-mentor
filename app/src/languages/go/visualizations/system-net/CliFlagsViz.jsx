/**
 * CliFlagsViz — Exploratory flag package visualization.
 * Analogy: Switches and dials on a dashboard.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

const flagDefs = [
  { name: 'word', type: 'string', default: 'foo', desc: 'a string flag' },
  { name: 'numb', type: 'int', default: 42, desc: 'an int flag' },
  { name: 'fork', type: 'bool', default: false, desc: 'a bool flag' },
  { name: 'svar', type: 'string', default: 'bar', desc: 'a string var flag' },
];

const presets = [
  { label: 'All defaults', input: '' },
  { label: 'Custom values', input: '--word=hello --numb=7 --fork --svar=test' },
  { label: 'Partial', input: '--fork --numb=99' },
  { label: 'Single flag', input: '--word=gopher' },
];

function parseFlags(input) {
  const result = {};
  flagDefs.forEach(f => { result[f.name] = f.default; });
  const parts = input.trim().split(/\s+/).filter(Boolean);
  parts.forEach(p => {
    const m = p.match(/^--(\w+)(?:=(.+))?$/);
    if (!m) return;
    const [, name, val] = m;
    const def = flagDefs.find(f => f.name === name);
    if (!def) return;
    if (def.type === 'bool') result[name] = val === undefined ? true : val === 'true';
    else if (def.type === 'int') result[name] = val !== undefined ? parseInt(val, 10) : def.default;
    else result[name] = val !== undefined ? val : def.default;
  });
  return result;
}

export default function CliFlagsViz({ color }) {
  const [input, setInput] = useState(presets[1].input);
  const parsed = parseFlags(input);

  const typeColor = (t) => t === 'string' ? '#3498DB' : t === 'int' ? '#F6A623' : '#9B59B6';

  return (
    <div>
      {/* Presets */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
        {presets.map((p, i) => (
          <button key={i} onClick={() => setInput(p.input)} style={{
            padding: '5px 10px', borderRadius: '6px', fontSize: '10px',
            border: `1px solid ${input === p.input ? color : colors.borderSubtle}`,
            background: input === p.input ? color + '15' : colors.bgInput,
            color: input === p.input ? color : colors.textMuted, cursor: 'pointer', fontFamily: 'inherit',
          }}>{p.label}</button>
        ))}
      </div>

      {/* Input */}
      <div style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>Flags input:</div>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="--word=hello --numb=7 --fork" style={{
          width: '100%', padding: '10px', borderRadius: '8px', border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput, color: colors.textPrimary, fontSize: '12px', fontFamily: 'monospace',
          boxSizing: 'border-box',
        }} />
      </div>

      {/* Dashboard dials */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        {flagDefs.map(f => {
          const val = parsed[f.name];
          const changed = val !== f.default;
          const tc = typeColor(f.type);
          return (
            <div key={f.name} style={{
              padding: '10px', borderRadius: '8px',
              border: `1px solid ${changed ? tc : colors.borderSubtle}`,
              background: changed ? tc + '10' : colors.bgInput,
              transition: 'all 0.3s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <span style={{ fontSize: '12px', fontFamily: 'monospace', color: tc, fontWeight: 600 }}>--{f.name}</span>
                <span style={{ fontSize: '9px', color: tc, background: tc + '20', padding: '2px 6px', borderRadius: '4px' }}>{f.type}</span>
              </div>
              <div style={{ fontSize: '16px', fontFamily: 'monospace', fontWeight: 700, color: changed ? colors.textPrimary : colors.textGhost }}>
                {f.type === 'bool' ? (val ? 'true' : 'false') : String(val)}
              </div>
              <div style={{ fontSize: '9px', color: colors.textMuted, marginTop: '2px' }}>
                default: {String(f.default)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Code */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted }}>
        <div>wordPtr := flag.String("word", "foo", "a string")</div>
        <div>numbPtr := flag.Int("numb", 42, "an int")</div>
        <div>boolPtr := flag.Bool("fork", false, "a bool")</div>
        <div>flag.Parse()</div>
      </div>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        The flag package parses named flags with type checking and defaults. Unset flags keep their default value.
      </div>
    </div>
  );
}
