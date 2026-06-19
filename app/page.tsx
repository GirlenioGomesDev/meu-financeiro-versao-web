import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase/server';

export default async function Home() {
  const supabase = createServerClient();
  if (!supabase && process.env.NODE_ENV === 'development') {
    redirect('/dashboard');
  }
  if (!supabase) redirect('/login');
  const { data: { user } } = await supabase.auth.getUser();
  redirect(user ? '/dashboard' : '/login');
}
