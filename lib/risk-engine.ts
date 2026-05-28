export type SectorKey =
  | 'tech' | 'semis' | 'comm' | 'consumer' | 'fin' | 'health'
  | 'staples' | 'energy' | 'etf_broad' | 'etf_tech' | 'etf_div'
  | 'crypto' | 'bonds' | 'gold' | 'other';

export interface TickerData {
  name: string;
  sector: SectorKey;
  beta: number;
  vol: number;
}

export interface RawPosition {
  ticker: string;
  value: number;
  weightPct: number | null;
}

export interface AnalyzedPosition {
  ticker: string;
  value: number;
  weightPct: number | null;
  meta: TickerData;
  w: number;
}

export interface SectorEntry {
  key: string;
  label: string;
  w: number;
}

export interface Flag {
  sev: 'high' | 'med' | 'low';
  title: string;
  body: string;
}

export interface AnalysisResult {
  items: AnalyzedPosition[];
  score: number;
  band: 'Low' | 'Moderate' | 'Elevated' | 'High';
  bandColor: string;
  beta: number;
  vol: number;
  hhi: number;
  effN: number;
  avgCorr: number;
  sectorArr: SectorEntry[];
  topSector: SectorEntry;
  top: AnalyzedPosition;
  drawdown: number;
  flags: Flag[];
  nPositions: number;
  corrMatrix: number[][];
  corrTickers: string[];
}

export interface Verdict {
  headline: string;
  body: string;
  bottom: string;
}

