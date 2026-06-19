'use client';
import { useMemo, useState } from 'react';
import { differenceInCalendarDays, parseISO } from 'date-fns';
import { Flame, Plus, Trash2 } from 'lucide-react';
import { useTable } from '@/hooks/useTable';
import type { Habit } from '@/types/finance';
import { Button, Card, EmptyState, Input, Label, LoadingState } from '@/components/ui';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { localISODate } from '@/lib/utils';

type Row = Habit & { [key: string]: unknown };
export function HabitsPage() {
  const store = useTable<Row>('habits', 'created_at');
  const [open, setOpen] = useState(false), [saving, setSaving] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', emoji: '✅' });
  const today = localISODate();
  const habits = useMemo(() => store.data.map(h => {
    const last = h.last_done_date ? String(h.last_done_date) : null;
    const days = last ? differenceInCalendarDays(parseISO(today), parseISO(last)) : 999;
    return { ...h, done_today: last === today, streak: days > 1 ? 0 : Number(h.streak) };
  }), [store.data, today]);
  async function toggle(h: Row) {
    if (String(h.last_done_date) === today) return;
    const days = h.last_done_date ? differenceInCalendarDays(parseISO(today), parseISO(String(h.last_done_date))) : 999;
    await store.update(h.id, { done_today: true, last_done_date: today, streak: days === 1 ? Number(h.streak) + 1 : 1 });
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    await store.create({ ...form, streak: 0, done_today: false, last_done_date: null } as Omit<Row, 'id' | 'user_id'>);
    setSaving(false); setOpen(false); setForm({ title: '', emoji: '✅' });
  }
  if (store.loading) return <LoadingState />;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-primary">Pequenos passos, todo dia</p><h1 className="text-3xl font-semibold">Hábitos</h1><p className="text-gray-500">Construa rotinas financeiras consistentes.</p></div><Button onClick={() => setOpen(true)}><Plus size={18}/> Novo hábito</Button></div>
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{habits.map(h => <Card key={h.id} className="flex items-center gap-4"><button onClick={() => toggle(h)} className={`grid h-14 w-14 place-items-center rounded-2xl text-2xl ${h.done_today ? 'bg-primary/10 ring-2 ring-primary' : 'bg-gray-50'}`} aria-label="Marcar feito hoje">{h.emoji}</button><div className="flex-1"><p className="font-semibold">{h.title}</p><p className="flex items-center gap-1 text-sm text-orange-500"><Flame size={14}/>{h.streak} dia(s) seguido(s)</p>{h.done_today && <p className="text-xs text-primary">✓ Feito hoje</p>}</div><button onClick={() => setConfirmId(h.id)} className="p-2 text-danger" aria-label="Excluir hábito"><Trash2 size={17}/></button></Card>)}</div>
    {!habits.length && <Card><EmptyState title="Nenhum hábito cadastrado"/></Card>}
    <Modal open={open} title="Novo hábito" onClose={() => setOpen(false)}><form onSubmit={submit} className="space-y-4"><div><Label>Nome</Label><Input required value={form.title} onChange={e => setForm({...form,title:e.target.value})}/></div><div><Label>Emoji</Label><Input value={form.emoji} onChange={e => setForm({...form,emoji:e.target.value})}/></div><div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={saving}>{saving?'Salvando...':'Criar hábito'}</Button></div></form></Modal>
    <ConfirmDialog open={Boolean(confirmId)} title="Excluir hábito?" description="A sequência será perdida." danger confirmLabel="Excluir" onCancel={() => setConfirmId(null)} onConfirm={async()=>{if(confirmId)await store.remove(confirmId);setConfirmId(null);}}/>
  </div>;
}
