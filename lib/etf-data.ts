export const ETF_DATA: Record<string, { beta: number; sector: string; description: string }> = {
  // Broad US market
  VOO: { beta: 1.00, sector: "US Large Cap", description: "S&P 500" },
  VTI: { beta: 1.03, sector: "US Total Market", description: "Total US Stock Market" },
  SPY: { beta: 1.00, sector: "US Large Cap", description: "S&P 500" },
  IVV: { beta: 1.00, sector: "US Large Cap", description: "S&P 500" },
  QQQ: { beta: 1.15, sector: "US Tech-Heavy", description: "Nasdaq 100" },
  IWM: { beta: 1.20, sector: "US Small Cap", description: "Russell 2000" },
  DIA: { beta: 0.95, sector: "US Large Cap", description: "Dow Jones" },
  // Sectors
  XLK: { beta: 1.25, sector: "US Tech", description: "Technology Select" },
  XLF: { beta: 1.10, sector: "US Financials", description: "Financial Select" },
  XLE: { beta: 1.15, sector: "US Energy", description: "Energy Select" },
  XLV: { beta: 0.75, sector: "US Healthcare", description: "Healthcare Select" },
  XLY: { beta: 1.15, sector: "US Consumer Discretionary", description: "Consumer Disc Select" },
  XLP: { beta: 0.60, sector: "US Consumer Staples", description: "Consumer Staples Select" },
  XLU: { beta: 0.55, sector: "US Utilities", description: "Utilities Select" },
  XLI: { beta: 1.10, sector: "US Industrials", description: "Industrial Select" },
  XLB: { beta: 1.15, sector: "US Materials", description: "Materials Select" },
  XLRE: { beta: 0.95, sector: "US Real Estate", description: "Real Estate Select" },
  XLC: { beta: 1.05, sector: "US Communication", description: "Comm Services Select" },
  // International
  VXUS: { beta: 0.90, sector: "International", description: "Total International Stock" },
  VEA: { beta: 0.90, sector: "Developed International", description: "Developed Markets" },
  VWO: { beta: 1.05, sector: "Emerging Markets", description: "Emerging Markets" },
  EFA: { beta: 0.90, sector: "Developed International", description: "MSCI EAFE" },
  IEMG: { beta: 1.05, sector: "Emerging Markets", description: "Emerging Markets" },
  // Bonds
  BND: { beta: 0.05, sector: "US Bonds", description: "Total Bond Market" },
  AGG: { beta: 0.05, sector: "US Bonds", description: "US Aggregate Bond" },
  TLT: { beta: -0.10, sector: "Long Treasuries", description: "20+ Year Treasuries" },
  IEF: { beta: -0.05, sector: "Intermediate Treasuries", description: "7-10 Year Treasuries" },
  SHY: { beta: 0.00, sector: "Short Treasuries", description: "1-3 Year Treasuries" },
  HYG: { beta: 0.40, sector: "High Yield", description: "High Yield Corporate" },
  LQD: { beta: 0.15, sector: "Investment Grade", description: "IG Corporate Bonds" },
  // Specialty / commodities
  GLD: { beta: 0.10, sector: "Gold", description: "Gold" },
  SLV: { beta: 0.40, sector: "Silver", description: "Silver" },
  VNQ: { beta: 0.90, sector: "US REITs", description: "Real Estate" },
  // Popular thematic
  ARKK: { beta: 1.60, sector: "US Innovation", description: "ARK Innovation" },
  SMH: { beta: 1.55, sector: "US Semiconductors", description: "VanEck Semis" },
  SOXX: { beta: 1.55, sector: "US Semiconductors", description: "iShares Semis" },
};
