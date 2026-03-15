/**
 * StepNavigator — Step buttons + play button for timeline visualizations.
 *
 * Props:
 *   totalSteps: number
 *   currentStep: number
 *   isPlaying: boolean
 *   onPlay: () => void
 *   onStepClick: (index: number) => void
 *   color: string — accent color
 *   labels: string[] — optional labels for each step button
 *
 * Usage:
 *   <StepNavigator totalSteps={5} currentStep={step} isPlaying={playing}
 *     onPlay={play} onStepClick={goToStep} color="#9B59B6" />
 */

import { colors, radii, fonts } from '../../styles/tokens';

export default function StepNavigator({
  totalSteps,
  currentStep,
  isPlaying,
  onPlay,
  onStepClick,
  color,
  labels,
}) {
  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <button
        onClick={onPlay}
        disabled={isPlaying}
        style={{
          flex: labels ? undefined : 1,
          minWidth: labels ? undefined : '80px',
          background: isPlaying ? colors.borderSubtle : color + '20',
          border: `1px solid ${color}`,
          borderRadius: radii.lg,
          padding: '8px 12px',
          color: isPlaying ? colors.textDim : color,
          fontSize: '12px',
          cursor: isPlaying ? 'default' : 'pointer',
          fontFamily: fonts.mono,
        }}
      >
        {isPlaying ? 'Running...' : '▶ Animate'}
      </button>
      {Array.from({ length: totalSteps }).map((_, i) => (
        <button
          key={i}
          onClick={() => onStepClick(i)}
          style={{
            minWidth: labels ? undefined : '36px',
            padding: labels ? '8px 12px' : '8px',
            borderRadius: radii.md,
            border: `1px solid ${i === currentStep ? color : colors.borderSubtle}`,
            background: i === currentStep ? color + '20' : colors.bgInput,
            color: i === currentStep ? color : colors.textDim,
            fontSize: labels ? '11px' : '10px',
            cursor: 'pointer',
            fontFamily: fonts.mono,
          }}
        >
          {labels ? labels[i] : i + 1}
        </button>
      ))}
    </div>
  );
}
