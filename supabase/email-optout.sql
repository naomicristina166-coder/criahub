-- CriaHub · quem pediu pra parar de receber e-mails de novidades (link no rodapé dos e-mails).
-- Rode uma vez no SQL Editor. Só a função boas-vindas (service role) lê e grava.
create table if not exists public.email_optout (
  email text primary key,
  at timestamptz not null default now()
);
alter table public.email_optout enable row level security;
revoke all on public.email_optout from anon, authenticated;
