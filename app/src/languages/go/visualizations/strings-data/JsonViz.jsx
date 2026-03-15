/**
 * JsonViz — Interactive JSON encoding/decoding visualization.
 *
 * Analogy: Translating between Go structs and the universal JSON language.
 * Pattern: COMPARATIVE — struct on left, JSON on right, field tags as connectors.
 */

import { useState, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const structFields = [
  { name: 'Page', type: 'int', tag: 'page', value: 1 },
  { name: 'Fruits', type: '[]string', tag: 'fruits', value: ['apple', 'peach'] },
];

const dynamicMap = {
  page: 1,
  fruits: ['apple', 'peach'],
  nested: { active: true },
};

function prettyJSON(obj) {
  return JSON.stringify(obj, null, 2);
}

function buildStructObj() {
  const obj = {};
  structFields.forEach(f => { obj[f.tag] = f.value; });
  return obj;
}

export default function JsonViz({ color }) {
  const [mode, setMode] = useState('marshal');       // marshal | unmarshal
  const [dataMode, setDataMode] = useState('struct'); // struct | dynamic
  const [highlightField, setHighlightField] = useState(null);

  const jsonOutput = prettyJSON(dataMode === 'struct' ? buildStructObj() : dynamicMap);

  const isMarshal = mode === 'marshal';

  const fieldHighlight = useCallback((tag) => ({
    background: highlightField === tag ? color + '25' : 'transparent',
    border: `1px solid ${highlightField === tag ? color : colors.borderSubtle}`,
    borderRadius: radii.md,
    padding: '6px 10px',
    transition: 'all 0.25s ease',
    cursor: 'pointer',
  }), [highlightField, color]);

  const renderStructSide = () => (
    <div style={{
      flex: 1, minWidth: 200,
      background: colors.bgInput, borderRadius: radii.lg,
      border: `1px solid ${isMarshal ? color + '60' : colors.borderSubtle}`,
      padding: '12px', fontFamily: fonts.mono, fontSize: '12px',
      transition: 'border-color 0.3s',
    }}>
      <div style={{ color: colors.textMuted, marginBottom: 8, fontFamily: fonts.sans, fontSize: '11px', textTransform: 'uppercase', letterSpacing: 1 }}>
        {dataMode === 'struct' ? 'Go Struct' : 'map[string]interface{}'}
      </div>
      {dataMode === 'struct' ? (
        <>
          <div style={{ color: colors.textMuted }}>
            <span style={{ color: '#CE3263' }}>type</span>{' '}
            <span style={{ color: colors.textPrimary }}>Response</span>{' '}
            <span style={{ color: '#CE3263' }}>struct</span>{' '}
            <span style={{ color: colors.textDim }}>{'{'}</span>
          </div>
          {structFields.map(f => (
            <div
              key={f.name}
              onClick={() => setHighlightField(highlightField === f.tag ? null : f.tag)}
              style={{ ...fieldHighlight(f.tag), marginLeft: 12, marginTop: 4, display: 'flex', gap: 6, alignItems: 'center' }}
            >
              <span style={{ color: colors.textPrimary }}>{f.name}</span>
              <span style={{ color: '#5DC9A3' }}>{f.type}</span>
              <span style={{ color: colors.textDim }}>{' `json:"'}</span>
              <span style={{ color: color }}>{f.tag}</span>
              <span style={{ color: colors.textDim }}>{'"` '}</span>
              <span style={{ color: colors.textMuted, fontSize: 10, marginLeft: 'auto' }}>= {JSON.stringify(f.value)}</span>
            </div>
          ))}
          <div style={{ color: colors.textDim }}>{'}'}</div>
        </>
      ) : (
        <>
          <div style={{ color: colors.textMuted }}>
            <span style={{ color: '#CE3263' }}>m</span>{' := '}
            <span style={{ color: '#CE3263' }}>map</span>
            {'[string]interface{}'}
            <span style={{ color: colors.textDim }}>{'{'}</span>
          </div>
          {Object.entries(dynamicMap).map(([k, v]) => (
            <div
              key={k}
              onClick={() => setHighlightField(highlightField === k ? null : k)}
              style={{ ...fieldHighlight(k), marginLeft: 12, marginTop: 4 }}
            >
              <span style={{ color: color }}>"{k}"</span>
              <span style={{ color: colors.textDim }}>: </span>
              <span style={{ color: colors.textPrimary }}>{JSON.stringify(v)}</span>
              <span style={{ color: colors.textDim }}>,</span>
            </div>
          ))}
          <div style={{ color: colors.textDim }}>{'}'}</div>
        </>
      )}
    </div>
  );

  const renderArrow = () => (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      minWidth: 70, padding: '0 4px',
    }}>
      <div style={{
        fontSize: '20px', color, transition: 'transform 0.3s',
        transform: isMarshal ? 'scaleX(1)' : 'scaleX(-1)',
      }}>
        {'\u27A1'}
      </div>
      <div style={{
        fontFamily: fonts.mono, fontSize: '10px', color: colors.textMuted, marginTop: 4, textAlign: 'center',
      }}>
        {isMarshal ? 'json.Marshal' : 'json.Unmarshal'}
      </div>
    </div>
  );

  const renderJsonSide = () => {
    const lines = jsonOutput.split('\n');
    return (
      <div style={{
        flex: 1, minWidth: 200,
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${!isMarshal ? color + '60' : colors.borderSubtle}`,
        padding: '12px', fontFamily: fonts.mono, fontSize: '12px',
        transition: 'border-color 0.3s',
      }}>
        <div style={{ color: colors.textMuted, marginBottom: 8, fontFamily: fonts.sans, fontSize: '11px', textTransform: 'uppercase', letterSpacing: 1 }}>
          JSON Output
        </div>
        <pre style={{ margin: 0, lineHeight: '1.6' }}>
          {lines.map((line, i) => {
            const isHighlighted = highlightField && line.includes(`"${highlightField}"`);
            return (
              <div key={i} style={{
                background: isHighlighted ? color + '20' : 'transparent',
                borderRadius: radii.sm,
                padding: '0 4px',
                transition: 'background 0.25s',
                color: isHighlighted ? color : colors.textPrimary,
              }}>
                {line}
              </div>
            );
          })}
        </pre>
      </div>
    );
  };

  const goCode = isMarshal
    ? (dataMode === 'struct'
        ? 'data, _ := json.Marshal(res)\n// {"page":1,"fruits":["apple","peach"]}'
        : 'data, _ := json.Marshal(m)\n// {"fruits":["apple","peach"],"nested":{"active":true},"page":1}')
    : (dataMode === 'struct'
        ? 'var res Response\njson.Unmarshal(data, &res)\n// res.Page == 1'
        : 'var m map[string]interface{}\njson.Unmarshal(data, &m)\n// m["page"] == 1');

  return (
    <div>
      {/* Mode toggles */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
        {['marshal', 'unmarshal'].map(m => (
          <button key={m} onClick={() => setMode(m)} style={{
            background: mode === m ? color + '20' : colors.bgSecondary,
            border: `1px solid ${mode === m ? color : colors.borderSecondary}`,
            borderRadius: radii.lg, padding: '6px 14px',
            color: mode === m ? color : colors.textMuted,
            fontSize: '12px', cursor: 'pointer', fontFamily: fonts.sans,
            transition: 'all 0.2s', textTransform: 'capitalize',
          }}>
            {m === 'marshal' ? 'Marshal (struct \u2192 JSON)' : 'Unmarshal (JSON \u2192 struct)'}
          </button>
        ))}
      </div>

      {/* Data mode toggles */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        {[
          { key: 'struct', label: 'Typed Struct' },
          { key: 'dynamic', label: 'map[string]interface{}' },
        ].map(d => (
          <button key={d.key} onClick={() => { setDataMode(d.key); setHighlightField(null); }} style={{
            background: dataMode === d.key ? color + '15' : colors.bgInput,
            border: `1px solid ${dataMode === d.key ? color + '50' : colors.borderSubtle}`,
            borderRadius: radii.md, padding: '5px 12px',
            color: dataMode === d.key ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
            transition: 'all 0.2s',
          }}>
            {d.label}
          </button>
        ))}
      </div>

      {/* Main visual */}
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, marginBottom: 14, flexWrap: 'wrap' }}>
        {isMarshal ? (
          <>{renderStructSide()}{renderArrow()}{renderJsonSide()}</>
        ) : (
          <>{renderJsonSide()}{renderArrow()}{renderStructSide()}</>
        )}
      </div>

      {/* Click hint */}
      <div style={{
        fontSize: '11px', color: colors.textDim, marginBottom: 10,
        fontFamily: fonts.sans, textAlign: 'center',
      }}>
        Click a field to highlight its tag mapping across both sides
      </div>

      {/* Go code */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${colors.borderSubtle}`,
        padding: '10px 14px', fontFamily: fonts.mono, fontSize: '11px',
        color: colors.textSecondary, whiteSpace: 'pre', overflowX: 'auto',
        marginBottom: 12,
      }}>
        {goCode}
      </div>

      {/* Insight */}
      <div style={{
        background: color + '10', border: `1px solid ${color}30`,
        borderRadius: radii.lg, padding: '10px 14px',
        fontSize: '12px', color: colors.textSecondary, fontFamily: fonts.sans,
      }}>
        <span style={{ color }}>Insight: </span>
        json struct tags control the mapping between Go field names and JSON keys.
        Use <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>json:"-"</span> to
        omit a field and <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>json:"name,omitempty"</span> to
        skip zero values.
      </div>
    </div>
  );
}
