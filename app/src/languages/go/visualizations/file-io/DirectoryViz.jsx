/**
 * DirectoryViz — Interactive directory operations visualization.
 *
 * Analogy: File cabinet — create drawers, list contents, walk through everything.
 * Pattern: INTERACTIVE DATA — tree view with create/list/walk operations.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const INITIAL_TREE = {
  name: 'project',
  type: 'dir',
  children: [
    {
      name: 'src',
      type: 'dir',
      children: [
        { name: 'main.go', type: 'file' },
        { name: 'utils.go', type: 'file' },
      ],
    },
    {
      name: 'docs',
      type: 'dir',
      children: [
        { name: 'README.md', type: 'file' },
      ],
    },
    { name: 'go.mod', type: 'file' },
  ],
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function findDir(node, path) {
  if (path.length === 0) return node;
  if (node.type !== 'dir') return null;
  const child = (node.children || []).find(c => c.name === path[0]);
  if (!child) return null;
  return findDir(child, path.slice(1));
}

function flattenTree(node, prefix = '') {
  const fullPath = prefix ? `${prefix}/${node.name}` : node.name;
  const entries = [{ path: fullPath, type: node.type, depth: fullPath.split('/').length - 1 }];
  if (node.type === 'dir' && node.children) {
    node.children.forEach(child => {
      entries.push(...flattenTree(child, fullPath));
    });
  }
  return entries;
}

export default function DirectoryViz({ color }) {
  const [tree, setTree] = useState(deepClone(INITIAL_TREE));
  const [operation, setOperation] = useState(null); // 'mkdir' | 'readdir' | 'walkdir'
  const [log, setLog] = useState([]);
  const [highlighted, setHighlighted] = useState([]);
  const [walkIdx, setWalkIdx] = useState(-1);
  const [mkdirPath, setMkdirPath] = useState('src/handlers/auth');
  const [listPath, setListPath] = useState('src');
  const timerRef = useRef(null);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const addLog = useCallback((msg, type = 'info') => {
    setLog(prev => [...prev.slice(-8), { msg, type, id: Date.now() + Math.random() }]);
  }, []);

  const resetHighlight = () => {
    clearInterval(timerRef.current);
    setHighlighted([]);
    setWalkIdx(-1);
  };

  const doMkdir = () => {
    resetHighlight();
    setOperation('mkdir');
    const parts = mkdirPath.split('/').filter(Boolean);
    const newTree = deepClone(tree);
    let current = newTree;

    for (const part of parts) {
      if (!current.children) current.children = [];
      let child = current.children.find(c => c.name === part && c.type === 'dir');
      if (!child) {
        child = { name: part, type: 'dir', children: [] };
        current.children.push(child);
        addLog(`os.Mkdir("${part}") -> created`, 'success');
      } else {
        addLog(`"${part}" already exists`, 'info');
      }
      current = child;
    }

    setTree(newTree);
    addLog(`os.MkdirAll("${mkdirPath}", 0755) -> OK`, 'success');
  };

  const doReadDir = () => {
    resetHighlight();
    setOperation('readdir');
    const parts = listPath.split('/').filter(Boolean);
    const dir = findDir(tree, parts);
    if (!dir || dir.type !== 'dir') {
      addLog(`os.ReadDir("${listPath}") -> not a directory`, 'error');
      return;
    }
    const entries = dir.children || [];
    const paths = entries.map(e => `${listPath}/${e.name}`);
    setHighlighted(paths);
    addLog(`os.ReadDir("${listPath}") -> ${entries.length} entries:`, 'info');
    entries.forEach(e => {
      const icon = e.type === 'dir' ? 'd' : '-';
      addLog(`  ${icon} ${e.name}`, 'info');
    });
  };

  const doWalkDir = () => {
    resetHighlight();
    setOperation('walkdir');
    const all = flattenTree(tree);
    setHighlighted([]);
    addLog('filepath.WalkDir("project", fn) ->', 'info');

    let idx = 0;
    timerRef.current = setInterval(() => {
      if (idx >= all.length) {
        clearInterval(timerRef.current);
        addLog('Walk complete.', 'success');
        return;
      }
      const entry = all[idx];
      setWalkIdx(idx);
      setHighlighted(prev => [...prev, entry.path]);
      addLog(`  visit: ${entry.path} (${entry.type})`, 'info');
      idx++;
    }, 350);
  };

  const resetAll = () => {
    resetHighlight();
    setTree(deepClone(INITIAL_TREE));
    setLog([]);
    setOperation(null);
  };

  const renderNode = (node, prefix = '', depth = 0) => {
    const fullPath = prefix ? `${prefix}/${node.name}` : node.name;
    const isHighlighted = highlighted.includes(fullPath);
    const icon = node.type === 'dir' ? '\uD83D\uDCC1' : '\uD83D\uDCC4';

    return (
      <div key={fullPath}>
        <div style={{
          padding: '3px 6px', paddingLeft: depth * 18 + 6,
          fontFamily: fonts.mono, fontSize: '12px',
          color: isHighlighted ? color : colors.textSecondary,
          background: isHighlighted ? color + '15' : 'transparent',
          borderRadius: radii.sm, transition: 'all 0.25s',
          borderLeft: depth > 0 ? `1px solid ${colors.borderSubtle}` : 'none',
        }}>
          <span style={{ marginRight: 6 }}>{icon}</span>
          {node.name}
          {node.type === 'dir' && <span style={{ color: colors.textDim, marginLeft: 4, fontSize: 10 }}>/</span>}
        </div>
        {node.type === 'dir' && node.children && node.children.map(child =>
          renderNode(child, fullPath, depth + 1)
        )}
      </div>
    );
  };

  const code = operation === 'mkdir'
    ? `err := os.MkdirAll("${mkdirPath}", 0755)
if err != nil { log.Fatal(err) }
// Creates all nested directories`
    : operation === 'readdir'
    ? `entries, err := os.ReadDir("${listPath}")
if err != nil { log.Fatal(err) }
for _, e := range entries {
    fmt.Println(e.Name(), e.IsDir())
}`
    : `filepath.WalkDir("project", func(path string, d fs.DirEntry, err error) error {
    if err != nil { return err }
    fmt.Println(path, d.IsDir())
    return nil
})`;

  return (
    <div>
      {/* Tree view */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`, padding: '10px',
        marginBottom: 12, maxHeight: 260, overflowY: 'auto',
      }}>
        <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
          Directory Tree
        </div>
        {renderNode(tree)}
      </div>

      {/* Operation controls */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 8, marginBottom: 12,
      }}>
        {/* MkdirAll */}
        <div style={{
          background: colors.bgSecondary, borderRadius: radii.lg,
          border: `1px solid ${operation === 'mkdir' ? color + '60' : colors.borderSecondary}`,
          padding: '10px', transition: 'border-color 0.2s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 6 }}>
            os.MkdirAll
          </div>
          <input
            value={mkdirPath}
            onChange={e => setMkdirPath(e.target.value)}
            placeholder="path/to/create"
            style={{
              width: '100%', background: colors.bgInput,
              border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.sm,
              padding: '4px 8px', fontFamily: fonts.mono, fontSize: '11px',
              color: colors.textPrimary, boxSizing: 'border-box', marginBottom: 6,
            }}
          />
          <button onClick={doMkdir} style={{
            background: color + '20', border: `1px solid ${color}`,
            borderRadius: radii.md, padding: '5px 12px',
            color, fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            width: '100%',
          }}>
            Create Dirs
          </button>
        </div>

        {/* ReadDir */}
        <div style={{
          background: colors.bgSecondary, borderRadius: radii.lg,
          border: `1px solid ${operation === 'readdir' ? color + '60' : colors.borderSecondary}`,
          padding: '10px', transition: 'border-color 0.2s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 6 }}>
            os.ReadDir
          </div>
          <input
            value={listPath}
            onChange={e => setListPath(e.target.value)}
            placeholder="path/to/list"
            style={{
              width: '100%', background: colors.bgInput,
              border: `1px solid ${colors.borderSubtle}`, borderRadius: radii.sm,
              padding: '4px 8px', fontFamily: fonts.mono, fontSize: '11px',
              color: colors.textPrimary, boxSizing: 'border-box', marginBottom: 6,
            }}
          />
          <button onClick={doReadDir} style={{
            background: color + '20', border: `1px solid ${color}`,
            borderRadius: radii.md, padding: '5px 12px',
            color, fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            width: '100%',
          }}>
            List Contents
          </button>
        </div>

        {/* WalkDir */}
        <div style={{
          background: colors.bgSecondary, borderRadius: radii.lg,
          border: `1px solid ${operation === 'walkdir' ? color + '60' : colors.borderSecondary}`,
          padding: '10px', transition: 'border-color 0.2s',
        }}>
          <div style={{ fontFamily: fonts.sans, fontSize: '11px', color: colors.textMuted, marginBottom: 6 }}>
            filepath.WalkDir
          </div>
          <div style={{ fontFamily: fonts.mono, fontSize: '10px', color: colors.textDim, marginBottom: 6, minHeight: 22 }}>
            Recursively visits every entry
          </div>
          <button onClick={doWalkDir} style={{
            background: color + '20', border: `1px solid ${color}`,
            borderRadius: radii.md, padding: '5px 12px',
            color, fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            width: '100%',
          }}>
            Walk Tree
          </button>
        </div>
      </div>

      {/* Reset */}
      <div style={{ marginBottom: 12 }}>
        <button onClick={resetAll} style={{
          background: colors.bgSecondary, border: `1px solid ${colors.borderSecondary}`,
          borderRadius: radii.lg, padding: '6px 14px',
          color: colors.textMuted, fontSize: '11px', cursor: 'pointer',
          fontFamily: fonts.sans,
        }}>
          Reset Tree
        </button>
      </div>

      {/* Operation log */}
      {log.length > 0 && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, padding: '8px 10px',
          marginBottom: 12, maxHeight: 140, overflowY: 'auto',
          fontFamily: fonts.mono, fontSize: '10px',
        }}>
          {log.map(entry => (
            <div key={entry.id} style={{
              color: entry.type === 'success' ? colors.success
                : entry.type === 'error' ? colors.error
                : colors.textMuted,
              padding: '1px 0',
            }}>
              {entry.msg}
            </div>
          ))}
        </div>
      )}

      {/* Code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12, lineHeight: 1.5,
      }}>
        {code}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>os.MkdirAll</span> is
        the Go equivalent of <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>mkdir -p</span> --
        it creates the full path including parents.{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>filepath.WalkDir</span> (Go 1.16+)
        is preferred over the older <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>filepath.Walk</span> because
        it avoids calling os.Lstat on every entry.
      </div>
    </div>
  );
}
