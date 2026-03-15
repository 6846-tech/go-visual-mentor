/**
 * ConstantsViz — Constants vs variables visual with stone/whiteboard metaphor,
 * iota auto-incrementing demo, and untyped constant flexibility.
 */
import { useState, useRef, useEffect } from 'react';
import { colors, radii } from '../../../../styles/tokens';

const tabs = [
  { k: 'compare', l: 'Const vs Var' },
  { k: 'iota', l: 'iota' },
  { k: 'untyped', l: 'Untyped' },
];

export default function ConstantsViz({ color }) {
  const [tab, setTab] = useState('compare');

  return (
    <div>
      {/* Tab selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
        {tabs.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)} style={{
            flex: 1, padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${tab === t.k ? color : colors.borderSubtle}`,
            background: tab === t.k ? color + '20' : colors.bgInput,
            color: tab === t.k ? color : colors.textMuted,
            fontSize: '11px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            {t.l}
          </button>
        ))}
      </div>

      {tab === 'compare' && <ComparePanel color={color} />}
      {tab === 'iota' && <IotaPanel color={color} />}
      {tab === 'untyped' && <UntypedPanel color={color} />}
    </div>
  );
}

/* ──────────────────── Compare Panel ──────────────────── */
function ComparePanel({ color }) {
  const [varValue, setVarValue] = useState('hello');
  const [constShake, setConstShake] = useState(false);
  const [editAttempt, setEditAttempt] = useState(0);
  const shakeRef = useRef(null);

  const tryEditConst = () => {
    setEditAttempt(prev => prev + 1);
    setConstShake(true);
    shakeRef.current = setTimeout(() => setConstShake(false), 500);
  };

  useEffect(() => () => clearTimeout(shakeRef.current), []);

  const stoneStyle = {
    background: '#1a1510',
    border: `2px solid #8B7355`,
    borderRadius: radii.xl,
    padding: '16px',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.1s',
    transform: constShake ? 'translateX(4px)' : 'translateX(0)',
  };

  const whiteboardStyle = {
    background: '#101820',
    border: `2px solid ${color}`,
    borderRadius: radii.xl,
    padding: '16px',
    position: 'relative',
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
        {/* Constant - Stone */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: '#8B7355', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
            const (stone engraving)
          </div>
          <div style={stoneStyle}>
            <div style={{ fontSize: '9px', color: '#8B7355', marginBottom: '8px', fontFamily: "'JetBrains Mono', monospace" }}>
              const pi = 3.14159
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '22px', fontWeight: 700, color: '#D4A574', textAlign: 'center' }}>
              3.14159
            </div>
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
              background: 'repeating-linear-gradient(45deg, transparent, transparent 8px, #8B735508 8px, #8B735508 16px)',
              pointerEvents: 'none',
            }} />
            {/* Lock icon */}
            <div style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '14px', opacity: 0.7 }}>
              {'\uD83D\uDD12'}
            </div>
          </div>
          <button onClick={tryEditConst} style={{
            width: '100%', marginTop: '8px', padding: '8px', borderRadius: radii.lg,
            border: `1px solid ${colors.error}60`,
            background: editAttempt > 0 ? colors.error + '15' : colors.bgInput,
            color: colors.error, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}>
            Try to change value
          </button>
          {editAttempt > 0 && (
            <div style={{
              marginTop: '6px', fontSize: '10px', color: colors.error,
              fontFamily: "'JetBrains Mono', monospace", textAlign: 'center',
              animation: constShake ? 'none' : undefined,
            }}>
              cannot assign to pi (constant)
            </div>
          )}
        </div>

        {/* Variable - Whiteboard */}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color, marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 }}>
            var (whiteboard)
          </div>
          <div style={whiteboardStyle}>
            <div style={{ fontSize: '9px', color: colors.textMuted, marginBottom: '8px', fontFamily: "'JetBrains Mono', monospace" }}>
              var msg = "{varValue}"
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '22px', fontWeight: 700, color, textAlign: 'center', transition: 'all 0.2s' }}>
              "{varValue}"
            </div>
            {/* Pencil icon */}
            <div style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '14px', opacity: 0.7 }}>
              {'\u270F\uFE0F'}
            </div>
          </div>
          <input
            value={varValue}
            onChange={(e) => setVarValue(e.target.value)}
            placeholder="Type a new value..."
            style={{
              width: '100%', marginTop: '8px', padding: '8px', borderRadius: radii.lg,
              border: `1px solid ${color}60`,
              background: colors.bgInput, color: colors.textPrimary,
              fontSize: '11px', fontFamily: "'JetBrains Mono', monospace",
              outline: 'none', boxSizing: 'border-box',
            }}
          />
          <div style={{ marginTop: '6px', fontSize: '10px', color: colors.success, textAlign: 'center' }}>
            variable updated successfully
          </div>
        </div>
      </div>

      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Constants are <span style={{ color: '#D4A574' }}>immutable</span> -- once declared, their value can never change.
        Variables are <span style={{ color }}>mutable</span> -- you can reassign them freely.
      </div>
    </div>
  );
}

