create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

do $$
declare table_name text;
begin
  foreach table_name in array array[
    'transactions','goals','habits','diary_entries','budget_envelopes',
    'financial_accounts','credit_cards','debts','debt_history','loans','loan_payments',
    'account_transfers','card_purchases','card_invoices','recurring_entries',
    'patrimony_snapshots','categories','motivational_quotes'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists "own_or_admin_select" on public.%I', table_name);
    execute format('drop policy if exists "own_insert" on public.%I', table_name);
    execute format('drop policy if exists "own_or_admin_update" on public.%I', table_name);
    execute format('drop policy if exists "own_or_admin_delete" on public.%I', table_name);
    execute format('create policy "own_or_admin_select" on public.%I for select to authenticated using (user_id = auth.uid() or public.is_admin())', table_name);
    execute format('create policy "own_insert" on public.%I for insert to authenticated with check (user_id = auth.uid() or public.is_admin())', table_name);
    execute format('create policy "own_or_admin_update" on public.%I for update to authenticated using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin())', table_name);
    execute format('create policy "own_or_admin_delete" on public.%I for delete to authenticated using (user_id = auth.uid() or public.is_admin())', table_name);
  end loop;
end $$;

alter table public.profiles enable row level security;
drop policy if exists "own_or_admin_select" on public.profiles;
drop policy if exists "own_update" on public.profiles;
create policy "own_or_admin_select" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "own_update" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
