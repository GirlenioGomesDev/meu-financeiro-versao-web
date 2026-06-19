create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default '',
  salary numeric(12,2) not null default 0,
  profile_goal_text text not null default '',
  objective_text text not null default '',
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('income','expense')),
  title text not null,
  amount numeric(12,2) not null check (amount > 0),
  category text not null,
  date timestamptz not null,
  note text,
  responsible text,
  purchase_location text,
  source_bank text,
  installment_current int,
  installment_total int,
  installment_group_id uuid,
  paid_at timestamptz,
  card_id uuid,
  account_id uuid,
  duplicate_of uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  target_amount numeric(12,2) not null check (target_amount > 0),
  saved_amount numeric(12,2) not null default 0,
  due_date date,
  color text not null default '#2F8F6B',
  emoji text,
  monthly_amount numeric(12,2),
  kind text not null default 'goal' check (kind in ('goal','dream')),
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  streak int not null default 0,
  done_today boolean not null default false,
  emoji text not null default '✅',
  last_done_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.diary_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  date date not null,
  mood text not null check (mood in ('tranquilo','apertado','animado','alerta')),
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.budget_envelopes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  category text not null,
  limit_amount numeric(12,2) not null,
  unique(user_id, category)
);

create table if not exists public.financial_accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  kind text not null check (kind in ('checking','savings','cash','wallet','investment')),
  balance numeric(12,2) not null default 0,
  color text not null default '#2F8F6B',
  institution text,
  icon text,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_cards (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  bank text not null,
  total_limit numeric(12,2) not null check (total_limit >= 0),
  closing_day int not null check (closing_day between 1 and 31),
  due_day int not null check (due_day between 1 and 31),
  color text not null default '#7DB7D9',
  brand text,
  created_at timestamptz not null default now()
);

create table if not exists public.debts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  description text not null,
  creditor text not null,
  original_amount numeric(12,2) not null,
  current_amount numeric(12,2) not null,
  interest_rate numeric(8,4) not null default 0,
  fine_amount numeric(12,2) not null default 0,
  paid_amount numeric(12,2) not null default 0,
  installment_count int,
  start_date date not null,
  due_date date not null,
  status text not null default 'pending' check (status in ('pending','negotiating','installments','paid')),
  notes text,
  paid_at timestamptz,
  renegotiated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.debt_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  debt_id uuid references public.debts(id) on delete cascade not null,
  date timestamptz not null default now(),
  type text not null check (type in ('created','updated','payment','paid')),
  amount numeric(12,2),
  note text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.loans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('received','lent')),
  person_name text not null,
  amount numeric(12,2) not null,
  interest_rate numeric(8,4) not null default 0,
  installments int not null,
  installment_amount numeric(12,2) not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'active' check (status in ('active','paid','late')),
  amortization_method text not null default 'price' check (amortization_method in ('price','sac')),
  created_at timestamptz not null default now()
);

create table if not exists public.loan_payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  loan_id uuid references public.loans(id) on delete cascade not null,
  amount numeric(12,2) not null,
  date timestamptz not null default now(),
  installment_number int,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.account_transfers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  from_account_id uuid references public.financial_accounts(id) on delete cascade not null,
  to_account_id uuid references public.financial_accounts(id) on delete cascade not null,
  amount numeric(12,2) not null check (amount > 0),
  date timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.card_purchases (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  card_id uuid references public.credit_cards(id) on delete cascade not null,
  description text not null,
  amount numeric(12,2) not null,
  date timestamptz not null,
  installments int not null default 1,
  current_installment int not null default 1,
  purchase_group_id uuid,
  category text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.card_invoices (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  card_id uuid references public.credit_cards(id) on delete cascade not null,
  reference_month text not null,
  closing_date date not null,
  due_date date not null,
  amount numeric(12,2) not null,
  status text not null default 'open' check (status in ('open','closed','paid')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, card_id, reference_month)
);

create table if not exists public.recurring_entries (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  amount numeric(12,2) not null,
  type text not null check (type in ('income','expense')),
  category text not null,
  day int not null check (day between 1 and 31),
  active boolean not null default true,
  last_generated_month text,
  created_at timestamptz not null default now()
);

create table if not exists public.patrimony_snapshots (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  month text not null,
  account_balance numeric(12,2) not null default 0,
  cash_balance numeric(12,2) not null default 0,
  investments numeric(12,2) not null default 0,
  goals_saved numeric(12,2) not null default 0,
  debts numeric(12,2) not null default 0,
  received_loans numeric(12,2) not null default 0,
  lent_loans numeric(12,2) not null default 0,
  card_balance numeric(12,2) not null default 0,
  assets numeric(12,2) not null default 0,
  liabilities numeric(12,2) not null default 0,
  net_worth numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  unique(user_id, month)
);

create table if not exists public.categories (
  id text not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  icon text not null,
  color text not null,
  type text not null check (type in ('income','expense')),
  primary key (user_id, id)
);

create table if not exists public.motivational_quotes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  text text not null,
  is_fixed boolean not null default false,
  sort_order int not null default 0
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  insert into public.categories (id,user_id,name,icon,color,type) values
    ('moradia',new.id,'Moradia','🏠','#7DB7D9','expense'),
    ('mercado',new.id,'Mercado','🛒','#2F8F6B','expense'),
    ('transporte',new.id,'Transporte','🚗','#F5B84B','expense'),
    ('contas',new.id,'Contas','📋','#E96C5F','expense'),
    ('saude',new.id,'Saúde','❤️','#E07B39','expense'),
    ('lazer',new.id,'Lazer','🎮','#9A86C8','expense'),
    ('educacao',new.id,'Educação','📚','#7DB7D9','expense'),
    ('alimentacao',new.id,'Alimentação','🍽️','#F5B84B','expense'),
    ('compras',new.id,'Compras','🛍️','#E96C5F','expense'),
    ('assinaturas',new.id,'Assinaturas','📱','#6BAE75','expense'),
    ('investimentos',new.id,'Investimentos','📈','#2F8F6B','income'),
    ('renda',new.id,'Renda','💰','#2F8F6B','income'),
    ('outros',new.id,'Outros','📦','#7B7167','expense');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create index if not exists transactions_user_date_idx on public.transactions(user_id, date desc);
create index if not exists debts_user_due_idx on public.debts(user_id, due_date);
create index if not exists invoices_user_due_idx on public.card_invoices(user_id, due_date);
