import React from 'react';
import { colors, fonts, radii, spacing, languageColors } from '../../styles/tokens';

const GO_CYAN = languageColors.go.primary; // #00ADD8

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: colors.bgPrimary,
    fontFamily: fonts.sans,
    color: colors.textPrimary,
    padding: `${spacing.xxl * 2}px ${spacing.xl}px`,
    boxSizing: 'border-box',
  },

  hero: {
    textAlign: 'center',
    maxWidth: 640,
    marginBottom: spacing.xxl * 2,
  },

  logoMark: {
    display: 'inline-block',
    fontSize: 14,
    fontFamily: fonts.mono,
    fontWeight: 500,
    color: GO_CYAN,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: spacing.lg,
  },

  title: {
    fontSize: 42,
    fontWeight: 700,
    lineHeight: 1.15,
    margin: `0 0 ${spacing.lg}px 0`,
    color: colors.textPrimary,
  },

  titleAccent: {
    color: GO_CYAN,
  },

  tagline: {
    fontSize: 18,
    fontWeight: 400,
    color: colors.textSecondary,
    margin: `0 0 ${spacing.xl}px 0`,
    lineHeight: 1.5,
  },

  description: {
    fontSize: 15,
    color: colors.textMuted,
    lineHeight: 1.7,
    margin: `0 0 ${spacing.xxl * 1.5}px 0`,
  },

  startButton: {
    display: 'inline-block',
    background: GO_CYAN,
    color: colors.white,
    border: 'none',
    borderRadius: radii.lg,
    padding: `${spacing.md + 2}px ${spacing.xxl + 8}px`,
    fontSize: 16,
    fontWeight: 600,
    fontFamily: fonts.sans,
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.15s',
    letterSpacing: 0.3,
  },

  featuresGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.lg,
    maxWidth: 760,
    marginBottom: spacing.xxl * 2,
  },

  featureCard: {
    flex: '1 1 160px',
    maxWidth: 180,
    background: colors.bgSecondary,
    border: `1px solid ${colors.borderPrimary}`,
    borderRadius: radii.xl,
    padding: `${spacing.xl}px ${spacing.lg}px`,
    textAlign: 'center',
  },

  featureIcon: {
    fontSize: 22,
    color: GO_CYAN,
    marginBottom: spacing.sm,
    display: 'block',
  },

  featureTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },

  featureText: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 1.5,
  },

  footer: {
    fontSize: 12,
    color: colors.textDim,
    textAlign: 'center',
  },
};

const FEATURES = [
  {
    icon: '\u25C7', // ◇
    title: 'Interactive Visualizations',
    text: 'See Go concepts come alive with clear, animated diagrams',
  },
  {
    icon: '\u25CB', // ○
    title: 'Real-World Analogies',
    text: 'Understand through familiar, everyday patterns',
  },
  {
    icon: '\u25A1', // □
    title: 'Annotated Code',
    text: 'Step through execution line by line with annotations',
  },
  {
    icon: '\u25B3', // △
    title: 'Deep Dives',
    text: 'Go beyond the basics into advanced territory',
  },
];

export default function LandingPage({ onStart, totalTopics }) {
  const topicCount = totalTopics || 79;

  const handleButtonHover = (e, hovering) => {
    e.currentTarget.style.opacity = hovering ? '0.88' : '1';
    e.currentTarget.style.transform = hovering ? 'translateY(-1px)' : 'translateY(0)';
  };

  return (
    <div style={styles.wrapper}>
      <section style={styles.hero}>
        <span style={styles.logoMark}>Go Visual Mentor</span>
        <h1 style={styles.title}>
          Learn <span style={styles.titleAccent}>Go</span> concepts{' '}
          through interactive visualizations
        </h1>
        <p style={styles.tagline}>
          A structured, visual learning tool for the Go programming language.
        </p>
        <p style={styles.description}>
          Explore {topicCount} essential Go concepts with interactive diagrams,
          real-world analogies, annotated code examples, and deep dives
          — all designed to build a solid, intuitive understanding.
        </p>
        <button
          type="button"
          style={styles.startButton}
          onClick={onStart}
          onMouseEnter={(e) => handleButtonHover(e, true)}
          onMouseLeave={(e) => handleButtonHover(e, false)}
          aria-label="Start learning Go concepts"
        >
          Start Learning
        </button>
      </section>

      <div style={styles.featuresGrid}>
        {FEATURES.map((feature) => (
          <div key={feature.title} style={styles.featureCard}>
            <span style={styles.featureIcon}>{feature.icon}</span>
            <div style={styles.featureTitle}>{feature.title}</div>
            <div style={styles.featureText}>{feature.text}</div>
          </div>
        ))}
      </div>

      <footer style={styles.footer}>
        <div style={{ marginBottom: spacing.lg }}>
          All {topicCount} concepts sourced from{' '}
          <a
            href="https://gobyexample.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: GO_CYAN, textDecoration: 'none' }}
          >
            gobyexample.com
          </a>
        </div>
        <div>
          <a
            href="https://github.com/6846-tech/go-visual-mentor"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: colors.textMuted,
              textDecoration: 'none',
              fontSize: 12,
              padding: `${spacing.sm}px ${spacing.lg}px`,
              border: `1px solid ${colors.borderSecondary}`,
              borderRadius: radii.lg,
              background: colors.bgSecondary,
              transition: 'border-color 0.2s',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            Contribute on GitHub
          </a>
        </div>
        <div style={{ marginTop: spacing.lg, fontSize: 12, color: colors.textDim }}>
          Project made possible with <span style={{ color: '#D97757', fontWeight: 600 }}>Claude</span>
        </div>
      </footer>
    </div>
  );
}
