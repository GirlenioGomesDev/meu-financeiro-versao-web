create or replace function public.transfer_between_accounts(
  p_from uuid,
  p_to uuid,
  p_amount numeric,
  p_note text default null
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_from_balance numeric;
begin
  if p_from = p_to then
    raise exception 'As contas precisam ser diferentes.';
  end if;
  if p_amount <= 0 then
    raise exception 'O valor deve ser positivo.';
  end if;

  select balance into v_from_balance
  from public.financial_accounts
  where id = p_from and user_id = v_user_id
  for update;

  if v_from_balance is null then
    raise exception 'Conta de origem não encontrada.';
  end if;
  if v_from_balance < p_amount then
    raise exception 'Saldo insuficiente na conta de origem.';
  end if;

  update public.financial_accounts set balance = balance - p_amount
  where id = p_from and user_id = v_user_id;

  update public.financial_accounts set balance = balance + p_amount
  where id = p_to and user_id = v_user_id;
  if not found then
    raise exception 'Conta de destino não encontrada.';
  end if;

  insert into public.account_transfers
    (user_id, from_account_id, to_account_id, amount, date, note)
  values (v_user_id, p_from, p_to, p_amount, now(), p_note);
end;
$$;

grant execute on function public.transfer_between_accounts(uuid, uuid, numeric, text) to authenticated;

create index if not exists transactions_user_title_date_idx
  on public.transactions(user_id, title, date);

create unique index if not exists card_invoices_user_card_month_unique
  on public.card_invoices(user_id, card_id, reference_month);