export const TICKERS: Record<string, TickerData> = {
  NVDA: { name: 'NVIDIA', sector: 'semis', beta: 1.75, vol: 52 },
  AMD: { name: 'AMD', sector: 'semis', beta: 1.95, vol: 55 },
  AVGO: { name: 'Broadcom', sector: 'semis', beta: 1.25, vol: 38 },
  SMCI: { name: 'Super Micro', sector: 'semis', beta: 2.5, vol: 80 },
  ARM: { name: 'Arm', sector: 'semis', beta: 1.8, vol: 55 },
  TSM: { name: 'TSMC', sector: 'semis', beta: 1.2, vol: 36 },
  AAPL: { name: 'Apple', sector: 'tech', beta: 1.25, vol: 30 },
  MSFT: { name: 'Microsoft', sector: 'tech', beta: 1.1, vol: 27 },
  PLTR: { name: 'Palantir', sector: 'tech', beta: 2.2, vol: 65 },
  CRM: { name: 'Salesforce', sector: 'tech', beta: 1.3, vol: 34 },
  ORCL: { name: 'Oracle', sector: 'tech', beta: 1.1, vol: 30 },
  ADBE: { name: 'Adobe', sector: 'tech', beta: 1.2, vol: 34 },
  GOOGL: { name: 'Alphabet', sector: 'comm', beta: 1.1, vol: 32 },
  GOOG: { name: 'Alphabet', sector: 'comm', beta: 1.1, vol: 32 },
  META: { name: 'Meta', sector: 'comm', beta: 1.3, vol: 40 },
  NFLX: { name: 'Netflix', sector: 'comm', beta: 1.3, vol: 45 },
  DIS: { name: 'Disney', sector: 'comm', beta: 1.2, vol: 30 },
  AMZN: { name: 'Amazon', sector: 'consumer', beta: 1.2, vol: 35 },
  TSLA: { name: 'Tesla', sector: 'consumer', beta: 2.05, vol: 60 },
  HD: { name: 'Home Depot', sector: 'consumer', beta: 1.0, vol: 24 },
  NKE: { name: 'Nike', sector: 'consumer', beta: 1.0, vol: 28 },
  JPM: { name: 'JPMorgan', sector: 'fin', beta: 1.1, vol: 24 },
  BAC: { name: 'Bank of America', sector: 'fin', beta: 1.2, vol: 28 },
  GS: { name: 'Goldman Sachs', sector: 'fin', beta: 1.3, vol: 28 },
  V: { name: 'Visa', sector: 'fin', beta: 1.0, vol: 22 },
  MA: { name: 'Mastercard', sector: 'fin', beta: 1.05, vol: 23 },
  JNJ: { name: 'Johnson & Johnson', sector: 'health', beta: 0.6, vol: 14 },
  UNH: { name: 'UnitedHealth', sector: 'health', beta: 0.8, vol: 24 },
  LLY: { name: 'Eli Lilly', sector: 'health', beta: 0.7, vol: 30 },
  PFE: { name: 'Pfizer', sector: 'health', beta: 0.65, vol: 22 },
  KO: { name: 'Coca-Cola', sector: 'staples', beta: 0.6, vol: 14 },
  PG: { name: 'Procter & Gamble', sector: 'staples', beta: 0.5, vol: 13 },
  WMT: { name: 'Walmart', sector: 'staples', beta: 0.55, vol: 16 },
  COST: { name: 'Costco', sector: 'staples', beta: 0.8, vol: 20 },
  XOM: { name: 'Exxon', sector: 'energy', beta: 0.9, vol: 24 },
  CVX: { name: 'Chevron', sector: 'energy', beta: 0.9, vol: 22 },
  SPY: { name: 'S&P 500 ETF', sector: 'etf_broad', beta: 1.0, vol: 16 },
  VOO: { name: 'Vanguard S&P 500', sector: 'etf_broad', beta: 1.0, vol: 16 },
  VTI: { name: 'Total Market ETF', sector: 'etf_broad', beta: 1.0, vol: 16 },
  IVV: { name: 'iShares S&P 500', sector: 'etf_broad', beta: 1.0, vol: 16 },
  QQQ: { name: 'Nasdaq 100 ETF', sector: 'etf_tech', beta: 1.15, vol: 22 },
  QQQM: { name: 'Nasdaq 100 ETF', sector: 'etf_tech', beta: 1.15, vol: 22 },
  SCHD: { name: 'Dividend ETF', sector: 'etf_div', beta: 0.8, vol: 14 },
  VYM: { name: 'High Dividend ETF', sector: 'etf_div', beta: 0.8, vol: 14 },
  TLT: { name: '20Y Treasury ETF', sector: 'bonds', beta: -0.3, vol: 14 },
  BND: { name: 'Total Bond ETF', sector: 'bonds', beta: 0.1, vol: 6 },
  GLD: { name: 'Gold ETF', sector: 'gold', beta: 0.15, vol: 14 },
  COIN: { name: 'Coinbase', sector: 'crypto', beta: 3.0, vol: 90 },
  MSTR: { name: 'MicroStrategy', sector: 'crypto', beta: 3.5, vol: 100 },
  BTC: { name: 'Bitcoin', sector: 'crypto', beta: 3.2, vol: 80 },
  ETH: { name: 'Ethereum', sector: 'crypto', beta: 3.6, vol: 90 },
  HOOD: { name: 'Robinhood', sector: 'fin', beta: 2.0, vol: 60 },
};

export const SECTOR_LABEL: Record<string, string> = {
  tech: 'Big Tech',
  semis: 'Semiconductors',
  comm: 'Communications',
  consumer: 'Consumer',
  fin: 'Financials',
  health: 'Healthcare',
  staples: 'Consumer Staples',
  energy: 'Energy',
  etf_broad: 'Broad-market ETF',
  etf_tech: 'Tech ETF',
  etf_div: 'Dividend ETF',
  crypto: 'Crypto',
  bonds: 'Bonds',
  gold: 'Gold',
  other: 'Other',
};

const TECHY = new Set(['tech', 'semis', 'etf_tech']);
const EQUITY = new Set(['tech', 'semis', 'comm', 'consumer', 'fin', 'health', 'staples', 'energy', 'etf_broad', 'etf_tech', 'etf_div']);

function clamp(x: number, a: number, b: number) {
  return Math.max(a, Math.min(b, x));
}

