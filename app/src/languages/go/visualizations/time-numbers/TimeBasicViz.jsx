/**
 * TimeBasicViz — Interactive time.Now(), time.Date(), Duration, Before/After/Sub.
 *
 * Analogy: Swiss watch — moments, durations, time zones.
 * Pattern: EXPLORATORY — pick two dates, see Before/After/Sub results live.
 */

import { useState, useMemo } from 'react';
import { colors, radii, fonts } from '../../../../styles/tokens';

const MONO = fonts.mono;
const SANS = fonts.sans;

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const PRESETS = [
  { label: 'Today vs Yesterday', a: () => { const d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()]; }, b: () => { const d = new Date(); d.setDate(d.getDate() - 1); return [d.getFullYear(), d.getMonth(), d.getDate()]; } },
  { label: 'New Year 2025 vs 2026', a: () => [2025, 0, 1], b: () => [2026, 0, 1] },
  { label: 'Go Release vs Today', a: () => [2009, 10, 10], b: () => { const d = new Date(); return [d.getFullYear(), d.getMonth(), d.getDate()]; } },
  { label: 'Unix Epoch vs Y2K', a: () => [1970, 0, 1], b: () => [2000, 0, 1] },
];

function makeDate(year, monthIdx, day) {
  return new Date(year, monthIdx, day);
}

function formatDuration(ms) {
  const totalSeconds = Math.abs(ms) / 1000;
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (mins > 0) parts.push(`${mins}m`);
  parts.push(`${secs}s`);
  return parts.join(' ');
}

function goStyleDuration(ms) {
  const totalNano = Math.abs(ms) * 1e6;
  const hours = Math.floor(totalNano / 3.6e12);
  const remain = totalNano % 3.6e12;
  const mins = Math.floor(remain / 6e10);
  const secs = Math.floor((remain % 6e10) / 1e9);
  return `${hours}h${mins}m${secs}s`;
}

function yearRange() {
  const arr = [];
  for (let y = 1970; y <= 2030; y++) arr.push(y);
  return arr;
}

const YEARS = yearRange();

function Selector({ label, value, options, onChange, color: selColor }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
      <div style={{ fontSize: '8px', color: colors.textDim, fontFamily: SANS, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </div>
      <select
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{
          background: '#0a0a15', border: `1px solid ${selColor}40`,
          borderRadius: radii.md, padding: '5px 6px',
          color: selColor, fontFamily: MONO, fontSize: '11px',
          outline: 'none', cursor: 'pointer', minWidth: '60px',
        }}
      >
        {options.map((opt, i) => (
          <option key={i} value={typeof opt === 'object' ? opt.value : i !== undefined && opt.value !== undefined ? opt.value : opt}>
            {typeof opt === 'object' ? opt.label : opt}
          </option>
        ))}
      </select>
    </div>
  );
}

function DatePicker({ label, year, month, day, setYear, setMonth, setDay, accent }) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayOptions = [];
  for (let d = 1; d <= daysInMonth; d++) dayOptions.push(d);

  return (
    <div style={{
      background: colors.bgInput, borderRadius: radii.lg,
      padding: '10px', border: `1px solid ${accent}30`,
      flex: 1, minWidth: '140px',
    }}>
      <div style={{
        fontSize: '9px', color: accent, marginBottom: '8px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS, fontWeight: 600,
      }}>
        {label}
      </div>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <Selector label="Year" value={year} options={YEARS} onChange={setYear} color={accent} />
        <Selector
          label="Month"
          value={month}
          options={MONTHS.map((m, i) => ({ label: m.slice(0, 3), value: i }))}
          onChange={setMonth}
          color={accent}
        />
        <Selector label="Day" value={day} options={dayOptions} onChange={setDay} color={accent} />
      </div>
      <div style={{
        marginTop: '8px', fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
      }}>
        {makeDate(year, month, day).toDateString()}
      </div>
    </div>
  );
}

