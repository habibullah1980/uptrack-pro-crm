import { createClient } from '@/lib/supabase/client';
import type { User, UserRole } from '@/types';

export async function getUsers(): Promise<{ data: User[]; error: string | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false });

  return { data: (data as User[]) ?? [], error: error?.message ?? null };
}

export async function getUserById(userId: string): Promise<{ data: User | null; error: string | null }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  return { data: data as User | null, error: error?.message ?? null };
}

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error } = await supabase
    .from('users')
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', userId);

  return { error: error?.message ?? null };
}

export async function deleteUser(userId: string): Promise<{ error: string | null }> {
  const supabase = createClient();
  // Deleting from auth.users cascades to users table via FK
  const { error } = await supabase.auth.admin.deleteUser(userId);
  return { error: error?.message ?? null };
}