export function corrOf(a: string, b: string): number {
  if (a === b) return 1;
  const sa = TICKERS[a]?.sector || 'other';
  const sb = TICKERS[b]?.sector || 'other';
  if (sa === sb) {
    if (sa === 'etf_broad') return 0.99;
    if (TECHY.has(sa)) return 0.86;
    return 0.78;
  }
  const techA = TECHY.has(sa), techB = TECHY.has(sb);
  if (techA && techB) return 0.82;
  if (sa === 'etf_broad' && EQUITY.has(sb)) return techB ? 0.85 : 0.74;
  if (sb === 'etf_broad' && EQUITY.has(sa)) return techA ? 0.85 : 0.74;
  if (sa === 'etf_tech' && EQUITY.has(sb)) return techB ? 0.88 : 0.6;
  if (sb === 'etf_tech' && EQUITY.has(sa)) return techA ? 0.88 : 0.6;
  if (sa === 'crypto' && sb === 'crypto') return 0.9;
  if (sa === 'crypto' || sb === 'crypto') return 0.34;
  if (sa === 'bonds' || sb === 'bonds') return (EQUITY.has(sa) || EQUITY.has(sb)) ? -0.28 : 0.1;
  if (sa === 'gold' || sb === 'gold') return 0.05;
  if (EQUITY.has(sa) && EQUITY.has(sb)) return 0.5;
  return 0.4;
}

export function parsePortfolio(text: string): RawPosition[] {
  if (!text) return [];
  const out: RawPosition[] = [];
  const chunks = text.split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
  for (const raw of chunks) {
    const c = raw.replace(/\s+/g, ' ').trim();
    const tickMatch = c.match(/\b([A-Za-z]{1,5})\b/g);
    if (!tickMatch) continue;
    let ticker: string | null = null;
    for (const t of tickMatch) {
      const T = t.toUpperCase();
      if (TICKERS[T]) { ticker = T; break; }
    }
    if (!ticker) {
      const stop = new Set(['AT', 'SHARES', 'SHARE', 'OF', 'THE', 'IN', 'AND']);
      const cand = tickMatch.map(t => t.toUpperCase()).filter(t => !stop.has(t) && t.length >= 2);
      if (cand.length) ticker = cand[0];
    }
    if (!ticker) continue;

    const pct = c.match(/(\d+(?:\.\d+)?)\s*%/);
    const priceM = c.match(/(?:at|@)\s*\$?\s*(\d[\d,]*(?:\.\d+)?)/i);
    const dollarM = c.match(/\$\s*(\d[\d,]*(?:\.\d+)?)\s*([kKmM])?/);
    const qtyM = c.match(/(\d[\d,]*(?:\.\d+)?)/);

    let value = 0, weightPct: number | null = null;
    if (pct) {
      weightPct = parseFloat(pct[1]);
    } else if (qtyM && priceM) {
      value = parseFloat(qtyM[1].replace(/,/g, '')) * parseFloat(priceM[1].replace(/,/g, ''));
    } else if (dollarM) {
      let v = parseFloat(dollarM[1].replace(/,/g, ''));
      if (dollarM[2] && dollarM[2].toLowerCase() === 'k') v *= 1000;
      if (dollarM[2] && dollarM[2].toLowerCase() === 'm') v *= 1e6;
      value = v;
    } else if (qtyM) {
      value = parseFloat(qtyM[1].replace(/,/g, '')) * 100;
    }
    out.push({ ticker, value, weightPct });
  }
  return out;
}

