'use client';

import { useEffect, useMemo, useState } from 'react';
import { addMonths, format, startOfMonth } from 'date-fns';
import { Copy, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useTransactions } from '@/hooks/useFinance';
import type { Transaction, TransactionType } from '@/types/finance';
import { DEFAULT_CATEGORIES } from '@/types/finance';
import { Button, Card, EmptyState, Input, Label, LoadingState, Progress, Select, Textarea } from '@/components/ui';
import { useTable } from '@/hooks/useTable';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatCurrency, formatShortDate, localISODate } from '@/lib/utils';
import { createBrowserClient } from '@/lib/supabase/client';
import { useUserContext } from '@/components/providers/UserContext';
import { useToast } from '@/components/providers/ToastProvider';

type FormState = {
  type: TransactionType; title: string; amount: string; category: string; date: string;
  responsible: string; note: string; installments: number;
};
const initial: FormState = { type: 'expense', title: '', amount: '', category: 'outros', date: localISODate(), responsible: '', note: '', installments: 1 };

export function TransactionsPage() {
  const searchParams = useSearchParams();
  const { userId } = useUserContext();
  const toast = useToast();
  const store = useTransactions();
  const budgets = useTable<{id:string;user_id:string;category:string;limit_amount:number;[key:string]:unknown}>('budget_envelopes','category');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [form, setForm] = useState<FormState>(initial);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [month, setMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [confirmTarget, setConfirmTarget] = useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteMode, setDeleteMode] = useState<'single' | 'group' | null>(null);
  useEffect(() => { if (searchParams.get('novo')) setOpen(true); }, [searchParams]);

  const filtered = useMemo(() => store.data.filter((item) =>
    item.date.startsWith(month) && (type === 'all' || item.type === type)
    && `${item.title} ${item.category} ${item.responsible ?? ''}`.toLowerCase().includes(search.toLowerCase())
  ), [month, search, store.data, type]);
  const grouped = filtered.reduce<Record<string, typeof filtered>>((result, item) => {
    const key = item.date.slice(0, 10);
    (result[key] ??= []).push(item);
    return result;
  }, {});
  const categoryTotals = useMemo(() => store.data.filter(i => i.type === 'expense' && i.date.startsWith(month)).reduce<Record<string,number>>((a,i)=>({...a,[i.category]:(a[i.category]??0)+Number(i.amount)}),{}),[month,store.data]);

  function edit(item: Transaction) {
    setEditing(item);
    setForm({ type: item.type, title: item.title, amount: String(item.amount), category: item.category, date: item.date.slice(0, 10), responsible: item.responsible ?? '', note: item.note ?? '', installments: item.installment_total ?? 1 });
    setOpen(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const base = {
      type: form.type, title: form.title, amount: Number(form.amount), category: form.category,
      date: new Date(`${form.date}T12:00:00`).toISOString(), responsible: form.responsible || null,
      note: form.note || null, purchase_location: null, source_bank: null, paid_at: null,
      card_id: null, account_id: null, created_at: new Date().toISOString()
    };
    try { if (editing) {
      await store.update(editing.id, base);
    } else {
      const groupId = form.installments > 1 ? crypto.randomUUID() : null;
      const rows = Array.from({ length: form.installments }, (_, index) => ({
        ...base,
        date: addMonths(new Date(base.date), index).toISOString(),
        installment_current: form.installments > 1 ? index + 1 : null,
        installment_total: form.installments > 1 ? form.installments : null,
        installment_group_id: groupId
      }));
      await store.create(rows);
    }
    setOpen(false); setEditing(null); setForm(initial);
    } finally { setSaving(false); }
  }

  async function duplicate(item: Transaction) {
    const {
      id: _id,
      user_id: _userId,
      created_at: _createdAt,
      ...values
    } = item;
    void _id;
    void _userId;
    void _createdAt;
    await store.create({
      ...values,
      title: `${item.title} (cópia)`,
      date: new Date().toISOString(),
      installment_current: null,
      installment_total: null,
      installment_group_id: null
    });
  }

  if (store.loading) return <LoadingState />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-primary">Movimentações</p><h1 className="text-3xl font-semibold">Lançamentos</h1><p className="text-gray-500">Tudo o que entra e sai, sem mistério.</p></div><Button onClick={() => { setEditing(null); setForm(initial); setOpen(true); }}><Plus size={18} /> Novo lançamento</Button></div>
      <Card className="grid gap-3 md:grid-cols-[1fr_170px_170px]">
        <div className="relative"><Search className="absolute left-3 top-3 text-gray-400" size={19} /><Input className="pl-10" placeholder="Buscar por nome, categoria..." value={search} onChange={(event) => setSearch(event.target.value)} /></div>
        <Input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        <Select value={type} onChange={(event) => setType(event.target.value)}><option value="all">Todos os tipos</option><option value="income">Receitas</option><option value="expense">Despesas</option></Select>
      </Card>
      {budgets.data.some(b=>Number(b.limit_amount)>0)&&<Card><h2 className="mb-4 font-semibold">Orçamento por categoria</h2><div className="grid gap-4 md:grid-cols-2">{budgets.data.filter(b=>Number(b.limit_amount)>0).map(b=>{const spent=categoryTotals[b.category]??0,pct=spent/Number(b.limit_amount)*100,cat=DEFAULT_CATEGORIES.find(c=>c.id===b.category);return <div key={b.id}><div className="mb-1 flex justify-between text-xs"><span>{cat?.icon} {cat?.name??b.category}</span><span>{formatCurrency(spent)} / {formatCurrency(b.limit_amount)}</span></div><Progress value={pct} color={pct>=100?'#E96C5F':'#2F8F6B'}/></div>})}</div></Card>}
      <div className="space-y-5">
            {Object.entries(grouped).map(([date, items]) => <Card key={date} className="p-0"><div className="flex items-center justify-between border-b px-5 py-3"><strong className="text-sm">{formatShortDate(date)}</strong><span className="text-xs text-gray-400">{items.length} lançamento(s)</span></div><div className="divide-y">{items.map((item) => <div key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-gray-50">{DEFAULT_CATEGORIES.find((category) => category.id === item.category)?.icon ?? '📦'}</span><div className="min-w-40 flex-1"><p className="font-medium">{item.title}{item.installment_total ? <small className="ml-2 text-gray-400">{item.installment_current}/{item.installment_total}</small> : null}</p><p className="text-xs text-gray-400">{item.category}{item.responsible ? ` · ${item.responsible}` : ''}</p></div><strong className={item.type === 'income' ? 'text-primary' : 'text-danger'}>{item.type === 'income' ? '+' : '-'} {formatCurrency(item.amount)}</strong><div className="flex"><button className="rounded-lg p-2 hover:bg-gray-100" aria-label="Duplicar lançamento" onClick={() => duplicate(item)}><Copy size={17} /></button><button className="rounded-lg p-2 hover:bg-gray-100" aria-label="Editar lançamento" onClick={() => edit(item)}><Pencil size={17} /></button><button className="rounded-lg p-2 text-danger hover:bg-red-50" aria-label="Excluir lançamento" onClick={() => setConfirmTarget(item)}><Trash2 size={17} /></button></div></div>)}</div></Card>)}
        {!filtered.length && <Card><EmptyState title="Nenhum lançamento encontrado" description="Mude os filtros ou adicione um novo registro." /></Card>}
      </div>
      <Modal open={open} title={editing ? 'Editar lançamento' : 'Novo lançamento'} onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => setForm({ ...form, type: 'expense' })} className={`rounded-xl border p-3 font-medium ${form.type === 'expense' ? 'border-danger bg-red-50 text-danger' : ''}`}>Despesa</button><button type="button" onClick={() => setForm({ ...form, type: 'income' })} className={`rounded-xl border p-3 font-medium ${form.type === 'income' ? 'border-primary bg-emerald-50 text-primary' : ''}`}>Receita</button></div>
          <div><Label>Nome</Label><Input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><Label>Valor</Label><Input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></div><div><Label>Categoria</Label><Select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{DEFAULT_CATEGORIES.filter((category) => category.type === form.type || category.id === 'outros').map((category) => <option key={category.id} value={category.id}>{category.icon} {category.name}</option>)}</Select></div></div>
          <div className="grid gap-4 sm:grid-cols-2"><div><Label>Data</Label><Input type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></div><div><Label>Responsável</Label><Input value={form.responsible} onChange={(event) => setForm({ ...form, responsible: event.target.value })} /></div></div>
          {!editing && <div><Label>Parcelas</Label><Input type="number" min="1" max="120" value={form.installments} onChange={(event) => setForm({ ...form, installments: Math.max(1, Number(event.target.value)) })} /></div>}
          <div><Label>Observação</Label><Textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} /></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button></div>
        </form>
      </Modal>
      <Modal open={Boolean(confirmTarget?.installment_group_id)&&!deleteMode} title="Excluir parcela" onClose={()=>setConfirmTarget(null)}><p className="mb-5 text-gray-500">Este lançamento faz parte de um grupo parcelado. O que deseja excluir?</p><div className="flex flex-col gap-3"><Button onClick={()=>setDeleteMode('single')}>Excluir só esta parcela</Button><Button variant="danger" onClick={()=>setDeleteMode('group')}>Excluir todas as parcelas</Button><Button variant="secondary" onClick={()=>setConfirmTarget(null)}>Cancelar</Button></div></Modal>
      <ConfirmDialog open={Boolean(confirmTarget)&&(Boolean(deleteMode)||!confirmTarget?.installment_group_id)} title={deleteMode==='group'?'Excluir todas as parcelas?':'Excluir lançamento?'} description={deleteMode==='group'?`As ${confirmTarget?.installment_total} parcelas serão removidas.`:'Esta ação não pode ser desfeita.'} confirmLabel="Excluir" danger onCancel={()=>{setConfirmTarget(null);setDeleteMode(null)}} onConfirm={async()=>{if(!confirmTarget)return;if(deleteMode==='group'&&confirmTarget.installment_group_id){const result=await createBrowserClient()?.from('transactions').delete().eq('installment_group_id',confirmTarget.installment_group_id).eq('user_id',userId);if(result?.error)toast(result.error.message,'error');else{await store.refresh();toast('Todas as parcelas foram excluídas.')}}else await store.remove(confirmTarget.id);setConfirmTarget(null);setDeleteMode(null)}} />
    </div>
  );
}
