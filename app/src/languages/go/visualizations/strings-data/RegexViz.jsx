/**
 * RegexViz — Interactive Regular Expressions visualization.
 *
 * Shows Go's regexp package with live pattern matching and highlighted results.
 * Analogy: Search pattern with wildcards on steroids.
 *
 * SECURITY: All user input rendered via React JSX (textContent), never innerHTML.
 * Pattern length capped to prevent ReDoS.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const MAX_PATTERN_LEN = 200;
const MAX_TEST_LEN = 500;

const MATCH_COLORS = [
  '#3498DB', '#E67E22', '#9B59B6', '#1ABC9C', '#E74C3C',
  '#F6A623', '#2ECC71', '#E84393', '#6C5CE7', '#00ADD8',
];

const PRESETS = [
  { label: 'Groups', pattern: 'p([a-z]+)ch', test: 'peach punch pinch' },
  { label: 'Email', pattern: '[\\w.+-]+@[\\w-]+\\.[a-zA-Z]{2,}', test: 'alice@go.dev and bob@example.com' },
  { label: 'Numbers', pattern: '\\d+', test: 'abc 123 def 456 ghi' },
  { label: 'Words', pattern: '\\b[A-Z][a-z]+\\b', test: 'Hello World from Go Language' },
  { label: 'IPv4', pattern: '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}', test: 'Server at 192.168.1.1 and 10.0.0.1' },
  { label: 'Hex color', pattern: '#[0-9a-fA-F]{6}', test: 'Colors: #FF5733 and #3498DB here' },
];

/**
 * Execute regex and return structured results.
 * Returns { valid, matchString, findString, findAll, matches }
 * Each match in matches has { text, index, groups }
 */
function executeRegex(pattern, testStr) {
  if (!pattern) return { valid: false, error: 'Empty pattern', matchString: false, findString: '', findAll: [], matches: [] };
  if (pattern.length > MAX_PATTERN_LEN) return { valid: false, error: `Pattern too long (max ${MAX_PATTERN_LEN})`, matchString: false, findString: '', findAll: [], matches: [] };

  try {
    const re = new RegExp(pattern, 'g');

    // MatchString equivalent
    const matchString = new RegExp(pattern).test(testStr);

    // FindAllString equivalent
    const findAll = [];
    const matches = [];
    let m;
    // Reset lastIndex
    re.lastIndex = 0;
    let safety = 0;
    while ((m = re.exec(testStr)) !== null && safety < 100) {
      safety++;
      findAll.push(m[0]);
      const groups = [];
      for (let i = 1; i < m.length; i++) {
        groups.push(m[i] || '');
      }
      matches.push({
        text: m[0],
        index: m.index,
        end: m.index + m[0].length,
        groups,
      });
      // Prevent infinite loops on zero-length matches
      if (m[0].length === 0) re.lastIndex++;
    }

    // FindString equivalent (first match)
    const findString = findAll.length > 0 ? findAll[0] : '';

    return { valid: true, error: null, matchString, findString, findAll, matches };
  } catch (e) {
    return { valid: false, error: e.message, matchString: false, findString: '', findAll: [], matches: [] };
  }
}

/**
 * Render test string with highlighted matches.
 * Returns array of React elements with match spans colored.
 */
function renderHighlightedText(testStr, matches) {
  if (matches.length === 0) {
    return [<span key="0" style={{ color: colors.textSecondary }}>{testStr}</span>];
  }

  const parts = [];
  let lastEnd = 0;

  matches.forEach((m, i) => {
    // Text before match
    if (m.index > lastEnd) {
      parts.push(
        <span key={`pre-${i}`} style={{ color: colors.textMuted }}>
          {testStr.slice(lastEnd, m.index)}
        </span>
      );
    }

    // The match itself
    const matchColor = MATCH_COLORS[i % MATCH_COLORS.length];
    parts.push(
      <span key={`match-${i}`} style={{
        color: matchColor,
        background: matchColor + '20',
        borderRadius: '3px',
        padding: '1px 2px',
        fontWeight: 600,
        borderBottom: `2px solid ${matchColor}`,
      }}>
        {m.text}
      </span>
    );

    lastEnd = m.end;
  });

  // Text after last match
  if (lastEnd < testStr.length) {
    parts.push(
      <span key="post" style={{ color: colors.textMuted }}>
        {testStr.slice(lastEnd)}
      </span>
    );
  }

  return parts;
}

