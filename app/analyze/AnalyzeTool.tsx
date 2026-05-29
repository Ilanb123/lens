'use client';

import { useState, CSSProperties } from 'react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';
import { PortfolioMetrics } from '@/lib/compute-metrics';

interface HistoryEntry {
  id: string;
  created_at: string;
  metrics: PortfolioMetrics;
  analysis_text: string;
}

interface Props {
  user: { email: string };
  history: HistoryEntry[];
}

export function AnalyzeTool({ user, history }: Props) {
  const [rawText, setRawText] = useState('');
  const [roast, setRoast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentHistory, setCurrentHistory] = useState<HistoryEntry[]>(history);
  const [expanded, setExpanded] = useState<string | null>(null);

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
          setError("Couldn't read any positions. Try format like: 100 NVDA at $450");
        } else if (data.error === 'Unauthorized') {
          setError('Your session expired. Please sign in again.');
        } else {
          setError(data.error ?? 'Something went wrong.');
        }
        return;
      }
      setRoast(data.roast);
      // Prepend new entry into local history (will be refreshed on next page load)
      const newEntry: HistoryEntry = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        metrics: data.metrics,
        analysis_text: data.roast,
      };
      setCurrentHistory(prev => [newEntry, ...prev.slice(0, 9)]);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  function handleReset() {
    setRoast(null);
    setError(null);
    setRawText('');
  }

  async function handleCopy() {
    if (roast) await navigator.clipboard.writeText(roast);
  }

  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  return (
    <main style={pg.wrap}>
      <div style={pg.inner}>

        {/* Header */}
        <div style={pg.header}>
          <Link href="/" style={pg.brand}>
            <span style={pg.brandBar} />
            <span style={pg.brandName}>Lens</span>
          </Link>
          <div style={pg.headerRight}>
            <span style={pg.userEmail}>{user.email}</span>
            <button style={pg.signOut} onClick={handleSignOut}>Sign out</button>
          </div>
        </div>

        <div style={pg.layout}>
          {/* Main analysis column */}
          <div style={pg.main}>
            <h1 style={pg.h1}>Portfolio risk analysis</h1>
            <p style={pg.sub}>
              Paste your positions in any format. Claude parses them, prices them live, and delivers a plain-English risk breakdown.
            </p>

            {!roast ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <textarea
                  value={rawText}
                  onChange={e => setRawText(e.target.value)}
                  placeholder={'Paste your positions — any format works.\n100 NVDA at $450, 50 AAPL at $180, 200 VOO at $420\nOr: NVDA 40%, VOO 30%, MSFT 20%, AAPL 10%'}
                  rows={8}
                  style={pg.textarea}
                  disabled={loading}
                />
                {error && (
                  <div style={pg.errorBox}>
                    {error}
                    <button onClick={() => setError(null)} style={{ marginLeft: 10, textDecoration: 'underline', color: 'inherit', fontSize: 'inherit' }}>
                      Dismiss
                    </button>
                  </div>
                )}
                <button
                  onClick={handleAnalyze}
                  disabled={loading || rawText.trim().length === 0}
                  style={{ ...pg.analyzeBtn, opacity: (loading || !rawText.trim()) ? 0.45 : 1 }}
                >
                  {loading ? 'Analyzing portfolio…' : 'Analyze portfolio'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={pg.resultCard}>
                  <div style={pg.resultLabel}>RISK ANALYSIS</div>
                  <div className="analysis-content">
                    <ReactMarkdown>{roast}</ReactMarkdown>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={handleReset} style={pg.secondaryBtn}>Try another portfolio</button>
                  <button onClick={handleCopy} style={pg.secondaryBtnDark}>Copy analysis</button>
                </div>
              </div>
            )}
          </div>

          {/* History sidebar */}
          <div style={pg.sidebar}>
            <div style={pg.sidebarHead}>
              <span style={pg.sidebarTitle}>ANALYSIS HISTORY</span>
              <span style={pg.sidebarCount}>{currentHistory.length}</span>
            </div>

            {currentHistory.length === 0 ? (
              <div style={pg.emptyHistory}>
                Your past analyses appear here. Run one above to get started.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {currentHistory.map(entry => {
                  const isOpen = expanded === entry.id;
                  const m = entry.metrics;
                  const topPos = [...(m.positions ?? [])]
                    .sort((a, b) => (b.weight_pct ?? 0) - (a.weight_pct ?? 0))
                    .slice(0, 3)
                    .map(p => p.ticker)
                    .join(', ');
                  const date = new Date(entry.created_at).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric',
                  });
                  const beta = m.portfolio_beta?.toFixed(2) ?? '—';
                  const loss = m.scenario_analysis.spy_down_10_pct_loss;
                  const lossStr = loss !== null ? `−${fmt(Math.abs(loss))}` : '—';

                  return (
                    <div key={entry.id} style={pg.historyCard}>
                      <button style={pg.historyRow} onClick={() => setExpanded(isOpen ? null : entry.id)}>
                        <div style={{ flex: 1, textAlign: 'left' }}>
                          <div style={pg.historyDate}>{date}</div>
                          <div style={pg.historyTickers}>{topPos}</div>
                        </div>
                        <div style={pg.historyMeta}>
                          <div style={pg.historyMetaItem}>
                            <span style={pg.metaLabel}>Beta</span>
                            <span style={pg.metaVal}>{beta}×</span>
                          </div>
                          <div style={pg.historyMetaItem}>
                            <span style={pg.metaLabel}>SPY −10%</span>
                            <span style={{ ...pg.metaVal, color: 'var(--red)' }}>{lossStr}</span>
                          </div>
                          <span style={{ ...pg.chevron, transform: isOpen ? 'rotate(180deg)' : 'none' }}>↓</span>
                        </div>
                      </button>
                      {isOpen && (
                        <div style={pg.historyExpanded}>
                          <div className="analysis-content" style={{ fontSize: 13 }}>
                            <ReactMarkdown>{entry.analysis_text}</ReactMarkdown>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <p style={pg.disclaimer}>
          Educational analysis. Not financial advice. Analyses are saved to your account.
        </p>
      </div>
    </main>
  );
}

const pg: Record<string, CSSProperties> = {
  wrap: { minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' },
  inner: { maxWidth: 1180, margin: '0 auto', padding: '0 28px 60px' },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '18px 0',
    borderBottom: '1px solid var(--line)',
    marginBottom: 40,
  },
  brand: { display: 'flex', alignItems: 'center', gap: 9 },
  brandBar: { width: 3, height: 20, background: 'var(--bone)', borderRadius: 2, display: 'block' },
  brandName: { fontFamily: 'var(--serif)', fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 20 },
  userEmail: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted)' },
  signOut: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted-2)', border: '1px solid var(--line)', borderRadius: 100, padding: '6px 14px', transition: 'color .2s' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 40, alignItems: 'start' },
  main: { display: 'flex', flexDirection: 'column', gap: 20 },
  h1: { fontFamily: 'var(--serif)', fontSize: 'clamp(26px,3vw,36px)', fontWeight: 500, letterSpacing: '-0.02em' },
  sub: { fontSize: 15, color: 'var(--muted)', lineHeight: 1.6, marginTop: -8 },
  textarea: {
    width: '100%',
    borderRadius: 12,
    padding: '16px 18px',
    background: 'var(--bg-1)',
    border: '1px solid var(--line-2)',
    color: 'var(--text)',
    fontFamily: 'var(--mono)',
    fontSize: 14,
    lineHeight: 1.7,
    resize: 'none',
    outline: 'none',
  },
  errorBox: {
    background: 'rgba(224,99,94,0.08)',
    border: '1px solid rgba(224,99,94,0.3)',
    borderRadius: 10,
    padding: '14px 18px',
    fontSize: 14,
    color: 'var(--red)',
  },
  analyzeBtn: {
    width: '100%',
    padding: '15px',
    borderRadius: 12,
    background: 'var(--bone)',
    color: '#000',
    fontWeight: 600,
    fontSize: 15.5,
    transition: 'opacity .2s',
  },
  resultCard: {
    background: 'var(--bg-1)',
    border: '1px solid var(--line-2)',
    borderRadius: 14,
    padding: '24px 28px',
  },
  resultLabel: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    letterSpacing: '0.14em',
    color: 'var(--muted)',
    marginBottom: 16,
    fontWeight: 500,
  },
  secondaryBtn: { flex: 1, padding: '13px', borderRadius: 10, border: '1px solid var(--line-2)', color: 'var(--muted)', fontSize: 14, fontWeight: 500 },
  secondaryBtnDark: { flex: 1, padding: '13px', borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--line-2)', color: 'var(--text)', fontSize: 14, fontWeight: 500 },
  // Sidebar
  sidebar: {
    position: 'sticky',
    top: 20,
    background: 'var(--bg-1)',
    border: '1px solid var(--line)',
    borderRadius: 16,
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    maxHeight: '85vh',
    overflowY: 'auto',
  },
  sidebarHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  sidebarTitle: { fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', color: 'var(--muted)', fontWeight: 500 },
  sidebarCount: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    background: 'var(--bg-2)',
    border: '1px solid var(--line)',
    borderRadius: 100,
    padding: '2px 8px',
    color: 'var(--muted)',
  },
  emptyHistory: { fontSize: 13.5, color: 'var(--muted-2)', lineHeight: 1.6 },
  historyCard: { background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' },
  historyRow: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    gap: 10,
    textAlign: 'left',
  },
  historyDate: { fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted-2)', marginBottom: 3 },
  historyTickers: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text)', fontWeight: 500 },
  historyMeta: { display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 },
  historyMetaItem: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 },
  metaLabel: { fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--muted-2)', letterSpacing: '0.06em', textTransform: 'uppercase' },
  metaVal: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text)', fontWeight: 500 },
  chevron: { fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--muted-2)', transition: 'transform .25s ease', marginLeft: 4 },
  historyExpanded: { padding: '0 14px 14px', borderTop: '1px solid var(--line)' },
  disclaimer: { marginTop: 40, textAlign: 'center', fontSize: 12, color: 'var(--muted-2)', fontFamily: 'var(--mono)', letterSpacing: '0.02em' },
};
