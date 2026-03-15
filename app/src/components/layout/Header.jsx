/**
 * Header — Top bar with logo, search, and progress.
 *
 * Props:
 *   language: string — current language key (e.g., "go")
 *   totalTopics: number
 *   completedCount: number
 *   search: string
 *   onSearchChange: (value: string) => void
 *   sidebarOpen: boolean
 *   onToggleSidebar: () => void
 *   onGoHome: () => void
 */

import { colors, fonts, languageColors } from '../../styles/tokens';

export default function Header({
  language,
  totalTopics,
  completedCount,
  search,
  onSearchChange,
  sidebarOpen,
  onToggleSidebar,
  onGoHome,
}) {
  const langStyle = languageColors[language] || languageColors.go;

  return (
    <div style={{
      borderBottom: `1px solid ${colors.borderPrimary}`,
      padding: '10px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flexWrap: 'wrap',
    }}>
      <button
        onClick={onToggleSidebar}
        style={{
          background: 'none',
          border: `1px solid ${colors.borderSubtle}`,
          borderRadius: '6px',
          padding: '4px 8px',
          color: colors.textMuted,
          cursor: 'pointer',
          fontSize: '14px',
        }}
      >
        {sidebarOpen ? '\u2630' : '\u2630'}
      </button>

      <div
        onClick={onGoHome}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
      >
        <div style={{
          width: 30, height: 30,
          background: langStyle.primary,
          borderRadius: '6px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, color: 'white', fontSize: '12px',
          fontFamily: fonts.sans,
          letterSpacing: '-0.5px',
        }}>
          {language === 'go' ? 'Go' : language.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontFamily: fonts.sans, color: 'white', fontWeight: 700, fontSize: '14px' }}>
            Go Visual Mentor
          </div>
          <div style={{ color: colors.textFaint, fontSize: '10px' }}>
            All {totalTopics} concepts from gobyexample.com
          </div>
        </div>
      </div>

      <div style={{ flex: 1, maxWidth: '260px' }}>
        <input
          placeholder="Search concepts..."
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          style={{
            width: '100%',
            background: colors.bgSecondary,
            border: `1px solid ${colors.borderSecondary}`,
            borderRadius: '8px',
            padding: '7px 12px',
            color: 'white',
            fontSize: '12px',
            outline: 'none',
            fontFamily: fonts.mono,
          }}
        />
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '11px', color: colors.textMuted }}>
          <span style={{ color: colors.success, fontWeight: 700 }}>{completedCount}</span>/{totalTopics}
        </span>
        <div style={{ width: 60, height: 5, background: colors.borderPrimary, borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{
            width: `${(completedCount / totalTopics) * 100}%`,
            height: '100%',
            background: langStyle.primary,
            borderRadius: '3px',
            transition: 'width 0.3s',
          }} />
        </div>
      </div>
    </div>
  );
}
