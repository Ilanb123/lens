'use client';

import { useState, useEffect, RefObject, CSSProperties } from 'react';
import { Reveal } from './Reveal';

interface WaitlistProps {
  mountRef?: RefObject<HTMLDivElement | null>;
}

export function Waitlist({ mountRef }: WaitlistProps) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('lens_waitlist')) setDone(true);
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr(true); return; }
    // Persist locally first for immediate feedback
    localStorage.setItem('lens_waitlist', email);
    setDone(true);
    // Fire and forget to the API
    fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source: 'landing-waitlist' }),
    }).catch(() => {});
  }

  return (
    <section id="waitlist" style={{ position: 'relative', zIndex: 1, padding: '40px 28px 0' }}>
      <div ref={mountRef} style={wl.wrap}>
        <div style={wl.glow} />
        <Reveal>
          <div style={sec.kicker}>LIMITED EARLY ACCESS</div>
          <h2 style={wl.h2}>Stop guessing where<br />your risk is hiding.</h2>
          <p style={wl.sub}>
            Join <strong style={{ color: 'var(--text)' }}>2,481</strong> active traders on the waitlist.{' '}
            Early access, launch pricing locked in, no spam.
          </p>
          {done ? (
            <div style={wl.success}>
              <span style={wl.successDot} />
              You&apos;re on the list. We&apos;ll be in touch soon.
            </div>
          ) : (
            <form style={wl.form} onSubmit={submit}>
              <input
                type="email"
                value={email}
                placeholder="you@email.com"
                autoComplete="email"
                onChange={e => { setEmail(e.target.value); setErr(false); }}
                style={{ ...wl.input, borderColor: err ? 'var(--red)' : 'var(--line-2)' }}
              />
              <button type="submit" style={wl.btn}>Join the waitlist</button>
            </form>
          )}
          {err && <div style={wl.errMsg}>Please enter a valid email.</div>}
        </Reveal>
      </div>
    </section>
  );
}

const sec: Record<string, CSSProperties> = {
  kicker: { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '0.16em', color: 'var(--muted)', marginBottom: 18, fontWeight: 500 },
};

const wl: Record<string, CSSProperties> = {
  wrap: {
    position: 'relative',
    maxWidth: 760,
    margin: '0 auto',
    textAlign: 'center',
    background: 'var(--bg-1)',
    border: '1px solid var(--line-2)',
    borderRadius: 24,
    padding: '60px 40px',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    bottom: -160,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 600,
    height: 340,
    background: 'radial-gradient(ellipse at center,rgba(232,226,212,0.12),transparent 70%)',
    pointerEvents: 'none',
  },
  h2: {
    fontFamily: 'var(--serif)',
    fontSize: 'clamp(30px,4.4vw,48px)',
    fontWeight: 500,
    lineHeight: 1.05,
    letterSpacing: '-0.02em',
    marginBottom: 16,
    position: 'relative',
  },
  sub: { fontSize: 16, color: 'var(--muted)', lineHeight: 1.6, maxWidth: 460, margin: '0 auto 30px', position: 'relative' },
  form: {
    display: 'flex',
    gap: 10,
    maxWidth: 480,
    margin: '0 auto',
    position: 'relative',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    minWidth: 220,
    background: 'var(--bg-2)',
    border: '1px solid var(--line-2)',
    borderRadius: 100,
    padding: '15px 22px',
    color: 'var(--text)',
    fontSize: 15,
    outline: 'none',
    fontFamily: 'var(--sans)',
  },
  btn: {
    background: 'var(--bone)',
    color: '#000',
    fontWeight: 600,
    fontSize: 15,
    padding: '15px 26px',
    borderRadius: 100,
    whiteSpace: 'nowrap',
  },
  success: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 11,
    fontFamily: 'var(--mono)',
    fontSize: 15,
    color: 'var(--text)',
    background: 'var(--bg-2)',
    border: '1px solid var(--line-2)',
    borderRadius: 100,
    padding: '15px 26px',
    position: 'relative',
  },
  successDot: { width: 9, height: 9, borderRadius: 100, background: 'var(--green)', boxShadow: '0 0 10px var(--green)' },
  errMsg: { color: 'var(--red)', fontSize: 13, marginTop: 14, fontFamily: 'var(--mono)', position: 'relative' },
};