export default function TimeBasicViz({ color }) {
  const now = new Date();
  const [aYear, setAYear] = useState(now.getFullYear());
  const [aMonth, setAMonth] = useState(now.getMonth());
  const [aDay, setADay] = useState(now.getDate());

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 7);
  const [bYear, setBYear] = useState(yesterday.getFullYear());
  const [bMonth, setBMonth] = useState(yesterday.getMonth());
  const [bDay, setBDay] = useState(yesterday.getDate());

  const dateA = useMemo(() => makeDate(aYear, aMonth, aDay), [aYear, aMonth, aDay]);
  const dateB = useMemo(() => makeDate(bYear, bMonth, bDay), [bYear, bMonth, bDay]);

  const diffMs = dateA.getTime() - dateB.getTime();
  const isBefore = dateA < dateB;
  const isAfter = dateA > dateB;
  const isEqual = dateA.getTime() === dateB.getTime();

  const applyPreset = (p) => {
    const [ay, am, ad] = p.a();
    const [by, bm, bd] = p.b();
    setAYear(ay); setAMonth(am); setADay(ad);
    setBYear(by); setBMonth(bm); setBDay(bd);
  };

  return (
    <div>
      {/* Presets */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Quick presets
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
        {PRESETS.map(p => (
          <button
            key={p.label}
            onClick={() => applyPreset(p)}
            style={{
              padding: '5px 10px', borderRadius: radii.md,
              border: `1px solid ${colors.borderSubtle}`,
              background: colors.bgInput, color: colors.textMuted,
              fontFamily: SANS, fontSize: '10px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Date pickers */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
        <DatePicker label="Time A" year={aYear} month={aMonth} day={aDay}
          setYear={setAYear} setMonth={setAMonth} setDay={setADay} accent={color} />
        <DatePicker label="Time B" year={bYear} month={bMonth} day={bDay}
          setYear={setBYear} setMonth={setBMonth} setDay={setBDay} accent="#E67E22" />
      </div>

      {/* Results */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Comparison results
      </div>
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px',
      }}>
        {[
          {
            label: 'A.Before(B)',
            code: 'timeA.Before(timeB)',
            value: String(isBefore),
            vColor: isBefore ? colors.success : colors.error,
          },
          {
            label: 'A.After(B)',
            code: 'timeA.After(timeB)',
            value: String(isAfter),
            vColor: isAfter ? colors.success : colors.error,
          },
          {
            label: 'A.Equal(B)',
            code: 'timeA.Equal(timeB)',
            value: String(isEqual),
            vColor: isEqual ? colors.success : colors.error,
          },
          {
            label: 'A.Sub(B)',
            code: 'timeA.Sub(timeB)',
            value: (diffMs < 0 ? '-' : '') + goStyleDuration(diffMs),
            vColor: color,
          },
        ].map(item => (
          <div key={item.label} style={{
            padding: '8px 10px', borderRadius: radii.md,
            background: colors.bgInput, border: `1px solid ${colors.borderSubtle}`,
          }}>
            <div style={{
              fontSize: '9px', color: colors.textDim, fontFamily: SANS,
              textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px',
            }}>
              {item.label}
            </div>
            <div style={{ fontFamily: MONO, fontSize: '12px', color: item.vColor, fontWeight: 600 }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Duration breakdown */}
      <div style={{
        fontSize: '9px', color: colors.textMuted, marginBottom: '6px',
        textTransform: 'uppercase', letterSpacing: '1px', fontFamily: SANS,
      }}>
        Duration breakdown
      </div>
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '12px', marginBottom: '14px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <div style={{ color: colors.textSecondary, marginBottom: '4px' }}>
          <span style={{ color: colors.textDim }}>Human: </span>
          <span style={{ color }}>{formatDuration(diffMs)}</span>
          {diffMs < 0 && <span style={{ color: colors.textDim }}> (A is before B)</span>}
        </div>
        <div style={{ color: colors.textSecondary, marginBottom: '4px' }}>
          <span style={{ color: colors.textDim }}>Go:    </span>
          <span style={{ color }}>{(diffMs < 0 ? '-' : '') + goStyleDuration(diffMs)}</span>
        </div>
        <div style={{ color: colors.textSecondary }}>
          <span style={{ color: colors.textDim }}>Total: </span>
          <span style={{ color }}>{Math.abs(Math.floor(diffMs / 1000)).toLocaleString()}s</span>
          <span style={{ color: colors.textDim }}> ({Math.abs(Math.floor(diffMs / 86400000))} days)</span>
        </div>
      </div>

      {/* Go code */}
      <div style={{
        background: '#0a0a15', borderRadius: radii.lg, padding: '10px 12px',
        fontFamily: MONO, fontSize: '11px', color: colors.textSecondary,
        whiteSpace: 'pre-wrap', lineHeight: '1.6', marginBottom: '12px',
        border: `1px solid ${colors.borderSubtle}`,
      }}>
        <span style={{ color: colors.textDim }}>// Go equivalent</span>{'\n'}
        {`a := time.Date(${aYear}, ${aMonth + 1}, ${aDay}, 0, 0, 0, 0, time.UTC)\n`}
        {`b := time.Date(${bYear}, ${bMonth + 1}, ${bDay}, 0, 0, 0, 0, time.UTC)\n`}
        {`a.Before(b)`}{'  '}<span style={{ color: colors.textDim }}>// {String(isBefore)}</span>{'\n'}
        {`a.Sub(b)`}{'     '}<span style={{ color: colors.textDim }}>// {(diffMs < 0 ? '-' : '') + goStyleDuration(diffMs)}</span>
      </div>

      {/* Insight */}
      <div style={{
        fontSize: '11px', color: colors.textMuted, background: colors.bgInput,
        borderRadius: radii.lg, padding: '10px', lineHeight: '1.5',
      }}>
        {'\uD83D\uDCA1'} Go's <span style={{ color }}>time.Time</span> is an instant with nanosecond precision.
        Use <span style={{ color }}>time.Sub()</span> to get a <span style={{ color }}>Duration</span> between
        two times, and <span style={{ color }}>Before()/After()</span> for comparisons.
        Never compare times with == ; use <span style={{ color }}>Equal()</span> because it ignores
        monotonic clock readings.
      </div>
    </div>
  );
}
