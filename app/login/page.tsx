'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookHeart, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase/client';
import { Button, Input, Label } from '@/components/ui';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const supabase = createBrowserClient();
    if (!supabase) {
      setError('Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }
    setLoading(true);
    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { data: { name } } });
    setLoading(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (mode === 'signup' && !result.data.session) {
      setError('Conta criada. Confirme seu e-mail antes de entrar.');
      return;
    }
    router.replace('/dashboard');
    router.refresh();
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.08fr_.92fr]">
      <section className="relative hidden overflow-hidden bg-[#10241c] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative flex items-center gap-3 text-lg font-semibold">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary"><BookHeart /></span>
          Meu Diário Financeiro
        </div>
        <div className="relative max-w-xl">
          <p className="mb-5 text-sm uppercase tracking-[.24em] text-emerald-300">Seu dinheiro, sua história</p>
          <h1 className="text-5xl font-semibold leading-tight">Mais clareza hoje. Mais tranquilidade amanhã.</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/65">Organize contas, metas e decisões em um espaço privado feito para a vida real.</p>
        </div>
        <div className="relative flex items-center gap-2 text-sm text-white/55"><ShieldCheck size={18} /> Dados isolados e protegidos por conta</div>
      </section>

      <section className="flex items-center justify-center bg-[#f7f9f8] p-6">
        <div className="w-full max-w-md">
          <div className="mb-9 lg:hidden">
            <span className="inline-flex items-center gap-2 font-semibold"><BookHeart className="text-primary" /> Meu Diário Financeiro</span>
          </div>
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">{mode === 'login' ? 'Bem-vindo de volta' : 'Comece seu diário'}</p>
          <h2 className="mt-2 text-3xl font-semibold">{mode === 'login' ? 'Entre na sua conta' : 'Crie sua conta grátis'}</h2>
          <p className="mt-2 text-gray-500">Use seu e-mail e uma senha segura.</p>
          <form className="mt-8 space-y-5" onSubmit={submit}>
            {mode === 'signup' && <div><Label>Seu nome</Label><Input value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" /></div>}
            <div><Label>E-mail</Label><Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /></div>
            <div>
              <Label>Senha</Label>
              <div className="relative">
                <Input type={showPassword ? 'text' : 'password'} value={password} minLength={6} onChange={(event) => setPassword(event.target.value)} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                <button type="button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} className="absolute right-3 top-3 text-gray-400" onClick={() => setShowPassword((value) => !value)}>
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <Button className="w-full" disabled={loading}>{loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : 'Criar conta'}</Button>
          </form>
          <button className="mt-6 w-full text-center text-sm text-gray-600 hover:text-primary" onClick={() => { setMode((value) => value === 'login' ? 'signup' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tem uma conta? Entrar'}
          </button>
          {process.env.NODE_ENV === 'development' && (
            <Link
              href="/dashboard"
              className="mt-3 block w-full text-center text-sm font-medium text-primary hover:underline"
            >
              Entrar na prévia sem login
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
