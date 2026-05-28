'use client';

import { CSSProperties } from 'react';
import { Nav } from './Nav';
import { DemoWindow } from './DemoWindow';

interface HeroProps {
  onWaitlist: () => void;
}

export function Hero({ onWaitlist }: HeroProps) {
  return (
    <header id="top" style={hr.wrap}>
      <div style={hr.glow} />
      <Nav onWaitlist={onWaitlist} />
      <div style={hr.inner}>
        <div style={hr.eyebrow}>
          <span style={hr.eyebrowDot} />
          AI RISK COPILOT · FOR ACTIVE TRADERS
        </div>
        <h1 style={hr.h1}>
          See what&apos;s <em style={hr.em}>actually</em> risky<br />in your portfolio.
        </h1>
        <p style={hr.sub}>
          Lens reads your positions and surfaces the hidden concentration, correlation, and
          downside the brokerage dashboards never show you — in plain language, in about 30 seconds.
        </p>
        <div style={hr.heroCtas}>
          <button style={hr.primary} onClick={onWaitlist}>Join the waitlist</button>
          <a href="#how" style={hr.secondary}>See how it works ↓</a>
        </div>
        <div style={hr.demoMount}>
          <DemoWindow auto={true} />
        </div>
        <div style={hr.disclaimer}>
          Educational analysis. Not financial advice. Lens never stores your portfolio data.
        </div>
      </div>
    </header>
  );
}

const hr: Record<string, CSSProperties> = {
  wrap: { position: 'relative', minHeight: '100vh', paddingBottom: 80 },
  glow: {
    position: 'absolute',
    top: -120,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 900,
    height: 560,
    opacity: 'var(--glow-op,1)' as unknown as number,
    background: 'radial-gradient(ellipse at center,rgba(232,226,212,0.10),transparent 65%)',
    pointerEvents: 'none',
    filter: 'blur(20px)',
    transition: 'opacity .4s',
  },
  inner: {
    position: 'relative',
    maxWidth: 980,
    margin: '0 auto',
    padding: '150px 28px 0',
    textAlign: 'center',
    zIndex: 1,
  },
  eyebrow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 9,
    fontFamily: 'var(--mono)',
    fontSize: 12,
    letterSpacing: '0.12em',
    color: 'var(--muted)',
    border: '1px solid var(--line)',
    borderRadius: 100,
    padding: '7px 16px',
    marginBottom: 30,
    background: 'var(--bg-1)',
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 100,
    background: 'var(--green)',
    boxShadow: '0 0 8px var(--green)',
    flexShrink: 0,
  },
  h1: {
    fontFamily: 'var(--serif)',
    fontSize: 'clamp(40px,6.4vw,76px)',
    fontWeight: 500,
    lineHeight: 1.02,
    letterSpacing: '-0.02em',
    marginBottom: 24,
  },
  em: { fontStyle: 'italic', fontWeight: 500 },
  sub: {
    fontSize: 'clamp(16px,1.7vw,19px)',
    lineHeight: 1.6,
    color: 'var(--muted)',
    maxWidth: 620,
    margin: '0 auto 32px',
  },
  heroCtas: {
    display: 'flex',
    gap: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 60,
  },
  primary: {
    background: 'var(--bone)',
    color: '#000',
    fontWeight: 600,
    fontSize: 16,
    padding: '14px 30px',
    borderRadius: 100,
    transition: 'transform .15s',
  },
  secondary: { fontSize: 15, color: 'var(--text)', fontWeight: 500, padding: '14px 6px' },
  demoMount: { maxWidth: 980, margin: '0 auto' },
  disclaimer: {
    fontSize: 12.5,
    color: 'var(--muted-2)',
    marginTop: 26,
    fontFamily: 'var(--mono)',
    letterSpacing: '0.02em',
  },
};
