-- Fælles liste i Varevennen: to funktioner og én tabel. Kør hele filen i Supabase: SQL Editor -> New query -> Run.
-- Tabellen er låst (ingen politikker), så ingen kan læse eller skrive direkte. Kun de to funktioner kan bruges,
-- og de kræver husstandens id (et hash af koden). Appen sender aldrig selve koden.

create table if not exists public.drv_husstand (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  rev bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.drv_husstand enable row level security;
revoke all on public.drv_husstand from anon, authenticated;

create or replace function public.drv_hent(p_id text)
returns table(data jsonb, rev bigint)
language sql security definer set search_path = public as $$
  select h.data, h.rev from public.drv_husstand h where h.id = p_id
$$;

create or replace function public.drv_gem(p_id text, p_data jsonb, p_base bigint)
returns table(o_ok boolean, o_rev bigint, o_data jsonb)
language plpgsql security definer set search_path = public as $$
declare cur bigint; cd jsonb;
begin
  if p_id is null or length(p_id) <> 64 then raise exception 'ugyldigt id'; end if;
  if length(p_data::text) > 900000 then raise exception 'for store data'; end if;
  select h.rev, h.data into cur, cd from public.drv_husstand h where h.id = p_id for update;
  if not found then
    insert into public.drv_husstand(id, data, rev) values (p_id, p_data, 1);
    return query select true, 1::bigint, p_data; return;
  end if;
  if cur <> p_base then
    return query select false, cur, cd; return;
  end if;
  update public.drv_husstand set data = p_data, rev = cur + 1, updated_at = now() where id = p_id;
  return query select true, cur + 1, p_data;
end $$;

grant execute on function public.drv_hent(text) to anon;
grant execute on function public.drv_gem(text, jsonb, bigint) to anon;
