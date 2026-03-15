/**
 * XmlViz — Interactive XML encoding/decoding visualization.
 *
 * Analogy: Like JSON but with angle brackets, attributes, and nesting.
 * Pattern: COMPARATIVE — struct on left, XML on right, tags as connectors.
 */

import { useState, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const structFields = [
  { name: 'XMLName', type: 'xml.Name', tag: 'plant', tagFull: '`xml:"plant"`', isXMLName: true },
  { name: 'Id', type: 'int', tag: 'id', tagFull: '`xml:"id,attr"`', isAttr: true, value: 27 },
  { name: 'Name', type: 'string', tag: 'name', tagFull: '`xml:"name"`', isAttr: false, value: 'Coffee' },
  { name: 'Origin', type: '[]string', tag: 'origin', tagFull: '`xml:"origin"`', isAttr: false, value: ['Ethiopia', 'Brazil'] },
];

function buildXML(indent) {
  if (!indent) {
    return '<plant id="27"><name>Coffee</name><origin>Ethiopia</origin><origin>Brazil</origin></plant>';
  }
  return [
    ' <plant id="27">',
    '   <name>Coffee</name>',
    '   <origin>Ethiopia</origin>',
    '   <origin>Brazil</origin>',
    ' </plant>',
  ].join('\n');
}

export default function XmlViz({ color }) {
  const [mode, setMode] = useState('marshal');
  const [indented, setIndented] = useState(true);
  const [highlightField, setHighlightField] = useState(null);

  const xmlOutput = buildXML(indented);

  const isMarshal = mode === 'marshal';

  const fieldStyle = useCallback((tag) => ({
    background: highlightField === tag ? color + '25' : 'transparent',
    border: `1px solid ${highlightField === tag ? color : colors.borderSubtle}`,
    borderRadius: radii.md,
    padding: '5px 10px',
    transition: 'all 0.25s ease',
    cursor: 'pointer',
    marginTop: 3,
    marginLeft: 12,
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
        Go Struct
      </div>
      <div style={{ color: colors.textMuted }}>
        <span style={{ color: '#CE3263' }}>type</span>{' '}
        <span style={{ color: colors.textPrimary }}>Plant</span>{' '}
        <span style={{ color: '#CE3263' }}>struct</span>{' '}
        <span style={{ color: colors.textDim }}>{'{'}</span>
      </div>
      {structFields.map(f => (
        <div
          key={f.name}
          onClick={() => setHighlightField(highlightField === f.tag ? null : f.tag)}
          style={fieldStyle(f.tag)}
        >
          <span style={{ color: colors.textPrimary }}>{f.name}</span>{' '}
          <span style={{ color: '#5DC9A3' }}>{f.type}</span>{' '}
          <span style={{ color: colors.textDim }}>{' `xml:"'}</span>
          <span style={{ color }}>{f.tag}{f.isAttr ? ',attr' : ''}</span>
          <span style={{ color: colors.textDim }}>{'"` '}</span>
          {!f.isXMLName && (
            <span style={{ color: colors.textMuted, fontSize: 10, marginLeft: 6 }}>
              = {JSON.stringify(f.value)}
            </span>
          )}
          {f.isAttr && (
            <span style={{
              marginLeft: 6, fontSize: '9px', padding: '1px 5px',
              background: '#F6A62320', color: '#F6A623',
              borderRadius: radii.sm, border: '1px solid #F6A62340',
            }}>attr</span>
          )}
          {f.isXMLName && (
            <span style={{
              marginLeft: 6, fontSize: '9px', padding: '1px 5px',
              background: color + '20', color,
              borderRadius: radii.sm, border: `1px solid ${color}40`,
            }}>root</span>
          )}
        </div>
      ))}
      <div style={{ color: colors.textDim }}>{'}'}</div>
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
        fontFamily: fonts.mono, fontSize: '9px', color: colors.textMuted, marginTop: 4, textAlign: 'center',
      }}>
        {isMarshal ? (indented ? 'MarshalIndent' : 'Marshal') : 'Unmarshal'}
      </div>
    </div>
  );

  const renderXmlSide = () => {
    const lines = xmlOutput.split('\n');
    return (
      <div style={{
        flex: 1, minWidth: 200,
        background: colors.bgInput, borderRadius: radii.lg,
        border: `1px solid ${!isMarshal ? color + '60' : colors.borderSubtle}`,
        padding: '12px', fontFamily: fonts.mono, fontSize: '12px',
        transition: 'border-color 0.3s',
      }}>
        <div style={{ color: colors.textMuted, marginBottom: 8, fontFamily: fonts.sans, fontSize: '11px', textTransform: 'uppercase', letterSpacing: 1 }}>
          XML Output
        </div>
        <pre style={{ margin: 0, lineHeight: '1.6', overflowX: 'auto' }}>
          {lines.map((line, i) => {
            const isAttrHL = highlightField === 'id' && line.includes('id="');
            const isTagHL = highlightField === 'plant' && (line.includes('<plant') || line.includes('</plant'));
            const isFieldHL = highlightField && !['id', 'plant'].includes(highlightField) && line.includes(`<${highlightField}>`);
            const hl = isAttrHL || isTagHL || isFieldHL;
            return (
              <div key={i} style={{
                background: hl ? color + '20' : 'transparent',
                borderRadius: radii.sm,
                padding: '0 4px',
                transition: 'background 0.25s',
                color: hl ? color : colors.textPrimary,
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
    ? (indented
        ? 'out, _ := xml.MarshalIndent(plant, " ", "  ")\nfmt.Println(string(out))'
        : 'out, _ := xml.Marshal(plant)\nfmt.Println(string(out))')
    : 'var plant Plant\nxml.Unmarshal(data, &plant)\nfmt.Println(plant.Name) // Coffee';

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
            {m === 'marshal' ? 'Marshal (struct \u2192 XML)' : 'Unmarshal (XML \u2192 struct)'}
          </button>
        ))}
      </div>

      {/* Indent toggle */}
      {isMarshal && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          <button onClick={() => setIndented(!indented)} style={{
            background: indented ? color + '15' : colors.bgInput,
            border: `1px solid ${indented ? color + '50' : colors.borderSubtle}`,
            borderRadius: radii.md, padding: '5px 12px',
            color: indented ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
            transition: 'all 0.2s',
          }}>
            {indented ? 'MarshalIndent (pretty)' : 'Marshal (compact)'}
          </button>
        </div>
      )}

      {/* Main visual */}
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, marginBottom: 14, flexWrap: 'wrap' }}>
        {isMarshal ? (
          <>{renderStructSide()}{renderArrow()}{renderXmlSide()}</>
        ) : (
          <>{renderXmlSide()}{renderArrow()}{renderStructSide()}</>
        )}
      </div>

      {/* Click hint */}
      <div style={{
        fontSize: '11px', color: colors.textDim, marginBottom: 10,
        fontFamily: fonts.sans, textAlign: 'center',
      }}>
        Click a field to see how struct tags map to XML elements and attributes
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 12, marginBottom: 12, justifyContent: 'center', flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{
            fontSize: '9px', padding: '1px 6px',
            background: '#F6A62320', color: '#F6A623',
            borderRadius: radii.sm, border: '1px solid #F6A62340',
            fontFamily: fonts.mono,
          }}>attr</span>
          <span style={{ fontSize: '11px', color: colors.textMuted, fontFamily: fonts.sans }}>
            XML attribute (on the tag)
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{
            fontSize: '9px', padding: '1px 6px',
            background: color + '20', color,
            borderRadius: radii.sm, border: `1px solid ${color}40`,
            fontFamily: fonts.mono,
          }}>root</span>
          <span style={{ fontSize: '11px', color: colors.textMuted, fontFamily: fonts.sans }}>
            XMLName sets root element
          </span>
        </div>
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
        XML struct tags support <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>",attr"</span> for
        attributes, <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>",chardata"</span> for
        text content, and <span style={{ fontFamily: fonts.mono, color: colors.textPrimary }}>XMLName</span> to
        control the root element name. This is more complex than JSON because XML has attributes, not just key-value pairs.
      </div>
    </div>
  );
}
