'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTable, type DatabaseRow } from '@/hooks/useTable';
import { Button, Card, EmptyState, Input, Label, LoadingState, Progress, Select, Textarea } from '@/components/ui';
import { Modal } from '@/components/shared/Modal';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatCurrency, formatShortDate, localISODate } from '@/lib/utils';

export interface Field {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'date' | 'textarea' | 'select' | 'color';
  options?: Array<{ value: string; label: string }>;
  required?: boolean;
  defaultValue?: string | number;
}

interface Config {
  title: string;
  eyebrow: string;
  description: string;
  singular: string;
  table: string;
  order?: string;
  fields: Field[];
  primary: string;
  secondary?: string;
  amount?: string;
  progress?: { value: string; target: string };
  empty?: string;
}

type Row = DatabaseRow & Record<string, unknown>;

export function CrudModule({ config }: { config: Config }) {
  const store = useTable<Row>(config.table, config.order);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string | number>>({});
  const [confirmTarget, setConfirmTarget] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function defaults() {
    return Object.fromEntries(config.fields.map((field) => [field.key, field.defaultValue ?? (field.type === 'date' ? localISODate() : '')]));
  }
  function startCreate() { setEditing(null); setForm(defaults()); setOpen(true); }
  function startEdit(row: Row) {
    setEditing(row);
    setForm(Object.fromEntries(config.fields.map((field) => [field.key, String(row[field.key] ?? '').slice(0, field.type === 'date' ? 10 : undefined)])));
    setOpen(true);
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const values = Object.fromEntries(config.fields.map((field) => {
      const raw = form[field.key];
      if (field.type === 'number') return [field.key, Number(raw || 0)];
      if (raw === 'true') return [field.key, true];
      if (raw === 'false') return [field.key, false];
      return [field.key, raw || null];
    }));
    try {
      if (editing) await store.update(editing.id, values);
      else await store.create(values as Omit<Row, 'id' | 'user_id'>);
      setOpen(false);
    } finally { setSaving(false); }
  }
  if (store.loading) return <LoadingState />;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-medium text-primary">{config.eyebrow}</p><h1 className="text-3xl font-semibold">{config.title}</h1><p className="text-gray-500">{config.description}</p></div>
        <Button onClick={startCreate}><Plus size={18} /> Adicionar {config.singular}</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {store.data.map((row) => {
          const progress = config.progress ? Number(row[config.progress.value] ?? 0) / Math.max(1, Number(row[config.progress.target] ?? 0)) * 100 : null;
          return (
            <Card key={row.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{String(row[config.primary] ?? config.singular)}</h2>{config.secondary && <p className="mt-1 text-sm text-gray-500">{String(row[config.secondary] ?? '')}</p>}</div><div className="flex"><button onClick={() => startEdit(row)} className="rounded-lg p-2 hover:bg-gray-100" aria-label={`Editar ${config.singular}`}><Pencil size={17} /></button><button onClick={() => setConfirmTarget(row.id)} className="rounded-lg p-2 text-danger hover:bg-red-50" aria-label={`Excluir ${config.singular}`}><Trash2 size={17} /></button></div></div>
              {config.amount && <p className="mt-5 text-2xl font-semibold text-primary">{formatCurrency(Number(row[config.amount] ?? 0))}</p>}
              {progress !== null && <div className="mt-5"><div className="mb-2 flex justify-between text-xs text-gray-500"><span>{formatCurrency(Number(row[config.progress!.value] ?? 0))}</span><strong>{progress.toFixed(0)}%</strong></div><Progress value={progress} color={String(row.color ?? '#2F8F6B')} /></div>}
              {config.fields.filter((field) => field.type === 'date' && row[field.key]).map((field) => { const late = field.key === 'due_date' && new Date(String(row[field.key])) < new Date() && row.status !== 'paid'; return <p key={field.key} className={`mt-3 text-xs ${late ? 'font-medium text-danger' : 'text-gray-400'}`}>{late ? '⚠️ Vencida em' : field.label}: {formatShortDate(String(row[field.key]))}</p>; })}
            </Card>
          );
        })}
      </div>
      {!store.data.length && <Card><EmptyState title={config.empty ?? `Nenhum ${config.singular} cadastrado`} /></Card>}
      <Modal open={open} title={editing ? `Editar ${config.singular}` : `Adicionar ${config.singular}`} onClose={() => setOpen(false)}>
        <form className="space-y-4" onSubmit={submit}>
          {config.fields.map((field) => <div key={field.key}><Label>{field.label}</Label>{field.type === 'textarea' ? <Textarea required={field.required} value={form[field.key] ?? ''} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} /> : field.type === 'select' ? <Select required={field.required} value={form[field.key] ?? ''} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}>{field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</Select> : <Input required={field.required} type={field.type ?? 'text'} step={field.type === 'number' ? '0.01' : undefined} value={form[field.key] ?? ''} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />}</div>)}
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)} disabled={saving}>Cancelar</Button><Button type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Button></div>
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(confirmTarget)} title={`Excluir ${config.singular}?`} description="Esta ação não pode ser desfeita." confirmLabel="Excluir" danger onCancel={() => setConfirmTarget(null)} onConfirm={async () => { if (confirmTarget) await store.remove(confirmTarget); setConfirmTarget(null); }} />
    </div>
  );
}
