'use client';

import React, { useState, useEffect, CSSProperties } from 'react';
import { AnalysisResult as AnalysisResultType, generateVerdict } from '@/lib/risk-engine';

function useCountUp(target: number, run: boolean, dur = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) { setV(0); return; }
    let raf: number;
    let start: number | null = null;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setV(target * e);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const safety = setTimeout(() => setV(target), dur + 250);
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); };
  }, [target, run, dur]);
  return v;
}

const SEV: Record<string, string> = { high: 'var(--red)', med: 'var(--amber)', low: 'var(--green)' };

const SECTOR_COLORS = [
  'var(--bone)', '#b9b09c', '#8f897a', '#6b6659', '#4d493f', '#34312b',
];

function Verdict({ r, run }: { r: AnalysisResultType; run: boolean }) {
  const dd = useCountUp(r.drawdown, run, 1100);
  const beta = useCountUp(r.beta, run, 900);
  const volv = useCountUp(r.vol, run, 950);
  const v = generateVerdict(r);

  return (
    <div style={ss.scoreWrap}>
      <div style={ss.scoreHead}>
        <span style={ss.label}>THE VERDICT</span>
        <span style={{ ...ss.bandPill, color: r.bandColor, borderColor: r.bandColor }}>
          {r.band} risk
        </span>
      </div>
      <p style={{
        ...ss.verdictHead,
        opacity: run ? 1 : 0,
        transform: run ? 'none' : 'translateY(8px)',
        transition: 'opacity .6s .1s, transform .6s .1s',
      }}>
        {v.headline}
      </p>
      <p style={{ ...ss.verdictBody, opacity: run ? 1 : 0, transition: 'opacity .6s .35s' }}>
        {v.body}
      </p>
      <p style={{ ...ss.verdictBottom, opacity: run ? 1 : 0, transition: 'opacity .6s .55s' }}>
        <span style={{ color: r.bandColor }}>›</span> {v.bottom}
      </p>
      <div style={ss.verdictStats}>
        <div style={ss.miniStat}>
          <span style={ss.miniLabel}>Beta</span>
          <span style={ss.miniVal}>{beta.toFixed(2)}×</span>
        </div>
        <div style={ss.miniStat}>
          <span style={ss.miniLabel}>Volatility</span>
          <span style={ss.miniVal}>{Math.round(volv)}%</span>
        </div>
        <div style={ss.miniStat}>
          <span style={ss.miniLabel}>If market −10%</span>
          <span style={{ ...ss.miniVal, color: 'var(--red)' }}>−{dd.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

function Concentration({ r, run }: { r: AnalysisResultType; run: boolean }) {
  const top = r.items.slice(0, 6);
  const max = top[0].w;
  return (
    <div style={ss.card}>
      <div style={ss.cardHead}>
        <span style={ss.label}>CONCENTRATION</span>
        <span style={ss.cardMeta}>{r.nPositions} positions · {r.effN} effective</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11, marginTop: 14 }}>
        {top.map((p, i) => {
          const isFund = p.meta.sector.indexOf('etf') === 0 || p.meta.sector === 'bonds';
          const danger = p.w >= 0.3 && !isFund;
          return (
            <div key={p.ticker} style={ss.barRow}>
              <span style={ss.ticker}>{p.ticker}</span>
              <div style={ss.barTrack}>
                <div style={{
                  height: '100%',
                  width: run ? `${(p.w / max) * 100}%` : '0%',
                  background: danger ? 'var(--red)' : i === 0 ? 'var(--bone)' : 'var(--bone-dim)',
                  borderRadius: 3,
                  transition: `width .9s cubic-bezier(.2,.7,.2,1) ${i * 90}ms`,
                  opacity: danger ? 1 : 0.55,
                }} />
              </div>
              <span style={{ ...ss.barPct, color: danger ? 'var(--red)' : 'var(--text)' }}>
                {Math.round(p.w * 100)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SectorExposure({ r, run }: { r: AnalysisResultType; run: boolean }) {
  const top = r.sectorArr.slice(0, 6);
  return (
    <div style={ss.card}>
      <div style={ss.cardHead}>
        <span style={ss.label}>SECTOR EXPOSURE</span>
        <span style={{ ...ss.cardMeta, color: r.topSector.w >= 0.5 ? 'var(--amber)' : 'var(--muted)' }}>
          {r.topSector.label} {Math.round(r.topSector.w * 100)}%
        </span>
      </div>
      <div style={ss.stack}>
        {top.map((s, i) => (
          <div key={s.key} style={{
            width: run ? `${s.w * 100}%` : '0%',
            background: SECTOR_COLORS[i % 6],
            height: '100%',
            transition: `width .9s cubic-bezier(.2,.7,.2,1) ${i * 80}ms`,
          }} title={s.label} />
        ))}
      </div>
      <div style={ss.legend}>
        {top.map((s, i) => (
          <div key={s.key} style={ss.legendItem}>
            <span style={{ width: 9, height: 9, borderRadius: 2, background: SECTOR_COLORS[i % 6], flexShrink: 0 }} />
            <span style={ss.legendLabel}>{s.label}</span>
            <span style={ss.legendPct}>{Math.round(s.w * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CorrelationMatrix({ r, run }: { r: AnalysisResultType; run: boolean }) {
  const t = r.corrTickers, m = r.corrMatrix;
  const cell = (v: number) => {
    if (v >= 0.75) return `rgba(224,99,94,${0.28 + v * 0.5})`;
    if (v >= 0.5) return `rgba(224,169,94,${0.18 + v * 0.35})`;
    if (v >= 0) return `rgba(232,226,212,${0.06 + v * 0.18})`;
    return `rgba(143,190,155,${0.2 + Math.abs(v) * 0.5})`;
  };
  return (
    <div style={ss.card}>
      <div style={ss.cardHead}>
        <span style={ss.label}>CORRELATION</span>
        <span style={{ ...ss.cardMeta, color: r.avgCorr >= 0.7 ? 'var(--amber)' : 'var(--muted)' }}>
          avg {r.avgCorr}
        </span>
      </div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: `28px repeat(${t.length}, 1fr)`,
        gap: 3,
        marginTop: 14,
      }}>
        <span />
        {t.map(x => <span key={'h' + x} style={ss.heatLabelTop}>{x}</span>)}
        {t.map((row, i) => (
          <React.Fragment key={'row' + row}>
            <span style={ss.heatLabelSide}>{row}</span>
            {t.map((_, j) => {
              const v = m[i][j];
              return (
                <div key={`${i}-${j}`} style={{
                  aspectRatio: '1',
                  borderRadius: 3,
                  background: i === j ? 'rgba(232,226,212,0.04)' : cell(v),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: run ? 1 : 0,
                  transform: run ? 'scale(1)' : 'scale(0.6)',
                  transition: `opacity .5s ${(i + j) * 40}ms, transform .5s ${(i + j) * 40}ms`,
                }}>
                  <span style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 9,
                    color: i === j ? 'var(--muted-2)' : v >= 0.75 ? '#fff' : 'var(--text)',
                    opacity: i === j ? 0.5 : 0.9,
                  }}>
                    {i === j ? '—' : v.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function Flags({ r, run }: { r: AnalysisResultType; run: boolean }) {
  return (
    <div style={ss.card}>
      <div style={ss.cardHead}>
        <span style={ss.label}>WHAT LENS FLAGGED</span>
        <span style={ss.cardMeta}>{r.flags.length} insights</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 6 }}>
        {r.flags.map((f, i) => (
          <div key={i} style={{
            ...ss.flag,
            opacity: run ? 1 : 0,
            transform: run ? 'none' : 'translateX(-10px)',
            transition: `opacity .5s ${200 + i * 110}ms, transform .5s ${200 + i * 110}ms`,
            borderTop: i === 0 ? 'none' : '1px solid var(--line)',
          }}>
            <span style={{ ...ss.dot, background: SEV[f.sev] }} />
            <div>
              <div style={ss.flagTitle}>{f.title}</div>
              <div style={ss.flagBody}>{f.body}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalysisResultView({ r, run, compact }: { r: AnalysisResultType; run: boolean; compact?: boolean }) {
  if (!r) return null;
  const gap = compact ? 12 : 16;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      <Verdict r={r} run={run} />
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', gap }}>
        <Concentration r={r} run={run} />
        <SectorExposure r={r} run={run} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : '1fr 1fr', gap }}>
        <CorrelationMatrix r={r} run={run} />
        <Flags r={r} run={run} />
      </div>
    </div>
  );
}

const ss: Record<string, CSSProperties> = {
  scoreWrap: { background: 'var(--bg-2)', border: '1px solid var(--line-2)', borderRadius: 14, padding: '22px 24px' },
  scoreHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', color: 'var(--muted)', fontWeight: 500 },
  bandPill: { fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.08em', padding: '4px 10px', border: '1px solid', borderRadius: 100, textTransform: 'uppercase', fontWeight: 600, whiteSpace: 'nowrap' },
  verdictHead: { fontFamily: 'var(--serif)', fontSize: 'clamp(24px,2.6vw,32px)', fontWeight: 500, lineHeight: 1.12, letterSpacing: '-0.01em', color: 'var(--text)', margin: '16px 0 14px' },
  verdictBody: { fontSize: 15.5, lineHeight: 1.62, color: 'var(--muted)', maxWidth: 660 },
  verdictBottom: { fontSize: 15, lineHeight: 1.55, color: 'var(--text)', maxWidth: 660, marginTop: 13, fontWeight: 500 },
  verdictStats: { display: 'flex', gap: 36, marginTop: 22, paddingTop: 20, borderTop: '1px solid var(--line)' },
  miniStat: { display: 'flex', flexDirection: 'column', gap: 4 },
  miniLabel: { fontFamily: 'var(--mono)', fontSize: 10, letterSpacing: '0.08em', color: 'var(--muted-2)', textTransform: 'uppercase' },
  miniVal: { fontFamily: 'var(--mono)', fontSize: 17, color: 'var(--text)', fontWeight: 500 },
  card: { background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 14, padding: '20px 22px' },
  cardHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardMeta: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' },
  barRow: { display: 'flex', alignItems: 'center', gap: 12 },
  ticker: { fontFamily: 'var(--mono)', fontSize: 12.5, color: 'var(--text)', width: 52, flexShrink: 0, fontWeight: 500 },
  barTrack: { flex: 1, height: 9, background: 'rgba(232,226,212,0.05)', borderRadius: 3, overflow: 'hidden' },
  barPct: { fontFamily: 'var(--mono)', fontSize: 12, width: 38, textAlign: 'right', flexShrink: 0 },
  stack: { display: 'flex', height: 14, borderRadius: 4, overflow: 'hidden', margin: '16px 0 14px', gap: 2, background: 'rgba(232,226,212,0.04)' },
  legend: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 18px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8 },
  legendLabel: { fontSize: 12.5, color: 'var(--muted)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  legendPct: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text)' },
  heatLabelTop: { fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--muted)', textAlign: 'center', alignSelf: 'end', paddingBottom: 2 },
  heatLabelSide: { fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--muted)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 4 },
  flag: { display: 'flex', gap: 12, padding: '13px 0', alignItems: 'flex-start' },
  dot: { width: 8, height: 8, borderRadius: 100, marginTop: 6, flexShrink: 0 },
  flagTitle: { fontSize: 14.5, fontWeight: 600, color: 'var(--text)', marginBottom: 3 },
  flagBody: { fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 },
};
