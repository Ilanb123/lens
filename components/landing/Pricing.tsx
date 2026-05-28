'use client';

import { CSSProperties } from 'react';
import { Reveal } from './Reveal';

interface PricingProps {
  onWaitlist: () => void;
}

const tiers = [
  {
    name: 'Watch',
    price: '$0',
    per: 'forever',
    desc: 'For checking in on your book.',
    feats: ['3 analyses per day', 'Risk score & concentration', 'Sector exposure', 'No account needed'],
    cta: 'Start free',
    hot: false,
  },
  {
    name: 'Trader',
    price: '$12',
    per: '/ month',
    desc: 'For people actively managing positions.',
    feats: ['Unlimited analyses', 'Correlation & real downside', 'Broker CSV import', 'Daily drift alerts', 'Save & track portfolios'],
    cta: 'Join waitlist',
    hot: true,
  },
  {
    name: 'Desk',
    price: '$29',
    per: '/ month',
    desc: 'For traders who live in the market.',
    feats: ['Everything in Trader', 'Real-time position monitoring', 'Custom risk alerts', 'Scenario stress tests', 'Priority support'],
    cta: 'Join waitlist',
    hot: false,
  },
];

export function Pricing({ onWaitlist }: PricingProps) {
  return (
    <section id="pricing" style={{ position: 'relative', zIndex: 1, maxWidth: 'var(--maxw)', margin: '0 auto', padding: '110px 28px 40px' }}>
      <Reveal>
        <div style={sec.kicker}>PRICING</div>
        <h2 style={sec.h2}>Early-access pricing.<br />Locked in for waitlist members.</h2>
      </Reveal>
      <div style={pr.grid}>
        {tiers.map((t, i) => (
          <Reveal key={t.name} delay={i * 90} style={{ display: 'flex' }}>
            <div style={{ ...pr.card, ...(t.hot ? pr.cardHot : {}) }}>
              {t.hot && <div style={pr.badge}>MOST POPULAR</div>}
              <div style={pr.tierName}>{t.name}</div>
              <div style={pr.priceRow}>
                <span style={pr.price}>{t.price}</span>
                <span style={pr.per}>{t.per}</span>
              </div>
              <div style={pr.tierDesc}>{t.desc}</div>
              <button
                style={{ ...pr.tierCta, ...(t.hot ? pr.tierCtaHot : {}) }}
                onClick={onWaitlist}
              >
                {t.cta}
              </button>
              <div style={pr.feats}>
                {t.feats.map(f => (
                  <div key={f} style={pr.feat}>
                    <span style={{ ...pr.check, color: t.hot ? 'var(--bone)' : 'var(--muted)' }}>↳</span>
                    {f}
                  </div>
                ))}
              </div>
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

const pr: Record<string, CSSProperties> = {
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18, marginTop: 46, alignItems: 'stretch' },
  card: {
    position: 'relative',
    background: 'var(--bg-1)',
    border: '1px solid var(--line)',
    borderRadius: 16,
    padding: '30px 28px',
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  cardHot: {
    background: 'var(--bg-2)',
    border: '1px solid var(--line-2)',
    boxShadow: '0 30px 80px -40px rgba(232,226,212,0.2)',
  },
  badge: {
    position: 'absolute',
    top: -1,
    right: 24,
    background: 'var(--bone)',
    color: '#000',
    fontFamily: 'var(--mono)',
    fontSize: 10,
    letterSpacing: '0.1em',
    fontWeight: 600,
    padding: '5px 11px',
    borderRadius: '0 0 8px 8px',
  },
  tierName: { fontFamily: 'var(--serif)', fontSize: 24, fontWeight: 500, marginBottom: 14 },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 7 },
  price: { fontFamily: 'var(--serif)', fontSize: 46, fontWeight: 500, letterSpacing: '-0.02em' },
  per: { fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--muted)' },
  tierDesc: { fontSize: 14, color: 'var(--muted)', margin: '12px 0 22px', lineHeight: 1.5, minHeight: 42 },
  tierCta: {
    width: '100%',
    padding: '13px',
    borderRadius: 10,
    fontWeight: 600,
    fontSize: 14.5,
    background: 'transparent',
    border: '1px solid var(--line-2)',
    color: 'var(--text)',
    transition: 'all .2s',
  },
  tierCtaHot: { background: 'var(--bone)', color: '#000', border: '1px solid var(--bone)' },
  feats: { display: 'flex', flexDirection: 'column', gap: 13, marginTop: 26 },
  feat: { display: 'flex', gap: 11, fontSize: 14, color: 'var(--muted)', alignItems: 'flex-start' },
  check: { fontFamily: 'var(--mono)', fontSize: 13, flexShrink: 0, marginTop: 1 },
};
