create or replace function public.transfer_between_accounts(
  p_from uuid,
  p_to uuid,
  p_amount numeric,
  p_note text default null
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  transfer_id uuid;
  owner_id uuid := auth.uid();
begin
  if p_from = p_to then raise exception 'As contas precisam ser diferentes'; end if;
  if p_amount <= 0 then raise exception 'O valor deve ser positivo'; end if;

  update public.financial_accounts set balance = balance - p_amount
  where id = p_from and user_id = owner_id;
  if not found then raise exception 'Conta de origem inválida'; end if;

  update public.financial_accounts set balance = balance + p_amount
  where id = p_to and user_id = owner_id;
  if not found then raise exception 'Conta de destino inválida'; end if;

  insert into public.account_transfers(user_id, from_account_id, to_account_id, amount, note)
  values(owner_id, p_from, p_to, p_amount, p_note) returning id into transfer_id;
  return transfer_id;
end;
$$;

grant execute on function public.transfer_between_accounts(uuid,uuid,numeric,text) to authenticated;

-- Execute manualmente, trocando pelo UUID exibido em Authentication > Users:
-- update public.profiles set is_admin = true where id = 'SEU-UUID-AQUI';
