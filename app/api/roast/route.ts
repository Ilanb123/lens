import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { parsePositions } from '@/lib/parse-positions';
import { fetchMarketData } from '@/lib/fetch-market-data';
import { computeMetrics } from '@/lib/compute-metrics';
import { generateRoast } from '@/lib/generate-roast';

export async function POST(req: NextRequest) {
  try {
    // Auth check
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll(); },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          },
        },
      },
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { rawText } = await req.json();
    if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
      return NextResponse.json({ error: 'No portfolio text provided' }, { status: 400 });
    }

    const positions = await parsePositions(rawText);
    if (positions.length === 0) {
      return NextResponse.json({ error: 'empty_positions' }, { status: 422 });
    }

    const tickers = positions.map(p => p.ticker);
    const marketData = await fetchMarketData(tickers);
    const metrics = computeMetrics(positions, marketData);

    if (metrics.portfolio_value === 0) {
      return NextResponse.json(
        { error: 'Could not fetch market data for any of your tickers. Check they are valid US-listed symbols.' },
        { status: 422 },
      );
    }

    // Fetch previous analyses for this user (most recent 5)
    const { getSupabaseClient } = await import('@/lib/supabase');
    const adminClient = getSupabaseClient();
    const { data: previousAnalyses } = await adminClient
      .from('analyses')
      .select('created_at, positions, metrics, analysis_text')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    const roast = await generateRoast(metrics, previousAnalyses ?? []);

    // Save this analysis
    await adminClient.from('analyses').insert({
      user_id: user.id,
      raw_text: rawText,
      positions,
      metrics,
      analysis_text: roast,
    });

    return NextResponse.json({ roast, metrics });
  } catch (err) {
    console.error('[/api/roast] error:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
