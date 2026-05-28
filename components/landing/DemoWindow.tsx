'use client';

import { useState, useRef, useEffect, CSSProperties } from 'react';
import { parsePortfolio, analyze, SAMPLE_PORTFOLIO, AnalysisResult } from '@/lib/risk-engine';
import { AnalysisResultView } from './analysis';

type Phase = 'typing' | 'ready' | 'analyzing' | 'results';

const SCAN_MSGS = [
  'Parsing positions…',
  'Pricing exposure…',
  'Computing correlations…',
  'Stress-testing −10% market…',
  'Scoring risk…',
];

export function DemoWindow({ auto = true }: { auto?: boolean }) {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState<Phase>('typing');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [scanMsg, setScanMsg] = useState('');
  const autoRef = useRef(true);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearTimer() {
    if (timerRef.current) clearTimeout(timerRef.current);
  }

  function runAnalyze(input?: string) {
    const t = input ?? text;
    const positions = parsePortfolio(t);
    const r = analyze(positions);
    if (!r) return;
    setPhase('analyzing');
    let s = 0;
    setScanMsg(SCAN_MSGS[0]);
    const iv = setInterval(() => {
      s++;
      if (s < SCAN_MSGS.length) setScanMsg(SCAN_MSGS[s]);
    }, 340);
    timerRef.current = setTimeout(() => {
      clearInterval(iv);
      setResult(r);
      setPhase('results');
      if (autoRef.current) {
        timerRef.current = setTimeout(() => {
          if (autoRef.current) {
            setPhase('typing');
            setResult(null);
            startTyping();
          }
        }, 7000);
      }
    }, 1750);
  }

  function startTyping() {
    let i = 0;
    const full = SAMPLE_PORTFOLIO;
    setText('');
    const type = () => {
      if (!autoRef.current) return;
      i++;
      setText(full.slice(0, i));
      if (i < full.length) {
        const ch = full[i - 1];
        timerRef.current = setTimeout(type, ch === '\n' ? 180 : 28 + Math.random() * 40);
      } else {
        timerRef.current = setTimeout(() => {
          if (autoRef.current) runAnalyze(full);
        }, 700);
      }
    };
    timerRef.current = setTimeout(type, 500);
  }

  // Initial auto-type on mount
  useEffect(() => {
    if (!auto) return;
    autoRef.current = true;
    let i = 0;
    const full = SAMPLE_PORTFOLIO;
    setText('');
    setPhase('typing');
    const type = () => {
      if (!autoRef.current) return;
      i++;
      setText(full.slice(0, i));
      if (i < full.length) {
        const ch = full[i - 1];
        timerRef.current = setTimeout(type, ch === '\n' ? 180 : 28 + Math.random() * 40);
      } else {
        timerRef.current = setTimeout(() => {
          if (autoRef.current) runAnalyze(full);
        }, 700);
      }
    };
    timerRef.current = setTimeout(type, 900);
    return () => clearTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function userEdit(e: React.ChangeEvent<HTMLTextAreaElement>) {
    autoRef.current = false;
    setText(e.target.value);
    setResult(null);
    if (phase !== 'typing') setPhase('typing');
  }

  function manualAnalyze() {
    autoRef.current = false;
    runAnalyze();
  }

  function reset() {
    autoRef.current = false;
    clearTimer();
    setText('');
    setResult(null);
    setPhase('typing');
    setTimeout(() => taRef.current?.focus(), 50);
  }

  const showResults = phase === 'results' && result;

  return (
    <div style={dw.window}>
      {/* Chrome bar */}
      <div style={dw.chrome}>
        <div style={dw.dots}>
          <span style={{ ...dw.dot, background: '#3a3a3a' }} />
          <span style={{ ...dw.dot, background: '#2e2e2e' }} />
          <span style={{ ...dw.dot, background: '#262626' }} />
        </div>
        <div style={dw.chromeTitle}>
          <span style={dw.chromeBar} />
          lens · risk analysis
        </div>
        <div style={dw.chromeStatus}>
          <span style={{
            ...dw.statusDot,
            background: phase === 'analyzing' ? 'var(--amber)' : showResults ? 'var(--green)' : 'var(--muted-2)',
          }} />
          {phase === 'analyzing' ? 'working' : showResults ? 'live' : 'ready'}
        </div>
      </div>

      <div style={dw.body}>
        {!showResults && (
          <div style={{ position: 'relative' }}>
            <div style={dw.inputLabel}>YOUR POSITIONS</div>
            <div style={dw.taWrap}>
              <textarea
                ref={taRef}
                value={text}
                onChange={userEdit}
                spellCheck={false}
                placeholder="Paste your positions — any format works. e.g. 120 NVDA at $880, 200 VOO at $440…"
                style={dw.textarea}
              />
              {phase === 'analyzing' && (
                <div style={dw.scanOverlay}>
                  <div style={dw.scanline} />
                  <div style={dw.scanMsg}>
                    <span style={dw.spinner} />
                    {scanMsg}
                  </div>
                </div>
              )}
            </div>
            <button
              style={{ ...dw.analyzeBtn, opacity: text.trim() ? 1 : 0.45, pointerEvents: text.trim() ? 'auto' : 'none' }}
              onClick={manualAnalyze}
              disabled={phase === 'analyzing'}
            >
              {phase === 'analyzing' ? 'Analyzing…' : 'Analyze portfolio'}
              {phase !== 'analyzing' && <span style={dw.arrow}>↵</span>}
            </button>
          </div>
        )}

        {showResults && (
          <div>
            <div style={dw.resultsTop}>
              <div style={dw.resultsTitle}>Risk analysis</div>
              <button style={dw.again} onClick={reset}>Analyze another ↺</button>
            </div>
            <AnalysisResultView r={result} run={true} compact={false} />
          </div>
        )}
      </div>
    </div>
  );
}

const dw: Record<string, CSSProperties> = {
  window: {
    background: 'var(--bg-1)',
    border: '1px solid var(--line-2)',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 40px 120px -30px rgba(0,0,0,0.9), 0 0 0 1px rgba(232,226,212,0.03)',
    textAlign: 'left',
  },
  chrome: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '13px 18px',
    borderBottom: '1px solid var(--line)',
    background: 'rgba(232,226,212,0.015)',
  },
  dots: { display: 'flex', gap: 7 },
  dot: { width: 11, height: 11, borderRadius: 100 },
  chromeTitle: {
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--muted)',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  chromeBar: { width: 2, height: 13, background: 'var(--bone)', borderRadius: 2, opacity: 0.7 },
  chromeStatus: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    color: 'var(--muted)',
    display: 'flex',
    alignItems: 'center',
    gap: 7,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  statusDot: { width: 7, height: 7, borderRadius: 100 },
  body: { padding: '22px 24px 24px' },
  inputLabel: {
    fontFamily: 'var(--mono)',
    fontSize: 11,
    letterSpacing: '0.14em',
    color: 'var(--muted)',
    marginBottom: 10,
    fontWeight: 500,
  },
  taWrap: { position: 'relative', borderRadius: 12, overflow: 'hidden' },
  textarea: {
    width: '100%',
    minHeight: 150,
    resize: 'none',
    background: 'var(--bg-2)',
    border: '1px solid var(--line)',
    borderRadius: 12,
    padding: '16px 18px',
    color: 'var(--text)',
    fontFamily: 'var(--mono)',
    fontSize: 14.5,
    lineHeight: 1.7,
    outline: 'none',
  },
  scanOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(10,10,10,0.55)',
    backdropFilter: 'blur(1px)',
    borderRadius: 12,
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'flex-end',
    padding: 16,
  },
  scanline: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '22%',
    background: 'linear-gradient(180deg,transparent,rgba(232,226,212,0.10),transparent)',
    animation: 'scanline 1.6s linear infinite',
  },
  scanMsg: {
    fontFamily: 'var(--mono)',
    fontSize: 13,
    color: 'var(--bone)',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    position: 'relative',
  },
  spinner: {
    width: 13,
    height: 13,
    border: '2px solid rgba(232,226,212,0.25)',
    borderTopColor: 'var(--bone)',
    borderRadius: 100,
    animation: 'spin .7s linear infinite',
    display: 'inline-block',
  },
  analyzeBtn: {
    width: '100%',
    marginTop: 14,
    background: 'var(--bone)',
    color: '#000',
    fontWeight: 600,
    fontSize: 15.5,
    padding: '15px',
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    transition: 'opacity .2s,transform .15s',
  },
  arrow: {
    fontFamily: 'var(--mono)',
    fontSize: 13,
    opacity: 0.6,
    border: '1px solid rgba(0,0,0,0.25)',
    borderRadius: 4,
    padding: '0 5px',
  },
  resultsTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  resultsTitle: { fontFamily: 'var(--serif)', fontSize: 21, fontWeight: 500 },
  again: {
    fontFamily: 'var(--mono)',
    fontSize: 12,
    color: 'var(--muted)',
    border: '1px solid var(--line-2)',
    borderRadius: 100,
    padding: '7px 14px',
    transition: 'color .2s,border-color .2s',
  },
};
