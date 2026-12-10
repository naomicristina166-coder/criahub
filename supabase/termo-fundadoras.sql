-- CriaHub · Termo de parceria das Crias Fundadoras
-- Rode no SQL Editor do Supabase (pode rodar de novo: nada é duplicado). Não depende de nenhum outro arquivo.
--   • Toda fundadora (Cria Beta) vê o termo ao abrir o app, até assinar.
--   • Enquanto não assina, aparece um lembrete na Início e o termo volta a abrir a cada vez que ela entra.
--   • Depois de assinado, o lembrete some e o termo fica salvo em Ajustes › Ajuda pra ela reler.
--   • No painel (aba Fundadoras 🍒) você vê quem já assinou, quando e com qual nome.

create schema if not exists private;

create table if not exists public.founder_terms (
  user_id     uuid primary key references auth.users on delete cascade,
  version     text not null check (char_length(version) between 1 and 40),
  signed_name text not null check (char_length(signed_name) between 2 and 120),
  signed_at   timestamptz not null default now()
);
alter table public.founder_terms enable row level security;
revoke all on public.founder_terms from anon, authenticated;

-- a fundadora consulta a própria assinatura
create or replace function public.term_me() returns jsonb
  language sql stable security definer set search_path = '' as $$
  select coalesce((select jsonb_build_object('version', t.version, 'name', t.signed_name, 'at', t.signed_at)
    from public.founder_terms t where t.user_id = auth.uid()), 'null'::jsonb)
$$;
revoke all on function public.term_me() from public, anon;
grant execute on function public.term_me() to authenticated;

-- a fundadora assina (ou assina de novo uma versão nova do termo)
create or replace function public.term_sign(p_version text, p_name text) returns jsonb
  language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'entre na sua conta'; end if;
  insert into public.founder_terms (user_id, version, signed_name, signed_at)
    values (auth.uid(), left(trim(p_version), 40), left(trim(p_name), 120), now())
    on conflict (user_id) do update set version = excluded.version, signed_name = excluded.signed_name, signed_at = now();
  return public.term_me();
end $$;
revoke all on function public.term_sign(text, text) from public, anon;
grant execute on function public.term_sign(text, text) to authenticated;

-- o painel da fundadora vê quem já assinou
create or replace function public.admin_founder_terms() returns jsonb
  language plpgsql stable security definer set search_path = '' as $$
begin
  if to_regclass('private.admins') is null or not exists (select 1 from private.admins where user_id = auth.uid()) then
    raise exception 'acesso só da fundadora' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('user_id', t.user_id, 'version', t.version, 'name', t.signed_name, 'at', t.signed_at))
    from public.founder_terms t), '[]'::jsonb);
end $$;
revoke all on function public.admin_founder_terms() from public, anon;
grant execute on function public.admin_founder_terms() to authenticated;