export function analyze(positions: RawPosition[]): AnalysisResult | null {
  if (!positions || !positions.length) return null;
  const hasPct = positions.some(p => p.weightPct != null);
  let items: AnalyzedPosition[] = positions.map(p => {
    const meta: TickerData = TICKERS[p.ticker] || { name: p.ticker, sector: 'other', beta: 1.1, vol: 34 };
    return { ...p, meta, w: 0 };
  });

  if (hasPct) {
    items.forEach(p => { if (p.weightPct == null) p.weightPct = 0; });
    const sp = items.reduce((a, p) => a + (p.weightPct || 0), 0) || 1;
    items.forEach(p => { p.w = (p.weightPct || 0) / sp; });
  } else {
    const total = items.reduce((a, p) => a + p.value, 0) || 1;
    items.forEach(p => { p.w = p.value / total; });
  }
  items.sort((a, b) => b.w - a.w);

  const beta = items.reduce((a, p) => a + p.w * p.meta.beta, 0);
  const vol = items.reduce((a, p) => a + p.w * p.meta.vol, 0);
  const hhi = items.reduce((a, p) => a + p.w * p.w, 0);
  const top = items[0];

  const sectors: Record<string, number> = {};
  items.forEach(p => { sectors[p.meta.sector] = (sectors[p.meta.sector] || 0) + p.w; });
  const sectorArr: SectorEntry[] = Object.entries(sectors)
    .map(([k, v]) => ({ key: k, label: SECTOR_LABEL[k] || k, w: v }))
    .sort((a, b) => b.w - a.w);
  const topSector = sectorArr[0];

  const effN = 1 / hhi;

  const topN = items.slice(0, Math.min(5, items.length));
  let cs = 0, cn = 0;
  for (let i = 0; i < topN.length; i++)
    for (let j = i + 1; j < topN.length; j++) {
      cs += corrOf(topN[i].ticker, topN[j].ticker);
      cn++;
    }
  const avgCorr = cn ? cs / cn : 0;

  const volComp = clamp(vol / 60, 0, 1) * 40;
  const betaComp = clamp(beta / 2, 0, 1) * 18;
  const concComp = clamp(top.w / 0.5, 0, 1) * 24;
  const sectorComp = clamp(topSector.w / 0.6, 0, 1) * 12;
  const corrComp = clamp((avgCorr - 0.4) / 0.5, 0, 1) * 6;
  const score = Math.round(clamp(volComp + betaComp + concComp + sectorComp + corrComp, 3, 97));

  let band: 'Low' | 'Moderate' | 'Elevated' | 'High';
  let bandColor: string;
  if (score < 32) { band = 'Low'; bandColor = 'var(--green)'; }
  else if (score < 52) { band = 'Moderate'; bandColor = 'var(--bone)'; }
  else if (score < 74) { band = 'Elevated'; bandColor = 'var(--amber)'; }
  else { band = 'High'; bandColor = 'var(--red)'; }

  const drawdown = +(beta * 10).toFixed(1);

  const flags: Flag[] = [];
  if (top.w >= 0.30) flags.push({ sev: 'high', title: 'Single-stock concentration',
    body: `${top.ticker} is ${Math.round(top.w * 100)}% of your book. One earnings miss moves your whole portfolio.` });
  if (topSector.w >= 0.5) flags.push({ sev: top.w >= 0.3 ? 'med' : 'high', title: 'Sector overlap',
    body: `${Math.round(topSector.w * 100)}% sits in ${topSector.label}. These names tend to fall together.` });
  if (avgCorr >= 0.7) flags.push({ sev: 'med', title: 'Low real diversification',
    body: `Your top holdings move together (avg correlation ${avgCorr.toFixed(2)}). You hold ~${effN.toFixed(1)} independent bets, not ${items.length}.` });
  if (beta >= 1.4) flags.push({ sev: 'med', title: 'High market sensitivity',
    body: `Portfolio beta is ${beta.toFixed(2)}× — expect amplified swings in both directions.` });
  const cryptoW = sectors['crypto'] || 0;
  if (cryptoW >= 0.08) flags.push({ sev: 'med', title: 'Crypto volatility',
    body: `${Math.round(cryptoW * 100)}% in crypto-linked names with 80%+ annualized volatility.` });
  if (!flags.length) flags.push({ sev: 'low', title: 'Well balanced',
    body: 'No single position dominates and exposures are spread across sectors. Solid base.' });
  if (score >= 52 && flags.length < 4) {
    const hasDiversifier = items.some(p => p.meta.sector === 'bonds' || p.meta.sector === 'gold');
    if (!hasDiversifier) flags.push({ sev: 'low', title: 'Few shock absorbers',
      body: 'No bonds, gold, or cash sleeve to cushion a drawdown.' });
  }

  return {
    items, score, band, bandColor,
    beta: +beta.toFixed(2), vol: Math.round(vol),
    hhi, effN: +effN.toFixed(1), avgCorr: +avgCorr.toFixed(2),
    sectorArr, topSector, top, drawdown, flags,
    nPositions: items.length,
    corrMatrix: topN.map(a => topN.map(b => corrOf(a.ticker, b.ticker))),
    corrTickers: topN.map(p => p.ticker),
  };
}

