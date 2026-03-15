/**
 * TopicView — Main content area showing a selected topic's
 * interactive visual, analogy, and code tabs.
 *
 * Props:
 *   topic: object — from topics.js (title, analogy, code, keyInsight, interactive, difficulty)
 *   topicId: string — the topic key (e.g., "goroutines")
 *   topicColor: string — category accent color
 *   completed: boolean — whether user marked this topic as learned
 *   onToggleCompleted: () => void
 *   VisualizationComponent: React component|null — from registry
 */

import { useState, useEffect, Suspense, Component } from 'react';
import { colors, fonts, radii, spacing } from '../../styles/tokens';
import { CodeBlock, CodeTracer } from '../common';
import DeepDiveTab from '../common/DeepDiveTab';
import { getContent } from '../../languages/go/data/content';
import { getTracerData } from '../../languages/go/data/code-tracer/registry';

class VizErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps) {
    if (prevProps.topicId !== this.props.topicId) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          minHeight: '200px', color: colors.textMuted, fontSize: '13px',
          textAlign: 'center', padding: '20px',
        }}>
          This visualization encountered an error. Try selecting another topic.
        </div>
      );
    }
    return this.props.children;
  }
}

export default function TopicView({
  topic,
  topicId,
  topicColor,
  completed,
  onToggleCompleted,
  VisualizationComponent,
}) {
  const [activeTab, setActiveTab] = useState('code');
  const [deepDiveContent, setDeepDiveContent] = useState(null);
  const [tracerData, setTracerData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setDeepDiveContent(null);
    setTracerData(null);
    getContent(topicId).then(content => {
      if (!cancelled) setDeepDiveContent(content);
    });
    getTracerData(topicId).then(data => {
      if (!cancelled) setTracerData(data);
    });
    return () => { cancelled = true; };
  }, [topicId]);

  const tabs = [
    { key: 'code', label: 'Code', icon: '{ }' },
    { key: 'analogy', label: 'Analogy', icon: '\uD83D\uDCA1' },
    { key: 'visual', label: 'Interactive Visual', icon: '\u25C7' },
    { key: 'deepdive', label: 'Deep Dive', icon: '\uD83D\uDD2C' },
  ];

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        marginBottom: '20px', flexWrap: 'wrap',
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: radii.xl,
          background: topicColor + '15',
          border: `2px solid ${topicColor}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, color: topicColor, fontSize: '13px',
        }}>
          {topic.title.charAt(0)}
        </div>
        <div>
          <h2 style={{ fontFamily: fonts.sans, color: 'white', fontSize: '20px', fontWeight: 700 }}>
            {topic.title}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
            {[1, 2, 3].map(d => (
              <div key={d} style={{
                width: 5, height: 5, borderRadius: '50%',
                background: d <= topic.difficulty ? topicColor : colors.borderPrimary,
              }} />
            ))}
            <span style={{ color: colors.textFaint, fontSize: '10px' }}>
              {topic.difficulty === 1 ? 'Beginner' : topic.difficulty === 2 ? 'Intermediate' : 'Advanced'}
            </span>
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
          <a
            href={`https://gobyexample.com/${topicId}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: colors.bgSecondary,
              border: `1px solid ${colors.borderSecondary}`,
              borderRadius: radii.md,
              padding: '5px 12px',
              color: colors.link,
              fontSize: '10px',
              textDecoration: 'none',
            }}
          >
            gobyexample.com {'\u2197'}
          </a>
          <button
            onClick={onToggleCompleted}
            style={{
              background: completed ? colors.success + '15' : colors.bgSecondary,
              border: `1px solid ${completed ? colors.success : colors.borderSecondary}`,
              borderRadius: radii.md,
              padding: '5px 12px',
              color: completed ? colors.success : colors.textMuted,
              fontSize: '10px',
              cursor: 'pointer',
            }}
          >
            {completed ? '\u2713 Learned' : 'Mark learned'}
          </button>
        </div>
      </div>

      {/* Key Insight */}
      <div style={{
        background: colors.bgSecondary,
        border: `1px solid ${topicColor}25`,
        borderRadius: radii.xl,
        padding: '14px 18px',
        marginBottom: '16px',
      }}>
        <div style={{
          color: topicColor, fontSize: '9px', textTransform: 'uppercase',
          letterSpacing: '1.5px', marginBottom: '4px', fontWeight: 600,
        }}>
          Key Insight
        </div>
        <div style={{ color: '#ddd', fontSize: '13px', lineHeight: 1.6 }}>
          {topic.keyInsight}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '3px', marginBottom: '16px',
        background: colors.bgSecondary, borderRadius: radii.lg, padding: '3px',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1, padding: '9px', borderRadius: radii.md, border: 'none',
              background: activeTab === tab.key ? topicColor + '18' : 'transparent',
              color: activeTab === tab.key ? topicColor : colors.textDim,
              fontSize: '11px', cursor: 'pointer',
              fontWeight: activeTab === tab.key ? 600 : 400,
              fontFamily: fonts.sans,
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{
        background: colors.bgSecondary,
        border: `1px solid ${colors.borderPrimary}`,
        borderRadius: radii.xl,
        padding: `${spacing.xl}px`,
        minHeight: '280px',
      }}>
        {activeTab === 'visual' && (
          VisualizationComponent ? (
            <VizErrorBoundary topicId={topicId}>
              <Suspense fallback={
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  minHeight: '200px', color: colors.textFaint, fontSize: '13px',
                }}>
                  Loading visualization...
                </div>
              }>
                <VisualizationComponent color={topicColor} />
              </Suspense>
            </VizErrorBoundary>
          ) : (
            <FallbackVisual topic={topic} color={topicColor} />
          )
        )}
        {activeTab === 'deepdive' && (
          <DeepDiveTab content={deepDiveContent} color={topicColor} />
        )}
        {activeTab === 'analogy' && (
          <div style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{
              color: '#ddd', fontSize: '15px', lineHeight: 1.8,
              maxWidth: '500px', margin: '0 auto', fontFamily: fonts.sans,
            }}>
              {topic.analogy}
            </div>
          </div>
        )}
        {activeTab === 'code' && (
          tracerData ? (
            <CodeTracer
              steps={tracerData.steps}
              codeLines={tracerData.codeLines}
              color={topicColor}
              filename={`${topicId}.go`}
            />
          ) : (
            <CodeBlock code={topic.code} filename={`${topicId}.go`} />
          )
        )}
      </div>
    </div>
  );
}

function FallbackVisual({ topic, color }) {
  return (
    <div style={{ textAlign: 'center', padding: '24px' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.4 }}>
        \uD83D\uDCD0
      </div>
      <div style={{
        color: '#ccc', fontSize: '14px', lineHeight: 1.8,
        maxWidth: '450px', margin: '0 auto', fontFamily: fonts.sans,
      }}>
        {topic.analogy || 'Select the Analogy tab for a visual explanation, or explore the Code tab.'}
      </div>
      <div style={{
        marginTop: '16px', fontSize: '11px', color: colors.textGhost,
        fontStyle: 'italic',
      }}>
        Interactive visualization coming soon
      </div>
    </div>
  );
}
