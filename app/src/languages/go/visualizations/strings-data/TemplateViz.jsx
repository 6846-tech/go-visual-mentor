/**
 * TemplateViz — Interactive Text Templates visualization.
 *
 * Shows Go's text/template with {{.Field}} placeholders rendered live.
 * Analogy: Mad Libs -- a template with blanks that get filled by your data.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const PRESETS = [
  {
    label: 'Simple',
    template: 'Hello, {{.Name}}! You are {{.Age}} years old.',
    data: { Name: 'Go', Age: '12' },
    fields: [
      { key: 'Name', type: 'string' },
      { key: 'Age', type: 'string' },
    ],
  },
  {
    label: 'With range',
    template: '{{.Name}} knows:\n{{range .Items}}- {{.}}\n{{end}}Done!',
    data: { Name: 'Alice', Items: 'Go,Python,Rust' },
    fields: [
      { key: 'Name', type: 'string' },
      { key: 'Items', type: 'list', help: 'comma-separated' },
    ],
  },
  {
    label: 'Conditional',
    template: '{{if .Admin}}Welcome, admin {{.Name}}!{{else}}Hello, {{.Name}}.{{end}}',
    data: { Name: 'Bob', Admin: 'true' },
    fields: [
      { key: 'Name', type: 'string' },
      { key: 'Admin', type: 'bool' },
    ],
  },
  {
    label: 'Nested',
    template: 'Project: {{.Project}}\nAuthor: {{.Author}}\nVersion: v{{.Version}}\n{{if .Stable}}Status: stable{{else}}Status: beta{{end}}',
    data: { Project: 'myapp', Author: 'Gopher', Version: '1.0', Stable: 'true' },
    fields: [
      { key: 'Project', type: 'string' },
      { key: 'Author', type: 'string' },
      { key: 'Version', type: 'string' },
      { key: 'Stable', type: 'bool' },
    ],
  },
];

/**
 * Simple template renderer that handles {{.Field}}, {{range .Field}}...{{end}},
 * and {{if .Field}}...{{else}}...{{end}} -- simulates Go text/template behavior.
 */
function renderTemplate(tmpl, data) {
  let result = tmpl;

  // Handle {{range .Items}}- {{.}}\n{{end}}
  result = result.replace(
    /\{\{range \.(\w+)\}\}([\s\S]*?)\{\{end\}\}/g,
    (_, key, body) => {
      const val = data[key] || '';
      const items = typeof val === 'string' ? val.split(',').map(s => s.trim()).filter(Boolean) : [];
      return items.map(item => body.replace(/\{\{\.\}\}/g, item)).join('');
    }
  );

  // Handle {{if .Field}}...{{else}}...{{end}}
  result = result.replace(
    /\{\{if \.(\w+)\}\}([\s\S]*?)\{\{else\}\}([\s\S]*?)\{\{end\}\}/g,
    (_, key, ifBody, elseBody) => {
      const val = data[key];
      const truthy = val && val !== 'false' && val !== '0' && val !== '';
      return truthy ? ifBody : elseBody;
    }
  );

  // Handle {{if .Field}}...{{end}} (no else)
  result = result.replace(
    /\{\{if \.(\w+)\}\}([\s\S]*?)\{\{end\}\}/g,
    (_, key, body) => {
      const val = data[key];
      const truthy = val && val !== 'false' && val !== '0' && val !== '';
      return truthy ? body : '';
    }
  );

  // Handle {{.Field}} simple substitution
  result = result.replace(/\{\{\.(\w+)\}\}/g, (_, key) => {
    return data[key] !== undefined ? data[key] : `<no value>`;
  });

  return result;
}

function highlightTemplate(tmpl, accentColor) {
  const parts = [];
  const regex = /(\{\{[^}]*\}\})/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(tmpl)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: tmpl.slice(lastIndex, match.index), isTag: false });
    }
    parts.push({ text: match[1], isTag: true });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < tmpl.length) {
    parts.push({ text: tmpl.slice(lastIndex), isTag: false });
  }

  return parts.map((p, i) => (
    <span key={i} style={{
      color: p.isTag ? accentColor : colors.textSecondary,
      fontWeight: p.isTag ? 600 : 400,
      background: p.isTag ? accentColor + '12' : 'transparent',
      borderRadius: p.isTag ? '3px' : 0,
      padding: p.isTag ? '0 2px' : 0,
    }}>
      {p.text}
    </span>
  ));
}

