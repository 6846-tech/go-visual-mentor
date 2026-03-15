/**
 * SimLog — Scrollable log panel for simulation output.
 *
 * Props:
 *   entries: string[] — log lines to display
 *   maxHeight: string — CSS max-height (default '120px')
 *   colorFn: (entry: string) => string — optional function to color each line
 *
 * Usage:
 *   <SimLog entries={log} colorFn={line => line.includes('error') ? '#E74C3C' : '#888'} />
 */

import { colors, fonts, radii, spacing } from '../../styles/tokens';

export default function SimLog({ entries = [], maxHeight = '120px', colorFn }) {
  const defaultColor = (line) => {
    if (line.includes('⛔') || line.includes('error') || line.includes('Error')) return colors.error;
    if (line.includes('✓') || line.includes('done') || line.includes('success')) return colors.success;
    if (line.includes('⚠') || line.includes('warn')) return colors.warning;
    return colors.textMuted;
  };

  const getColor = colorFn || defaultColor;

  return (
    <div style={{
      background: colors.bgInput,
      borderRadius: radii.lg,
      padding: `${spacing.md}px`,
      maxHeight,
      overflowY: 'auto',
      fontFamily: fonts.mono,
      fontSize: '11px',
    }}>
      {entries.length === 0 && (
        <div style={{ color: colors.textGhost, textAlign: 'center', padding: '8px' }}>
          No output yet
        </div>
      )}
      {entries.map((line, i) => (
        <div key={i} style={{ color: getColor(line), padding: '2px 0' }}>
          {line}
        </div>
      ))}
    </div>
  );
}
