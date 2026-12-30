-- knittingOS Communauté : à coller une fois dans Supabase > SQL Editor > Run
create table cm_profiles (id uuid primary key references auth.users on delete cascade, pseudo text not null check (char_length(pseudo) between 1 and 30));
create table cm_groups (id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) between 1 and 60), descr text not null default '' check (char_length(descr) <= 300), is_open boolean not null default true, created_at timestamptz default now());
create table cm_codes (group_id uuid primary key references cm_groups on delete cascade, code text unique not null);
create table cm_members (group_id uuid references cm_groups on delete cascade, user_id uuid references cm_profiles on delete cascade, role text not null default 'member' check (role in ('admin','member','banned')), primary key (group_id, user_id));
create table cm_messages (id bigint generated always as identity primary key, group_id uuid not null references cm_groups on delete cascade, user_id uuid not null default auth.uid() references cm_profiles on delete cascade, body text not null check (char_length(body) between 1 and 2000), created_at timestamptz default now());
create index on cm_messages (group_id, id desc);
create table cm_events (id uuid primary key default gen_random_uuid(), group_id uuid not null references cm_groups on delete cascade, kind text not null check (kind in ('kal','tour')), title text not null check (char_length(title) between 1 and 80), steps jsonb not null default '[]', starts date, ends date);
create table cm_parts (event_id uuid references cm_events on delete cascade, user_id uuid default auth.uid() references cm_profiles on delete cascade, done int not null default 0 check (done >= 0), primary key (event_id, user_id));

create function cm_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into cm_profiles values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data->>'pseudo'), 30), ''), 'Tricot')) on conflict do nothing;
  return new;
end $$;
create trigger cm_on_user after insert on auth.users for each row execute function cm_new_user();
insert into cm_profiles select id, 'Tricot' from auth.users on conflict do nothing;

create function cm_role(g uuid) returns text language sql stable security definer set search_path = public as
$$ select role from cm_members where group_id = g and user_id = auth.uid() $$;
create function cm_in(g uuid) returns boolean language sql stable security definer set search_path = public as
$$ select coalesce(cm_role(g) in ('admin','member'), false) $$;

create function cm_create(n text, d text, o boolean) returns uuid language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  insert into cm_groups (name, descr, is_open) values (n, d, o) returning id into g;
  insert into cm_members values (g, auth.uid(), 'admin');
  if not o then insert into cm_codes values (g, upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))); end if;
  return g;
end $$;
create function cm_join(g uuid default null, c text default null) returns uuid language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if c is not null then select group_id into g from cm_codes where code = upper(trim(c));
  else select id into g from cm_groups where id = g and is_open; end if;
  if g is null then raise exception 'Code ou groupe introuvable'; end if;
  if cm_role(g) = 'banned' then raise exception 'Tu ne peux plus rejoindre ce groupe'; end if;
  insert into cm_members values (g, auth.uid(), 'member') on conflict do nothing;
  return g;
end $$;

alter table cm_profiles enable row level security;
alter table cm_groups enable row level security;
alter table cm_codes enable row level security;
alter table cm_members enable row level security;
alter table cm_messages enable row level security;
alter table cm_events enable row level security;
alter table cm_parts enable row level security;

create policy p1 on cm_profiles for select to authenticated using (true);
create policy g1 on cm_groups for select to authenticated using (is_open or cm_in(id));
create policy g2 on cm_groups for delete to authenticated using (cm_role(id) = 'admin');
create policy c1 on cm_codes for select to authenticated using (cm_role(group_id) = 'admin');
create policy m1 on cm_members for select to authenticated using (user_id = auth.uid() or cm_in(group_id));
create policy m2 on cm_members for delete to authenticated using (user_id = auth.uid() and role = 'member');
create policy m3 on cm_members for update to authenticated using (cm_role(group_id) = 'admin' and role <> 'admin') with check (role in ('member','banned'));
create policy s1 on cm_messages for select to authenticated using (cm_in(group_id));
create policy s2 on cm_messages for insert to authenticated with check (user_id = auth.uid() and cm_in(group_id));
create policy s3 on cm_messages for delete to authenticated using (user_id = auth.uid() or cm_role(group_id) = 'admin');
create policy e1 on cm_events for select to authenticated using (cm_in(group_id));
create policy e2 on cm_events for insert to authenticated with check (cm_role(group_id) = 'admin');
create policy e3 on cm_events for delete to authenticated using (cm_role(group_id) = 'admin');
create policy a1 on cm_parts for select to authenticated using (exists (select 1 from cm_events e where e.id = event_id and cm_in(e.group_id)));
create policy a2 on cm_parts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and exists (select 1 from cm_events e where e.id = event_id and cm_in(e.group_id)));

grant select, insert, update, delete on cm_profiles, cm_groups, cm_codes, cm_members, cm_messages, cm_events, cm_parts to authenticated;
alter publication supabase_realtime add table cm_messages;
