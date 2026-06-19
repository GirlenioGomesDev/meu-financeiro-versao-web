'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Moon, Search, Sun, X } from 'lucide-react';
import { startOfMonth } from 'date-fns';
import { useAccounts, useDebts, useGoals, useTransactions } from '@/hooks/useFinance';
import { useTable } from '@/hooks/useTable';
import { formatCurrency } from '@/lib/utils';

export function DashboardUtilities() {
  const transactions = useTransactions();
  const goals = useGoals();
  const debts = useDebts();
  const accounts = useAccounts();
  const invoices = useTable<{ id: string; user_id: string; amount: number; status: string; [key: string]: unknown }>('card_invoices', 'due_date');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const enabled = document.cookie.split('; ').includes('finance_theme=dark');
    setDark(enabled);
    document.documentElement.classList.toggle('dark', enabled);
  }, []);

  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    if (normalized.length < 2) return [];
    return [
      ...transactions.data.filter((item) => item.title.toLocaleLowerCase('pt-BR').includes(normalized)).slice(0, 5).map((item) => ({ id: `t-${item.id}`, title: item.title, detail: formatCurrency(item.amount), href: '/dashboard/transacoes', kind: 'Lançamento' })),
      ...goals.data.filter((item) => item.title.toLocaleLowerCase('pt-BR').includes(normalized)).slice(0, 3).map((item) => ({ id: `g-${item.id}`, title: item.title, detail: `${Math.round(Number(item.saved_amount) / Math.max(1, Number(item.target_amount)) * 100)}%`, href: '/dashboard/metas', kind: 'Meta' })),
      ...debts.data.filter((item) => `${item.description} ${item.creditor}`.toLocaleLowerCase('pt-BR').includes(normalized)).slice(0, 3).map((item) => ({ id: `d-${item.id}`, title: item.description, detail: formatCurrency(Number(item.current_amount) - Number(item.paid_amount)), href: '/dashboard/dividas', kind: 'Dívida' }))
    ];
  }, [debts.data, goals.data, query, transactions.data]);
  const summary = useMemo(() => {
    const current = transactions.data.filter((item) => new Date(item.date) >= startOfMonth(new Date()));
    const income = current.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0);
    const expenses = current.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0);
    const assets = accounts.data.reduce((sum, item) => sum + Number(item.balance), 0) + goals.data.reduce((sum, item) => sum + Number(item.saved_amount), 0);
    const liabilities = debts.data.filter((item) => item.status !== 'paid').reduce((sum, item) => sum + Math.max(0, Number(item.current_amount) - Number(item.paid_amount)), 0)
      + invoices.data.filter((item) => item.status === 'open' || item.status === 'closed').reduce((sum, item) => sum + Number(item.amount), 0);
    return { balance: income - expenses, netWorth: assets - liabilities };
  }, [accounts.data, debts.data, goals.data, invoices.data, transactions.data]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    document.cookie = `finance_theme=${next ? 'dark' : 'light'}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <>
      <div className="flex items-center gap-4 border-b bg-white px-4 py-2 text-xs md:px-8 dark-surface">
        <span className="hidden text-gray-500 md:inline">Saldo do mês <strong className={summary.balance >= 0 ? 'text-primary' : 'text-danger'}>{formatCurrency(summary.balance)}</strong></span>
        <span className="hidden h-4 w-px bg-gray-200 md:inline" />
        <span className="hidden text-gray-500 md:inline">Patrimônio <strong className={summary.netWorth >= 0 ? 'text-primary' : 'text-danger'}>{formatCurrency(summary.netWorth)}</strong></span>
        <div className="ml-auto flex gap-2">
          <button onClick={() => setSearchOpen(true)} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 hover:bg-gray-50" aria-label="Abrir busca global"><Search size={15} /> Buscar</button>
          <button onClick={toggleTheme} className="rounded-lg border p-1.5 hover:bg-gray-50" aria-label={dark ? 'Ativar modo claro' : 'Ativar modo escuro'}>{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
        </div>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[90] bg-black/45 p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Busca global" onMouseDown={(event) => event.target === event.currentTarget && setSearchOpen(false)}>
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-4 shadow-2xl dark-surface">
            <div className="flex items-center gap-3">
              <Search className="text-gray-400" />
              <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} className="h-11 flex-1 bg-transparent outline-none" placeholder="Buscar lançamentos, metas e dívidas..." />
              <button onClick={() => setSearchOpen(false)} aria-label="Fechar busca"><X /></button>
            </div>
            <div className="mt-3 max-h-96 divide-y overflow-y-auto">
              {results.map((item) => <Link key={item.id} href={item.href} onClick={() => setSearchOpen(false)} className="flex items-center justify-between py-3"><span><strong className="block text-sm">{item.title}</strong><small className="text-gray-400">{item.kind}</small></span><span className="text-sm">{item.detail}</span></Link>)}
              {query.length >= 2 && !results.length && <p className="py-8 text-center text-sm text-gray-500">Nenhum resultado encontrado.</p>}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
