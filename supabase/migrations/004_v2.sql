alter table public.card_purchases
  add column if not exists purchase_group_id uuid;

create unique index if not exists card_invoices_user_card_month_unique
  on public.card_invoices(user_id, card_id, reference_month);

insert into public.categories (id, user_id, name, icon, color, type)
select 'assinaturas', id, 'Assinaturas', '📱', '#6BAE75', 'expense'
from public.profiles
on conflict (user_id, id) do nothing;
