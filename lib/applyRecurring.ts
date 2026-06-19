import { format, getDaysInMonth } from 'date-fns';
import type { SupabaseClient } from '@supabase/supabase-js';

export async function applyRecurringEntries(supabase: SupabaseClient, userId: string) {
  const now = new Date(), month = format(now, 'yyyy-MM');
  const { data, error } = await supabase.from('recurring_entries').select('*').eq('user_id', userId).eq('active', true);
  if (error || !data) return;
  for (const entry of data) {
    const day = Math.min(Number(entry.day), getDaysInMonth(now));
    if (day > now.getDate()) continue;
    const { data: existing } = await supabase.from('transactions').select('id').eq('user_id', userId).eq('title', entry.title).gte('date', `${month}-01`).lt('date', `${format(new Date(now.getFullYear(), now.getMonth() + 1, 1), 'yyyy-MM-dd')}`).limit(1);
    if (existing?.length) continue;
    await supabase.from('transactions').insert({ user_id: userId, type: entry.type, title: entry.title, amount: entry.amount, category: entry.category, date: new Date(`${month}-${String(day).padStart(2, '0')}T12:00:00`).toISOString(), note: 'Lançamento automático (recorrente)' });
  }
}
