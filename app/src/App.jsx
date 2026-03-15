/**
 * App — Root component for Go Visual Mentor.
 *
 * Architecture:
 *   - Language-aware: currently Go, extensible to Java/Python/etc.
 *   - State: selectedId, completed set, search query, sidebar toggle
 *   - Data: topics + categories loaded from languages/go/data/
 *   - Visualizations: loaded from languages/go/visualizations/registry.js
 */

import { useState } from 'react';
import { colors, fonts } from './styles/tokens';
import CATEGORIES from './languages/go/data/categories';
import TOPICS from './languages/go/data/topics';
import { getVisualization } from './languages/go/visualizations/registry';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import TopicView from './components/layout/TopicView';
import LandingPage from './components/layout/LandingPage';

export default function App() {
  const [started, setStarted] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [completed, setCompleted] = useState(() => {
    try {
      const saved = localStorage.getItem('gvm-completed');
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
      const clean = {};
      for (const [key, val] of Object.entries(parsed)) {
        if (val === true) clean[key] = true;
      }
      return clean;
    } catch { return {}; }
  });
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const allTopicIds = CATEGORIES.flatMap(c => c.ids);
  const totalTopics = allTopicIds.length;
  const completedCount = Object.values(completed).filter(Boolean).length;

  const topic = selectedId ? TOPICS[selectedId] : null;
  const topicCat = selectedId ? CATEGORIES.find(c => c.ids.includes(selectedId)) : null;
  const topicColor = topicCat?.color || '#00ADD8';
  const VisualizationComponent = topic ? getVisualization(topic.interactive) : null;

  const handleSelectTopic = (id) => {
    setSelectedId(id);
    setSearch('');
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    if (value) setSelectedId(null);
  };

  // Navigation: previous / next topic
  const curIdx = selectedId ? allTopicIds.indexOf(selectedId) : -1;
  const prevId = curIdx > 0 ? allTopicIds[curIdx - 1] : null;
  const nextId = curIdx >= 0 && curIdx < allTopicIds.length - 1 ? allTopicIds[curIdx + 1] : null;

  if (!started) {
    return (
      <div style={{
        background: colors.bgPrimary,
        minHeight: '100vh',
        fontFamily: fonts.mono,
        color: colors.textSecondary,
      }}>
        <style>{`
          @import url('${fonts.googleImport}');
          * { box-sizing: border-box; margin: 0; }
          ::-webkit-scrollbar { width: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 3px; }
          button { font-family: inherit; }
        `}</style>
        <LandingPage onStart={() => setStarted(true)} totalTopics={totalTopics} />
      </div>
    );
  }

  return (
    <div style={{
      background: colors.bgPrimary,
      minHeight: '100vh',
      fontFamily: fonts.mono,
      color: colors.textSecondary,
    }}>
      <style>{`
        @import url('${fonts.googleImport}');
        * { box-sizing: border-box; margin: 0; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #21262d; border-radius: 3px; }
        button { font-family: inherit; }
      `}</style>

      <Header
        language="go"
        totalTopics={totalTopics}
        completedCount={completedCount}
        search={search}
        onSearchChange={handleSearchChange}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onGoHome={() => { setStarted(false); setSelectedId(null); }}
      />

      <div style={{ display: 'flex', height: 'calc(100vh - 52px)' }}>
        {sidebarOpen && (
          <Sidebar
            categories={CATEGORIES}
            topics={TOPICS}
            selectedId={selectedId}
            completed={completed}
            search={search}
            onSelectTopic={handleSelectTopic}
          />
        )}

        <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
          {!topic ? (
            <div style={{
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              height: '100%', textAlign: 'center', color: colors.textFaint,
            }}>
              <div style={{ fontSize: '40px', marginBottom: '12px', opacity: 0.2 }}>
                {'\u25C7'}
              </div>
              <div style={{ fontFamily: fonts.sans, fontSize: '18px', color: '#999', fontWeight: 600 }}>
                Select a concept
              </div>
              <div style={{ fontSize: '12px', marginTop: '6px', maxWidth: '380px', lineHeight: 1.6 }}>
                Choose from {totalTopics} Go concepts. Each includes interactive visuals,
                real-world analogies, and annotated code.
              </div>
            </div>
          ) : (
            <>
              <TopicView
                topic={topic}
                topicId={selectedId}
                topicColor={topicColor}
                completed={!!completed[selectedId]}
                onToggleCompleted={() =>
                  setCompleted(prev => {
                    const next = { ...prev, [selectedId]: !prev[selectedId] };
                    try { localStorage.setItem('gvm-completed', JSON.stringify(next)); } catch {}
                    return next;
                  })
                }
                VisualizationComponent={VisualizationComponent}
              />

              {/* Navigation */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                marginTop: '16px', maxWidth: '680px', margin: '16px auto 0',
              }}>
                {prevId ? (
                  <button
                    onClick={() => handleSelectTopic(prevId)}
                    style={{
                      background: colors.bgSecondary,
                      border: `1px solid ${colors.borderSecondary}`,
                      borderRadius: '8px', padding: '8px 16px',
                      color: colors.textMuted, fontSize: '11px', cursor: 'pointer',
                    }}
                  >
                    {'\u2190'} {TOPICS[prevId]?.title || prevId}
                  </button>
                ) : <div />}
                {nextId ? (
                  <button
                    onClick={() => handleSelectTopic(nextId)}
                    style={{
                      background: colors.bgSecondary,
                      border: `1px solid ${colors.borderSecondary}`,
                      borderRadius: '8px', padding: '8px 16px',
                      color: colors.textMuted, fontSize: '11px', cursor: 'pointer',
                    }}
                  >
                    {TOPICS[nextId]?.title || nextId} {'\u2192'}
                  </button>
                ) : <div />}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