export default function TemplateViz({ color }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = PRESETS[presetIdx];

  const [templateText, setTemplateText] = useState(preset.template);
  const [dataValues, setDataValues] = useState(preset.data);

  const switchPreset = (idx) => {
    setPresetIdx(idx);
    setTemplateText(PRESETS[idx].template);
    setDataValues(PRESETS[idx].data);
  };

  const rendered = useMemo(() => {
    try { return { text: renderTemplate(templateText, dataValues), error: null }; }
    catch (e) { return { text: '', error: e.message }; }
  }, [templateText, dataValues]);

  const updateField = (key, value) => {
    setDataValues(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div>
      {/* Preset selector */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Template presets
      </div>
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px',
      }}>
        {PRESETS.map((p, i) => (
          <button
            key={p.label}
            onClick={() => switchPreset(i)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${i === presetIdx ? color : colors.borderSubtle}`,
              background: i === presetIdx ? color + '18' : colors.bgInput,
              color: i === presetIdx ? color : colors.textMuted,
              fontFamily: SANS, fontSize: '11px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Two-column: template + data */}
      <div style={{
        display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap',
      }}>
        {/* Template editor */}
        <div style={{ flex: '1 1 55%', minWidth: '200px' }}>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Template
          </div>
          <textarea
            value={templateText}
            onChange={e => setTemplateText(e.target.value)}
            rows={5}
            style={{
              width: '100%', boxSizing: 'border-box',
              background: '#0a0a15', border: `1px solid ${colors.borderSubtle}`,
              borderRadius: radii.md, padding: '8px 10px',
              color: colors.textPrimary, fontFamily: MONO, fontSize: '12px',
              outline: 'none', resize: 'vertical', lineHeight: '1.5',
            }}
          />
          {/* Highlighted preview */}
          <div style={{
            marginTop: '4px', padding: '8px 10px', borderRadius: radii.md,
            background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
            fontFamily: MONO, fontSize: '11px', whiteSpace: 'pre-wrap',
            lineHeight: '1.5', minHeight: '30px',
          }}>
            {highlightTemplate(templateText, color)}
          </div>
        </div>

        {/* Data fields */}
        <div style={{ flex: '1 1 35%', minWidth: '160px' }}>
          <div style={{
            fontSize: '9px', color: colors.textMuted, marginBottom: '4px',
            textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
          }}>
            Data fields
          </div>
          <div style={{
            background: '#0a0a15', borderRadius: radii.md, padding: '10px',
            border: `1px solid ${colors.borderSubtle}`,
          }}>
            {preset.fields.map(f => (
              <div key={f.key} style={{ marginBottom: '8px' }}>
                <div style={{
                  fontSize: '9px', color: colors.textDim, fontFamily: MONO,
                  marginBottom: '3px', display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  <span style={{ color }}>.</span>{f.key}
                  {f.help && (
                    <span style={{ color: colors.textGhost, fontSize: '8px' }}>({f.help})</span>
                  )}
                </div>
                {f.type === 'bool' ? (
                  <button
                    onClick={() => updateField(f.key, dataValues[f.key] === 'true' ? 'false' : 'true')}
                    style={{
                      padding: '5px 12px', borderRadius: radii.md, fontFamily: MONO,
                      fontSize: '11px', cursor: 'pointer', transition: 'all 0.2s',
                      border: `1px solid ${dataValues[f.key] === 'true' ? colors.success : colors.error}40`,
                      background: dataValues[f.key] === 'true' ? colors.success + '15' : colors.error + '15',
                      color: dataValues[f.key] === 'true' ? colors.success : colors.error,
                    }}
                  >
                    {dataValues[f.key]}
                  </button>
                ) : (
                  <input
                    value={dataValues[f.key] || ''}
                    onChange={e => updateField(f.key, e.target.value)}
                    style={{
                      width: '100%', boxSizing: 'border-box',
                      background: colors.bgSecondary, border: `1px solid ${colors.borderSubtle}`,
                      borderRadius: radii.sm, padding: '5px 8px',
                      color: colors.textPrimary, fontFamily: MONO, fontSize: '12px',
                      outline: 'none',
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Arrow separator */}
      <div style={{
        textAlign: 'center', fontSize: '18px', color: color,
        marginBottom: '8px', fontFamily: SANS,
      }}>
        {'\u25BC'} rendered output
      </div>

      {/* Rendered output */}
      <div style={{
        background: rendered.error ? colors.error + '10' : color + '08',
        border: `1px solid ${rendered.error ? colors.error : color}40`,
        borderRadius: radii.lg, padding: '14px', marginBottom: '12px',
        transition: 'all 0.3s',
      }}>
        {rendered.error ? (
          <div style={{ fontFamily: MONO, fontSize: '12px', color: colors.error }}>
            Error: {rendered.error}
          </div>
        ) : (
          <div style={{
            fontFamily: MONO, fontSize: '13px', color: colors.textPrimary,
            whiteSpace: 'pre-wrap', lineHeight: '1.5',
          }}>
            {rendered.text}
          </div>
        )}
      </div>

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6',
        marginBottom: '12px', border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {'t := template.Must(template.New("").Parse(`'}{'\n'}
        <span style={{ color }}>{templateText}</span>{'\n'}
        {'`))'}{'\n'}
        {'t.Execute(os.Stdout, data)'}
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go templates are like Mad Libs -- you write a template with{' '}
        <span style={{ color, fontFamily: MONO }}>{'{{'}.Field{'}}'}</span> blanks, then fill them with data.
        The <span style={{ color }}>text/template</span> package handles plain text, while{' '}
        <span style={{ color }}>html/template</span> auto-escapes HTML to prevent XSS.
        Templates support <span style={{ color }}>range</span>, <span style={{ color }}>if/else</span>,
        and custom functions for real power.
      </div>
    </div>
  );
}
