# Meu Diário Financeiro

Aplicação web de gestão financeira pessoal, multiusuário e em português brasileiro. Cada conta enxerga somente os próprios dados por meio das políticas RLS do Supabase; administradores podem visualizar contas familiares pelo painel `/admin`.

## Stack

- Next.js 14, TypeScript e Tailwind CSS
- Supabase Auth + PostgreSQL + Row Level Security
- Recharts, React Hook Form/Zod, date-fns e lucide-react
- Vercel Hobby + Supabase Free

## Rodar localmente

1. Crie um projeto gratuito no Supabase.
2. No SQL Editor, execute em ordem:
   - `supabase/migrations/001_schema.sql`
   - `supabase/migrations/002_rls.sql`
   - `supabase/migrations/003_admin.sql`
   - `supabase/migrations/004_v2.sql`
   - `supabase/migrations/005_v3.sql`
3. Copie `.env.local.example` para `.env.local` e informe a URL e a chave publicável do projeto.
4. Instale e rode:

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`, crie sua conta e, se a confirmação por e-mail estiver habilitada, confirme o endereço antes de entrar.

## Promover o administrador

Depois de criar a conta principal, copie o UUID em **Authentication → Users** e execute:

```sql
update public.profiles
set is_admin = true
where id = 'SEU-UUID-AQUI';
```

O administrador verá o item **Administração** e poderá abrir qualquer conta em modo de visualização. As políticas RLS continuam sendo a barreira de segurança no banco.

## Deploy gratuito

1. Publique este diretório em um repositório GitHub.
2. Importe o repositório na Vercel.
3. Adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` nas variáveis do projeto.
4. Em Supabase → Authentication → URL Configuration, adicione a URL da Vercel em **Site URL** e **Redirect URLs**.
5. Faça o deploy.

Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` no navegador. Ela não é necessária para o funcionamento normal desta aplicação.

## Módulos

Visão geral, lançamentos e parcelamento, metas, cartões, contas, dívidas, empréstimos, patrimônio, calendário financeiro, diário, hábitos, relatórios CSV/PDF, recorrentes, perfil e painel administrativo.
