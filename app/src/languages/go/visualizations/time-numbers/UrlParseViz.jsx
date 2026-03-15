/**
 * UrlParseViz — Interactive URL parsing visualization.
 *
 * Analogy: Dissecting a postal address into labeled parts.
 * Pattern: INTERACTIVE DATA — input URL, color-coded components.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const URL_PARTS = [
  { key: 'scheme', label: 'Scheme', color: '#E74C3C', goField: '.Scheme' },
  { key: 'user', label: 'User', color: '#E67E22', goField: '.User.Username()' },
  { key: 'password', label: 'Password', color: '#F6A623', goField: '.User.Password()' },
  { key: 'host', label: 'Host', color: '#2ECC71', goField: '.Hostname()' },
  { key: 'port', label: 'Port', color: '#1ABC9C', goField: '.Port()' },
  { key: 'path', label: 'Path', color: '#3498DB', goField: '.Path' },
  { key: 'query', label: 'Query', color: '#9B59B6', goField: '.RawQuery' },
  { key: 'fragment', label: 'Fragment', color: '#E84393', goField: '.Fragment' },
];

const PRESETS = [
  { label: 'Full URL', url: 'https://admin:secret@api.example.com:8443/v2/users?role=admin&active=true#section1' },
  { label: 'Simple', url: 'https://go.dev/doc/tutorial' },
  { label: 'With Port', url: 'http://localhost:8080/health' },
  { label: 'Query Params', url: 'https://search.example.com/results?q=golang&page=2&sort=recent' },
  { label: 'Fragment', url: 'https://pkg.go.dev/net/url#URL.Parse' },
  { label: 'FTP', url: 'ftp://files.example.com:21/pub/data.tar.gz' },
];

function parseUrl(urlStr) {
  try {
    const url = new URL(urlStr);
    const parts = {};
    parts.scheme = url.protocol.replace(':', '');
    parts.user = url.username || null;
    parts.password = url.password || null;
    parts.host = url.hostname || null;
    parts.port = url.port || null;
    parts.path = url.pathname || null;
    parts.query = url.search ? url.search.slice(1) : null;
    parts.fragment = url.hash ? url.hash.slice(1) : null;

    // Parse query params
    const queryParams = [];
    url.searchParams.forEach((value, key) => {
      queryParams.push({ key, value });
    });
    parts.queryParams = queryParams;

    return { valid: true, parts, error: null };
  } catch (e) {
    return { valid: false, parts: {}, error: e.message };
  }
}

function buildColoredUrl(urlStr, result) {
  if (!result.valid) return [{ text: urlStr, color: colors.error }];

  const segments = [];
  let remaining = urlStr;
  const p = result.parts;

  // scheme://
  if (p.scheme) {
    const schemeStr = p.scheme + '://';
    if (remaining.startsWith(schemeStr)) {
      segments.push({ text: p.scheme, color: URL_PARTS[0].color, key: 'scheme' });
      segments.push({ text: '://', color: colors.textDim });
      remaining = remaining.slice(schemeStr.length);
    }
  }

  // user:password@
  if (p.user) {
    segments.push({ text: p.user, color: URL_PARTS[1].color, key: 'user' });
    if (p.password) {
      segments.push({ text: ':', color: colors.textDim });
      segments.push({ text: p.password, color: URL_PARTS[2].color, key: 'password' });
    }
    segments.push({ text: '@', color: colors.textDim });
    const userPart = p.user + (p.password ? ':' + p.password : '') + '@';
    remaining = remaining.slice(userPart.length);
  }

  // host
  if (p.host) {
    segments.push({ text: p.host, color: URL_PARTS[3].color, key: 'host' });
    remaining = remaining.slice(p.host.length);
  }

  // :port
  if (p.port) {
    segments.push({ text: ':', color: colors.textDim });
    segments.push({ text: p.port, color: URL_PARTS[4].color, key: 'port' });
    remaining = remaining.slice((':' + p.port).length);
  }

  // path
  if (p.path && p.path !== '/') {
    segments.push({ text: p.path, color: URL_PARTS[5].color, key: 'path' });
    remaining = remaining.slice(p.path.length);
  } else if (p.path === '/') {
    segments.push({ text: '/', color: URL_PARTS[5].color, key: 'path' });
    remaining = remaining.slice(1);
  }

  // ?query
  if (p.query) {
    segments.push({ text: '?', color: colors.textDim });
    segments.push({ text: p.query, color: URL_PARTS[6].color, key: 'query' });
    remaining = remaining.slice(('?' + p.query).length);
  }

  // #fragment
  if (p.fragment) {
    segments.push({ text: '#', color: colors.textDim });
    segments.push({ text: p.fragment, color: URL_PARTS[7].color, key: 'fragment' });
  }

  return segments;
}

export default function UrlParseViz({ color }) {
  const [urlInput, setUrlInput] = useState('https://admin:secret@api.example.com:8443/v2/users?role=admin&active=true#section1');

  const result = useMemo(() => parseUrl(urlInput), [urlInput]);
  const coloredSegments = useMemo(() => buildColoredUrl(urlInput, result), [urlInput, result]);

  return (
    <div>
      {/* Presets */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Example URLs
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {PRESETS.map(p => (
          <button
            key={p.label}
            onClick={() => setUrlInput(p.url)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${urlInput === p.url ? color : colors.borderSubtle}`,
              background: urlInput === p.url ? color + '18' : colors.bgInput,
              color: urlInput === p.url ? color : colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* URL input */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        display: 'flex', justifyContent: 'space-between',
      }}>
        <span>URL Input</span>
        <span style={{ color: result.valid ? colors.success : colors.error }}>
          {result.valid ? 'valid' : 'invalid'}
        </span>
      </div>
      <input
        value={urlInput}
        onChange={e => setUrlInput(e.target.value)}
        placeholder="Enter a URL to parse..."
        style={{
          width: '100%', boxSizing: 'border-box',
          background: '#0a0a15',
          border: `1px solid ${result.valid ? color + '40' : colors.error + '60'}`,
          borderRadius: radii.md, padding: '10px 12px',
          color: colors.textPrimary, fontFamily: MONO, fontSize: '12px',
          outline: 'none', marginBottom: '14px',
        }}
      />

      {/* Color-coded URL */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Dissected URL
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '14px',
        border: `1px solid ${colors.borderSubtle}`, marginBottom: '14px',
        overflowX: 'auto',
      }}>
        <div style={{
          fontFamily: MONO, fontSize: '14px', fontWeight: 600, lineHeight: '1.8',
          wordBreak: 'break-all',
        }}>
          {coloredSegments.map((seg, i) => (
            <span key={i} style={{
              color: seg.color,
              background: seg.key ? seg.color + '15' : 'transparent',
              borderRadius: seg.key ? '3px' : '0',
              padding: seg.key ? '1px 2px' : '0',
              borderBottom: seg.key ? `2px solid ${seg.color}` : 'none',
            }}>
              {seg.text}
            </span>
          ))}
        </div>
      </div>

      {/* Component breakdown */}
      {result.valid && (
        <>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Parsed components
          </div>
          <div style={{
            display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '14px',
          }}>
            {URL_PARTS.map(part => {
              const val = result.parts[part.key];
              const isEmpty = val === null || val === '' || val === '/';
              return (
                <div key={part.key} style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '6px 10px', borderRadius: radii.md,
                  background: colors.bgInput,
                  border: `1px solid ${isEmpty ? colors.borderPrimary : part.color + '30'}`,
                  opacity: isEmpty ? 0.5 : 1,
                  transition: 'all 0.2s',
                }}>
                  <div style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: part.color, flexShrink: 0,
                  }} />
                  <div style={{
                    fontFamily: SANS, fontSize: '10px', color: part.color,
                    fontWeight: 600, minWidth: '70px', textTransform: 'uppercase',
                  }}>
                    {part.label}
                  </div>
                  <div style={{
                    fontFamily: MONO, fontSize: '11px',
                    color: isEmpty ? colors.textDim : colors.textSecondary,
                    flex: 1,
                  }}>
                    {isEmpty ? '(empty)' : part.key === 'path' && val === '/' ? '/' : val}
                  </div>
                  <div style={{
                    fontFamily: MONO, fontSize: '9px', color: colors.textDim,
                  }}>
                    {part.goField}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Query params */}
          {result.parts.queryParams && result.parts.queryParams.length > 0 && (
            <>
              <div style={{
                fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
                textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
              }}>
                Query parameters (url.Query())
              </div>
              <div style={{
                display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
              }}>
                {result.parts.queryParams.map((qp, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: radii.md,
                    background: URL_PARTS[6].color + '10',
                    border: `1px solid ${URL_PARTS[6].color}30`,
                    fontFamily: MONO, fontSize: '11px',
                  }}>
                    <span style={{ color: URL_PARTS[6].color, fontWeight: 600 }}>{qp.key}</span>
                    <span style={{ color: colors.textDim }}> = </span>
                    <span style={{ color: colors.textSecondary }}>{`"${qp.value}"`}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {result.valid && !result.parts.query && !result.parts.fragment && (
        <div style={{ marginBottom: '14px' }} />
      )}

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`, wordBreak: 'break-all',
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {`u, err := url.Parse("${urlInput}")\n`}
        {result.valid && result.parts.scheme ? `u.Scheme` + '    ' : ''}<span style={{ color: colors.textDim }}>{result.valid && result.parts.scheme ? `// "${result.parts.scheme}"` : ''}</span>{result.valid && result.parts.scheme ? '\n' : ''}
        {result.valid && result.parts.host ? `u.Hostname()` + ' ' : ''}<span style={{ color: colors.textDim }}>{result.valid && result.parts.host ? `// "${result.parts.host}"` : ''}</span>{result.valid && result.parts.host ? '\n' : ''}
        {result.valid && result.parts.port ? `u.Port()` + '     ' : ''}<span style={{ color: colors.textDim }}>{result.valid && result.parts.port ? `// "${result.parts.port}"` : ''}</span>{result.valid && result.parts.port ? '\n' : ''}
        {result.valid && result.parts.path ? `u.Path` + '       ' : ''}<span style={{ color: colors.textDim }}>{result.valid && result.parts.path ? `// "${result.parts.path}"` : ''}</span>{result.valid ? '\n' : ''}
        {result.valid && result.parts.query ? `u.RawQuery` + '   ' : ''}<span style={{ color: colors.textDim }}>{result.valid && result.parts.query ? `// "${result.parts.query}"` : ''}</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go's <span style={{ color }}>net/url.Parse</span> returns a{' '}
        <span style={{ color }}>*url.URL</span> struct with individual fields for each component.
        Use <span style={{ color }}>u.Query()</span> to get parsed query params as a{' '}
        <span style={{ color }}>url.Values</span> (map[string][]string).
        Use <span style={{ color }}>u.Hostname()</span> and{' '}
        <span style={{ color }}>u.Port()</span> instead of <span style={{ color }}>u.Host</span> to
        separate host from port cleanly.
      </div>
    </div>
  );
}
