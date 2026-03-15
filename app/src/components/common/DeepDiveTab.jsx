/**
 * DeepDiveTab — Renders the 5-section deep dive content for a topic.
 *
 * Sections:
 *   1. Concept Explanation
 *   2. Real-World Usage (1-2 scenarios)
 *   3. Common Patterns (name, code, description)
 *   4. Best Practices (5-10+ items)
 *   5. Mistakes to Avoid (5-10+ items)
 *
 * Props:
 *   content: object — { explanation, realWorld, patterns, bestPractices, mistakes }
 *   color: string — category accent color
 */

import { useState } from 'react';
import { colors, fonts, radii } from '../../styles/tokens';
import MarkdownRenderer from './MarkdownRenderer';

const MONO = fonts.mono;
const SANS = fonts.sans;

function SectionHeader({ title, icon, color }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      marginBottom: '12px', marginTop: '28px',
    }}>
      <div style={{
        width: '28px', height: '28px', borderRadius: radii.md,
        background: color + '15', border: `1px solid ${color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '13px',
      }}>
        {icon}
      </div>
      <h3 style={{
        fontFamily: SANS, fontSize: '15px', fontWeight: 700,
        color: colors.textPrimary, margin: 0,
      }}>
        {title}
      </h3>
    </div>
  );
}

function CodeSnippet({ code, color }) {
  return (
    <pre style={{
      background: '#0a0a15',
      border: `1px solid ${color}20`,
      borderRadius: radii.md,
      padding: '10px 12px',
      fontFamily: MONO,
      fontSize: '11px',
      color: colors.textSecondary,
      overflowX: 'auto',
      lineHeight: 1.6,
      margin: '8px 0',
      whiteSpace: 'pre-wrap',
    }}>
      {code}
    </pre>
  );
}

function BulletList({ items, icon, iconColor }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {items.map((item, i) => (
        <div key={i} style={{
          display: 'flex', gap: '10px', alignItems: 'flex-start',
          padding: '8px 12px',
          background: colors.bgInput,
          borderRadius: radii.md,
          border: `1px solid ${colors.borderSubtle}`,
        }}>
          <span style={{
            color: iconColor, fontSize: '12px', fontWeight: 700,
            minWidth: '18px', textAlign: 'center', marginTop: '1px',
          }}>
            {icon}
          </span>
          <span style={{
            fontSize: '12px', color: colors.textSecondary,
            lineHeight: 1.6, fontFamily: SANS,
          }}>
            {item}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function DeepDiveTab({ content, color }) {
  const [expandedPattern, setExpandedPattern] = useState(null);

  if (!content) {
    return (
      <div style={{
        textAlign: 'center', padding: '40px 20px',
        color: colors.textGhost, fontSize: '13px', fontFamily: SANS,
      }}>
        Deep dive content is being prepared for this topic.
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      {/* 1. Concept Explanation */}
      <SectionHeader title="Concept Explanation" icon={'\uD83D\uDCD6'} color={color} />
      <MarkdownRenderer text={content.explanation} color={color} />

      {/* 2. Real-World Usage */}
      {content.realWorld && content.realWorld.length > 0 && (
        <>
          <SectionHeader title="Real-World Usage" icon={'\uD83C\uDF0D'} color={color} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {content.realWorld.map((scenario, i) => (
              <div key={i} style={{
                padding: '14px 16px',
                background: color + '08',
                border: `1px solid ${color}20`,
                borderRadius: radii.lg,
              }}>
                <div style={{
                  fontSize: '13px', fontWeight: 600, color,
                  fontFamily: SANS, marginBottom: '6px',
                }}>
                  {scenario.title}
                </div>
                <div style={{
                  fontSize: '12px', color: colors.textSecondary,
                  lineHeight: 1.7, fontFamily: SANS,
                }}>
                  {scenario.description}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* 3. Common Patterns */}
      {content.patterns && content.patterns.length > 0 && (
        <>
          <SectionHeader title="Common Patterns" icon={'\uD83D\uDD27'} color={color} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {content.patterns.map((pattern, i) => (
              <div key={i} style={{
                border: `1px solid ${colors.borderSubtle}`,
                borderRadius: radii.md,
                overflow: 'hidden',
              }}>
                <button
                  onClick={() => setExpandedPattern(expandedPattern === i ? null : i)}
                  style={{
                    width: '100%', padding: '10px 14px',
                    background: expandedPattern === i ? color + '10' : colors.bgInput,
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    color: expandedPattern === i ? color : colors.textSecondary,
                    fontFamily: SANS, fontSize: '12px', fontWeight: 600,
                  }}
                >
                  <span>{pattern.name}</span>
                  <span style={{ fontSize: '10px', opacity: 0.6 }}>
                    {expandedPattern === i ? '\u25B2' : '\u25BC'}
                  </span>
                </button>
                {expandedPattern === i && (
                  <div style={{ padding: '0 14px 14px' }}>
                    <div style={{
                      fontSize: '12px', color: colors.textMuted,
                      lineHeight: 1.6, fontFamily: SANS, marginBottom: '6px',
                    }}>
                      {pattern.description}
                    </div>
                    {pattern.code && <CodeSnippet code={pattern.code} color={color} />}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* 4. Best Practices */}
      {content.bestPractices && content.bestPractices.length > 0 && (
        <>
          <SectionHeader title="Best Practices" icon={'\u2705'} color={color} />
          <BulletList items={content.bestPractices} icon={'\u2713'} iconColor={colors.success} />
        </>
      )}

      {/* 5. Mistakes to Avoid */}
      {content.mistakes && content.mistakes.length > 0 && (
        <>
          <SectionHeader title="Mistakes to Avoid" icon={'\u26A0\uFE0F'} color={color} />
          <BulletList items={content.mistakes} icon={'\u2717'} iconColor={colors.error} />
        </>
      )}

      {/* Bottom spacer */}
      <div style={{ height: '24px' }} />
    </div>
  );
}
