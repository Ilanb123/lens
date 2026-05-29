import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import { AnalyzeTool } from './AnalyzeTool';

export default async function AnalyzePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect('/login?next=/analyze');

  // Fetch this user's last 10 analyses for the history panel
  const { getSupabaseClient } = await import('@/lib/supabase');
  const adminClient = getSupabaseClient();
  const { data: history } = await adminClient
    .from('analyses')
    .select('id, created_at, metrics, analysis_text')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10);

  return <AnalyzeTool user={{ email: user.email ?? '' }} history={history ?? []} />;
}
