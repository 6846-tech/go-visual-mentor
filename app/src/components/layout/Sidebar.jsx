/**
 * Sidebar — Category tree navigation with collapsible sections.
 *
 * Props:
 *   categories: array — from categories.js
 *   topics: object — from topics.js
 *   selectedId: string|null — currently selected topic key
 *   completed: object — { [topicId]: boolean }
 *   search: string — current search query
 *   onSelectTopic: (id: string) => void
 */

import { useState } from 'react';
import { colors, fonts } from '../../styles/tokens';

export default function Sidebar({
  categories,
  topics,
  selectedId,
  completed,
  search,
  onSelectTopic,
}) {
  const [expandedCat, setExpandedCat] = useState(0);

  // Build flat list for search filtering
  const allEntries = categories.flatMap(cat =>
    cat.ids.map(id => ({ id, cat }))
  );

  const filtered = search
    ? allEntries.filter(e => {
        const t = topics[e.id];
        if (!t) return false;
        const s = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(s) ||
          e.id.includes(s) ||
          (t.analogy && t.analogy.toLowerCase().includes(s))
        );
      })
    : null;

  const renderTopicItem = (id, cat) => {
    const t = topics[id];
    return (
      <div
        key={id}
        onClick={() => onSelectTopic(id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 8px',
          borderRadius: '5px',
          cursor: 'pointer',
          marginBottom: '1px',
          background: selectedId === id ? cat.color + '12' : 'transparent',
          borderLeft: selectedId === id ? `2px solid ${cat.color}` : '2px solid transparent',
        }}
      >
        <div style={{
          width: 5, height: 5, borderRadius: '50%',
          background: completed[id] ? colors.success : colors.borderSecondary,
          flexShrink: 0,
        }} />
        <span style={{
          color: selectedId === id ? 'white' : colors.textMuted,
          fontSize: '11px',
        }}>
          {t?.title || id}
        </span>
        {t && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '2px' }}>
            {[1, 2, 3].map(d => (
              <div key={d} style={{
                width: 3, height: 3, borderRadius: '50%',
                background: d <= t.difficulty ? cat.color + '80' : colors.borderPrimary,
              }} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{
      width: '240px',
      borderRight: `1px solid ${colors.borderPrimary}`,
      overflowY: 'auto',
      flexShrink: 0,
      padding: '8px',
    }}>
      {filtered ? (
        <div>
          <div style={{ color: colors.textFaint, fontSize: '10px', padding: '6px 8px' }}>
            {filtered.length} results
          </div>
          {filtered.map(e => renderTopicItem(e.id, e.cat))}
        </div>
      ) : (
        <>
          {/* Section headers: Fundamentals / Advanced */}
          {['fundamentals', 'advanced'].map(section => (
            <div key={section}>
              <div style={{
                fontSize: '9px',
                color: colors.textGhost,
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                padding: '10px 8px 4px',
                fontFamily: fonts.sans,
                fontWeight: 600,
              }}>
                {section}
              </div>
              {categories
                .filter(cat => cat.section === section)
                .map(cat => {
                  const ci = categories.indexOf(cat);
                  return (
                    <div key={ci} style={{ marginBottom: '4px' }}>
                      <div
                        onClick={() => setExpandedCat(expandedCat === ci ? -1 : ci)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '7px 8px',
                          cursor: 'pointer',
                          borderRadius: '6px',
                          background: expandedCat === ci ? colors.bgSecondary : 'transparent',
                        }}
                      >
                        <span style={{ color: cat.color, fontSize: '12px' }}>{cat.icon}</span>
                        <span style={{ fontFamily: fonts.sans, color: 'white', fontSize: '12px', fontWeight: 600 }}>
                          {cat.name}
                        </span>
                        <span style={{ marginLeft: 'auto', color: colors.textFaint, fontSize: '9px' }}>
                          {cat.ids.filter(id => completed[id]).length}/{cat.ids.length}
                        </span>
                        <span style={{
                          color: colors.textFaint, fontSize: '10px',
                          transform: expandedCat === ci ? 'rotate(90deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s',
                        }}>
                          ›
                        </span>
                      </div>
                      {expandedCat === ci && (
                        <div style={{ paddingLeft: '8px' }}>
                          {cat.ids.map(id => renderTopicItem(id, cat))}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
