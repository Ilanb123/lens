'use client';

import { CSSProperties } from 'react';
import { Reveal } from './Reveal';

export function Walkthrough() {
  const items = [
    {
      n: '01',
      t: 'Hidden concentration',
      b: 'Five green tickers can still be one bet. Lens collapses your book into effective positions and flags when a single name quietly owns your returns.',
      viz: (
        <div style={wt.vizBars}>
          {[0.78, 0.34, 0.22, 0.14].map((w, i) => (
            <div key={i} style={wt.vizBarRow}>
              <div style={{
                height: 8,
                borderRadius: 3,
                width: `${w * 100}%`,
                background: i === 0 ? 'var(--red)' : 'var(--bone-dim)',
                opacity: i === 0 ? 1 : 0.5,
              }} />
            </div>
          ))}
        </div>
      ),
    },
    {
      n: '02',
      t: 'Correlation you can\'t see',
      b: 'NVDA, AMD and your S&P fund all rise together — and fall together. Lens maps how tightly your holdings move so you know your real diversification.',
      viz: (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4 }}>
          {Array.from({ length: 16 }).map((_, i) => {
            const r = i % 4, c = Math.floor(i / 4);
            const vals: number[] = [0.86, 0.82, 0.74, 0.3];
            const diff = Math.abs(r - c);
            const v = r === c ? 0 : (diff >= 1 && diff <= 4 ? vals[diff - 1] : 0.4);
            return (
              <div key={i} style={{
                aspectRatio: '1',
                borderRadius: 3,
                background: r === c
                  ? 'rgba(232,226,212,0.05)'
                  : v >= 0.75
                    ? `rgba(224,99,94,${0.3 + v * 0.4})`
                    : `rgba(232,226,212,${0.08 + v * 0.2})`,
              }} />
            );
          })}
        </div>
      ),
    },
    {
      n: '03',
      t: 'Your real downside',
      b: '"What happens if the market drops 10%?" Lens stress-tests your exact book and gives you a number — before the market gives you one.',
      viz: (
        <div style={wt.ddWrap}>
          <span style={wt.ddNum}>−13.8%</span>
          <span style={wt.ddLabel}>est. drawdown · −10% market</span>
        </div>
      ),
    },
  ];

  return (
    <section id="how" style={{ position: 'relative', zIndex: 1, maxWidth: 'var(--maxw)', margin: '0 auto', padding: '120px 28px 30px' }}>
      <Reveal>
        <div style={sec.kicker}>WHAT LENS SEES</div>
        <h2 style={sec.h2}>Three risks your brokerage<br />dashboard will never show you.</h2>
      </Reveal>
      <div style={wt.grid}>
        {items.map((it, i) => (
          <Reveal key={it.n} delay={i * 110}>
            <div style={wt.card}>
              <div style={wt.cardN}>{it.n}</div>
              <div style={wt.viz}>{it.viz}</div>
              <h3 style={wt.cardT}>{it.t}</h3>
              <p style={wt.cardB}>{it.b}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const sec: Record<string, CSSProperties> = {
  kicker: { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '0.16em', color: 'var(--muted)', marginBottom: 18, fontWeight: 500 },
  h2: { fontFamily: 'var(--serif)', fontSize: 'clamp(30px,4vw,46px)', fontWeight: 500, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 8 },
};

const wt: Record<string, CSSProperties> = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, marginTop: 46 },
  card: { background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '26px 26px 30px', height: '100%' },
  cardN: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted-2)', letterSpacing: '0.1em' },
  viz: { margin: '20px 0 22px', height: 72, display: 'flex', flexDirection: 'column', justifyContent: 'center' },
  vizBars: { display: 'flex', flexDirection: 'column', gap: 9 },
  vizBarRow: { width: '100%' },
  ddWrap: { display: 'flex', flexDirection: 'column', gap: 6 },
  ddNum: { fontFamily: 'var(--serif)', fontSize: 40, color: 'var(--red)', fontWeight: 500, letterSpacing: '-0.01em' },
  ddLabel: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)', letterSpacing: '0.04em' },
  cardT: { fontFamily: 'var(--serif)', fontSize: 23, fontWeight: 500, marginBottom: 10, letterSpacing: '-0.01em' },
  cardB: { fontSize: 14.5, lineHeight: 1.6, color: 'var(--muted)' },
};