export default function RegexViz({ color }) {
  const [pattern, setPattern] = useState('p([a-z]+)ch');
  const [testStr, setTestStr] = useState('peach punch pinch');

  const result = useMemo(() => executeRegex(pattern, testStr), [pattern, testStr]);

  const applyPreset = (p) => {
    setPattern(p.pattern);
    setTestStr(p.test);
  };

  return (
    <div>
      {/* Preset patterns */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Preset patterns
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {PRESETS.map(p => (
          <button
            key={p.label}
            onClick={() => applyPreset(p)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${pattern === p.pattern ? color : colors.borderSubtle}`,
              background: pattern === p.pattern ? color + '18' : colors.bgInput,
              color: pattern === p.pattern ? color : colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Pattern input */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          display: 'flex', justifyContent: 'space-between',
        }}>
          <span>Pattern</span>
          <span style={{ color: result.valid ? colors.success : colors.error }}>
            {result.valid ? 'valid' : 'invalid'}
          </span>
        </div>
        <input
          value={pattern}
          onChange={e => setPattern(e.target.value.slice(0, MAX_PATTERN_LEN))}
          style={{
            width: '100%', boxSizing: 'border-box',
            background: '#0a0a15',
            border: `1px solid ${result.valid ? color + '60' : colors.error + '60'}`,
            borderRadius: radii.md, padding: '8px 10px',
            color: result.valid ? color : colors.error,
            fontFamily: MONO, fontSize: '13px', fontWeight: 600,
            outline: 'none', transition: 'border-color 0.2s',
          }}
          placeholder="Enter regex pattern..."
        />
        {!result.valid && result.error && (
          <div style={{
            fontSize: '10px', color: colors.error, marginTop: '4px',
            fontFamily: MONO,
          }}>
            {result.error}
          </div>
        )}
      </div>

      {/* Test string input */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Test string
        </div>
        <input
          value={testStr}
          onChange={e => setTestStr(e.target.value.slice(0, MAX_TEST_LEN))}
          style={{
            width: '100%', boxSizing: 'border-box',
            background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
            borderRadius: radii.md, padding: '8px 10px',
            color: colors.textPrimary, fontFamily: MONO, fontSize: '13px',
            outline: 'none',
          }}
          placeholder="Enter test string..."
        />
      </div>

      {/* Highlighted matches */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Matches ({result.matches.length} found)
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '12px',
        fontFamily: MONO, fontSize: '14px', lineHeight: '1.8',
        marginBottom: '14px', border: `1px solid ${colors.borderSubtle}`,
        minHeight: '40px',
      }}>
        {result.valid ? renderHighlightedText(testStr, result.matches) : (
          <span style={{ color: colors.textDim, fontStyle: 'italic', fontSize: '12px' }}>
            Fix the pattern to see matches
          </span>
        )}
      </div>

      {/* Match details */}
      {result.valid && result.matches.length > 0 && (
        <div style={{
          display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px',
        }}>
          {result.matches.map((m, i) => {
            const matchColor = MATCH_COLORS[i % MATCH_COLORS.length];
            return (
              <div key={i} style={{
                padding: '8px 10px', borderRadius: radii.md,
                background: matchColor + '10', border: `1px solid ${matchColor}40`,
                fontFamily: MONO, fontSize: '11px', minWidth: '80px',
              }}>
                <div style={{
                  fontSize: '8px', color: colors.textDim, marginBottom: '3px',
                  fontFamily: SANS, textTransform: 'uppercase',
                }}>
                  Match {i + 1} [{m.index}:{m.end}]
                </div>
                <div style={{ color: matchColor, fontWeight: 600 }}>
                  {`"${m.text}"`}
                </div>
                {m.groups.length > 0 && (
                  <div style={{ marginTop: '4px' }}>
                    {m.groups.map((g, gi) => (
                      <div key={gi} style={{
                        fontSize: '10px', color: colors.textMuted,
                      }}>
                        <span style={{ color: colors.textDim }}>$</span>
                        <span style={{ color: colors.textDim }}>{gi + 1}</span>
                        <span style={{ color: colors.textDim }}> = </span>
                        <span style={{ color: matchColor }}>{`"${g}"`}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Go regexp function results */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        regexp package results
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px',
        marginBottom: '12px',
      }}>
        {[
          {
            label: 'MatchString',
            code: `regexp.MatchString(pattern, s)`,
            value: String(result.matchString),
            vColor: result.matchString ? colors.success : colors.error,
          },
          {
            label: 'FindString',
            code: `re.FindString(s)`,
            value: result.findString ? `"${result.findString}"` : '""',
            vColor: result.findString ? color : colors.textDim,
          },
          {
            label: 'FindAllString',
            code: `re.FindAllString(s, -1)`,
            value: `[${result.findAll.map(s => `"${s}"`).join(', ')}]`,
            vColor: result.findAll.length > 0 ? color : colors.textDim,
          },
          {
            label: 'NumMatches',
            code: `len(re.FindAllString(s, -1))`,
            value: String(result.matches.length),
            vColor: result.matches.length > 0 ? color : colors.textDim,
          },
        ].map(item => (
          <div key={item.label} style={{
            padding: '8px 10px', borderRadius: radii.md,
            background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
          }}>
            <div style={{
              fontSize: '9px', color: colors.textDim, fontFamily: SANS,
              textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px',
            }}>
              {item.label}
            </div>
            <div style={{
              fontFamily: MONO, fontSize: '11px', color: item.vColor,
              fontWeight: 600, wordBreak: 'break-all',
            }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Go code equivalent */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: '1.6',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {`re := regexp.MustCompile(\`${pattern}\`)\n`}
        {`re.MatchString("${testStr}")`}
        {'  '}
        <span style={{ color: colors.textDim }}>// {String(result.matchString)}</span>{'\n'}
        {`re.FindAllString("${testStr}", -1)`}
        {'  '}
        <span style={{ color: colors.textDim }}>// {result.findAll.length} match{result.findAll.length !== 1 ? 'es' : ''}</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go uses the <span style={{ color }}>RE2</span> regex engine, which guarantees
        linear-time matching -- no catastrophic backtracking. Use{' '}
        <span style={{ color }}>regexp.MustCompile</span> for patterns known at init time (panics on invalid pattern),
        and <span style={{ color }}>regexp.Compile</span> when the pattern comes from user input (returns an error).
        Capture groups are accessed via <span style={{ color }}>FindStringSubmatch</span>.
      </div>
    </div>
  );
}
