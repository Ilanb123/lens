'use client';

import { useState, CSSProperties } from 'react';
import { createClient } from '@/lib/supabase-browser';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [oauthLoading, setOauthLoading] = useState(false);

  async function handleMagicLink(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setPhase('sending');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      console.error('[login] magic link error:', error.message);
      setPhase('error');
    } else {
      setPhase('sent');
    }
  }

  async function handleGoogleOAuth() {
    setOauthLoading(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    // Browser redirects — loading state persists until redirect
  }

  return (
    <main style={pg.wrap}>
      <div style={pg.card}>
        {/* Brand */}
        <a href="/" style={pg.brand}>
          <span style={pg.brandBar} />
          <span style={pg.brandName}>Lens</span>
        </a>

        <h1 style={pg.h1}>Sign in to Lens</h1>
        <p style={pg.sub}>
          Save your analyses, track risk over time, and let Lens surface what&apos;s changed.
        </p>

        {phase === 'sent' ? (
          <div style={pg.sentWrap}>
            <div style={pg.sentDot} />
            <div>
              <div style={pg.sentTitle}>Check your inbox</div>
              <div style={pg.sentBody}>
                We sent a magic link to <strong style={{ color: 'var(--text)' }}>{email}</strong>.
                Click it to sign in — no password needed.
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Google OAuth */}
            <button
              style={{ ...pg.googleBtn, opacity: oauthLoading ? 0.6 : 1 }}
              onClick={handleGoogleOAuth}
              disabled={oauthLoading || phase === 'sending'}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
              </svg>
              {oauthLoading ? 'Redirecting…' : 'Continue with Google'}
            </button>

            <div style={pg.divider}>
              <span style={pg.dividerLine} />
              <span style={pg.dividerText}>or</span>
              <span style={pg.dividerLine} />
            </div>

            {/* Magic link */}
            <form onSubmit={handleMagicLink} style={pg.form}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
                required
                style={{
                  ...pg.input,
                  borderColor: phase === 'error' ? 'var(--red)' : 'var(--line-2)',
                }}
              />
              <button
                type="submit"
                style={{ ...pg.submitBtn, opacity: phase === 'sending' ? 0.6 : 1 }}
                disabled={phase === 'sending'}
              >
                {phase === 'sending' ? 'Sending…' : 'Send magic link'}
              </button>
            </form>

            {phase === 'error' && (
              <div style={pg.errMsg}>Something went wrong. Please try again.</div>
            )}
          </>
        )}

        <div style={pg.disclaimer}>
          By signing in, your portfolio analyses are saved to your account.
        </div>
      </div>
    </main>
  );
}

const pg: Record<string, CSSProperties> = {
  wrap: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    background: 'var(--bg)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    background: 'var(--bg-1)',
    border: '1px solid var(--line-2)',
    borderRadius: 20,
    padding: '40px 36px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 9 },
  brandBar: { width: 3, height: 20, background: 'var(--bone)', borderRadius: 2, display: 'block' },
  brandName: { fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' },
  h1: { fontFamily: 'var(--serif)', fontSize: 26, fontWeight: 500, letterSpacing: '-0.01em', marginTop: 4 },
  sub: { fontSize: 14.5, color: 'var(--muted)', lineHeight: 1.6, marginTop: -8 },
  googleBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '13px 20px',
    borderRadius: 10,
    border: '1px solid var(--line-2)',
    background: 'var(--bg-2)',
    color: 'var(--text)',
    fontSize: 15,
    fontWeight: 500,
    transition: 'opacity .2s, border-color .2s',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    margin: '4px 0',
  },
  dividerLine: { flex: 1, height: 1, background: 'var(--line)' },
  dividerText: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted-2)', letterSpacing: '0.08em' },
  form: { display: 'flex', flexDirection: 'column', gap: 10 },
  input: {
    width: '100%',
    padding: '13px 18px',
    borderRadius: 10,
    border: '1px solid var(--line-2)',
    background: 'var(--bg-2)',
    color: 'var(--text)',
    fontSize: 15,
    outline: 'none',
    fontFamily: 'var(--sans)',
    transition: 'border-color .2s',
  },
  submitBtn: {
    width: '100%',
    padding: '13px',
    borderRadius: 10,
    background: 'var(--bone)',
    color: '#000',
    fontSize: 15,
    fontWeight: 600,
    transition: 'opacity .2s',
  },
  sentWrap: {
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
    background: 'var(--bg-2)',
    border: '1px solid var(--line-2)',
    borderRadius: 12,
    padding: '18px 20px',
  },
  sentDot: { width: 10, height: 10, borderRadius: 100, background: 'var(--green)', boxShadow: '0 0 10px var(--green)', flexShrink: 0, marginTop: 4 },
  sentTitle: { fontWeight: 600, fontSize: 15, marginBottom: 6 },
  sentBody: { fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 },
  errMsg: { color: 'var(--red)', fontSize: 13, fontFamily: 'var(--mono)', marginTop: -8 },
  disclaimer: { fontSize: 12.5, color: 'var(--muted-2)', fontFamily: 'var(--mono)', letterSpacing: '0.02em', lineHeight: 1.6 },
};
