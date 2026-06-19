'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Camera } from 'lucide-react';
import { useAccounts, useDebts, useFinancialSummary, useGoals } from '@/hooks/useFinance';
import { useTable } from '@/hooks/useTable';
import { useUserContext } from '@/components/providers/UserContext';
import { Button, Card, LoadingState } from '@/components/ui';
import { formatCurrency } from '@/lib/utils';

export function PatrimonyPage() {
  const { userId } = useUserContext();
  const { loading } = useFinancialSummary();
  const accounts = useAccounts(); const goals = useGoals(); const debts = useDebts();
  const snapshots = useTable<{ id: string; user_id: string; month: string; assets: number; liabilities: number; net_worth: number; [key: string]: unknown }>('patrimony_snapshots', 'month');
  const chart = useMemo(() => [
    { name: 'Contas', value: accounts.data.reduce((sum, item) => sum + Number(item.balance), 0), color: '#2F8F6B' },
    { name: 'Metas', value: goals.data.reduce((sum, item) => sum + Number(item.saved_amount), 0), color: '#7DB7D9' },
    { name: 'Dívidas', value: debts.data.reduce((sum, item) => sum + Number(item.current_amount) - Number(item.paid_amount), 0), color: '#E96C5F' }
  ].filter((item) => item.value > 0), [accounts.data, debts.data, goals.data]);
  const totalAssets = accounts.data.reduce((sum, item) => sum + Number(item.balance), 0)
    + goals.data.reduce((sum, item) => sum + Number(item.saved_amount), 0);
  const totalLiabilities = debts.data.filter((item) => item.status !== 'paid')
    .reduce((sum, item) => sum + Math.max(0, Number(item.current_amount) - Number(item.paid_amount)), 0);
  async function snapshot() {
    const supabase = (await import('@/lib/supabase/client')).createBrowserClient();
    if (!supabase) return;
    const assets = chart.filter((item) => item.name !== 'Dívidas').reduce((sum, item) => sum + item.value, 0);
    const liabilities = chart.find((item) => item.name === 'Dívidas')?.value ?? 0;
    await supabase.from('patrimony_snapshots').upsert({ user_id: userId, month: format(new Date(), 'yyyy-MM'), account_balance: accounts.data.reduce((sum, item) => sum + Number(item.balance), 0), goals_saved: goals.data.reduce((sum, item) => sum + Number(item.saved_amount), 0), debts: liabilities, assets, liabilities, net_worth: assets - liabilities }, { onConflict: 'user_id,month' });
    await snapshots.refresh();
  }
  if (loading) return <LoadingState />;
  return <div className="space-y-6"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-primary">A fotografia completa</p><h1 className="text-3xl font-semibold">Patrimônio</h1><p className="text-gray-500">Ativos menos passivos: o que você construiu.</p></div><Button onClick={snapshot}><Camera size={18} /> Registrar mês atual</Button></div><div className="grid gap-4 sm:grid-cols-3"><Card><p className="text-sm text-gray-500">Ativos</p><p className="mt-2 text-2xl font-semibold text-primary">{formatCurrency(totalAssets)}</p></Card><Card><p className="text-sm text-gray-500">Passivos</p><p className="mt-2 text-2xl font-semibold text-danger">{formatCurrency(totalLiabilities)}</p></Card><Card><p className="text-sm text-gray-500">Patrimônio líquido</p><p className="mt-2 text-2xl font-semibold">{formatCurrency(totalAssets-totalLiabilities)}</p></Card></div><div className="grid gap-6 lg:grid-cols-2"><Card><h2 className="font-semibold">Composição</h2><div className="h-72"><ResponsiveContainer><PieChart><Pie data={chart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={100}>{chart.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip formatter={(value: number) => formatCurrency(value)} /></PieChart></ResponsiveContainer></div></Card><Card><h2 className="mb-4 font-semibold">Evolução mensal</h2><div className="divide-y">{snapshots.data.map((item) => <div key={item.id} className="flex justify-between py-3"><span>{item.month}</span><strong className={Number(item.net_worth) >= 0 ? 'text-primary' : 'text-danger'}>{formatCurrency(item.net_worth)}</strong></div>)}</div></Card></div></div>;
}
