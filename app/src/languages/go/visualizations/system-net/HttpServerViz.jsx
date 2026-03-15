/**
 * HttpServerViz — Interactive HTTP server route handling.
 * Analogy: Restaurant with menu routes.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

const routes = [
  { path: '/hello', handler: 'helloHandler', response: 'hello\n', code: 'fmt.Fprint(w, "hello\\n")' },
  { path: '/headers', handler: 'headersHandler', response: 'Content-Type: text/plain\nAccept: */*', code: 'for name, headers := range r.Header {\n  fmt.Fprintf(w, "%v: %v\\n", name, headers)\n}' },
  { path: '/', handler: 'rootHandler', response: 'Welcome to Go server!', code: 'fmt.Fprint(w, "Welcome to Go server!")' },
];

export default function HttpServerViz({ color }) {
  const [active, setActive] = useState(null);
  const [phase, setPhase] = useState('idle');
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleRequest = (i) => {
    setActive(i);
    setPhase('routing');
    timerRef.current = setTimeout(() => {
      setPhase('responding');
    }, 800);
  };

  const reset = () => { setActive(null); setPhase('idle'); };

  return (
    <div>
      {/* Server mux */}
      <div style={{ background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '8px', fontFamily: 'monospace' }}>
          http.HandleFunc(pattern, handler)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {routes.map((r, i) => {
            const isActive = active === i;
            const isRouting = isActive && phase === 'routing';
            const isResponding = isActive && phase === 'responding';
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '8px',
                borderRadius: '6px', transition: 'all 0.3s',
                border: `1px solid ${isActive ? color : colors.borderSubtle}40`,
                background: isRouting ? color + '15' : isResponding ? colors.success + '10' : 'transparent',
              }}>
                <div style={{
                  padding: '4px 10px', borderRadius: '4px', fontFamily: 'monospace',
                  fontSize: '12px', fontWeight: 600,
                  background: isActive ? color + '20' : colors.bgSecondary,
                  color: isActive ? color : colors.textSecondary,
                  minWidth: '70px', textAlign: 'center',
                }}>
                  {r.path}
                </div>
                <div style={{ fontSize: '10px', color: colors.textMuted }}>-{'>'}</div>
                <div style={{ fontSize: '11px', fontFamily: 'monospace', color: isActive ? color : colors.textMuted }}>
                  {r.handler}
                </div>
                {isResponding && (
                  <div style={{ marginLeft: 'auto', fontSize: '10px', color: colors.success, fontWeight: 600 }}>200 OK</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Request buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        {routes.map((r, i) => (
          <button key={i} onClick={() => handleRequest(i)} disabled={phase !== 'idle'} style={{
            flex: 1, padding: '8px', borderRadius: '6px', cursor: phase !== 'idle' ? 'not-allowed' : 'pointer',
            border: `1px solid ${color}40`, background: color + '10', color,
            fontSize: '11px', fontFamily: 'monospace', fontWeight: 600,
          }}>
            GET {r.path}
          </button>
        ))}
      </div>

      {/* Response */}
      {phase === 'responding' && active !== null && (
        <div style={{
          background: colors.bgInput, borderRadius: '8px', padding: '10px', marginBottom: '10px',
          border: `1px solid ${colors.success}30`,
        }}>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px' }}>Handler code:</div>
          <div style={{ fontFamily: 'monospace', fontSize: '10px', color: color, whiteSpace: 'pre-wrap', marginBottom: '8px' }}>
            {routes[active].code}
          </div>
          <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '4px' }}>Response body:</div>
          <div style={{ fontFamily: 'monospace', fontSize: '12px', color: colors.success, whiteSpace: 'pre-wrap' }}>
            {routes[active].response}
          </div>
        </div>
      )}

      {phase !== 'idle' && (
        <button onClick={reset} style={{
          width: '100%', padding: '8px', borderRadius: '6px', cursor: 'pointer',
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontSize: '11px', fontFamily: 'inherit',
        }}>Reset</button>
      )}

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        http.HandleFunc registers a handler for a URL pattern. The default ServeMux matches the most specific pattern. Handlers receive (w ResponseWriter, r *Request).
      </div>
    </div>
  );
}
