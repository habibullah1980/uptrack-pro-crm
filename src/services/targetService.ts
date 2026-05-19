import { createClient } from '@/lib/supabase/client';
import type { Target } from '@/types';

export async function getTargets(
  month?: string
): Promise<{ data: Target[]; error: string | null }> {
  const supabase = createClient();

  let query = supabase
    .from('targets')
    .select('*, user:users(id, full_name, role)')
    .order('created_at', { ascending: false });

  if (month) query = query.eq('month', month);

  const { data, error } = await query;
  return { data: (data as Target[]) ?? [], error: error?.message ?? null };
}

export async function setTarget(
  userId: string,
  month: string,
  targetAmount: number,
  minThreshold = 70
): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { error } = await supabase.from('targets').upsert(
    {
      user_id: userId,
      month,
      target_amount: targetAmount,
      minimum_threshold: minThreshold,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,month' }
  );

  return { error: error?.message ?? null };
}

export async function getTargetProgress(
  userId: string,
  month: string
): Promise<{ achieved: number; target: number; pct: number; error: string | null }> {
  const supabase = createClient();

  const startOfMonth = `${month}-01`;
  const endOfMonth = new Date(
    new Date(startOfMonth).getFullYear(),
    new Date(startOfMonth).getMonth() + 1,
    0
  )
    .toISOString()
    .split('T')[0];

  const [{ data: targetData }, { data: salesData }] = await Promise.all([
    supabase
      .from('targets')
      .select('target_amount')
      .eq('user_id', userId)
      .eq('month', startOfMonth)
      .single(),
    supabase
      .from('sales')
      .select('net_amount')
      .eq('user_id', userId)
      .gte('created_at', startOfMonth)
      .lte('created_at', endOfMonth),
  ]);

  const target = (targetData as { target_amount: number } | null)?.target_amount ?? 0;
  const achieved = (salesData as { net_amount: number }[] | null)?.reduce(
    (sum, s) => sum + s.net_amount,
    0
  ) ?? 0;
  const pct = target > 0 ? Math.round((achieved / target) * 100) : 0;

  return { achieved, target, pct, error: null };
}
