/**
 * CliSubcmdViz — Comparative subcommand visualization.
 * Analogy: Sub-tools under one umbrella (like git commit vs git push).
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

const subcommands = {
  foo: {
    flags: [
      { name: 'enable', type: 'bool', default: false, value: true },
      { name: 'name', type: 'string', default: '""', value: '"gopher"' },
    ],
    usage: './app foo --enable --name=gopher',
    code: 'fooCmd := flag.NewFlagSet("foo", flag.ExitOnError)\nfooEnable := fooCmd.Bool("enable", false, "enable")\nfooName := fooCmd.String("name", "", "name")\nfooCmd.Parse(os.Args[2:])',
  },
  bar: {
    flags: [
      { name: 'level', type: 'int', default: 0, value: 5 },
    ],
    usage: './app bar --level=5',
    code: 'barCmd := flag.NewFlagSet("bar", flag.ExitOnError)\nbarLevel := barCmd.Int("level", 0, "level")\nbarCmd.Parse(os.Args[2:])',
  },
};

export default function CliSubcmdViz({ color }) {
  const [active, setActive] = useState('foo');
  const sub = subcommands[active];

  return (
    <div>
      {/* Umbrella router */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', fontFamily: 'monospace' }}>
          switch os.Args[1] {'{'}
        </div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          {Object.keys(subcommands).map(name => (
            <button key={name} onClick={() => setActive(name)} style={{
              padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 700,
              fontFamily: 'monospace', cursor: 'pointer',
              border: `2px solid ${active === name ? color : colors.borderSubtle}`,
              background: active === name ? color + '18' : colors.bgSecondary,
              color: active === name ? color : colors.textMuted,
              transition: 'all 0.3s',
            }}>
              {`case "${name}"`}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '6px', fontFamily: 'monospace' }}>
          {'}'}
        </div>
      </div>

      {/* Subcommand detail */}
      <div style={{
        border: `1px solid ${color}40`, borderRadius: '8px', padding: '12px', marginBottom: '10px',
        background: color + '08', transition: 'all 0.3s',
      }}>
        <div style={{ fontSize: '11px', color: color, fontWeight: 600, marginBottom: '8px', fontFamily: 'monospace' }}>
          {sub.usage}
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {sub.flags.map(f => (
            <div key={f.name} style={{
              padding: '8px 12px', borderRadius: '6px',
              border: `1px solid ${color}40`, background: colors.bgInput,
            }}>
              <div style={{ fontSize: '9px', color: colors.textMuted }}>--{f.name} ({f.type})</div>
              <div style={{ fontSize: '14px', fontFamily: 'monospace', fontWeight: 600, color: colors.textPrimary }}>
                {String(f.value)}
              </div>
              <div style={{ fontSize: '9px', color: colors.textGhost }}>default: {String(f.default)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Code */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '10px', color: colors.textMuted, whiteSpace: 'pre-wrap' }}>
        {sub.code}
      </div>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        Each subcommand gets its own flag.NewFlagSet with independent flags. Route with os.Args[1], then parse os.Args[2:] into the chosen set.
      </div>
    </div>
  );
}
