import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Eye, Shield } from 'lucide-react';
import { createServerClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';

export default async function AdminPage() {
  const supabase = createServerClient();
  if (!supabase) redirect('/login');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!me?.is_admin) redirect('/dashboard');
  const { data: profiles } = await supabase.from('profiles').select('id,name,salary,is_admin,created_at').order('created_at', { ascending: false });
  const { data: counts } = await supabase.from('transactions').select('user_id');
  return <main className="min-h-screen bg-[#f5f7f6] p-5 md:p-10"><div className="mx-auto max-w-6xl"><Link href="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft size={17} /> Voltar ao painel</Link><div className="mb-7 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#0d1713] text-white"><Shield /></span><div><p className="text-sm font-medium text-primary">Painel do administrador</p><h1 className="text-3xl font-semibold">Usuários cadastrados</h1><p className="text-sm text-gray-500">{profiles?.length ?? 0} conta(s) no sistema</p></div></div><div className="overflow-x-auto rounded-2xl border bg-white shadow-card"><table className="w-full text-sm"><thead className="border-b bg-gray-50"><tr><th className="px-5 py-3 text-left">Nome</th><th className="px-5 py-3 text-left">Salário</th><th className="px-5 py-3">Lançamentos</th><th className="px-5 py-3 text-left">Cadastro</th><th className="px-5 py-3">Role</th><th/></tr></thead><tbody className="divide-y">{profiles?.map(profile=><tr key={profile.id}><td className="px-5 py-4 font-medium">{profile.name||'—'}</td><td className="px-5 py-4">{formatCurrency(profile.salary)}</td><td className="px-5 py-4 text-center">{counts?.filter(i=>i.user_id===profile.id).length??0}</td><td className="px-5 py-4">{formatDate(profile.created_at)}</td><td className="px-5 py-4 text-center"><span className={`rounded-full px-2 py-1 text-xs ${profile.is_admin?'bg-primary/10 text-primary':'bg-gray-100 text-gray-500'}`}>{profile.is_admin?'Admin':'Usuário'}</span></td><td className="px-5 py-4">{profile.id!==user.id&&<Link href={`/dashboard?user_id=${profile.id}`} className="inline-flex items-center gap-1 text-primary"><Eye size={15}/>Visualizar</Link>}</td></tr>)}</tbody></table></div></div></main>;
}
