import Anthropic from '@anthropic-ai/sdk';
import { ANALYSIS_SYSTEM_PROMPT } from '@/prompts/roast-system-prompt';
import { PortfolioMetrics } from './compute-metrics';

interface PreviousAnalysis {
  created_at: string;
  positions: Array<{ ticker: string; shares: number; weight_pct: number | null }>;
  metrics: PortfolioMetrics;
  analysis_text: string;
}

function formatMetricsForPrompt(metrics: PortfolioMetrics): string {
  const fmt = (n: number) =>
    n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const pct = (n: number) => n.toFixed(1) + '%';

  const lines: string[] = [];

  lines.push('PORTFOLIO SUMMARY');
  lines.push(`Total Value: ${fmt(metrics.portfolio_value)}`);
  lines.push(`Portfolio Beta: ${metrics.portfolio_beta !== null ? metrics.portfolio_beta.toFixed(2) : 'N/A'}`);
  lines.push(`Top 5 Concentration: ${pct(metrics.top_5_concentration_pct)}`);
  lines.push('');

  lines.push('POSITIONS:');
  for (const p of metrics.positions) {
    const val = p.currentValue !== null ? fmt(p.currentValue) : 'N/A';
    const wt = p.weight_pct !== null ? pct(p.weight_pct) : 'N/A';
    const beta = p.beta !== null ? p.beta.toFixed(2) : 'N/A';
    const sector = p.sector ?? 'Unknown';
    const gainLoss =
      p.cost_basis_per_share !== null && p.currentPrice !== null
        ? ` | Gain/Loss: ${pct(((p.currentPrice - p.cost_basis_per_share) / p.cost_basis_per_share) * 100)}`
        : '';
    lines.push(
      `${p.ticker}: ${p.shares} shares @ ${p.currentPrice !== null ? fmt(p.currentPrice) : 'N/A'} = ${val} (${wt} of portfolio) | Beta: ${beta} | Sector: ${sector}${gainLoss}`,
    );
  }

  lines.push('');
  lines.push('SECTOR CONCENTRATION:');
  for (const [sector, pctVal] of Object.entries(metrics.sector_concentration).sort(([, a], [, b]) => b - a)) {
    lines.push(`${sector}: ${pct(pctVal)}`);
  }

  lines.push('');
  lines.push('SCENARIO ANALYSIS (SPY-based):');
  if (metrics.scenario_analysis.spy_down_10_pct_loss !== null) {
    lines.push(`SPY -10%: estimated portfolio loss of ${fmt(metrics.scenario_analysis.spy_down_10_pct_loss)}`);
  }
  if (metrics.scenario_analysis.spy_down_20_pct_loss !== null) {
    lines.push(`SPY -20%: estimated portfolio loss of ${fmt(metrics.scenario_analysis.spy_down_20_pct_loss)}`);
  }

  if (metrics.unclassified_weight_pct > 0) {
    lines.push('');
    lines.push('CLASSIFICATION NOTE:');
    lines.push(`${metrics.unclassified_weight_pct.toFixed(1)}% of portfolio by weight could not be beta-classified.`);
    lines.push(`has_significant_unclassified: ${metrics.has_significant_unclassified}`);
    if (metrics.has_significant_unclassified) {
      lines.push(`Beta and scenario figures above cover only the ${(100 - metrics.unclassified_weight_pct).toFixed(1)}% of the portfolio that was classifiable.`);
    }
  }

  return lines.join('\n');
}

function formatHistoryForPrompt(previous: PreviousAnalysis[]): string {
  if (!previous.length) return '';

  const lines = [
    '',
    '---',
    'USER ANALYSIS HISTORY (most recent first):',
  ];

  for (const a of previous) {
    const date = new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const m = a.metrics;
    const topPositions = [...(m.positions ?? [])]
      .sort((x, y) => (y.weight_pct ?? 0) - (x.weight_pct ?? 0))
      .slice(0, 4)
      .map(p => `${p.ticker} ${p.weight_pct?.toFixed(0)}%`)
      .join(', ');
    const beta = m.portfolio_beta !== null ? m.portfolio_beta.toFixed(2) : 'N/A';
    const loss10 = m.scenario_analysis.spy_down_10_pct_loss !== null
      ? `−$${Math.abs(m.scenario_analysis.spy_down_10_pct_loss).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
      : 'N/A';
    lines.push(`[${date}] Holdings: ${topPositions} | Beta: ${beta}× | SPY −10%: ${loss10}`);
  }

  lines.push(
    '',
    'When relevant, note changes since the user\'s last analysis — shifts in concentration, rising or falling beta, new positions, reduced diversification. Do not force a comparison if the portfolio is very similar or if there is only one prior entry.',
    '---',
  );

  return lines.join('\n');
}

export async function generateRoast(metrics: PortfolioMetrics, previousAnalyses: PreviousAnalysis[] = []): Promise<string> {
  const client = new Anthropic();
  const portfolioData = formatMetricsForPrompt(metrics);
  const historyContext = formatHistoryForPrompt(previousAnalyses);

  console.log('=== STRUCTURED DATA SENT TO CLAUDE ===');
  console.log(JSON.stringify(metrics, null, 2));
  if (previousAnalyses.length) {
    console.log(`[generate-roast] Including ${previousAnalyses.length} previous analyses as context`);
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 1024,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Here is the portfolio data:\n\n${portfolioData}${historyContext}\n\nGenerate the risk analysis.`,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type from Claude');
  return content.text;
}
