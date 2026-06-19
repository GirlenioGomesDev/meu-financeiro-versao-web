import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { createServerClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { applyRecurringEntries } from '@/lib/applyRecurring';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerClient();
  if (!supabase) {
    return <Suspense><DashboardShell currentUser={{ id: '', name: 'Modo de configuração', isAdmin: false }}>{children}</DashboardShell></Suspense>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  void applyRecurringEntries(supabase, user.id).catch(() => undefined);
  const { data: profile } = await supabase.from('profiles').select('name,is_admin').eq('id', user.id).single();
  return (
    <Suspense>
      <DashboardShell currentUser={{ id: user.id, name: profile?.name || user.email?.split('@')[0] || 'Usuário', isAdmin: Boolean(profile?.is_admin) }}>
        {children}
      </DashboardShell>
    </Suspense>
  );
}
