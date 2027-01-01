-- Patch 374 : pages publiques. À coller une fois dans Supabase > SQL Editor > Run.
create table if not exists public.kos_pages (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,30}$'),
  secret_hash bytea not null,
  data jsonb not null check (octet_length(data::text) < 800000),
  updated_at timestamptz not null default now()
);
alter table public.kos_pages enable row level security; -- aucun accès direct, seulement les fonctions

create or replace function public.publish_page(p_slug text, p_secret text, p_data jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare h bytea := sha256(convert_to(p_secret, 'UTF8')); n int;
begin
  if length(p_secret) < 32 then raise exception 'Clé invalide.'; end if;
  insert into kos_pages as k (slug, secret_hash, data) values (p_slug, h, p_data)
  on conflict (slug) do update set data = excluded.data, updated_at = now() where k.secret_hash = h;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Cette adresse est déjà prise.'; end if;
end $$;

create or replace function public.unpublish_page(p_slug text, p_secret text)
returns void language sql security definer set search_path = public as $$
  delete from kos_pages where slug = p_slug and secret_hash = sha256(convert_to(p_secret, 'UTF8'));
$$;

create or replace function public.get_page(p_slug text)
returns jsonb language sql stable security definer set search_path = public as $$
  select data from kos_pages where slug = p_slug;
$$;

grant execute on function public.publish_page(text, text, jsonb), public.unpublish_page(text, text), public.get_page(text) to anon, authenticated;

-- Patch 379 : page « Découvrir » (ne contient que les pages rendues publiques).
create or replace function public.list_pages()
returns table (slug text, pseudo text, avatar text) language sql stable security definer set search_path = public as $$
  select k.slug, k.data->>'pseudo', k.data->>'avatar' from kos_pages k order by k.updated_at desc limit 60;
$$;
grant execute on function public.list_pages() to anon, authenticated;
