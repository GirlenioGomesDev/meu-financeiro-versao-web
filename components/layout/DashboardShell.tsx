'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  BadgeDollarSign, BarChart3, BookHeart, CalendarDays,
  ChevronLeft, CircleDollarSign, CreditCard, Goal, HandCoins,
  LayoutDashboard, LogOut, Menu, NotebookPen, PiggyBank, Settings,
  Shield, Sparkles, WalletCards, X
} from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import { UserContextProvider } from '@/components/providers/UserContext';
import { DashboardUtilities } from './DashboardUtilities';

const items = [
  ['Visão geral', '/dashboard', LayoutDashboard],
  ['Lançamentos', '/dashboard/transacoes', BadgeDollarSign],
  ['Metas e sonhos', '/dashboard/metas', Goal],
  ['Cartões', '/dashboard/cartoes', CreditCard],
  ['Contas', '/dashboard/contas', WalletCards],
  ['Dívidas', '/dashboard/dividas', CircleDollarSign],
  ['Empréstimos', '/dashboard/emprestimos', HandCoins],
  ['Patrimônio', '/dashboard/patrimonio', PiggyBank],
  ['Calendário', '/dashboard/calendario', CalendarDays],
  ['Diário', '/dashboard/diario', NotebookPen],
  ['Hábitos', '/dashboard/habitos', Sparkles],
  ['Relatórios', '/dashboard/relatorios', BarChart3],
  ['Ajustes', '/dashboard/ajustes', Settings]
] as const;

export function DashboardShell({
  children,
  currentUser
}: {
  children: React.ReactNode;
  currentUser: { id: string; name: string; isAdmin: boolean };
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const targetId = currentUser.isAdmin ? params.get('user_id') : null;
  const [targetName, setTargetName] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const viewingId = targetId || currentUser.id;

  useEffect(() => {
    if (!targetId) { setTargetName(null); return; }
    const supabase = createBrowserClient();
    void supabase?.from('profiles').select('name').eq('id', targetId).single()
      .then(({ data }) => setTargetName(data?.name ?? 'usuário'));
  }, [targetId]);

  async function logout() {
    await createBrowserClient()?.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  const query = targetId ? `?user_id=${targetId}` : '';
  return (
    <UserContextProvider value={{ userId: viewingId, userName: targetName || currentUser.name, isAdmin: currentUser.isAdmin }}>
      <div className="min-h-screen bg-[#f5f7f6]">
        <aside className={cn('fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0d1713] text-white transition-transform md:translate-x-0', mobileOpen ? 'translate-x-0' : '-translate-x-full')}>
          <div className="flex h-20 items-center justify-between px-6">
            <Link href={`/dashboard${query}`} className="flex items-center gap-3 font-semibold">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary"><BookHeart size={22} /></span>
              <span>Meu Diário<br /><small className="font-normal text-white/45">Financeiro</small></span>
            </Link>
            <button className="md:hidden" aria-label="Fechar menu" onClick={() => setMobileOpen(false)}><X /></button>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
            {items.map(([label, href, Icon]) => {
              const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
              return (
                <Link key={href} href={`${href}${query}`} onClick={() => setMobileOpen(false)} className={cn('flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition', active ? 'bg-primary text-white' : 'text-white/65 hover:bg-white/5 hover:text-white')}>
                  <Icon size={19} /><span>{label}</span>
                </Link>
              );
            })}
            {currentUser.isAdmin && (
              <Link href="/admin" className={cn('flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition', pathname.startsWith('/admin') ? 'bg-primary' : 'text-white/65 hover:bg-white/5 hover:text-white')}>
                <Shield size={19} /> Administração
              </Link>
            )}
          </nav>
          <div className="border-t border-white/10 p-4">
            <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white" aria-label="Sair da conta">
              <LogOut size={18} /> Sair
            </button>
          </div>
        </aside>
        <div className="md:pl-72">
          {targetId && (
            <div className="flex items-center justify-center gap-2 bg-warning px-4 py-2 text-center text-sm font-medium text-black">
              <Shield size={16} /> Visualizando a conta de <strong>{targetName ?? '...'}</strong>
              <Link href={currentUser.isAdmin ? '/admin' : '/dashboard'} className="ml-2 inline-flex items-center underline"><ChevronLeft size={15} /> Sair da visualização</Link>
            </div>
          )}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200/70 bg-white/85 px-4 backdrop-blur md:px-8">
            <button className="md:hidden" aria-label="Abrir menu" onClick={() => setMobileOpen(true)}><Menu /></button>
            <div className="hidden text-sm text-gray-500 md:block">Organize com calma. Decida com clareza.</div>
            <div className="ml-auto flex items-center gap-3">
              <div className="text-right"><p className="text-sm font-semibold">{targetName || currentUser.name}</p><p className="text-xs text-gray-400">{targetId ? 'Conta visualizada' : 'Minha conta'}</p></div>
              <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{(targetName || currentUser.name).charAt(0).toUpperCase()}</div>
            </div>
          </header>
          <DashboardUtilities />
          <main className="p-4 pb-24 md:p-8">{children}</main>
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-white px-1 py-2 md:hidden">
          {items.slice(0, 5).map(([label, href, Icon]) => <Link key={href} href={`${href}${query}`} className={cn('flex flex-col items-center gap-1 text-[10px]', pathname === href ? 'text-primary' : 'text-gray-500')}><Icon size={20} />{label.split(' ')[0]}</Link>)}
        </nav>
        {mobileOpen && <button className="fixed inset-0 z-40 bg-black/40 md:hidden" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}
      </div>
    </UserContextProvider>
  );
}
