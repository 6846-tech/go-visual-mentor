/**
 * HelloWorldViz — "Go Program Building Blocks"
 *
 * Interactive puzzle where learners assemble the 3 essential building blocks
 * of every Go executable: package main, import "fmt", and func main().
 * Blocks snap together in sequence; correct order triggers a compile animation
 * and reveals "hello world" output. Wrong order shows a helpful error.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const BLOCKS = [
  {
    id: 'package',
    code: 'package main',
    title: 'Foundation',
    desc: 'Every Go file starts with a package declaration. "main" tells the compiler this package produces an executable binary, not a library.',
    icon: '\u2587\u2587', // solid block
    order: 0,
  },
  {
    id: 'import',
    code: 'import "fmt"',
    title: 'Toolbox',
    desc: 'Import brings in packages you need. "fmt" provides formatted I/O functions like Println -- your first tool for interacting with the outside world.',
    icon: '\u2692\uFE0F',
    order: 1,
  },
  {
    id: 'funcmain',
    code: 'func main()',
    title: 'Entry Point',
    desc: 'The Go runtime looks for func main() inside package main and calls it automatically. This is where your program begins executing.',
    icon: '\u25B6',
    order: 2,
  },
];

const WRONG_ORDER_HINTS = {
  'import': 'Go files must start with a package declaration. The package clause tells Go which package this file belongs to.',
  'funcmain': 'Go files must start with a package declaration. Try placing "package main" first.',
  'import_after_func': 'Imports must come before function declarations. Go requires imports at the top of the file, right after the package clause.',
};

export default function HelloWorldViz({ color }) {
  // Blocks placed in the assembly area, in order
  const [placed, setPlaced] = useState([]);
  // Which block ID is being hovered/inspected
  const [inspected, setInspected] = useState(null);
  // Error message for wrong placement
  const [error, setError] = useState(null);
  // Compilation state: null | 'compiling' | 'done'
  const [compileState, setCompileState] = useState(null);
  // Shimmer offset for compile animation
  const [shimmer, setShimmer] = useState(0);

  const timerRef = useRef(null);
  const shimmerRef = useRef(null);

  // Clean up timers
  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      clearInterval(shimmerRef.current);
    };
  }, []);

  const availableBlocks = BLOCKS.filter(b => !placed.includes(b.id));
  const isComplete = placed.length === 3;

  const startCompile = useCallback(() => {
    setCompileState('compiling');
    setShimmer(0);
    let frame = 0;
    shimmerRef.current = setInterval(() => {
      frame++;
      setShimmer(frame);
      if (frame >= 20) {
        clearInterval(shimmerRef.current);
        setCompileState('done');
      }
    }, 80);
  }, []);

  const placeBlock = useCallback((blockId) => {
    if (compileState) return;

    const block = BLOCKS.find(b => b.id === blockId);
    const nextOrder = placed.length;

    // Check if this is the correct next block
    if (block.order !== nextOrder) {
      // Generate a helpful error
      let hint;
      if (nextOrder === 0) {
        hint = WRONG_ORDER_HINTS[blockId] || 'Try a different block first.';
      } else if (nextOrder === 1 && blockId === 'funcmain') {
        hint = WRONG_ORDER_HINTS['import_after_func'] || 'Imports come before functions.';
      } else {
        hint = 'Think about the order Go reads a file: package, then imports, then functions.';
      }
      setError(hint);
      timerRef.current = setTimeout(() => setError(null), 3000);
      return;
    }

    setError(null);
    const newPlaced = [...placed, blockId];
    setPlaced(newPlaced);

    // If all 3 placed, start compile
    if (newPlaced.length === 3) {
      timerRef.current = setTimeout(startCompile, 600);
    }
  }, [placed, compileState, startCompile]);

  const reset = useCallback(() => {
    clearTimeout(timerRef.current);
    clearInterval(shimmerRef.current);
    setPlaced([]);
    setInspected(null);
    setError(null);
    setCompileState(null);
    setShimmer(0);
  }, []);

  const inspectedBlock = inspected ? BLOCKS.find(b => b.id === inspected) : null;

  // Compile shimmer gradient position
  const shimmerPct = Math.min(shimmer * 5, 100);

  return (
    <div>
      {/* Assembly Area */}
      <div style={{
        background: colors.bgInput,
        borderRadius: radii.xl,
        padding: '16px',
        marginBottom: '12px',
        border: `1px solid ${compileState === 'done' ? colors.success + '60' : colors.borderSubtle}`,
        transition: 'border-color 0.5s ease',
        minHeight: '140px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Compile shimmer overlay */}
        {compileState === 'compiling' && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(90deg, transparent ${shimmerPct - 20}%, ${color}15 ${shimmerPct - 5}%, ${color}30 ${shimmerPct}%, ${color}15 ${shimmerPct + 5}%, transparent ${shimmerPct + 20}%)`,
            pointerEvents: 'none',
            zIndex: 1,
          }} />
        )}

        <div style={{
          fontSize: '9px',
          color: colors.textGhost,
          textTransform: 'uppercase',
          letterSpacing: '1.5px',
          marginBottom: '12px',
          fontFamily: fonts.sans,
        }}>
          {isComplete ? (compileState === 'done' ? 'Compiled Successfully' : compileState === 'compiling' ? 'Compiling...' : 'All blocks placed') : 'Assembly Area'}
        </div>

        {/* Placed blocks */}
        {placed.length === 0 && !compileState && (
          <div style={{
            textAlign: 'center',
            padding: '24px 16px',
            color: colors.textGhost,
            fontSize: '12px',
            fontFamily: fonts.sans,
          }}>
            Click blocks below to assemble your first Go program
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', position: 'relative', zIndex: 2 }}>
          {placed.map((blockId, i) => {
            const block = BLOCKS.find(b => b.id === blockId);
            const isDone = compileState === 'done';
            return (
              <div
                key={blockId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '10px 14px',
                  background: isDone ? colors.success + '10' : color + '10',
                  border: `1px solid ${isDone ? colors.success + '40' : color + '30'}`,
                  borderRadius: i === 0 ? `${radii.lg} ${radii.lg} 2px 2px` : i === 2 ? `2px 2px ${radii.lg} ${radii.lg}` : '2px',
                  fontFamily: fonts.mono,
                  fontSize: '12px',
                  color: isDone ? colors.success : color,
                  transform: 'translateY(0)',
                  animation: 'none',
                  transition: 'all 0.4s ease',
                }}
              >
                {/* Connector notch visual */}
                <span style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  background: isDone ? colors.success + '25' : color + '20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  flexShrink: 0,
                }}>
                  {isDone ? '\u2713' : (i + 1)}
                </span>
                <span>{block.code}</span>
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '9px',
                  color: isDone ? colors.success + '80' : colors.textDim,
                  fontFamily: fonts.sans,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  {block.title}
                </span>
              </div>
            );
          })}

          {/* Placeholder slots for remaining blocks */}
          {!compileState && Array.from({ length: 3 - placed.length }).map((_, i) => (
            <div key={`slot-${i}`} style={{
              padding: '10px 14px',
              border: `1px dashed ${colors.borderSubtle}`,
              borderRadius: (placed.length + i) === 0 ? `${radii.lg} ${radii.lg} 2px 2px` : (placed.length + i) === 2 ? `2px 2px ${radii.lg} ${radii.lg}` : '2px',
              color: colors.textGhost,
              fontSize: '11px',
              fontFamily: fonts.sans,
              textAlign: 'center',
              minHeight: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {placed.length + i === 0 ? 'Block 1: What comes first?' : placed.length + i === 1 ? 'Block 2: What comes next?' : 'Block 3: What starts execution?'}
            </div>
          ))}
        </div>
      </div>

      {/* Output Terminal (appears after compile) */}
      {compileState === 'done' && (
        <div style={{
          background: '#050508',
          borderRadius: radii.lg,
          padding: '12px 14px',
          marginBottom: '12px',
          fontFamily: fonts.mono,
          fontSize: '12px',
          border: `1px solid ${colors.success}40`,
          transition: 'all 0.5s ease',
        }}>
          <div style={{
            fontSize: '9px',
            color: colors.textGhost,
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '6px',
          }}>
            stdout
          </div>
          <div style={{ color: colors.success }}>
            {'$ hello world'}
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div style={{
          background: colors.error + '10',
          border: `1px solid ${colors.error}40`,
          borderRadius: radii.lg,
          padding: '10px 14px',
          marginBottom: '12px',
          fontSize: '11px',
          color: colors.error,
          fontFamily: fonts.sans,
          lineHeight: '1.5',
          transition: 'all 0.3s ease',
        }}>
          {error}
        </div>
      )}

      {/* Available Blocks (clickable) */}
      {!isComplete && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{
            fontSize: '9px',
            color: colors.textGhost,
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            marginBottom: '8px',
            fontFamily: fonts.sans,
          }}>
            Available Blocks
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {availableBlocks.map(block => {
              const isHovered = inspected === block.id;
              return (
                <button
                  key={block.id}
                  onClick={() => placeBlock(block.id)}
                  onMouseEnter={() => setInspected(block.id)}
                  onMouseLeave={() => setInspected(null)}
                  style={{
                    flex: '1 1 0',
                    minWidth: '100px',
                    padding: '12px 10px',
                    borderRadius: radii.lg,
                    border: `1px solid ${isHovered ? color : colors.borderSubtle}`,
                    background: isHovered ? color + '12' : colors.bgInput,
                    color: isHovered ? color : colors.textSecondary,
                    fontSize: '12px',
                    fontFamily: fonts.mono,
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    textAlign: 'center',
                    position: 'relative',
                  }}
                >
                  <div style={{
                    fontSize: '16px',
                    marginBottom: '6px',
                  }}>
                    {block.icon}
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 500 }}>
                    {block.code}
                  </div>
                  <div style={{
                    fontSize: '9px',
                    color: isHovered ? color + 'aa' : colors.textDim,
                    fontFamily: fonts.sans,
                    marginTop: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    transition: 'color 0.25s',
                  }}>
                    {block.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tooltip / Inspection Panel */}
      {inspectedBlock && !isComplete && (
        <div style={{
          background: '#0a0a15',
          borderRadius: radii.lg,
          padding: '12px 14px',
          marginBottom: '12px',
          border: `1px solid ${color}30`,
          transition: 'all 0.3s ease',
        }}>
          <div style={{
            fontSize: '11px',
            color,
            fontWeight: 600,
            marginBottom: '4px',
            fontFamily: fonts.sans,
          }}>
            {inspectedBlock.title}: {inspectedBlock.code}
          </div>
          <div style={{
            fontSize: '11px',
            color: '#ccc',
            lineHeight: '1.5',
            fontFamily: fonts.sans,
          }}>
            {inspectedBlock.desc}
          </div>
        </div>
      )}

      {/* Reset button */}
      <div style={{ display: 'flex', gap: '6px' }}>
        {compileState === 'done' && (
          <button
            onClick={reset}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: radii.lg,
              border: `1px solid ${color}`,
              background: color + '20',
              color,
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: fonts.sans,
              transition: 'all 0.2s',
            }}
          >
            Try Again
          </button>
        )}
        {placed.length > 0 && !compileState && (
          <button
            onClick={reset}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: radii.lg,
              border: `1px solid ${colors.borderSubtle}`,
              background: colors.bgInput,
              color: colors.textMuted,
              fontSize: '12px',
              cursor: 'pointer',
              fontFamily: fonts.sans,
              transition: 'all 0.2s',
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Insight note */}
      <div style={{
        marginTop: '12px',
        fontSize: '11px',
        color: colors.textMuted,
        lineHeight: '1.5',
        fontFamily: fonts.sans,
      }}>
        {compileState === 'done'
          ? `Every Go executable needs exactly these three building blocks, in this order. The compiler reads top-to-bottom: identity (package), tools (imports), then behavior (functions).`
          : `Hover over a block to learn what it does, then click to place it. Order matters -- Go reads files from top to bottom.`
        }
      </div>
    </div>
  );
}
