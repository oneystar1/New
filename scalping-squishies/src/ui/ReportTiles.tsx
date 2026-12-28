import type { WeeklyReport } from '../engine/sim';
import { formatCash, formatNumber } from '../engine/math';

/** The six report tiles with week-over-week arrows when last week has data, plus the day dots. */
export function ReportTiles({ r, notation }: { r: WeeklyReport; notation: 'short' | 'scientific' }) {
  const delta = (key: keyof NonNullable<WeeklyReport['prev']>) => {
    if (!r.prev) return null;
    const cur = r[key], was = r.prev[key];
    if (cur === was) return <i className="delta flat" title={`Same as last week`}>=</i>;
    const up = cur > was;
    const label = key === 'bestHaul' ? formatCash(was, notation) : formatNumber(was);
    return <i className={`delta ${up ? 'up' : 'down'}`} title={`Last week: ${label}`}>{up ? '▲' : '▼'}</i>;
  };
  return (
    <>
      <div className="report-grid">
        <div><b>{formatNumber(r.restocks)}{delta('restocks')}</b><span>restocks</span></div>
        <div><b>{formatNumber(r.grabbed)}{delta('grabbed')}</b><span>units</span></div>
        <div><b>{formatNumber(r.flips)}{delta('flips')}</b><span>flips</span></div>
        <div><b>{formatCash(r.bestHaul, notation)}{delta('bestHaul')}</b><span>best haul</span></div>
        <div><b>{formatNumber(r.pulls)}{delta('pulls')}</b><span>pulls</span></div>
        <div><b>💠 {formatNumber(r.clout)}{delta('clout')}</b><span>Clout earned</span></div>
      </div>
      <div className="daydots" aria-label={`${r.activeDays} of 7 days active`}>
        {r.activeDots.map((on, i) => <span key={i} className={on ? 'on' : ''}>{r.dayLetters[i]}</span>)}
      </div>
      {(r.luckyPulls > 0 || (r.prev?.luckyPulls ?? 0) > 0) && <div className="small center" style={{ marginTop: 8, color: 'var(--mint)' }}>🍀 {formatNumber(r.luckyPulls)} of {formatNumber(r.pulls)} pulls landed in Lucky Hour.{delta('luckyPulls')}</div>}
      {r.best && <div className="small center" style={{ marginTop: 8, color: 'var(--gold)', fontWeight: 700 }}>🏆 {r.best}</div>}
      {r.prev && <div className="small center" style={{ marginTop: 6, color: 'var(--muted)' }}>Arrows compare with the week before.</div>}
    </>
  );
}
