/**
 * EmbedViz — Interactive visualization of Go's embed directive.
 *
 * Analogy: Freeze-drying assets into your binary — files become part of the executable.
 * Pattern: COMPARATIVE — before (files on disk) vs after (embedded in binary).
 */

import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const EMBED_FILES = [
  { name: 'hello.txt', content: 'Hello, embedded world!', size: '22 B' },
  { name: 'config.json', content: '{"port": 8080, "debug": true}', size: '30 B' },
  { name: 'template.html', content: '<h1>{{.Title}}</h1>', size: '19 B' },
];

const EMBED_TYPES = [
  {
    key: 'string',
    label: 'string',
    directive: '//go:embed hello.txt',
    decl: 'var greeting string',
    usage: 'fmt.Println(greeting)\n// "Hello, embedded world!"',
    note: 'Embeds file contents directly as a Go string. Best for single small text files.',
    target: 'hello.txt',
  },
  {
    key: 'bytes',
    label: '[]byte',
    directive: '//go:embed hello.txt',
    decl: 'var data []byte',
    usage: 'fmt.Println(len(data))\n// 22',
    note: 'Embeds as raw bytes. Good for binary files (images, fonts, etc.).',
    target: 'hello.txt',
  },
  {
    key: 'fs',
    label: 'embed.FS',
    directive: '//go:embed *.txt *.json *.html',
    decl: 'var content embed.FS',
    usage: `data, _ := content.ReadFile("hello.txt")
fmt.Println(string(data))

entries, _ := fs.ReadDir(content, ".")
for _, e := range entries {
    fmt.Println(e.Name())
}`,
    note: 'Embeds multiple files as a virtual filesystem. Supports glob patterns and directories. Use fs.ReadDir, fs.ReadFile to access.',
    target: 'all',
  },
];

