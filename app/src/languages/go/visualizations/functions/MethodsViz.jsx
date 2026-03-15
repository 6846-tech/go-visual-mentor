/**
 * MethodsViz — Interactive Go Methods visualization.
 *
 * Comparative pattern: standalone function vs method with receiver.
 * Shows value receiver vs pointer receiver semantics.
 */

import { useState, useRef, useEffect } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const INITIAL_RECT = { width: 5, height: 10 };

export default function MethodsViz({ color }) {
  const [mode, setMode] = useState('method'); // 'function' | 'method'
  const [receiverType, setReceiverType] = useState('value'); // 'value' | 'pointer'
  const [rect, setRect] = useState({ ...INITIAL_RECT });
  const [scaleFactor, setScaleFactor] = useState(2);
  const [lastAction, setLastAction] = useState(null); // { type, result, changed }
  const [flash, setFlash] = useState(null);
  const flashRef = useRef(null);

  useEffect(() => () => clearTimeout(flashRef.current), []);

  const area = rect.width * rect.height;
  const perim = 2 * rect.width + 2 * rect.height;

  const triggerFlash = (key) => {
    clearTimeout(flashRef.current);
    setFlash(key);
    flashRef.current = setTimeout(() => setFlash(null), 500);
  };

  const callArea = () => {
    setLastAction({ type: 'area', result: area, changed: false });
    triggerFlash('area');
  };

  const callPerim = () => {
    setLastAction({ type: 'perim', result: perim, changed: false });
    triggerFlash('perim');
  };

  const callScale = () => {
    if (receiverType === 'pointer') {
      const newRect = { width: rect.width * scaleFactor, height: rect.height * scaleFactor };
      setRect(newRect);
      setLastAction({
        type: 'scale',
        result: `width: ${rect.width} -> ${newRect.width}, height: ${rect.height} -> ${newRect.height}`,
        changed: true,
      });
      triggerFlash('scale');
    } else {
      setLastAction({
        type: 'scale',
        result: `Copy scaled, original unchanged (width: ${rect.width}, height: ${rect.height})`,
        changed: false,
      });
      triggerFlash('scale');
    }
  };

  const resetRect = () => {
    setRect({ ...INITIAL_RECT });
    setLastAction(null);
    setFlash(null);
  };

  const methodAreaCode = mode === 'method'
    ? `func (r rect) area() int {\n  return r.width * r.height\n}`
    : `func area(r rect) int {\n  return r.width * r.height\n}`;

  const methodCallCode = mode === 'method'
    ? `r.area()  // => ${area}`
    : `area(r)   // => ${area}`;

  const scaleCode = receiverType === 'pointer'
    ? `func (r *rect) scale(f int) {\n  r.width *= f\n  r.height *= f\n}`
    : `func (r rect) scale(f int) {\n  r.width *= f  // only copy\n  r.height *= f // only copy\n}`;

  return (
    <div>
      {/* Mode toggle: Function vs Method */}
      <div style={{ marginBottom: '14px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Calling Convention
        </div>
        <div style={{
          display: 'flex', gap: '4px',
          background: colors.bgPrimary, borderRadius: radii.lg, padding: '3px',
          border: `1px solid ${colors.borderSubtle}`,
        }}>
          {[
            { key: 'function', label: 'Standalone func', code: 'area(r)' },
            { key: 'method', label: 'Method on type', code: 'r.area()' },
          ].map(m => (
            <button key={m.key} onClick={() => setMode(m.key)} style={{
              flex: 1, padding: '8px 6px', borderRadius: radii.md,
              border: 'none',
              background: mode === m.key ? color + '20' : 'transparent',
              color: mode === m.key ? color : colors.textMuted,
              cursor: 'pointer', fontFamily: MONO, fontSize: '11px',
              transition: 'all 0.2s', textAlign: 'center',
            }}>
              <div style={{ fontSize: '10px', fontFamily: SANS, marginBottom: '2px' }}>{m.label}</div>
              <div style={{ fontWeight: 600 }}>{m.code}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Struct display */}
      <div style={{
        border: `2px solid ${color}`, borderRadius: radii.xxl,
        overflow: 'hidden', marginBottom: '14px',
      }}>
        <div style={{
          background: color + '18', padding: '8px 14px',
          borderBottom: `1px solid ${color}40`,
          fontFamily: MONO, fontSize: '12px', color,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>type rect struct</span>
          <button onClick={resetRect} style={{
            background: 'transparent', border: `1px solid ${colors.borderSubtle}`,
            borderRadius: radii.sm, padding: '2px 8px', fontSize: '9px',
            color: colors.textMuted, cursor: 'pointer', fontFamily: SANS,
          }}>
            Reset
          </button>
        </div>

        <div style={{ padding: '10px 14px', display: 'flex', gap: '12px' }}>
          {/* width field */}
          <div style={{
            flex: 1, padding: '8px 10px', borderRadius: radii.md,
            background: flash === 'scale' && lastAction?.changed ? colors.warning + '15' : colors.bgInput,
            border: `1px solid ${flash === 'scale' && lastAction?.changed ? colors.warning : colors.borderSubtle}`,
            transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '3px' }}>width</div>
            <div style={{ fontFamily: MONO, fontSize: '18px', color: colors.textPrimary, fontWeight: 700 }}>
              {rect.width}
            </div>
          </div>
          {/* height field */}
          <div style={{
            flex: 1, padding: '8px 10px', borderRadius: radii.md,
            background: flash === 'scale' && lastAction?.changed ? colors.warning + '15' : colors.bgInput,
            border: `1px solid ${flash === 'scale' && lastAction?.changed ? colors.warning : colors.borderSubtle}`,
            transition: 'all 0.3s',
          }}>
            <div style={{ fontSize: '9px', color: colors.textDim, marginBottom: '3px' }}>height</div>
            <div style={{ fontFamily: MONO, fontSize: '18px', color: colors.textPrimary, fontWeight: 700 }}>
              {rect.height}
            </div>
          </div>
          {/* Visual rect preview */}
          <div style={{
            width: '60px', height: '60px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{
              width: `${Math.min(50, Math.max(12, rect.width * 3))}px`,
              height: `${Math.min(50, Math.max(12, rect.height * 3))}px`,
              border: `2px solid ${color}`,
              borderRadius: '2px',
              background: color + '10',
              transition: 'all 0.3s',
            }} />
          </div>
        </div>
      </div>

      {/* Method definitions code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        {methodAreaCode}
      </div>

      {/* Action buttons: area, perim */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        <button onClick={callArea} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${flash === 'area' ? color : colors.borderSubtle}`,
          background: flash === 'area' ? color + '18' : colors.bgInput,
          color: colors.textPrimary, cursor: 'pointer',
          fontFamily: MONO, fontSize: '12px', transition: 'all 0.2s',
        }}>
          <div style={{ color, fontWeight: 600 }}>
            {mode === 'method' ? 'r.area()' : 'area(r)'}
          </div>
          <div style={{ fontSize: '9px', color: colors.textDim, marginTop: '2px' }}>
            Compute area
          </div>
        </button>
        <button onClick={callPerim} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${flash === 'perim' ? color : colors.borderSubtle}`,
          background: flash === 'perim' ? color + '18' : colors.bgInput,
          color: colors.textPrimary, cursor: 'pointer',
          fontFamily: MONO, fontSize: '12px', transition: 'all 0.2s',
        }}>
          <div style={{ color, fontWeight: 600 }}>
            {mode === 'method' ? 'r.perim()' : 'perim(r)'}
          </div>
          <div style={{ fontSize: '9px', color: colors.textDim, marginTop: '2px' }}>
            Compute perimeter
          </div>
        </button>
      </div>

      {/* Receiver type toggle */}
      <div style={{ marginBottom: '10px' }}>
        <div style={{
          fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
          textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
        }}>
          Receiver Type for scale()
        </div>
        <div style={{
          display: 'flex', gap: '4px',
          background: colors.bgPrimary, borderRadius: radii.lg, padding: '3px',
          border: `1px solid ${colors.borderSubtle}`,
        }}>
          {[
            { key: 'value', label: '(r rect)', desc: 'Value -- copy' },
            { key: 'pointer', label: '(r *rect)', desc: 'Pointer -- mutate' },
          ].map(rt => (
            <button key={rt.key} onClick={() => { setReceiverType(rt.key); setLastAction(null); }} style={{
              flex: 1, padding: '8px 6px', borderRadius: radii.md,
              border: 'none',
              background: receiverType === rt.key
                ? (rt.key === 'pointer' ? colors.warning + '20' : colors.info + '20')
                : 'transparent',
              color: receiverType === rt.key
                ? (rt.key === 'pointer' ? colors.warning : colors.info)
                : colors.textMuted,
              cursor: 'pointer', fontFamily: MONO, fontSize: '11px',
              transition: 'all 0.2s', textAlign: 'center',
            }}>
              <div style={{ fontWeight: 600 }}>{rt.label}</div>
              <div style={{ fontSize: '9px', fontFamily: SANS, marginTop: '2px', opacity: 0.8 }}>{rt.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Scale code + button */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre', lineHeight: '1.6', marginBottom: '10px',
        border: `1px solid ${receiverType === 'pointer' ? colors.warning + '40' : colors.info + '40'}`,
      }}>
        {scaleCode}
      </div>

      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', alignItems: 'center' }}>
        <div style={{
          fontSize: '11px', color: colors.textDim, fontFamily: MONO,
          padding: '6px 8px', background: colors.bgInput,
          borderRadius: radii.sm, border: `1px solid ${colors.borderSubtle}`,
        }}>
          factor =
          <select
            value={scaleFactor}
            onChange={(e) => setScaleFactor(Number(e.target.value))}
            style={{
              background: colors.bgInput, color: colors.textPrimary,
              border: 'none', fontFamily: MONO, fontSize: '12px',
              marginLeft: '4px', cursor: 'pointer',
            }}
          >
            {[2, 3, 4, 5].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
        <button onClick={callScale} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${receiverType === 'pointer' ? colors.warning : colors.info}`,
          background: receiverType === 'pointer' ? colors.warning + '15' : colors.info + '15',
          color: receiverType === 'pointer' ? colors.warning : colors.info,
          cursor: 'pointer', fontFamily: MONO, fontSize: '12px',
          fontWeight: 600, transition: 'all 0.2s',
        }}>
          {mode === 'method' ? `r.scale(${scaleFactor})` : `scale(&r, ${scaleFactor})`}
        </button>
      </div>

      {/* Result display */}
      {lastAction && (
        <div style={{
          background: colors.bgInput, borderRadius: radii.lg, padding: '10px 12px',
          marginBottom: '12px',
          border: `1px solid ${lastAction.changed ? colors.warning + '60' : colors.success + '60'}`,
          transition: 'all 0.3s',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '10px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '1px' }}>
              Result
            </span>
            {lastAction.changed && (
              <span style={{
                fontSize: '9px', color: colors.warning,
                background: colors.warning + '15', padding: '2px 6px',
                borderRadius: radii.sm,
              }}>
                MUTATED
              </span>
            )}
            {lastAction.type === 'scale' && !lastAction.changed && (
              <span style={{
                fontSize: '9px', color: colors.info,
                background: colors.info + '15', padding: '2px 6px',
                borderRadius: radii.sm,
              }}>
                COPY ONLY
              </span>
            )}
          </div>
          <div style={{
            fontFamily: MONO, fontSize: '13px', fontWeight: 600,
            color: lastAction.changed ? colors.warning : colors.success,
          }}>
            {lastAction.type === 'area' && `area = ${lastAction.result}`}
            {lastAction.type === 'perim' && `perim = ${lastAction.result}`}
            {lastAction.type === 'scale' && lastAction.result}
          </div>
        </div>
      )}

      {/* Calling convention display */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ color: colors.textDim, marginBottom: '4px', fontSize: '9px', fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '1px' }}>
          Calling convention
        </div>
        <div style={{ color: colors.textSecondary }}>
          {mode === 'method' ? (
            <>
              r := rect{'{'}width: {INITIAL_RECT.width}, height: {INITIAL_RECT.height}{'}'}
              {'\n'}
              <span style={{ color }}>{methodCallCode.split('//')[0].trim()}</span>
              <span style={{ color: colors.textDim }}> {'// '}{methodCallCode.split('//')[1]?.trim()}</span>
            </>
          ) : (
            <>
              r := rect{'{'}width: {INITIAL_RECT.width}, height: {INITIAL_RECT.height}{'}'}
              {'\n'}
              <span style={{ color }}>{methodCallCode.split('//')[0].trim()}</span>
              <span style={{ color: colors.textDim }}> {'// '}{methodCallCode.split('//')[1]?.trim()}</span>
            </>
          )}
        </div>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} A <span style={{ color }}>method</span> is just a function with a receiver argument.
        Use a <span style={{ color: colors.warning }}>pointer receiver</span> (*rect) when you need to modify the original struct.
        A <span style={{ color: colors.info }}>value receiver</span> (rect) works on a copy -- the original stays unchanged.
      </div>
    </div>
  );
}
