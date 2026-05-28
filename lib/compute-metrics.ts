import { Position } from "./parse-positions";
import { MarketData } from "./fetch-market-data";

export interface EnrichedPosition {
  ticker: string;
  shares: number;
  cost_basis_per_share: number | null;
  currentPrice: number | null;
  currentValue: number | null;
  weight_pct: number | null;
  sector: string | null;
  beta: number | null;
}

export interface PortfolioMetrics {
  positions: EnrichedPosition[];
  portfolio_value: number;
  sector_concentration: Record<string, number>;
  top_5_concentration_pct: number;
  portfolio_beta: number | null;
  unclassified_weight_pct: number;
  has_significant_unclassified: boolean;
  scenario_analysis: {
    spy_down_10_pct_loss: number | null;
    spy_down_20_pct_loss: number | null;
  };
}

export function computeMetrics(
  positions: Position[],
  marketData: MarketData[]
): PortfolioMetrics {
  const marketMap = new Map(marketData.map((m) => [m.ticker, m]));

  const enriched: EnrichedPosition[] = positions.map((p) => {
    const market = marketMap.get(p.ticker);
    const currentPrice = market?.currentPrice ?? null;
    const currentValue =
      currentPrice !== null ? p.shares * currentPrice : null;
    return {
      ticker: p.ticker,
      shares: p.shares,
      cost_basis_per_share: p.cost_basis_per_share,
      currentPrice,
      currentValue,
      weight_pct: null,
      sector: market?.sector ?? "Unclassified",
      beta: market?.beta ?? null,
    };
  });

  const portfolio_value = enriched.reduce(
    (sum, p) => sum + (p.currentValue ?? 0),
    0
  );

  for (const p of enriched) {
    p.weight_pct =
      portfolio_value > 0 && p.currentValue !== null
        ? (p.currentValue / portfolio_value) * 100
        : null;
  }

  // Sector concentration
  const sector_concentration: Record<string, number> = {};
  for (const p of enriched) {
    if (p.sector && p.weight_pct !== null) {
      sector_concentration[p.sector] =
        (sector_concentration[p.sector] ?? 0) + p.weight_pct;
    }
  }

  // Top 5 concentration
  const sorted = [...enriched]
    .filter((p) => p.weight_pct !== null)
    .sort((a, b) => (b.weight_pct ?? 0) - (a.weight_pct ?? 0));
  const top5 = sorted.slice(0, 5);
  const top_5_concentration_pct = top5.reduce(
    (sum, p) => sum + (p.weight_pct ?? 0),
    0
  );

  // Weighted portfolio beta over all positions with a known beta
  const positionsWithBeta = enriched.filter(
    (p) => p.beta !== null && p.weight_pct !== null
  );
  let portfolio_beta: number | null = null;
  if (positionsWithBeta.length > 0) {
    const totalWeightWithBeta = positionsWithBeta.reduce(
      (sum, p) => sum + (p.weight_pct ?? 0),
      0
    );
    if (totalWeightWithBeta > 0) {
      portfolio_beta =
        positionsWithBeta.reduce(
          (sum, p) => sum + (p.beta ?? 0) * (p.weight_pct ?? 0),
          0
        ) / totalWeightWithBeta;
    }
  }

  // Unclassified weight (positions where beta could not be determined)
  const unclassified_weight_pct = enriched
    .filter((p) => p.beta === null && p.weight_pct !== null)
    .reduce((sum, p) => sum + (p.weight_pct ?? 0), 0);

  const has_significant_unclassified = unclassified_weight_pct > 20;

  const scenario_analysis = {
    spy_down_10_pct_loss:
      portfolio_beta !== null ? portfolio_value * portfolio_beta * 0.1 : null,
    spy_down_20_pct_loss:
      portfolio_beta !== null ? portfolio_value * portfolio_beta * 0.2 : null,
  };

  return {
    positions: enriched,
    portfolio_value,
    sector_concentration,
    top_5_concentration_pct,
    portfolio_beta,
    unclassified_weight_pct,
    has_significant_unclassified,
    scenario_analysis,
  };
}
