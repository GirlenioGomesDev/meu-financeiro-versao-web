'use client';

import { useEffect, useState } from 'react';
import { LogOut, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase/client';
import { useUserContext } from '@/components/providers/UserContext';
import { useToast } from '@/components/providers/ToastProvider';
import { Button, Card, Input, Label, Textarea } from '@/components/ui';
import { CrudModule } from './CrudModule';
import { useTable } from '@/hooks/useTable';
import { DEFAULT_CATEGORIES } from '@/types/finance';

export function SettingsPage() {
  const { userId } = useUserContext();
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', salary: '', objective_text: '', profile_goal_text: '' });
  const budgets = useTable<{id:string;user_id:string;category:string;limit_amount:number;[key:string]:unknown}>('budget_envelopes','category');
  const [limits,setLimits]=useState<Record<string,string>>({});
  useEffect(() => {
    const supabase = createBrowserClient();
    void supabase?.from('profiles').select('name,salary,objective_text,profile_goal_text').eq('id', userId).single().then(({ data }) => {
      if (data) setForm({ name: data.name ?? '', salary: String(data.salary ?? ''), objective_text: data.objective_text ?? '', profile_goal_text: data.profile_goal_text ?? '' });
    });
  }, [userId]);
  useEffect(()=>{setLimits(Object.fromEntries(budgets.data.map(b=>[b.category,String(b.limit_amount)])))},[budgets.data]);
  async function save(event: React.FormEvent) {
    event.preventDefault();
    const result = await createBrowserClient()?.from('profiles').update({ ...form, salary: Number(form.salary || 0) }).eq('id', userId);
    if (result?.error) toast(result.error.message, 'error'); else toast('Perfil atualizado.');
  }
  async function logout() { await createBrowserClient()?.auth.signOut(); router.replace('/login'); router.refresh(); }
  async function saveBudgets(){const supabase=createBrowserClient();const rows=DEFAULT_CATEGORIES.filter(c=>c.type==='expense').map(c=>({user_id:userId,category:c.id,limit_amount:Number(limits[c.id]||0)}));const result=await supabase?.from('budget_envelopes').upsert(rows,{onConflict:'user_id,category'});if(result?.error)toast(result.error.message,'error');else{toast('Orçamentos salvos.');await budgets.refresh()}}
  return <div className="space-y-8"><div><p className="text-sm font-medium text-primary">Do seu jeito</p><h1 className="text-3xl font-semibold">Ajustes</h1><p className="text-gray-500">Perfil, objetivos e automações.</p></div><Card className="max-w-2xl"><h2 className="mb-5 text-lg font-semibold">Meu perfil</h2><form onSubmit={save} className="space-y-4"><div><Label>Nome</Label><Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></div><div><Label>Salário mensal</Label><Input type="number" step="0.01" value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} /></div><div><Label>Objetivo pessoal</Label><Textarea value={form.objective_text} onChange={(event) => setForm({ ...form, objective_text: event.target.value })} /></div><div><Label>Frase para lembrar</Label><Textarea value={form.profile_goal_text} onChange={(event) => setForm({ ...form, profile_goal_text: event.target.value })} /></div><div className="flex flex-wrap gap-2"><Button type="submit"><Save size={18} /> Salvar perfil</Button><Button type="button" variant="secondary" onClick={logout}><LogOut size={18} /> Sair da conta</Button></div></form></Card><Card className="max-w-2xl"><h2 className="mb-2 text-lg font-semibold">Orçamento mensal por categoria</h2><p className="mb-4 text-sm text-gray-500">Defina limites para acompanhar em Lançamentos.</p><div className="grid gap-3 sm:grid-cols-2">{DEFAULT_CATEGORIES.filter(c=>c.type==='expense').map(c=><div key={c.id}><Label>{c.icon} {c.name}</Label><Input type="number" min="0" step=".01" value={limits[c.id]??''} onChange={e=>setLimits({...limits,[c.id]:e.target.value})}/></div>)}</div><Button className="mt-4" onClick={saveBudgets}>Salvar orçamentos</Button></Card><CrudModule config={{ title: 'Lançamentos recorrentes', eyebrow: 'Automação mensal', description: 'Cadastre receitas e despesas que se repetem.', singular: 'recorrente', table: 'recurring_entries', primary: 'title', secondary: 'category', amount: 'amount', fields: [{ key: 'title', label: 'Título', required: true }, { key: 'amount', label: 'Valor', type: 'number', required: true }, { key: 'type', label: 'Tipo', type: 'select', defaultValue: 'expense', options: [{ value: 'expense', label: 'Despesa' }, { value: 'income', label: 'Receita' }] }, { key: 'category', label: 'Categoria', required: true }, { key: 'day', label: 'Dia do mês', type: 'number', required: true, defaultValue: 1 }, { key: 'active', label: 'Ativo', type: 'select', defaultValue: 'true', options: [{ value: 'true', label: 'Sim' }, { value: 'false', label: 'Não' }] }] }} /><CrudModule config={{title:'Categorias personalizadas',eyebrow:'Organize do seu jeito',description:'Crie categorias próprias.',singular:'categoria',table:'categories',primary:'name',secondary:'type',fields:[{key:'id',label:'Identificador',required:true},{key:'name',label:'Nome',required:true},{key:'icon',label:'Emoji',defaultValue:'📦'},{key:'color',label:'Cor',type:'color',defaultValue:'#7B7167'},{key:'type',label:'Tipo',type:'select',defaultValue:'expense',options:[{value:'expense',label:'Despesa'},{value:'income',label:'Receita'}]}]}}/></div>;
}
