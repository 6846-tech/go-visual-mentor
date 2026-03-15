/**
 * WorkerPoolViz — Animated worker pool with jobs queue and results.
 */
import { useState, useRef, useEffect } from 'react';
import { colors } from '../../../../styles/tokens';

export default function WorkerPoolViz({ color }) {
  const [jobs, setJobs] = useState([1,2,3,4,5]);
  const [workers, setWorkers] = useState([{id:1,job:null},{id:2,job:null},{id:3,job:null}]);
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef(null);

  const run = () => {
    setJobs([1,2,3,4,5]); setWorkers([{id:1,job:null},{id:2,job:null},{id:3,job:null}]); setResults([]);
    setRunning(true);
    const timeline = [
      { jobs:[4,5], workers:[{id:1,job:1},{id:2,job:2},{id:3,job:3}], results:[] },
      { jobs:[5], workers:[{id:1,job:4},{id:2,job:2},{id:3,job:3}], results:[2] },
      { jobs:[], workers:[{id:1,job:4},{id:2,job:5},{id:3,job:null}], results:[2,6] },
      { jobs:[], workers:[{id:1,job:null},{id:2,job:5},{id:3,job:null}], results:[2,6,8] },
      { jobs:[], workers:[{id:1,job:null},{id:2,job:null},{id:3,job:null}], results:[2,4,6,8,10] },
    ];
    let s = 0;
    timerRef.current = setInterval(() => {
      if (s >= timeline.length) { clearInterval(timerRef.current); setRunning(false); return; }
      const t = timeline[s]; setJobs(t.jobs); setWorkers(t.workers); setResults(t.results); s++;
    }, 1000);
  };
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <div style={{ display: 'flex', gap: '16px', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '10px', color: '#F6A623', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Jobs Queue</div>
          <div style={{ display: 'flex', gap: '4px', minHeight: 36, flexWrap: 'wrap' }}>
            {jobs.map(j => (
              <div key={j} style={{ width: 32, height: 32, borderRadius: '6px', background: '#F6A62320', border: '1px solid #F6A623', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontSize: '12px', color: '#F6A623' }}>{j}</div>
            ))}
            {jobs.length === 0 && <div style={{ color: colors.textGhost, fontSize: '11px' }}>empty</div>}
          </div>
        </div>
        <div style={{ flex: 1, textAlign: 'right' }}>
          <div style={{ fontSize: '10px', color: '#5DC9A3', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>Results</div>
          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end', minHeight: 36, flexWrap: 'wrap' }}>
            {results.map((r, i) => (
              <div key={i} style={{ width: 32, height: 32, borderRadius: '6px', background: '#5DC9A320', border: '1px solid #5DC9A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontSize: '12px', color: '#5DC9A3' }}>{r}</div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {workers.map(w => (
          <div key={w.id} style={{
            flex: 1, borderRadius: '10px', padding: '12px', textAlign: 'center',
            border: `2px solid ${w.job ? '#9B59B6' : colors.borderSubtle}`,
            background: w.job ? '#9B59B620' : colors.bgInput, transition: 'all 0.4s',
          }}>
            <div style={{ fontSize: '10px', color: w.job ? '#9B59B6' : colors.textDim, marginBottom: '4px' }}>Worker {w.id}</div>
            <div style={{ fontSize: '20px' }}>{w.job ? '\u2699\uFE0F' : '\uD83D\uDE34'}</div>
            {w.job && <div style={{ fontFamily: 'monospace', fontSize: '11px', color: '#9B59B6', marginTop: '4px' }}>job {w.job} {'\u2192'} {w.job * 2}</div>}
          </div>
        ))}
      </div>
      <button onClick={run} disabled={running} style={{
        width: '100%', background: running ? colors.borderSubtle : color + '20',
        border: `1px solid ${color}`, borderRadius: '8px', padding: '10px',
        color: running ? colors.textDim : color, fontSize: '13px',
        cursor: running ? 'default' : 'pointer', fontFamily: 'inherit',
      }}>
        {running ? '\u2699\uFE0F Processing...' : '\u25B6 Run Worker Pool'}
      </button>
    </div>
  );
}
