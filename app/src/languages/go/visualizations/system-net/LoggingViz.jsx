/**
 * LoggingViz — Comparative log vs slog visualization.
 * Analogy: Ship's logbook with timestamps.
 */
import { useState } from 'react';
import { colors } from '../../../../styles/tokens';

const events = [
  { level: 'Info', msg: 'server started', attrs: { port: 8080, env: 'prod' } },
  { level: 'Warn', msg: 'slow query detected', attrs: { duration: '2.3s', table: 'users' } },
  { level: 'Error', msg: 'connection refused', attrs: { host: 'db:5432', retry: 3 } },
];

const levelColor = { Info: '#3498DB', Warn: '#F6A623', Error: '#E74C3C' };

function fmtLog(ev) {
  return `2024/01/15 10:30:45 [${ev.level.toUpperCase()}] ${ev.msg}`;
}

function fmtSlog(ev) {
  const attrs = Object.entries(ev.attrs).map(([k, v]) => `"${k}":${typeof v === 'string' ? `"${v}"` : v}`).join(', ');
  return `{"time":"2024-01-15T10:30:45Z", "level":"${ev.level.toUpperCase()}", "msg":"${ev.msg}", ${attrs}}`;
}

export default function LoggingViz({ color }) {
  const [mode, setMode] = useState('log');
  const [entries, setEntries] = useState([]);

  const addEvent = (ev) => {
    setEntries(prev => [...prev.slice(-4), { ...ev, id: Date.now() }]);
  };

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        {[
          { key: 'log', label: 'log (standard)', desc: 'Plain text' },
          { key: 'slog', label: 'slog (structured)', desc: 'JSON output' },
        ].map(m => (
          <button key={m.key} onClick={() => { setMode(m.key); setEntries([]); }} style={{
            flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
            border: `1px solid ${mode === m.key ? color : colors.borderSubtle}`,
            background: mode === m.key ? color + '15' : colors.bgInput,
            color: mode === m.key ? color : colors.textMuted,
            fontSize: '12px', fontFamily: 'inherit',
          }}>
            <div style={{ fontWeight: 600 }}>{m.label}</div>
            <div style={{ fontSize: '10px', marginTop: '2px', opacity: 0.7 }}>{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Event buttons */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
        {events.map((ev, i) => (
          <button key={i} onClick={() => addEvent(ev)} style={{
            flex: 1, padding: '8px', borderRadius: '6px', cursor: 'pointer',
            border: `1px solid ${levelColor[ev.level]}40`,
            background: levelColor[ev.level] + '10',
            color: levelColor[ev.level], fontSize: '11px', fontFamily: 'inherit', fontWeight: 600,
          }}>
            {ev.level}: {ev.msg.split(' ')[0]}...
          </button>
        ))}
      </div>

      {/* Output */}
      <div style={{
        background: colors.bgInput, borderRadius: '8px', padding: '10px',
        minHeight: '100px', fontFamily: 'monospace', fontSize: '10px',
      }}>
        {entries.length === 0 ? (
          <div style={{ color: colors.textGhost, textAlign: 'center', paddingTop: '30px' }}>
            Click an event above to log it
          </div>
        ) : entries.map((ev, i) => (
          <div key={ev.id + i} style={{
            padding: '4px 0', borderBottom: `1px solid ${colors.borderPrimary}`,
            color: levelColor[ev.level], wordBreak: 'break-all', lineHeight: 1.4,
            transition: 'all 0.3s',
          }}>
            {mode === 'log' ? fmtLog(ev) : fmtSlog(ev)}
          </div>
        ))}
      </div>

      {/* Comparison note */}
      <div style={{
        marginTop: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px',
        fontSize: '10px', color: colors.textMuted,
      }}>
        <div style={{ padding: '8px', borderRadius: '6px', background: colors.bgInput }}>
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>log</div>
          <div>log.Println("msg")</div>
          <div style={{ color: colors.textGhost }}>Simple, unstructured</div>
        </div>
        <div style={{ padding: '8px', borderRadius: '6px', background: colors.bgInput }}>
          <div style={{ fontWeight: 600, marginBottom: '4px' }}>slog (Go 1.21+)</div>
          <div>slog.Info("msg", "k", v)</div>
          <div style={{ color: colors.textGhost }}>Structured, leveled</div>
        </div>
      </div>

      <div style={{ marginTop: '10px', fontSize: '11px', color: colors.textMuted, lineHeight: 1.5 }}>
        slog produces structured logs (JSON/text) with typed key-value attributes -- ideal for log aggregation tools. Standard log is fine for simple scripts.
      </div>
    </div>
  );
}