/* ──────────────────── Iota Panel ──────────────────── */
function IotaPanel({ color }) {
  const [count, setCount] = useState(4);
  const [startOffset, setStartOffset] = useState(0);

  const items = Array.from({ length: count }, (_, i) => ({
    name: `Item${i}`,
    iotaVal: i,
    computedVal: i + startOffset,
  }));

  const offsets = [
    { label: 'iota', offset: 0, expr: 'iota' },
    { label: 'iota + 1', offset: 1, expr: 'iota + 1' },
    { label: 'iota * 10', offset: 0, expr: 'iota * 10', mul: 10 },
    { label: '1 << iota', offset: 0, expr: '1 << iota', shift: true },
  ];
  const [exprIdx, setExprIdx] = useState(0);
  const expr = offsets[exprIdx];

  const computeVal = (iotaVal) => {
    if (expr.shift) return 1 << iotaVal;
    if (expr.mul) return iotaVal * expr.mul;
    return iotaVal + expr.offset;
  };

  return (
    <div>
      {/* Expression selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px' }}>
        {offsets.map((o, i) => (
          <button key={i} onClick={() => setExprIdx(i)} style={{
            flex: 1, padding: '6px', borderRadius: radii.sm,
            border: `1px solid ${i === exprIdx ? color : colors.borderSubtle}`,
            background: i === exprIdx ? color + '20' : colors.bgInput,
            color: i === exprIdx ? color : colors.textDim,
            fontSize: '10px', cursor: 'pointer',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {o.label}
          </button>
        ))}
      </div>

      {/* Code preview */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        fontFamily: "'JetBrains Mono', monospace", fontSize: '11px',
        marginBottom: '12px', lineHeight: '1.6',
      }}>
        <div style={{ color: colors.textMuted }}>const (</div>
        {items.map((item, i) => (
          <div key={i} style={{ color, paddingLeft: '16px' }}>
            {item.name} = {i === 0 ? expr.expr : ''}{i > 0 ? '// ' + computeVal(item.iotaVal) : ' // ' + computeVal(item.iotaVal)}
          </div>
        ))}
        <div style={{ color: colors.textMuted }}>)</div>
      </div>

      {/* Iota value cards */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {items.map((item, i) => (
          <div key={i} style={{
            flex: '1 1 60px', padding: '10px', borderRadius: radii.lg,
            background: colors.bgInput, border: `1px solid ${color}40`,
            textAlign: 'center', minWidth: '60px',
          }}>
            <div style={{ fontSize: '10px', color: colors.textMuted, fontFamily: "'JetBrains Mono', monospace" }}>{item.name}</div>
            <div style={{ fontSize: '9px', color: colors.textDim, margin: '2px 0' }}>iota={item.iotaVal}</div>
            <div style={{ fontSize: '20px', fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>
              {computeVal(item.iotaVal)}
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '6px' }}>
        <button onClick={() => setCount(c => Math.min(c + 1, 8))} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg,
          border: `1px solid ${color}`, background: color + '20',
          color, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          + Add Constant
        </button>
        <button onClick={() => setCount(c => Math.max(c - 1, 2))} style={{
          flex: 1, padding: '8px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`, background: colors.bgInput,
          color: colors.textMuted, fontSize: '11px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          - Remove
        </button>
      </div>

      <div style={{ marginTop: '12px', fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} <span style={{ color }}>iota</span> starts at 0 and auto-increments within a const block.
        The expression from the first constant is implicitly repeated for subsequent lines.
      </div>
    </div>
  );
}

/* ──────────────────── Untyped Panel ──────────────────── */
function UntypedPanel({ color }) {
  const [selectedCtx, setSelectedCtx] = useState(0);

  const contexts = [
    { label: 'int64(n)', type: 'int64', code: 'fmt.Println(int64(n))', result: '500000000', note: 'Fits perfectly in int64' },
    { label: 'float64(n)', type: 'float64', code: 'fmt.Println(float64(n))', result: '5e+08', note: 'Works as float64 too -- no cast needed' },
    { label: 'n * 2', type: 'untyped int', code: 'const d = n * 2\nfmt.Println(d)', result: '1000000000', note: 'Arithmetic with untyped constants preserves precision' },
    { label: 'math.Sin(n)', type: 'float64', code: 'fmt.Println(math.Sin(n))\n// Sin expects float64', result: '-0.28470...', note: 'Untyped const n automatically becomes float64 for math.Sin' },
  ];

  const ctx = contexts[selectedCtx];

  return (
    <div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '12px 14px',
        fontFamily: "'JetBrains Mono', monospace", fontSize: '12px',
        marginBottom: '14px', textAlign: 'center',
      }}>
        <span style={{ color: colors.textMuted }}>const </span>
        <span style={{ color }}>n</span>
        <span style={{ color: colors.textMuted }}> = </span>
        <span style={{ color: colors.warning, fontSize: '16px', fontWeight: 700 }}>500000000</span>
        <div style={{ fontSize: '10px', color: colors.textDim, marginTop: '6px' }}>
          No type declared -- n is an <span style={{ color }}>untyped constant</span>
        </div>
      </div>

      <div style={{ fontSize: '10px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
        Use n in different contexts:
      </div>

      {/* Context selector */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '12px', flexWrap: 'wrap' }}>
        {contexts.map((c, i) => (
          <button key={i} onClick={() => setSelectedCtx(i)} style={{
            flex: '1 1 auto', padding: '8px 10px', borderRadius: radii.sm,
            border: `1px solid ${i === selectedCtx ? color : colors.borderSubtle}`,
            background: i === selectedCtx ? color + '20' : colors.bgInput,
            color: i === selectedCtx ? color : colors.textDim,
            fontSize: '11px', cursor: 'pointer',
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {c.label}
          </button>
        ))}
      </div>

      {/* Result */}
      <div style={{
        background: colors.bgInput, borderRadius: radii.lg, padding: '14px',
        border: `1px solid ${color}40`, marginBottom: '10px',
      }}>
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: '11px',
          color: colors.textSecondary, marginBottom: '8px', whiteSpace: 'pre-line',
        }}>
          {ctx.code}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            fontSize: '9px', padding: '2px 8px', borderRadius: '10px',
            background: color + '20', color, border: `1px solid ${color}40`,
            fontFamily: "'JetBrains Mono', monospace",
          }}>
            {ctx.type}
          </div>
          <div style={{ fontSize: '11px', color: colors.textGhost }}>{'\u2192'}</div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: '18px',
            fontWeight: 700, color: colors.success,
          }}>
            {ctx.result}
          </div>
        </div>
        <div style={{ marginTop: '8px', fontSize: '11px', color: colors.textMuted }}>
          {ctx.note}
        </div>
      </div>

      <div style={{ fontSize: '11px', color: colors.textMuted, lineHeight: '1.4' }}>
        {'\uD83D\uDCA1'} Untyped constants in Go have <span style={{ color }}>arbitrary precision</span> and
        adapt to whatever type context they appear in -- no explicit casting required.
      </div>
    </div>
  );
}
