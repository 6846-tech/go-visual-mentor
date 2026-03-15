/**
 * CustomErrorViz — Exploratory visualization for custom error types.
 *
 * Analogy: Custom error report form with structured data, not just a string.
 * Shows: implementing error interface, errors.As() type assertion, struct fields.
 */
import { useState } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const INPUTS = [
  { label: 'f(7)', arg: 7, desc: 'Valid input' },
  { label: 'f(42)', arg: 42, desc: 'Custom *argError' },
  { label: 'f(-1)', arg: -1, desc: 'Simple errors.New' },
];

function simulate(arg) {
  if (arg === 42) {
    return {
      ok: false,
      errorType: 'custom',
      errString: '42 - can\'t work with it',
      structFields: { arg: 42, message: "can't work with it" },
      asResult: true,
      asExtracted: { arg: 42, message: "can't work with it" },
    };
  }
  if (arg === -1) {
    return {
      ok: false,
      errorType: 'simple',
      errString: 'negative argument not allowed',
      structFields: null,
      asResult: false,
      asExtracted: null,
    };
  }
  return {
    ok: true,
    errorType: null,
    errString: null,
    structFields: null,
    asResult: false,
    asExtracted: null,
  };
}

export default function CustomErrorViz({ color }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [showAs, setShowAs] = useState(false);

  const input = INPUTS[selectedIdx];
  const result = simulate(input.arg);

  const codeColor = color;
  const errorColor = '#E74C3C';
  const successColor = '#5DC9A3';
  const warningColor = '#F6A623';

  return (
    <div>
      {/* Struct definition */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '12px',
        marginBottom: '14px', fontFamily: fonts.mono, fontSize: '12px',
        border: `1px solid ${colors.borderSubtle}40`, lineHeight: 1.7,
      }}>
        <div style={{ color: colors.textMuted, fontSize: '10px', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Custom Error Type
        </div>
        <div>
          <span style={{ color: warningColor }}>type</span>{' '}
          <span style={{ color: codeColor }}>argError</span>{' '}
          <span style={{ color: warningColor }}>struct</span>{' '}
          <span style={{ color: colors.textDim }}>{'{'}</span>
        </div>
        <div style={{ paddingLeft: '16px' }}>
          <span style={{ color: colors.textSecondary }}>arg</span>{' '}
          <span style={{ color: warningColor }}>int</span>
        </div>
        <div style={{ paddingLeft: '16px' }}>
          <span style={{ color: colors.textSecondary }}>message</span>{' '}
          <span style={{ color: warningColor }}>string</span>
        </div>
        <div style={{ color: colors.textDim }}>{'}'}</div>
        <div style={{ marginTop: '4px', color: colors.textDim }}>
          <span style={{ color: warningColor }}>func</span>{' '}
          <span style={{ color: colors.textMuted }}>(e *argError)</span>{' '}
          <span style={{ color: codeColor }}>Error</span>() string{' '}
          <span style={{ color: colors.textDim }}>{'{'}</span>{' '}
          <span style={{ color: successColor }}>return</span> ...{' '}
          <span style={{ color: colors.textDim }}>{'}'}</span>
        </div>
      </div>

      {/* Input selector */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Call function with different arguments
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {INPUTS.map((inp, i) => {
            const active = i === selectedIdx;
            const btnColor = inp.arg === 42 ? errorColor : inp.arg === -1 ? warningColor : codeColor;
            return (
              <button key={i} onClick={() => { setSelectedIdx(i); setShowAs(false); }} style={{
                flex: 1, padding: '10px 8px', borderRadius: radii.lg,
                border: `2px solid ${active ? btnColor : colors.borderSubtle}`,
                background: active ? btnColor + '15' : colors.bgInput,
                color: active ? btnColor : colors.textDim,
                fontFamily: fonts.mono, fontSize: '13px', cursor: 'pointer',
                fontWeight: active ? 600 : 400, transition: 'all 0.2s',
              }}>
                <div>{inp.label}</div>
                <div style={{ fontSize: '9px', opacity: 0.7, marginTop: '2px' }}>{inp.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Result display */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '14px',
        border: `1px solid ${result.ok ? successColor : errorColor}30`,
        marginBottom: '12px',
      }}>
        <div style={{ fontFamily: fonts.mono, fontSize: '12px', color: colors.textMuted, marginBottom: '10px' }}>
          {'result, err := f('}<span style={{ color: codeColor }}>{input.arg}</span>{')'}
        </div>

        {result.ok ? (
          <div style={{
            textAlign: 'center', padding: '16px', borderRadius: radii.md,
            background: successColor + '10', border: `1px solid ${successColor}30`,
          }}>
            <div style={{ fontSize: '22px', fontWeight: 700, color: successColor, fontFamily: fonts.mono }}>
              {input.arg + 3}
            </div>
            <div style={{ fontSize: '11px', color: successColor, marginTop: '4px' }}>
              err == nil -- success
            </div>
          </div>
        ) : (
          <div>
            {/* Error string */}
            <div style={{
              padding: '10px', borderRadius: radii.md, marginBottom: '10px',
              background: errorColor + '10', border: `1px solid ${errorColor}30`,
              fontFamily: fonts.mono, fontSize: '12px', color: errorColor,
            }}>
              err.Error(): "{result.errString}"
            </div>

            {/* Error type badge */}
            <div style={{
              display: 'inline-block', padding: '4px 10px', borderRadius: radii.md,
              background: result.errorType === 'custom' ? codeColor + '20' : warningColor + '20',
              color: result.errorType === 'custom' ? codeColor : warningColor,
              fontSize: '11px', fontFamily: fonts.mono, marginBottom: '10px',
            }}>
              {result.errorType === 'custom' ? '*argError (custom struct)' : 'errors.New (simple string)'}
            </div>

            {/* Struct fields for custom error */}
            {result.errorType === 'custom' && result.structFields && (
              <div style={{
                background: '#0a0a15', borderRadius: radii.md, padding: '10px',
                fontFamily: fonts.mono, fontSize: '12px', marginBottom: '10px',
              }}>
                <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Struct Fields
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <div style={{
                    flex: 1, padding: '8px', borderRadius: radii.sm,
                    background: codeColor + '10', border: `1px solid ${codeColor}30`, textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '9px', color: colors.textMuted }}>arg</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: codeColor }}>{result.structFields.arg}</div>
                  </div>
                  <div style={{
                    flex: 1, padding: '8px', borderRadius: radii.sm,
                    background: codeColor + '10', border: `1px solid ${codeColor}30`, textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '9px', color: colors.textMuted }}>message</div>
                    <div style={{ fontSize: '12px', fontWeight: 500, color: codeColor }}>"{result.structFields.message}"</div>
                  </div>
                </div>
              </div>
            )}

            {/* errors.As toggle */}
            {!result.ok && (
              <button onClick={() => setShowAs(!showAs)} style={{
                width: '100%', padding: '10px', borderRadius: radii.lg,
                border: `1px solid ${showAs ? codeColor : colors.borderSubtle}`,
                background: showAs ? codeColor + '15' : colors.bgInput,
                color: showAs ? codeColor : colors.textMuted,
                fontFamily: fonts.mono, fontSize: '12px', cursor: 'pointer',
                transition: 'all 0.2s',
              }}>
                {showAs ? 'Hide' : 'Try'} errors.As(err, &ae)
              </button>
            )}

            {showAs && (
              <div style={{
                marginTop: '10px', padding: '12px', borderRadius: radii.md,
                background: '#0a0a15', fontFamily: fonts.mono, fontSize: '12px',
                border: `1px solid ${result.asResult ? successColor : errorColor}30`,
              }}>
                <div style={{ marginBottom: '8px' }}>
                  <span style={{ color: colors.textMuted }}>var ae *argError</span>
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <span style={{ color: colors.textMuted }}>errors.As(err, &ae) = </span>
                  <span style={{
                    color: result.asResult ? successColor : errorColor,
                    fontWeight: 700,
                  }}>
                    {result.asResult ? 'true' : 'false'}
                  </span>
                </div>
                {result.asResult && result.asExtracted ? (
                  <div style={{
                    padding: '8px', borderRadius: radii.sm,
                    background: successColor + '10', border: `1px solid ${successColor}30`,
                  }}>
                    <div style={{ color: successColor, fontSize: '10px', marginBottom: '4px' }}>Extracted from *argError:</div>
                    <div style={{ color: successColor }}>ae.arg = {result.asExtracted.arg}</div>
                    <div style={{ color: successColor }}>ae.message = "{result.asExtracted.message}"</div>
                  </div>
                ) : (
                  <div style={{
                    padding: '8px', borderRadius: radii.sm,
                    background: errorColor + '10', border: `1px solid ${errorColor}30`,
                    color: errorColor,
                  }}>
                    Not a *argError -- cannot extract fields.
                    <div style={{ fontSize: '10px', marginTop: '4px', color: colors.textMuted }}>
                      Simple string errors have no structured data.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Insight */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontSize: '11px', color: colors.textMuted, lineHeight: 1.5,
        borderLeft: `3px solid ${codeColor}`,
      }}>
        Custom error types carry structured data beyond a message string.
        Use <span style={{ color: codeColor, fontFamily: fonts.mono }}>errors.As()</span> to
        safely unwrap and access those fields. Simple{' '}
        <span style={{ fontFamily: fonts.mono, color: warningColor }}>errors.New()</span> errors
        are just strings -- no fields to extract.
      </div>
    </div>
  );
}
