import { NextRequest, NextResponse } from "next/server";
import { parsePositions } from "@/lib/parse-positions";
import { fetchMarketData } from "@/lib/fetch-market-data";
import { computeMetrics } from "@/lib/compute-metrics";
import { generateRoast } from "@/lib/generate-roast";

export async function POST(req: NextRequest) {
  try {
    const { rawText } = await req.json();

    if (!rawText || typeof rawText !== "string" || rawText.trim().length === 0) {
      return NextResponse.json({ error: "No portfolio text provided" }, { status: 400 });
    }

    const positions = await parsePositions(rawText);

    if (positions.length === 0) {
      return NextResponse.json({ error: "empty_positions" }, { status: 422 });
    }

    const tickers = positions.map((p) => p.ticker);
    const marketData = await fetchMarketData(tickers);

    const metrics = computeMetrics(positions, marketData);

    if (metrics.portfolio_value === 0) {
      return NextResponse.json(
        { error: "Could not fetch market data for any of your tickers. Check they are valid US-listed symbols." },
        { status: 422 }
      );
    }

    const roast = await generateRoast(metrics);

    return NextResponse.json({ roast, metrics });
  } catch (err) {
    console.error("Roast API error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
