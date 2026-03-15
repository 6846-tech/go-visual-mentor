/**
 * FilePathViz — Interactive filepath package explorer.
 *
 * Analogy: GPS for the filesystem — parsing and manipulating path components.
 * Pattern: EXPLORATORY — input a path, see color-coded breakdowns of Dir, Base, Ext, etc.
 */

import { useState, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

function simulateFilepath(p) {
  // Simulate Go's filepath package functions in JS
  const normalized = p.replace(/\\/g, '/').replace(/\/+/g, '/');
  const parts = normalized.split('/');
  const base = parts[parts.length - 1] || parts[parts.length - 2] || '';
  const dir = parts.length > 1 ? parts.slice(0, -1).join('/') || '/' : '.';
  const extIdx = base.lastIndexOf('.');
  const ext = extIdx > 0 ? base.slice(extIdx) : '';
  const isAbs = normalized.startsWith('/');

  return { dir, base, ext, isAbs, clean: normalized.replace(/\/+/g, '/') };
}

function simulateJoin(...parts) {
  return parts.filter(Boolean).join('/').replace(/\/+/g, '/');
}

function simulateRel(basePath, targetPath) {
  const bParts = basePath.replace(/\\/g, '/').split('/').filter(Boolean);
  const tParts = targetPath.replace(/\\/g, '/').split('/').filter(Boolean);
  let common = 0;
  while (common < bParts.length && common < tParts.length && bParts[common] === tParts[common]) {
    common++;
  }
  const ups = bParts.length - common;
  const downs = tParts.slice(common);
  const rel = [...Array(ups).fill('..'), ...downs].join('/');
  return rel || '.';
}

const EXAMPLES = [
  '/home/user/docs/report.txt',
  '/var/log/syslog',
  'src/main.go',
  '/home/user/../user/./docs/file.go',
  '/tmp/data.tar.gz',
];

export default function FilePathViz({ color }) {
  const [path, setPath] = useState(EXAMPLES[0]);
  const [joinParts, setJoinParts] = useState(['home', 'user', 'docs', 'file.txt']);
  const [relBase, setRelBase] = useState('/home/user');
  const [relTarget, setRelTarget] = useState('/home/user/docs/report.txt');
  const [tab, setTab] = useState('parse'); // parse | join | rel

  const parsed = simulateFilepath(path);
  const joined = simulateJoin(...joinParts);
  const relResult = simulateRel(relBase, relTarget);

  const colorMap = {
    dir: '#3498DB',
    base: '#E67E22',
    ext: '#9B59B6',
    sep: colors.textDim,
  };

  const renderColoredPath = useCallback(() => {
    const { dir, base, ext } = parsed;
    return (
      <div style={{ fontFamily: fonts.mono, fontSize: '14px', padding: '8px 0', display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center' }}>
        <span style={{ color: colorMap.dir }}>{dir}</span>
        <span style={{ color: colorMap.sep }}>/</span>
        {ext ? (
          <>
            <span style={{ color: colorMap.base }}>{base.slice(0, base.lastIndexOf('.'))}</span>
            <span style={{ color: colorMap.ext }}>{ext}</span>
          </>
        ) : (
          <span style={{ color: colorMap.base }}>{base}</span>
        )}
      </div>
    );
  }, [parsed]);

  return (
    <div>
      {/* Tab selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {[
          { key: 'parse', label: 'Dir / Base / Ext' },
          { key: 'join', label: 'filepath.Join' },
          { key: 'rel', label: 'filepath.Rel' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            background: tab === t.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${tab === t.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '6px 14px',
            color: tab === t.key ? color : colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'parse' && (
        <>
          {/* Path input */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
              Input Path
            </div>
            <input
              value={path}
              onChange={e => setPath(e.target.value)}
              style={{
                width: '100%', background: colors.bgInput,
                border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.md,
                padding: '8px 10px', fontFamily: fonts.mono, fontSize: '13px',
                color: colors.textPrimary, boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Quick examples */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 14, flexWrap: 'wrap' }}>
            {EXAMPLES.map((ex, i) => (
              <button key={i} onClick={() => setPath(ex)} style={{
                background: path === ex ? color + '15' : colors.bgSecondary,
                border: `1px solid ${path === ex ? color + '50' : colors.borderSubtle}`,
                borderRadius: radii.md, padding: '3px 8px',
                color: path === ex ? color : colors.textDim,
                fontSize: '10px', cursor: 'pointer', fontFamily: fonts.mono,
                transition: 'all 0.2s',
              }}>
                {ex.length > 28 ? ex.slice(0, 28) + '...' : ex}
              </button>
            ))}
          </div>

          {/* Color-coded breakdown */}
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg,
            border: `1px solid ${colors.borderSubtle}`, padding: '12px',
            marginBottom: 14,
          }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
              Color-Coded Breakdown
            </div>
            {renderColoredPath()}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
              <span style={{ fontSize: 10, fontFamily: fonts.sans }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, background: colorMap.dir, borderRadius: 2, marginRight: 4, verticalAlign: 'middle' }} />
                <span style={{ color: colors.textMuted }}>Dir</span>
              </span>
              <span style={{ fontSize: 10, fontFamily: fonts.sans }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, background: colorMap.base, borderRadius: 2, marginRight: 4, verticalAlign: 'middle' }} />
                <span style={{ color: colors.textMuted }}>Base (name)</span>
              </span>
              <span style={{ fontSize: 10, fontFamily: fonts.sans }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, background: colorMap.ext, borderRadius: 2, marginRight: 4, verticalAlign: 'middle' }} />
                <span style={{ color: colors.textMuted }}>Ext</span>
              </span>
            </div>
          </div>

          {/* Function results */}
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg,
            border: `1px solid ${colors.borderSubtle}`, padding: '12px',
            marginBottom: 14,
          }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
              Function Results
            </div>
            {[
              { fn: 'filepath.Dir(p)', val: parsed.dir, c: colorMap.dir },
              { fn: 'filepath.Base(p)', val: parsed.base, c: colorMap.base },
              { fn: 'filepath.Ext(p)', val: parsed.ext || '(none)', c: parsed.ext ? colorMap.ext : colors.textDim },
              { fn: 'filepath.IsAbs(p)', val: parsed.isAbs ? 'true' : 'false', c: parsed.isAbs ? colors.success : colors.error },
              { fn: 'filepath.Clean(p)', val: parsed.clean, c: colors.textPrimary },
            ].map((r, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '4px 8px', borderRadius: radii.sm,
                background: i % 2 === 0 ? 'transparent' : colors.bgSecondary + '40',
              }}>
                <span style={{ fontFamily: fonts.mono, fontSize: '11px', color: colors.textMuted }}>{r.fn}</span>
                <span style={{ fontFamily: fonts.mono, fontSize: '12px', color: r.c, fontWeight: 500 }}>"{r.val}"</span>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'join' && (
        <>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>
              Parts to Join
            </div>
            {joinParts.map((part, i) => (
              <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 4, alignItems: 'center' }}>
                <input
                  value={part}
                  onChange={e => {
                    const next = [...joinParts];
                    next[i] = e.target.value;
                    setJoinParts(next);
                  }}
                  style={{
                    flex: 1, background: colors.bgInput,
                    border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.sm,
                    padding: '4px 8px', fontFamily: fonts.mono, fontSize: '12px',
                    color: colors.textPrimary,
                  }}
                />
                {joinParts.length > 1 && (
                  <button onClick={() => setJoinParts(joinParts.filter((_, j) => j !== i))} style={{
                    background: 'transparent', border: `1px solid ${colors.error}40`,
                    borderRadius: radii.sm, padding: '2px 8px', color: colors.error,
                    fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
                  }}>
                    x
                  </button>
                )}
              </div>
            ))}
            <button onClick={() => setJoinParts([...joinParts, ''])} style={{
              background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
              borderRadius: radii.md, padding: '4px 12px', color: colors.textMuted,
              fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans, marginTop: 4,
            }}>
              + Add Part
            </button>
          </div>

          {/* Result */}
          <div style={{
            background: colors.bgInput, borderRadius: radii.lg,
            border: `1px solid ${color}40`, padding: '12px', marginBottom: 14,
          }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
              filepath.Join({joinParts.map(p => `"${p}"`).join(', ')})
            </div>
            <div style={{ fontFamily: fonts.mono, fontSize: '14px', color }}>
              {joined}
            </div>
          </div>
        </>
      )}

      {tab === 'rel' && (
        <>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
              Base Path
            </div>
            <input
              value={relBase}
              onChange={e => setRelBase(e.target.value)}
              style={{
                width: '100%', background: colors.bgInput,
                border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.md,
                padding: '6px 10px', fontFamily: fonts.mono, fontSize: '12px',
                color: colors.textPrimary, boxSizing: 'border-box', marginBottom: 8,
              }}
            />
            <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>
              Target Path
            </div>
            <input
              value={relTarget}
              onChange={e => setRelTarget(e.target.value)}
              style={{
                width: '100%', background: colors.bgInput,
                border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.md,
                padding: '6px 10px', fontFamily: fonts.mono, fontSize: '12px',
                color: colors.textPrimary, boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{
            background: colors.bgInput, borderRadius: radii.lg,
            border: `1px solid ${color}40`, padding: '12px', marginBottom: 14,
          }}>
            <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
              filepath.Rel("{relBase}", "{relTarget}")
            </div>
            <div style={{ fontFamily: fonts.mono, fontSize: '14px', color }}>
              {relResult}
            </div>
          </div>
        </>
      )}

      {/* Code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12, lineHeight: 1.5,
      }}>
        {tab === 'parse'
          ? `p := "${path}"
fmt.Println(filepath.Dir(p))    // ${parsed.dir}
fmt.Println(filepath.Base(p))   // ${parsed.base}
fmt.Println(filepath.Ext(p))    // ${parsed.ext || '""'}
fmt.Println(filepath.IsAbs(p))  // ${parsed.isAbs}`
          : tab === 'join'
          ? `p := filepath.Join(${joinParts.map(p => `"${p}"`).join(', ')})
fmt.Println(p) // ${joined}`
          : `rel, _ := filepath.Rel("${relBase}", "${relTarget}")
fmt.Println(rel) // ${relResult}`
        }
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        Always use <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>filepath.Join</span> instead
        of string concatenation -- it handles OS-specific separators (/ on Unix, \ on Windows)
        and cleans up redundant slashes.{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>filepath.Rel</span> is
        invaluable for computing relative paths between directories.
      </div>
    </div>
  );
}
