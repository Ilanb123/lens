'use client';

import { useState, CSSProperties } from 'react';
import { Reveal } from './Reveal';

const qs = [
  {
    q: 'Is my portfolio data stored anywhere?',
    a: 'No. Lens analyzes your positions in the moment and keeps nothing. Nothing is written to a database, nothing is tied to your identity. Close the tab and it\'s gone.',
  },
  {
    q: 'What can I paste in?',
    a: 'Almost anything. "120 NVDA at $880", a copy-paste from your broker, percentages, or a rough list. Lens parses messy input and asks if something\'s unclear.',
  },
  {
    q: 'How accurate is the analysis?',
    a: 'Lens uses published betas, historical volatility, and sector correlations to model your exposure. It\'s built to surface the shape of your risk — not to predict prices. Treat it as a sharp second opinion.',
  },
  {
    q: 'Does it connect to my brokerage?',
    a: 'On the Trader and Desk plans you can import a broker CSV or sync positions. The free tier is paste-only, so you can try it without connecting anything.',
  },
  {
    q: 'Is this financial advice?',
    a: 'No. Lens is an educational risk tool. It tells you where your exposure is concentrated and how your holdings move together — what you do with that is your call.',
  },
  {
    q: 'When does Lens launch?',
    a: 'We\'re rolling out to the waitlist in batches now. Join and you\'ll get early access plus locked-in launch pricing.',
  },
];

export function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section id="faq" style={{ position: 'relative', zIndex: 1, maxWidth: 820, margin: '0 auto', padding: '110px 28px 40px' }}>
      <Reveal>
        <div style={sec.kicker}>FAQ</div>
        <h2 style={sec.h2}>Questions, answered.</h2>
      </Reveal>
      <Reveal delay={80}>
        <div style={fq.list}>
          {qs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i} style={fq.item}>
                <button style={fq.q} onClick={() => setOpen(isOpen ? -1 : i)}>
                  <span style={{ color: isOpen ? 'var(--text)' : 'var(--muted)', transition: 'color .2s' }}>
                    {item.q}
                  </span>
                  <span style={{
                    ...fq.plus,
                    transform: isOpen ? 'rotate(45deg)' : 'none',
                    color: isOpen ? 'var(--bone)' : 'var(--muted)',
                  }}>
                    +
                  </span>
                </button>
                <div style={{ ...fq.aWrap, maxHeight: isOpen ? 240 : 0, opacity: isOpen ? 1 : 0 }}>
                  <div style={fq.a}>{item.a}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}

const sec: Record<string, CSSProperties> = {
  kicker: { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '0.16em', color: 'var(--muted)', marginBottom: 18, fontWeight: 500 },
  h2: { fontFamily: 'var(--serif)', fontSize: 'clamp(30px,4vw,46px)', fontWeight: 500, lineHeight: 1.08, letterSpacing: '-0.02em', marginBottom: 8 },
};

const fq: Record<string, CSSProperties> = {
  list: { marginTop: 40, borderTop: '1px solid var(--line)' },
  item: { borderBottom: '1px solid var(--line)' },
  q: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 20,
    padding: '22px 2px',
    fontSize: 17,
    fontWeight: 500,
    textAlign: 'left',
    fontFamily: 'var(--serif)',
  },
  plus: { fontSize: 24, transition: 'transform .25s ease,color .2s', flexShrink: 0, lineHeight: 1 },
  aWrap: { overflow: 'hidden', transition: 'max-height .35s ease,opacity .3s ease' },
  a: { padding: '0 2px 24px', fontSize: 15, lineHeight: 1.65, color: 'var(--muted)', maxWidth: 680 },
};
