'use client';

import { useState, useEffect, CSSProperties } from 'react';

interface NavProps {
  onWaitlist: () => void;
}

export function Nav({ onWaitlist }: NavProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', f);
    return () => window.removeEventListener('scroll', f);
  }, []);

  return (
    <nav style={{
      ...nv.bar,
      background: scrolled ? 'rgba(0,0,0,0.72)' : 'transparent',
      borderBottom: scrolled ? '1px solid var(--line)' : '1px solid transparent',
      backdropFilter: scrolled ? 'blur(14px)' : 'none',
    }}>
      <div style={nv.inner}>
        <a href="#top" style={nv.brand}>
          <span style={nv.brandBar} />
          <span style={nv.brandName}>Lens</span>
        </a>
        <div style={nv.links}>
          <a href="#how" style={nv.link}>How it works</a>
          <a href="#pricing" style={nv.link}>Pricing</a>
          <a href="#faq" style={nv.link}>FAQ</a>
          <button style={nv.cta} onClick={onWaitlist}>Join waitlist</button>
        </div>
      </div>
    </nav>
  );
}

const nv: Record<string, CSSProperties> = {
  bar: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    transition: 'all .3s ease',
  },
  inner: {
    maxWidth: 'var(--maxw)',
    margin: '0 auto',
    padding: '15px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 10 },
  brandBar: { width: 3, height: 22, background: 'var(--bone)', borderRadius: 2, display: 'block' },
  brandName: { fontFamily: 'var(--serif)', fontSize: 25, fontWeight: 600, letterSpacing: '-0.01em' },
  links: { display: 'flex', alignItems: 'center', gap: 30 },
  link: { fontSize: 14, color: 'var(--muted)', transition: 'color .2s', fontWeight: 500, whiteSpace: 'nowrap' },
  cta: {
    background: 'var(--bone)',
    color: '#000',
    fontSize: 13.5,
    fontWeight: 600,
    padding: '9px 18px',
    borderRadius: 100,
    whiteSpace: 'nowrap',
  },
};
