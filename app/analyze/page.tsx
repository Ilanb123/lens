'use client';

import { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

export default function AnalyzePage() {
  const [rawText, setRawText] = useState('');
  const [roast, setRoast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const roastRef = useRef<HTMLDivElement>(null);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setRoast(null);
    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.error === 'empty_positions') {
          setError("Couldn't read any positions. Try again with format like: 100 NVDA at $450");
        } else {
          setError(data.error ?? 'Something went wrong. Please try again.');
        }
        return;
      }
      setRoast(data.roast);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    setWaitlistStatus('loading');
    try {
      await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: waitlistEmail.trim(), source: 'post-analysis' }),
      });
      setWaitlistStatus('done');
    } catch {
      setWaitlistStatus('done');
    }
  }

  function handleReset() {
    setRoast(null);
    setError(null);
    setRawText('');
    setWaitlistEmail('');
    setWaitlistStatus('idle');
  }

  async function handleCopy() {
    if (!roast) return;
    await navigator.clipboard.writeText(roast);
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center px-4 py-16"
      style={{ backgroundColor: '#0a0a0a', color: '#ffffff' }}
    >
      <div className="w-full max-w-2xl flex flex-col gap-8">
        <div className="text-center">
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 24, color: 'var(--muted)', fontSize: 14, fontFamily: 'var(--mono)' }}>
            ← Back
          </Link>
          <h1
            className="text-4xl font-bold mb-3 tracking-tight"
            style={{ fontFamily: 'var(--serif)' }}
          >
            <span style={{ color: '#555555', fontWeight: 300, marginRight: '0.5rem' }}>│</span>
            Lens
          </h1>
          <p style={{ color: '#888888' }} className="text-base">
            AI risk analysis for active investors. See what&apos;s actually risky in your portfolio in 30 seconds.
          </p>
        </div>

        {!roast && (
          <div className="flex flex-col gap-4">
            <textarea
              value={rawText}
              onChange={e => setRawText(e.target.value)}
              placeholder="Paste your positions. Any format works — '100 NVDA at $450, 50 AAPL at $180, 200 VOO at $420'"
              rows={8}
              className="w-full rounded-lg p-4 text-white placeholder-gray-600 resize-none focus:outline-none focus:ring-2 focus:ring-gray-600 text-sm leading-relaxed"
              style={{ backgroundColor: '#141414', border: '1px solid #2a2a2a', fontFamily: 'var(--mono)' }}
              disabled={loading}
            />
            {error && (
              <div
                className="rounded-lg p-4 text-sm"
                style={{ backgroundColor: '#1a0a0a', border: '1px solid #5a1a1a', color: '#ff6b6b' }}
              >
                {error}
                <button onClick={() => setError(null)} className="ml-2 underline hover:no-underline">
                  Dismiss
                </button>
              </div>
            )}
            <button
              onClick={handleAnalyze}
              disabled={loading || rawText.trim().length === 0}
              className="w-full py-4 rounded-lg font-semibold text-black text-base transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: loading ? '#888' : 'var(--bone)' }}
            >
              {loading ? 'Analyzing portfolio...' : 'Analyze portfolio'}
            </button>
          </div>
        )}

        {roast && (
          <div className="flex flex-col gap-4">
            <div
              ref={roastRef}
              className="rounded-lg p-6"
              style={{ backgroundColor: '#111111', border: '1px solid #2a2a2a' }}
            >
              <p className="text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: '#555555', fontFamily: 'var(--mono)' }}>
                Risk Analysis
              </p>
              <div className="prose prose-invert max-w-none text-sm leading-relaxed analysis-content">
                <ReactMarkdown>{roast}</ReactMarkdown>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 py-3 rounded-lg font-medium text-sm transition-colors"
                style={{ backgroundColor: 'transparent', border: '1px solid #3a3a3a', color: '#aaaaaa' }}
              >
                Try another portfolio
              </button>
              <button
                onClick={handleCopy}
                className="flex-1 py-3 rounded-lg font-medium text-sm transition-colors"
                style={{ backgroundColor: '#1a1a1a', border: '1px solid #3a3a3a', color: '#ffffff' }}
              >
                Copy analysis
              </button>
            </div>
            <div
              className="rounded-lg p-6 flex flex-col gap-4"
              style={{ backgroundColor: '#0e0e0e', border: '1px solid #222222' }}
            >
              <div>
                <h2 className="text-base font-semibold mb-2" style={{ fontFamily: 'var(--serif)' }}>
                  Want this continuously?
                </h2>
                <p className="text-sm" style={{ color: '#888888', lineHeight: '1.6' }}>
                  Lens is becoming a full portfolio copilot. Join the waitlist for early access.
                </p>
              </div>
              {waitlistStatus === 'done' ? (
                <p className="text-sm" style={{ color: '#aaaaaa' }}>
                  You&apos;re on the list. We&apos;ll be in touch.
                </p>
              ) : (
                <form onSubmit={handleWaitlist} className="flex gap-2">
                  <input
                    type="email"
                    value={waitlistEmail}
                    onChange={e => setWaitlistEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="flex-1 rounded-lg px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none"
                    style={{ backgroundColor: '#141414', border: '1px solid #2a2a2a' }}
                  />
                  <button
                    type="submit"
                    disabled={waitlistStatus === 'loading'}
                    className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                    style={{ backgroundColor: 'var(--bone)', color: '#000' }}
                  >
                    {waitlistStatus === 'loading' ? '...' : 'Join waitlist'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        <p className="text-center text-xs" style={{ color: '#444444', fontFamily: 'var(--mono)' }}>
          Educational analysis. Not financial advice. Lens does not store your portfolio data.
        </p>
      </div>
    </main>
  );
}
