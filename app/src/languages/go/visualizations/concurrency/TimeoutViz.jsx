/**
 * TimeoutViz — Animated race between channel response and timeout timer.
 * Analogy: Kitchen timer while waiting for delivery — whichever completes first wins.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const TICK_MS = 50;
const BAR_MAX = 200;

export default function TimeoutViz({ color }) {
  const [scenario, setScenario] = useState('fast'); // 'fast' or 'slow'
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ response: 0, timeout: 0 });
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  // fast: response 1s, timeout 2s -> response wins
  // slow: response 2s, timeout 1s -> timeout wins
  const configs = {
    fast: { responseTime: 1.0, timeoutTime: 2.0, label: 'Fast response (1s response, 2s timeout)' },
    slow: { responseTime: 2.0, timeoutTime: 1.0, label: 'Slow response (2s response, 1s timeout)' },
  };

  const cfg = configs[scenario];
  const totalDuration = Math.max(cfg.responseTime, cfg.timeoutTime);

  const reset = useCallback(() => {
    clearInterval(timerRef.current);
    setRunning(false);
    setProgress({ response: 0, timeout: 0 });
    setResult(null);
  }, []);

  const run = () => {
    reset();
    setRunning(true);
    const startTime = Date.now();
    const c = configs[scenario];

    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const rProg = Math.min(elapsed / c.responseTime, 1);
      const tProg = Math.min(elapsed / c.timeoutTime, 1);

      setProgress({ response: rProg, timeout: tProg });

      if (rProg >= 1 && tProg < 1) {
        clearInterval(timerRef.current);
        setRunning(false);
        setResult('response');
      } else if (tProg >= 1 && rProg < 1) {
        clearInterval(timerRef.current);
        setRunning(false);
        setResult('timeout');
      } else if (rProg >= 1 && tProg >= 1) {
        clearInterval(timerRef.current);
        setRunning(false);
        setResult(c.responseTime <= c.timeoutTime ? 'response' : 'timeout');
      }
    }, TICK_MS);
  };

  useEffect(() => () => clearInterval(timerRef.current), []);

  const switchScenario = (s) => {
    reset();
    setScenario(s);
  };

  const barStyle = (prog, isWinner, barColor) => ({
    height: '28px',
    borderRadius: radii.md,
    background: isWinner === true ? barColor + '30' : isWinner === false ? '#33333350' : barColor + '20',
    border: `1px solid ${isWinner === true ? barColor : isWinner === false ? '#444' : barColor + '60'}`,
    position: 'relative',
    overflow: 'hidden',
    transition: 'border-color 0.3s',
  });

  const fillStyle = (prog, barColor, isWinner) => ({
    position: 'absolute', top: 0, left: 0, height: '100%',
    width: `${Math.min(prog * 100, 100)}%`,
    background: isWinner === false ? '#555' : barColor,
    borderRadius: radii.md,
    transition: running ? 'none' : 'width 0.2s',
    opacity: isWinner === false ? 0.4 : 0.7,
  });

  const responseWon = result === 'response';
  const timeoutWon = result === 'timeout';

  return (
    <div>
      {/* Scenario toggle */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '14px' }}>
        {['fast', 'slow'].map(s => (
          <button key={s} onClick={() => switchScenario(s)} style={{
            flex: 1, padding: '8px 12px', borderRadius: radii.lg,
            border: `1px solid ${scenario === s ? color : colors.borderSubtle}`,
            background: scenario === s ? color + '20' : colors.bgInput,
            color: scenario === s ? color : colors.textMuted,
            fontSize: '11px', cursor: 'pointer', fontFamily: fonts.mono,
          }}>
            {s === 'fast' ? 'Fast response (1s)' : 'Slow response (2s)'}
          </button>
        ))}
      </div>

      {/* Racing bars */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
        {/* Response bar */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', marginBottom: '4px',
            fontFamily: fonts.mono, fontSize: '11px',
          }}>
            <span style={{ color: responseWon ? colors.success : timeoutWon ? colors.textGhost : '#3498DB' }}>
              {"case res := <-c1"}
            </span>
            <span style={{ color: colors.textMuted }}>{cfg.responseTime}s</span>
          </div>
          <div style={barStyle(progress.response, result ? responseWon : null, '#3498DB')}>
            <div style={fillStyle(progress.response, '#3498DB', result ? responseWon : null)} />
            {responseWon && (
              <div style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                fontFamily: fonts.mono, fontSize: '10px', color: colors.success, fontWeight: 600,
              }}>
                {"res = \"result 1\""}
              </div>
            )}
          </div>
        </div>

        {/* Timeout bar */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between', marginBottom: '4px',
            fontFamily: fonts.mono, fontSize: '11px',
          }}>
            <span style={{ color: timeoutWon ? colors.error : responseWon ? colors.textGhost : '#F6A623' }}>
              {"case <-time.After(...)"}
            </span>
            <span style={{ color: colors.textMuted }}>{cfg.timeoutTime}s</span>
          </div>
          <div style={barStyle(progress.timeout, result ? timeoutWon : null, '#F6A623')}>
            <div style={fillStyle(progress.timeout, '#F6A623', result ? timeoutWon : null)} />
            {timeoutWon && (
              <div style={{
                position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                fontFamily: fonts.mono, fontSize: '10px', color: colors.error, fontWeight: 600,
              }}>
                {"timeout!"}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Select block visualization */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 14px',
        marginBottom: '10px', fontFamily: fonts.mono, fontSize: '11px',
        border: `1px solid ${colors.borderPrimary}`,
        lineHeight: '1.8',
      }}>
        <div style={{ color: '#888' }}>{"select {"}</div>
        <div style={{
          color: result === 'response' ? colors.success : result === 'timeout' ? colors.textGhost : '#3498DB',
          paddingLeft: '16px', transition: 'color 0.3s',
        }}>
          {"case res := <-c1:"}
          {result === 'response' && <span style={{ color: colors.success }}>{" // SELECTED"}</span>}
        </div>
        <div style={{
          color: result === 'timeout' ? colors.error : result === 'response' ? colors.textGhost : '#F6A623',
          paddingLeft: '16px', transition: 'color 0.3s',
        }}>
          {`case <-time.After(${cfg.timeoutTime}s):`}
          {result === 'timeout' && <span style={{ color: colors.error }}>{" // SELECTED"}</span>}
        </div>
        <div style={{ color: '#888' }}>{"}"}</div>
      </div>

      {/* Result banner */}
      {result && (
        <div style={{
          background: (result === 'response' ? colors.success : colors.error) + '15',
          border: `1px solid ${(result === 'response' ? colors.success : colors.error)}40`,
          borderRadius: radii.lg, padding: '8px 12px', marginBottom: '10px',
          fontSize: '12px', color: result === 'response' ? colors.success : colors.error,
          fontFamily: fonts.mono,
        }}>
          {result === 'response'
            ? 'Channel responded in time! select picked case res := <-c1'
            : 'Timeout fired first! select picked case <-time.After(...)'}
        </div>
      )}

      {/* Controls */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={run} disabled={running} style={{
          flex: 1, padding: '10px', borderRadius: radii.lg,
          border: `1px solid ${color}`,
          background: running ? colors.borderSubtle : color + '20',
          color: running ? colors.textDim : color,
          fontSize: '12px', cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
        }}>
          {running ? 'Racing...' : '\u25B6 Run Race'}
        </button>
        <button onClick={reset} style={{
          padding: '10px 16px', borderRadius: radii.lg,
          border: `1px solid ${colors.borderSubtle}`,
          background: colors.bgInput,
          color: colors.textMuted,
          fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
        }}>
          Reset
        </button>
      </div>

      {/* Insight */}
      <div style={{
        marginTop: '14px', padding: '10px 12px', borderRadius: radii.lg,
        background: color + '08', border: `1px solid ${color}25`,
        fontSize: '12px', color: colors.textMuted,
      }}>
        {"Timeouts prevent goroutines from blocking forever. By using select with time.After(), whichever case is ready first wins — the channel response or the deadline. This is the standard Go pattern for adding timeouts to any channel operation."}
      </div>
    </div>
  );
}
