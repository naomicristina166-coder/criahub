-- CriaHub · registro de cancelamentos feitos pelo botão "Cancelar assinatura" (Ajustes › Seu plano).
-- Rode uma vez no SQL Editor. Só a função pagamento (service role) grava; a fundadora vê no Table Editor.
create table if not exists public.pay_cancels (
  id bigint generated always as identity primary key,
  user_id uuid,
  email text,
  subs int not null default 0,
  at timestamptz not null default now()
);
alter table public.pay_cancels enable row level security;
revoke all on public.pay_cancels from anon, authenticated;
