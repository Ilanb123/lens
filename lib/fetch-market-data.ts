import YahooFinance from "yahoo-finance2";
import { ETF_DATA } from "./etf-data";

export interface MarketData {
  ticker: string;
  currentPrice: number | null;
  sector: string | null;
  beta: number | null;
}

const yf = new YahooFinance();

export async function fetchMarketData(tickers: string[]): Promise<MarketData[]> {
  const results: MarketData[] = [];

  for (const ticker of tickers) {
    try {
      const quote = await yf.quoteSummary(ticker, {
        modules: ["price", "summaryProfile", "defaultKeyStatistics"],
      });

      const currentPrice = quote.price?.regularMarketPrice ?? null;

      // ETF lookup takes priority over Yahoo Finance for beta and sector
      const etf = ETF_DATA[ticker];
      const sector = etf?.sector ?? quote.summaryProfile?.sector ?? "Unclassified";
      const rawBeta = quote.defaultKeyStatistics?.beta;
      const beta = etf?.beta ?? (rawBeta != null ? Number(rawBeta) : null);

      console.log(`[market-data] ${ticker}: currentPrice=${currentPrice}, sector=${sector}, beta=${beta}${etf ? " (ETF lookup)" : ""}`);
      results.push({ ticker, currentPrice, sector, beta });
    } catch (err) {
      console.log(`[market-data] ${ticker}: FAILED — ${err}`);
      results.push({ ticker, currentPrice: null, sector: "Unclassified", beta: null });
    }
  }

  return results;
}
