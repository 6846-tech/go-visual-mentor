/**
 * CodeBlock — Syntax-highlighted Go code display with file chrome.
 *
 * Props:
 *   code: string — Go source code
 *   filename: string — displayed filename (e.g., "goroutines.go")
 *
 * Usage:
 *   <CodeBlock code={topic.code} filename="goroutines.go" />
 */

import { colors, fonts, radii, spacing } from '../../styles/tokens';

export default function CodeBlock({ code, filename = 'main.go' }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.error }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.warning }} />
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.success }} />
        <span style={{ color: colors.textFaint, fontSize: '10px', marginLeft: '6px' }}>{filename}</span>
      </div>
      <pre style={{
        background: colors.bgPrimary,
        borderRadius: radii.lg,
        padding: `${spacing.lg}px`,
        overflowX: 'auto',
        border: `1px solid ${colors.borderPrimary}`,
        margin: 0,
      }}>
        <code style={{
          color: colors.textPrimary,
          fontSize: '11px',
          lineHeight: '1.7',
          fontFamily: fonts.mono,
        }}>
          {code}
        </code>
      </pre>
    </div>
  );
}
