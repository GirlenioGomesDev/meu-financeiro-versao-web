'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { differenceInCalendarDays, format, parseISO, subDays } from 'date-fns';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CircleDollarSign, PiggyBank, Plus, Target } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { useDebts, useFinancialSummary, useGoals, useTransactions } from '@/hooks/useFinance';
import { useTable } from '@/hooks/useTable';
import { Card, EmptyState, LoadingState, Progress } from '@/components/ui';
import { formatCurrency, formatShortDate } from '@/lib/utils';
import { useUserContext } from '@/components/providers/UserContext';

export function DashboardHome() {
  const { userName } = useUserContext();
  const { summary, loading } = useFinancialSummary();
  const transactions = useTransactions();
  const goals = useGoals();
  const debts = useDebts();
  const invoices = useTable<{id:string;user_id:string;due_date:string;amount:number;status:string;reference_month:string;[key:string]:unknown}>('card_invoices','due_date');
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  const chart = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = subDays(new Date(), 6 - index);
    const total = transactions.data.filter((item) => item.type === 'expense' && format(new Date(item.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')).reduce((sum, item) => sum + Number(item.amount), 0);
    return { day: format(day, 'EEE').replace('.', ''), total };
  }), [transactions.data]);

  const upcoming = useMemo(()=>[...debts.data.filter(d=>d.status!=='paid').map(d=>({id:d.id,title:d.description,date:d.due_date,amount:Math.max(0,Number(d.current_amount)-Number(d.paid_amount)),kind:'Dívida'})),...invoices.data.filter(i=>i.status!=='paid').map(i=>({id:i.id,title:`Fatura ${i.reference_month}`,date:i.due_date,amount:Number(i.amount),kind:'Fatura'}))].filter(e=>{const diff=differenceInCalendarDays(parseISO(e.date),new Date());return diff>=0&&diff<=14}).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4),[debts.data,invoices.data]);

  if (loading) return <LoadingState />;
  const cards = [
    ['Receitas do mês', summary.income, ArrowUpRight, 'text-primary', 'bg-emerald-50'],
    ['Despesas do mês', summary.expenses, ArrowDownRight, 'text-danger', 'bg-red-50'],
    ['Saldo do mês', summary.balance, CircleDollarSign, summary.balance >= 0 ? 'text-primary' : 'text-danger', 'bg-blue-50'],
    ['Patrimônio líquido', summary.netWorth, PiggyBank, summary.netWorth >= 0 ? 'text-primary' : 'text-danger', 'bg-violet-50']
  ] as const;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-medium text-primary">{greeting}, {userName.split(' ')[0]} 👋</p><h1 className="mt-1 text-3xl font-semibold">Sua visão financeira</h1><p className="mt-1 text-gray-500">Um retrato claro do seu mês.</p></div>
        <Link href="/dashboard/transacoes?novo=1" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white"><Plus size={18} /> Novo lançamento</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, color, bg]) => <Card key={label}><div className="flex items-start justify-between"><div><p className="text-sm text-gray-500">{label}</p><p className={`mt-3 text-2xl font-semibold ${color}`}>{formatCurrency(value)}</p></div><span className={`rounded-xl p-2.5 ${bg} ${color}`}><Icon size={20} /></span></div></Card>)}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <Card>
          <div className="mb-5"><h2 className="font-semibold">Gastos nos últimos 7 dias</h2><p className="text-sm text-gray-500">Acompanhe o ritmo das suas despesas.</p></div>
          <div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ee" /><XAxis dataKey="day" axisLine={false} tickLine={false} /><Tooltip formatter={(value: number) => formatCurrency(value)} cursor={{ fill: '#f5f7f6' }} /><Bar dataKey="total" fill="#2F8F6B" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div>
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold">Metas em movimento</h2><p className="text-sm text-gray-500">Continue avançando.</p></div><Target className="text-primary" /></div>
          <div className="space-y-5">
            {goals.data.slice(0, 3).map((goal) => { const percentage = Number(goal.target_amount) ? Number(goal.saved_amount) / Number(goal.target_amount) * 100 : 0; return <div key={goal.id}><div className="mb-2 flex justify-between text-sm"><span>{goal.emoji || '🎯'} {goal.title}</span><strong>{percentage.toFixed(0)}%</strong></div><Progress value={percentage} color={goal.color} /><p className="mt-1 text-xs text-gray-400">{formatCurrency(goal.saved_amount)} de {formatCurrency(goal.target_amount)}</p></div>; })}
            {!goals.data.length && <EmptyState title="Nenhuma meta ainda" description="Crie algo bonito para perseguir." />}
          </div>
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Últimos lançamentos</h2><Link href="/dashboard/transacoes" className="flex items-center gap-1 text-sm text-primary">Ver todos <ArrowRight size={15} /></Link></div>
          <div className="divide-y">
            {transactions.data.slice(0, 5).map((item) => <div key={item.id} className="flex items-center gap-3 py-3"><span className={`grid h-10 w-10 place-items-center rounded-xl ${item.type === 'income' ? 'bg-emerald-50 text-primary' : 'bg-red-50 text-danger'}`}>{item.type === 'income' ? <ArrowUpRight /> : <ArrowDownRight />}</span><div className="min-w-0 flex-1"><p className="truncate font-medium">{item.title}</p><p className="text-xs text-gray-400">{item.category} · {formatShortDate(item.date)}</p></div><strong className={item.type === 'income' ? 'text-primary' : 'text-danger'}>{item.type === 'income' ? '+' : '-'} {formatCurrency(item.amount)}</strong></div>)}
            {!transactions.data.length && <EmptyState title="Sem lançamentos" />}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">Próximos compromissos</h2><p className="mb-4 text-sm text-gray-500">Despesas previstas nos próximos 7 dias.</p>
          <div className="space-y-3">
            {upcoming.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-xl bg-amber-50 p-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-warning"><CircleDollarSign /></span><div className="flex-1"><p className="font-medium">{item.title}</p><p className="text-xs text-gray-500">{item.kind} · {formatShortDate(item.date)}</p></div><strong>{formatCurrency(item.amount)}</strong></div>)}
            {!upcoming.length && <EmptyState title="Agenda tranquila" description="Nenhuma despesa prevista para os próximos 7 dias." />}
          </div>
        </Card>
      </div>
    </div>
  );
}
