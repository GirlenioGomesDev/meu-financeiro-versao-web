'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PostgrestError } from '@supabase/supabase-js';
import { createBrowserClient } from '@/lib/supabase/client';
import { useUserContext } from '@/components/providers/UserContext';
import { useToast } from '@/components/providers/ToastProvider';

export type DatabaseRow = { id: string; user_id: string; [key: string]: unknown };

export function useTable<T extends DatabaseRow>(table: string, orderColumn = 'created_at') {
  const { userId } = useUserContext();
  const toast = useToast();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const supabase = createBrowserClient();
    if (!supabase || !userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await supabase.from(table).select('*').eq('user_id', userId).order(orderColumn, { ascending: false });
    if (result.error) toast(result.error.message, 'error');
    else setData((result.data ?? []) as T[]);
    setLoading(false);
  }, [orderColumn, table, toast, userId]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function create(values: Omit<T, 'id' | 'user_id'> | Array<Omit<T, 'id' | 'user_id'>>) {
    const supabase = createBrowserClient();
    if (!supabase) return { error: { message: 'Configure o Supabase para salvar dados.' } as PostgrestError };
    const rows = (Array.isArray(values) ? values : [values]).map((item) => ({ ...item, user_id: userId }));
    const result = await supabase.from(table).insert(rows as Array<Record<string, unknown>>);
    if (result.error) toast(result.error.message, 'error');
    else { toast('Registro salvo.'); await refresh(); }
    return result;
  }

  async function update(id: string, values: Partial<T>) {
    const supabase = createBrowserClient();
    if (!supabase) return;
    const result = await supabase.from(table).update(values as Record<string, unknown>).eq('id', id).eq('user_id', userId);
    if (result.error) toast(result.error.message, 'error');
    else { toast('Alterações salvas.'); await refresh(); }
  }

  async function remove(id: string) {
    const supabase = createBrowserClient();
    if (!supabase) return;
    const result = await supabase.from(table).delete().eq('id', id).eq('user_id', userId);
    if (result.error) toast(result.error.message, 'error');
    else { toast('Registro removido.'); await refresh(); }
  }

  return { data, loading, create, update, remove, refresh };
}
