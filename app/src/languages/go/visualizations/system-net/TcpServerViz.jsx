/**
 * TcpServerViz — Animated TCP server with goroutine-per-connection.
 * Analogy: Telephone operator routing calls.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { colors } from '../../../../styles/tokens';

export default function TcpServerViz({ color }) {
  const [listening, setListening] = useState(true);
  const [connections, setConnections] = useState([]);
  const connIdRef = useRef(0);
  const timersRef = useRef([]);

  useEffect(() => () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const addConnection = useCallback(() => {
    const id = ++connIdRef.current;
    setConnections(prev => [...prev, { id, status: 'accepting', data: '' }]);

    const schedule = (fn, delay) => {
      const t = setTimeout(fn, delay);
      timersRef.current.push(t);
    };

    // Accept -> handle
    schedule(() => {
      setConnections(prev => prev.map(c => c.id === id ? { ...c, status: 'handling', data: 'reading...' } : c));
    }, 500);

    // Handle -> respond
    schedule(() => {
      setConnections(prev => prev.map(c => c.id === id ? { ...c, status: 'responding', data: 'new message' } : c));
    }, 1200);

    // Close
    schedule(() => {
      setConnections(prev => prev.map(c => c.id === id ? { ...c, status: 'closed' } : c));
    }, 2000);

    // Remove
    schedule(() => {
      setConnections(prev => prev.filter(c => c.id !== id));
    }, 3000);
  }, []);

  const handleBurst = useCallback(() => {
    addConnection();
    addConnection();
    addConnection();
  }, [addConnection]);

  const statusConfig = {
    accepting: { color: colors.warning, label: 'Accept()', icon: '...' },
    handling: { color: color, label: 'go handleConn()', icon: 'R' },
    responding: { color: colors.success, label: 'conn.Write()', icon: 'W' },
    closed: { color: colors.textGhost, label: 'conn.Close()', icon: 'X' },
  };

  return (
    <div>
      {/* Server listener */}
      <div style={{
        background: colors.bgInput, borderRadius: '8px', padding: '12px', marginBottom: '10px',
        border: `1px solid ${listening ? color : colors.error}40`, textAlign: 'center',
      }}>
        <div style={{ fontSize: '12px', fontFamily: 'monospace', color: listening ? color : colors.error, fontWeight: 600 }}>
          net.Listen("tcp", ":8080")
        </div>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginTop: '4px' }}>
          {listening ? 'Listening... waiting for connections' : 'Server stopped'}
        </div>
      </div>

      {/* Active connections */}
      <div style={{ minHeight: '100px', marginBottom: '10px' }}>
        {connections.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '30px 0', fontSize: '11px', color: colors.textGhost }}>
            No active connections. Click "New Connection" below.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {connections.map(c => {
              const cfg = statusConfig[c.status];
              return (
                <div key={c.id} style={{
                  display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px',
                  borderRadius: '6px', border: `1px solid ${cfg.color}40`,
                  background: cfg.color + '08', transition: 'all 0.3s',
                }}>
                  <div style={{
                    width: '24px', height: '24px', borderRadius: '50%', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', fontSize: '10px',
                    background: cfg.color + '20', color: cfg.color, fontWeight: 700,
                  }}>{cfg.icon}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '11px', fontFamily: 'monospace', color: cfg.color }}>
                      conn #{c.id}
                    </div>
                    <div style={{ fontSize: '9px', color: colors.textMuted }}>{cfg.label}</div>
                  </div>
                  {c.status === 'handling' || c.status === 'responding' ? (
                    <div style={{ fontSize: '10px', fontFamily: 'monospace', color: colors.textMuted }}>
                      goroutine
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={addConnection} disabled={!listening} style={{
          flex: 1, padding: '10px', borderRadius: '8px', cursor: listening ? 'pointer' : 'not-allowed',
          border: `1px solid ${color}`, background: color + '20', color,
          fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
        }}>
          New Connection
        </button>
        <button onClick={handleBurst} disabled={!listening} style={{
          padding: '10px 16px', borderRadius: '8px', cursor: listening ? 'pointer' : 'not-allowed',
          border: `1px solid ${colors.warning}`, background: colors.warning + '20', color: colors.warning,
          fontSize: '12px', fontFamily: 'inherit',
        }}>
          x3 Burst
        </button>
      </div>

      <div style={{ marginTop: '12px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        Each connection gets its own goroutine via "go handleConn(conn)". The listener loop calls Accept() in a for loop, spawning concurrent handlers. This is the standard Go TCP server pattern.
      </div>
    </div>
  );
}
