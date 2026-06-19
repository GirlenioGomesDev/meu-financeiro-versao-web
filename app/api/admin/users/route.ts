import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = createServerClient();
  if (!supabase) return NextResponse.json({ error: 'Supabase não configurado' }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!profile?.is_admin) return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
  const { data, error } = await supabase.from('profiles').select('id,name,created_at,is_admin').order('created_at', { ascending: false });
  return NextResponse.json(error ? { error: error.message } : { users: data }, { status: error ? 500 : 200 });
}
