/**
 * MarkdownRenderer — Lightweight markdown-to-JSX renderer for concept explanations.
 *
 * Supports: ## headings, **bold**, `inline code`, bullet lists (- item),
 * numbered lists (1. item), blank-line paragraph breaks, and > blockquotes.
 *
 * No external dependencies — pure string parsing to React elements.
 */

import { colors, fonts, radii } from '../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

/**
 * Parse a markdown string into an array of block tokens.
 */
function tokenize(md) {
  const lines = md.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Heading: ## or ###
    const headingMatch = line.match(/^(#{2,3})\s+(.*)/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    // Blockquote: > text
    if (line.trimStart().startsWith('> ')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trimStart().startsWith('> ')) {
        quoteLines.push(lines[i].trimStart().slice(2));
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join(' ') });
      continue;
    }

    // Unordered list: - item
    if (line.match(/^\s*[-*]\s+/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\s*[-*]\s+/)) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list: 1. item
    if (line.match(/^\s*\d+\.\s+/)) {
      const items = [];
      while (i < lines.length && lines[i].match(/^\s*\d+\.\s+/)) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph: collect consecutive non-empty, non-special lines
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].match(/^#{2,3}\s+/) &&
      !lines[i].trimStart().startsWith('> ') &&
      !lines[i].match(/^\s*[-*]\s+/) &&
      !lines[i].match(/^\s*\d+\.\s+/)
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

/**
 * Parse inline markdown (**bold**, `code`) into React elements.
 */
function renderInline(text, accentColor) {
  const parts = [];
  // Match **bold** and `code`
  const regex = /(\*\*(.+?)\*\*)|(`(.+?)`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Text before this match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    if (match[2]) {
      // **bold**
      parts.push(
        <strong key={match.index} style={{ color: colors.textPrimary, fontWeight: 600 }}>
          {match[2]}
        </strong>
      );
    } else if (match[4]) {
      // `code`
      parts.push(
        <code
          key={match.index}
          style={{
            background: (accentColor || '#58a6ff') + '15',
            border: `1px solid ${(accentColor || '#58a6ff')}30`,
            borderRadius: radii.sm,
            padding: '1px 5px',
            fontFamily: MONO,
            fontSize: '11.5px',
            color: accentColor || colors.link,
          }}
        >
          {match[4]}
        </code>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : parts;
}

/**
 * Render tokenized blocks into React elements.
 */
function renderBlocks(blocks, accentColor) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case 'heading':
        return (
          <div
            key={i}
            style={{
              fontSize: block.level === 2 ? '14px' : '13px',
              fontWeight: 700,
              color: block.level === 2 ? accentColor : colors.textPrimary,
              fontFamily: SANS,
              marginTop: i === 0 ? '0' : '18px',
              marginBottom: '8px',
              letterSpacing: block.level === 2 ? '0.3px' : '0',
            }}
          >
            {renderInline(block.text, accentColor)}
          </div>
        );

      case 'paragraph':
        return (
          <p
            key={i}
            style={{
              fontSize: '13px',
              color: colors.textSecondary,
              lineHeight: 1.8,
              fontFamily: SANS,
              margin: '0 0 12px 0',
            }}
          >
            {renderInline(block.text, accentColor)}
          </p>
        );

      case 'ul':
        return (
          <ul
            key={i}
            style={{
              margin: '0 0 12px 0',
              paddingLeft: '20px',
              listStyleType: 'none',
            }}
          >
            {block.items.map((item, j) => (
              <li
                key={j}
                style={{
                  fontSize: '13px',
                  color: colors.textSecondary,
                  lineHeight: 1.8,
                  fontFamily: SANS,
                  marginBottom: '4px',
                  position: 'relative',
                  paddingLeft: '8px',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    left: '-12px',
                    color: accentColor,
                    fontWeight: 700,
                  }}
                >
                  &bull;
                </span>
                {renderInline(item, accentColor)}
              </li>
            ))}
          </ul>
        );

      case 'ol':
        return (
          <ol
            key={i}
            style={{
              margin: '0 0 12px 0',
              paddingLeft: '20px',
              listStyleType: 'none',
              counterReset: 'md-ol',
            }}
          >
            {block.items.map((item, j) => (
              <li
                key={j}
                style={{
                  fontSize: '13px',
                  color: colors.textSecondary,
                  lineHeight: 1.8,
                  fontFamily: SANS,
                  marginBottom: '4px',
                  position: 'relative',
                  paddingLeft: '8px',
                  counterIncrement: 'md-ol',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    left: '-16px',
                    color: accentColor,
                    fontWeight: 700,
                    fontSize: '12px',
                  }}
                >
                  {j + 1}.
                </span>
                {renderInline(item, accentColor)}
              </li>
            ))}
          </ol>
        );

      case 'blockquote':
        return (
          <div
            key={i}
            style={{
              borderLeft: `3px solid ${accentColor}60`,
              paddingLeft: '14px',
              margin: '8px 0 12px 0',
              fontStyle: 'italic',
              fontSize: '12.5px',
              color: colors.textMuted,
              lineHeight: 1.7,
              fontFamily: SANS,
            }}
          >
            {renderInline(block.text, accentColor)}
          </div>
        );

      default:
        return null;
    }
  });
}

/**
 * MarkdownRenderer component.
 *
 * @param {string} text — markdown string to render
 * @param {string} color — accent color for headings, bullets, inline code
 */
export default function MarkdownRenderer({ text, color }) {
  if (!text) return null;
  const blocks = tokenize(text);
  return <div>{renderBlocks(blocks, color)}</div>;
}
