import { createClient } from '@/lib/supabase/client';
import type { Sale, AddSaleFormData, PaginatedResponse } from '@/types';

const DEDUCTION_RATES: Record<string, number> = {
  '3D Animation': 15,
  '2D Animation': 15,
  'Video Editing': 15,
  'Web Design': 10,
  'Web Development': 10,
  SEO: 10,
  'Graphic Design': 10,
  Others: 0,
};

export function calculateDeduction(salesType: string, grossAmount: number) {
  const pct = DEDUCTION_RATES[salesType] ?? 0;
  const deductionAmount = (grossAmount * pct) / 100;
  const netAmount = grossAmount - deductionAmount;
  return { deductionPercentage: pct, deductionAmount, netAmount };
}

export async function addSale(
  data: AddSaleFormData,
  userId: string
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { deductionPercentage, deductionAmount, netAmount } = calculateDeduction(
    data.salesType,
    data.grossAmount
  );

  const { error } = await supabase.from('sales').insert({
    user_id: userId,
    client_name: data.clientName,
    project_name: data.projectName,
    sales_type: data.salesType,
    gross_amount: data.grossAmount,
    deduction_percentage: deductionPercentage,
    deduction_amount: deductionAmount,
    net_amount: netAmount,
    project_status: data.projectStatus,
    notes: data.notes,
  });

  return { error: error?.message ?? null };
}

export async function getSales(
  page = 1,
  pageSize = 20,
  filters?: { userId?: string; status?: string; salesType?: string }
): Promise<PaginatedResponse<Sale>> {
  const supabase = createClient();

  let query = supabase
    .from('sales')
    .select('*, user:users(id, full_name, email, role)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (filters?.userId) query = query.eq('user_id', filters.userId);
  if (filters?.status) query = query.eq('project_status', filters.status);
  if (filters?.salesType) query = query.eq('sales_type', filters.salesType);

  const { data, error, count } = await query;

  return {
    data: (data as Sale[]) ?? [],
    total: count ?? 0,
    page,
    pageSize,
    error: error?.message ?? null,
  };
}

export async function deleteSale(saleId: string): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error } = await supabase.from('sales').delete().eq('id', saleId);
  return { error: error?.message ?? null };
}