export default function EmbedViz({ color }) {
  const [view, setView] = useState('disk');    // disk | binary
  const [embedType, setEmbedType] = useState('string');
  const [selectedFile, setSelectedFile] = useState(null);

  const currentType = EMBED_TYPES.find(t => t.key === embedType);

  const isEmbedded = (file) => {
    if (currentType.target === 'all') return true;
    return file.name === currentType.target;
  };

  return (
    <div>
      {/* Embed type selector */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {EMBED_TYPES.map(t => (
          <button key={t.key} onClick={() => { setEmbedType(t.key); setSelectedFile(null); }} style={{
            background: embedType === t.key ? color + '20' : colors.bgSecondary,
            border: `1px solid ${embedType === t.key ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '6px 14px',
            color: embedType === t.key ? color : colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: fonts.mono,
            transition: 'all 0.2s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Directive display */}
      <div style={{
        background: '#1a1520', borderRadius: radii.lg,
        border: `1px solid ${color}30`, padding: '10px 14px',
        marginBottom: 14, fontFamily: fonts.mono, fontSize: '12px',
      }}>
        <div style={{ color: colors.textDim, marginBottom: 2 }}>
          <span style={{ color: '#888' }}>import</span> <span style={{ color: '#CE3263' }}>"embed"</span>
        </div>
        <div style={{ color: color, marginTop: 8 }}>{currentType.directive}</div>
        <div style={{ color: colors.textPrimary }}>{currentType.decl}</div>
      </div>

      {/* View toggle */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
        {[
          { key: 'disk', label: 'Files on Disk (before build)' },
          { key: 'binary', label: 'Inside Binary (after build)' },
        ].map(v => (
          <button key={v.key} onClick={() => setView(v.key)} style={{
            background: view === v.key ? color + '15' : colors.bgInput,
            border: `1px solid ${view === v.key ? color + '50' : colors.borderSubtle}`,
            borderRadius: radii.md, padding: '5px 12px',
            color: view === v.key ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s', flex: 1, textAlign: 'center',
          }}>
            {v.label}
          </button>
        ))}
      </div>

      {/* Main visualization */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        {view === 'disk' ? (
          /* Disk view: files as separate entities */
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{
              background: colors.bgInput, borderRadius: radii.lg,
              border: `1px solid ${colors.borderSubtle}`, padding: '12px',
            }}>
              <div style={{ fontFamily: fonts.sans, fontSize: '10px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                Project Directory
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {/* main.go */}
                <div style={{
                  padding: '6px 10px', borderRadius: radii.sm,
                  background: colors.bgSecondary,
                  fontFamily: fonts.mono, fontSize: '11px', color: colors.textSecondary,
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span>{'\uD83D\uDCC4'} main.go</span>
                  <span style={{ color: colors.textDim, fontSize: 10 }}>Go source</span>
                </div>
                {/* Embedded files */}
                {EMBED_FILES.map(file => (
                  <div
                    key={file.name}
                    onClick={() => setSelectedFile(selectedFile === file.name ? null : file.name)}
                    style={{
                      padding: '6px 10px', borderRadius: radii.sm,
                      background: isEmbedded(file) ? color + '10' : colors.bgSecondary,
                      border: `1px solid ${isEmbedded(file) ? color + '40' : 'transparent'}`,
                      fontFamily: fonts.mono, fontSize: '11px',
                      color: isEmbedded(file) ? color : colors.textSecondary,
                      cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', justifyContent: 'space-between',
                    }}
                  >
                    <span>{'\uD83D\uDCC4'} {file.name}</span>
                    <span style={{ fontSize: 10, color: colors.textDim }}>
                      {file.size}
                      {isEmbedded(file) && <span style={{ color, marginLeft: 6 }}>embed</span>}
                    </span>
                  </div>
                ))}
              </div>

              {/* Selected file content */}
              {selectedFile && (
                <div style={{
                  marginTop: 8, background: '#0a0a15', borderRadius: radii.md,
                  padding: '8px 10px', fontFamily: fonts.mono, fontSize: '11px',
                  color: colors.textPrimary, border: `1px solid ${colors.borderSubtle}`,
                }}>
                  <span style={{ color: colors.textDim }}>{selectedFile}: </span>
                  {EMBED_FILES.find(f => f.name === selectedFile)?.content}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Binary view: files inside the executable */
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{
              background: colors.bgInput, borderRadius: radii.lg,
              border: `2px solid ${color}40`, padding: '12px',
              position: 'relative',
            }}>
              <div style={{ fontFamily: fonts.sans, fontSize: '10px', color, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
                Compiled Binary (myapp)
              </div>

              {/* Go code section */}
              <div style={{
                padding: '6px 10px', borderRadius: radii.sm, marginBottom: 4,
                background: colors.bgSecondary,
                fontFamily: fonts.mono, fontSize: '11px', color: colors.textSecondary,
              }}>
                Compiled Go code
              </div>

              {/* Embedded data section */}
              <div style={{
                background: color + '08', borderRadius: radii.md,
                border: `1px dashed ${color}40`, padding: '8px',
                marginTop: 4,
              }}>
                <div style={{ fontFamily: fonts.sans, fontSize: '9px', color: color + 'CC', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
                  Embedded Data Section
                </div>
                {EMBED_FILES.filter(isEmbedded).map(file => (
                  <div
                    key={file.name}
                    onClick={() => setSelectedFile(selectedFile === file.name ? null : file.name)}
                    style={{
                      padding: '4px 8px', borderRadius: radii.sm,
                      background: color + '15', marginBottom: 3,
                      fontFamily: fonts.mono, fontSize: '11px', color,
                      cursor: 'pointer', transition: 'all 0.2s',
                      display: 'flex', justifyContent: 'space-between',
                      border: `1px solid ${selectedFile === file.name ? color : 'transparent'}`,
                    }}
                  >
                    <span>{file.name}</span>
                    <span style={{ fontSize: 10, opacity: 0.7 }}>{file.size}</span>
                  </div>
                ))}
              </div>

              {/* Selected file content */}
              {selectedFile && EMBED_FILES.filter(isEmbedded).find(f => f.name === selectedFile) && (
                <div style={{
                  marginTop: 8, background: '#0a0a15', borderRadius: radii.md,
                  padding: '8px 10px', fontFamily: fonts.mono, fontSize: '11px',
                  color: colors.textPrimary, border: `1px solid ${color}30`,
                }}>
                  <span style={{ color: colors.textDim }}>Accessing at runtime: </span>
                  {EMBED_FILES.find(f => f.name === selectedFile)?.content}
                </div>
              )}

              {/* No-disk note */}
              <div style={{
                marginTop: 8, fontFamily: fonts.sans, fontSize: '10px',
                color: colors.success, textAlign: 'center',
              }}>
                No external files needed at runtime
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Usage code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12, lineHeight: 1.5,
      }}>
        {currentType.usage}
      </div>

      {/* Type-specific note */}
      <div style={{
        background: colors.bgSecondary, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSecondary}`, padding: '8px 12px',
        marginBottom: 12, fontFamily: fonts.sans, fontSize: '11px',
        color: colors.textSecondary,
      }}>
        {currentType.note}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>{"//go:embed"}</span> bakes
        files directly into your binary at compile time. This means zero external
        dependencies at runtime -- perfect for embedding templates, static assets,
        config defaults, and migration SQL.{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>embed.FS</span> implements{' '}
        <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>fs.FS</span>, so it works
        with <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>http.FileServer</span> and
        the <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>html/template</span> package.
      </div>
    </div>
  );
}