export function generateVerdict(r: AnalysisResult): Verdict {
  const pct = (w: number) => Math.round(w * 100);
  const top = r.top, sec = r.topSector;
  const cryptoW = r.sectorArr.find(s => s.key === 'crypto');

  let headline: string;
  if (top.w >= 0.35) headline = `${top.ticker} is steering your whole portfolio.`;
  else if (sec.w >= 0.55) headline = `You're making one big bet on ${sec.label.toLowerCase()}.`;
  else if (r.beta >= 1.45) headline = 'Your portfolio swings harder than the market.';
  else if (r.avgCorr >= 0.78 && r.nPositions >= 3) headline = "You own more tickers than actual diversification.";
  else if (r.band === 'Low') headline = 'Your portfolio is steady and well spread out.';
  else if (r.band === 'Moderate') headline = 'Reasonably balanced, with a few exposures to watch.';
  else headline = 'Solid base, but the risk is concentrated in a few places.';

  const s: string[] = [];
  if (top.w >= 0.3)
    s.push(`${top.ticker} alone is ${pct(top.w)}% of your money — one bad earnings call or headline moves your entire book.`);
  if (sec.w >= 0.5)
    s.push(`About ${pct(sec.w)}% sits in ${sec.label.toLowerCase()}, and those names tend to rise and fall together, so they don't really spread your risk.`);
  if (r.avgCorr >= 0.72 && r.nPositions >= 3)
    s.push(`You hold ${r.nPositions} positions, but they move so closely that it's really more like ${r.effN} independent bets.`);
  if (r.beta >= 1.4)
    s.push(`At a beta of ${r.beta}×, your swings are amplified both ways — in a 10% market drop you'd be down roughly ${r.drawdown}%.`);
  else
    s.push(`If the market fell 10%, this book would be down around ${r.drawdown}% — ${r.beta < 1 ? 'a little softer than' : 'about in line with'} the market.`);
  if (cryptoW && cryptoW.w >= 0.08)
    s.push(`And ${pct(cryptoW.w)}% in crypto-linked names piles high volatility on top of that.`);
  if (r.band === 'Low' && s.length <= 1)
    s.push('No single position dominates and your exposures are spread across sectors, so a stumble in any one area won\'t sink the whole thing.');

  let bottom: string;
  if (r.band === 'High') bottom = 'Bottom line: this is built for a strong market — trim the biggest name or add something uncorrelated to soften the downside.';
  else if (r.band === 'Elevated') bottom = 'Bottom line: it works while these names run, but they\'d fall together in a selloff.';
  else if (r.band === 'Moderate') bottom = 'Bottom line: nothing alarming — just keep an eye on your largest exposures.';
  else bottom = 'Bottom line: a resilient, diversified setup with no glaring single point of failure.';

  return { headline, body: s.slice(0, 3).join(' '), bottom };
}

export const SAMPLE_PORTFOLIO = '120 NVDA at $880\n200 VOO at $440\n80 MSFT at $410\n40 AMD at $165\n60 AAPL at $190\n15 COIN at $240';
