/**
 * VisualContainer — Standard wrapper for all visualization components.
 * Provides consistent padding, background, and border styling.
 *
 * Props:
 *   children: ReactNode
 *   color: string — accent color for subtle border tint
 *
 * Every visualization component should be wrapped in this.
 */

import { colors, radii, spacing } from '../../styles/tokens';

export default function VisualContainer({ children, color }) {
  return (
    <div style={{
      background: colors.bgSecondary,
      border: `1px solid ${colors.borderPrimary}`,
      borderRadius: radii.xl,
      padding: `${spacing.xl}px`,
      minHeight: '280px',
    }}>
      {children}
    </div>
  );
}
