-- Do Am schema for Supabase (Postgres).
-- Run this once in the Supabase SQL editor of the project that NEXT_PUBLIC_SUPABASE_URL points at.
-- It is idempotent: running it again is safe.
--
-- Model: profiles mirror auth.users, todo_list holds lists, list_member maps people to lists
-- (role 'owner' or 'editor'), todo_item holds the items. Reads are protected by RLS and scoped
-- to list members. Every write goes through a SECURITY DEFINER function below that checks the
-- caller's identity and role before touching a row.

begin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles (lower(email));

create table if not exists public.todo_list (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_list_owner_idx on public.todo_list (owner_id);

create table if not exists public.list_member (
  list_id uuid not null references public.todo_list (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('owner', 'editor')),
  created_at timestamptz not null default now(),
  primary key (list_id, user_id)
);

create index if not exists list_member_user_idx on public.list_member (user_id);

create table if not exists public.todo_item (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.todo_list (id) on delete cascade,
  text text not null check (char_length(text) between 1 and 200),
  done boolean not null default false,
  due_date date,
  due_time time,
  sort_order double precision not null,
  completed_at timestamptz,
  created_by uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_item_list_idx on public.todo_item (list_id);

-- ---------------------------------------------------------------------------
-- Profile mirror of auth.users
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(coalesce(new.email, ''), '@', 1)),
    lower(coalesce(new.email, ''))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for accounts that already existed before this script ran.
insert into public.profiles (id, name, email)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data ->> 'name'), ''), split_part(coalesce(u.email, ''), '@', 1)),
  lower(coalesce(u.email, ''))
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Row Level Security: read policies only. No client role can insert, update or
-- delete a row directly; the functions below are the only write path.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.todo_list enable row level security;
alter table public.list_member enable row level security;
alter table public.todo_item enable row level security;

revoke all on public.profiles, public.todo_list, public.list_member, public.todo_item from anon, authenticated;
grant select on public.profiles, public.todo_list, public.list_member, public.todo_item to authenticated;

create or replace function public.is_list_member(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.list_member m
    where m.list_id = p_list_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.is_list_owner(p_list_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.todo_list l
    where l.id = p_list_id and l.owner_id = auth.uid()
  );
$$;

create or replace function public.shares_list_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.list_member mine
    join public.list_member theirs on theirs.list_id = mine.list_id
    where mine.user_id = auth.uid() and theirs.user_id = p_user_id
  );
$$;

drop policy if exists "profiles_select_own_or_shared" on public.profiles;
create policy "profiles_select_own_or_shared" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.shares_list_with(id));

drop policy if exists "todo_list_select_member" on public.todo_list;
create policy "todo_list_select_member" on public.todo_list
  for select to authenticated
  using (public.is_list_member(id));

drop policy if exists "list_member_select_member" on public.list_member;
create policy "list_member_select_member" on public.list_member
  for select to authenticated
  using (public.is_list_member(list_id));

drop policy if exists "todo_item_select_member" on public.todo_item;
create policy "todo_item_select_member" on public.todo_item
  for select to authenticated
  using (public.is_list_member(list_id));

-- ---------------------------------------------------------------------------
-- Authorization helpers used by the write functions.
-- They raise SQLSTATE values beginning with PT so PostgREST answers with the
-- matching HTTP status (PT404 -> 404, PT403 -> 403, ...).
-- ---------------------------------------------------------------------------

create or replace function public.require_list_member(p_list_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
begin
  if auth.uid() is null then
    raise exception using errcode = 'PT401', message = 'Log in to continue.';
  end if;

  select m.role into v_role
  from public.list_member m
  where m.list_id = p_list_id and m.user_id = auth.uid();

  if v_role is null then
    raise exception using errcode = 'PT404', message = 'We could not find that list.';
  end if;

  return v_role;
end;
$$;

create or replace function public.require_list_owner(p_list_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if public.require_list_member(p_list_id) <> 'owner' then
    raise exception using errcode = 'PT403', message = 'Only the owner of this list can do that.';
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Read functions
-- ---------------------------------------------------------------------------

create or replace function public.get_list_summaries()
returns table (
  id uuid,
  name text,
  role text,
  owner_id uuid,
  owner_name text,
  open_count integer,
  done_count integer,
  member_count integer,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    l.id,
    l.name,
    m.role,
    l.owner_id,
    p.name as owner_name,
    (select count(*)::integer from public.todo_item i where i.list_id = l.id and not i.done) as open_count,
    (select count(*)::integer from public.todo_item i where i.list_id = l.id and i.done) as done_count,
    (select count(*)::integer from public.list_member mm where mm.list_id = l.id) as member_count,
    l.updated_at
  from public.list_member m
  join public.todo_list l on l.id = m.list_id
  join public.profiles p on p.id = l.owner_id
  where m.user_id = auth.uid()
  order by l.updated_at desc;
$$;

create or replace function public.get_list_detail(p_list_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_result jsonb;
begin
  if auth.uid() is null then
    return null;
  end if;

  select m.role into v_role
  from public.list_member m
  where m.list_id = p_list_id and m.user_id = auth.uid();

  if v_role is null then
    return null;
  end if;

  select jsonb_build_object(
    'id', l.id,
    'name', l.name,
    'role', v_role,
    'isOwner', v_role = 'owner',
    'owner', jsonb_build_object('id', l.owner_id, 'name', p.name, 'email', p.email),
    'members', coalesce((
      select jsonb_agg(
        jsonb_build_object('userId', mm.user_id, 'name', mp.name, 'email', mp.email, 'role', mm.role)
        order by (mm.role <> 'owner'), mp.name
      )
      from public.list_member mm
      join public.profiles mp on mp.id = mm.user_id
      where mm.list_id = l.id
    ), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'listId', i.list_id,
        'text', i.text,
        'done', i.done,
        'dueDate', i.due_date,
        'sortOrder', i.sort_order,
        'completedAt', i.completed_at,
        'createdAt', i.created_at,
        'updatedAt', i.updated_at
      ))
      from public.todo_item i
      where i.list_id = l.id
    ), '[]'::jsonb),
    'createdAt', l.created_at,
    'updatedAt', l.updated_at
  )
  into v_result
  from public.todo_list l
  join public.profiles p on p.id = l.owner_id
  where l.id = p_list_id;

  return v_result;
end;
$$;

-- ---------------------------------------------------------------------------
-- List write functions
-- ---------------------------------------------------------------------------

create or replace function public.create_list(p_name text)
returns public.todo_list
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_name text := trim(coalesce(p_name, ''));
  v_list public.todo_list;
begin
  if v_user is null then
    raise exception using errcode = 'PT401', message = 'Log in to continue.';
  end if;
  if char_length(v_name) < 1 then
    raise exception using errcode = 'PT400', message = 'Give your list a name.';
  end if;
  if char_length(v_name) > 60 then
    raise exception using errcode = 'PT400', message = 'Keep the list name under 60 characters.';
  end if;

  insert into public.todo_list (name, owner_id)
  values (v_name, v_user)
  returning * into v_list;

  insert into public.list_member (list_id, user_id, role)
  values (v_list.id, v_user, 'owner');

  return v_list;
end;
$$;

create or replace function public.rename_list(p_list_id uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := trim(coalesce(p_name, ''));
begin
  perform public.require_list_owner(p_list_id);
  if char_length(v_name) < 1 then
    raise exception using errcode = 'PT400', message = 'Give your list a name.';
  end if;
  if char_length(v_name) > 60 then
    raise exception using errcode = 'PT400', message = 'Keep the list name under 60 characters.';
  end if;

  update public.todo_list set name = v_name, updated_at = now() where id = p_list_id;
end;
$$;

create or replace function public.delete_list(p_list_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_list_owner(p_list_id);
  delete from public.todo_list where id = p_list_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Member functions
-- ---------------------------------------------------------------------------

create or replace function public.add_list_member(p_list_id uuid, p_email text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_email text := lower(trim(coalesce(p_email, '')));
  v_target public.profiles;
  v_existing_role text;
  v_total integer;
begin
  if v_actor is null then
    return jsonb_build_object('status', 'unauthenticated');
  end if;

  if not exists (select 1 from public.todo_list l where l.id = p_list_id and l.owner_id = v_actor) then
    if exists (select 1 from public.list_member m where m.list_id = p_list_id and m.user_id = v_actor) then
      return jsonb_build_object('status', 'forbidden');
    end if;
    return jsonb_build_object('status', 'not_found');
  end if;

  if v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    return jsonb_build_object('status', 'invalid_email');
  end if;

  select * into v_target from public.profiles p where lower(p.email) = v_email limit 1;
  if v_target.id is null then
    return jsonb_build_object('status', 'no_account');
  end if;
  if v_target.id = v_actor then
    return jsonb_build_object('status', 'self');
  end if;

  select m.role into v_existing_role
  from public.list_member m
  where m.list_id = p_list_id and m.user_id = v_target.id;
  if v_existing_role is not null then
    return jsonb_build_object('status', 'conflict', 'name', v_target.name);
  end if;

  select count(*)::integer into v_total from public.list_member m where m.list_id = p_list_id;
  -- Keep in sync with MAX_MEMBERS in lib/validators.ts.
  if v_total >= 20 then
    return jsonb_build_object('status', 'limit');
  end if;

  insert into public.list_member (list_id, user_id, role)
  values (p_list_id, v_target.id, 'editor');
  update public.todo_list set updated_at = now() where id = p_list_id;

  return jsonb_build_object(
    'status', 'ok',
    'member', jsonb_build_object(
      'userId', v_target.id,
      'name', v_target.name,
      'email', v_target.email,
      'role', 'editor'
    )
  );
end;
$$;

create or replace function public.remove_list_member(p_list_id uuid, p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
begin
  if v_actor is null then
    return jsonb_build_object('status', 'unauthenticated');
  end if;

  if not exists (select 1 from public.todo_list l where l.id = p_list_id and l.owner_id = v_actor) then
    if exists (select 1 from public.list_member m where m.list_id = p_list_id and m.user_id = v_actor) then
      return jsonb_build_object('status', 'forbidden');
    end if;
    return jsonb_build_object('status', 'not_found');
  end if;

  select m.role into v_role
  from public.list_member m
  where m.list_id = p_list_id and m.user_id = p_user_id;
  if v_role is null then
    return jsonb_build_object('status', 'member_missing');
  end if;
  if v_role = 'owner' then
    return jsonb_build_object('status', 'owner');
  end if;

  delete from public.list_member m
  where m.list_id = p_list_id and m.user_id = p_user_id;
  update public.todo_list set updated_at = now() where id = p_list_id;

  return jsonb_build_object('status', 'ok');
end;
$$;

-- ---------------------------------------------------------------------------
-- Item write functions
-- ---------------------------------------------------------------------------

create or replace function public.add_item(p_list_id uuid, p_text text, p_due_date date)
returns public.todo_item
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_text text := trim(coalesce(p_text, ''));
  v_sort double precision;
  v_item public.todo_item;
begin
  if v_user is null then
    raise exception using errcode = 'PT401', message = 'Log in to continue.';
  end if;

  -- Locking the list row serialises concurrent adds so each item gets its own sort position.
  perform 1 from public.todo_list l where l.id = p_list_id for update;
  if not found then
    raise exception using errcode = 'PT404', message = 'We could not find that list.';
  end if;
  perform public.require_list_member(p_list_id);

  if char_length(v_text) < 1 then
    raise exception using errcode = 'PT400', message = 'Write what you want to do.';
  end if;
  if char_length(v_text) > 200 then
    raise exception using errcode = 'PT400', message = 'Keep it under 200 characters.';
  end if;

  select coalesce(max(i.sort_order), -1) + 1 into v_sort
  from public.todo_item i
  where i.list_id = p_list_id;

  insert into public.todo_item (list_id, text, done, due_date, sort_order, created_by)
  values (p_list_id, v_text, false, p_due_date, v_sort, v_user)
  returning * into v_item;

  update public.todo_list set updated_at = now() where id = p_list_id;

  return v_item;
end;
$$;

create or replace function public.update_item(p_list_id uuid, p_item_id uuid, p_patch jsonb)
returns public.todo_item
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_item public.todo_item;
  v_text text;
  v_done boolean;
  v_due_text text;
  v_sort double precision;
  v_now timestamptz := now();
begin
  if v_user is null then
    raise exception using errcode = 'PT401', message = 'Log in to continue.';
  end if;
  if p_patch is null or jsonb_typeof(p_patch) <> 'object' then
    raise exception using errcode = 'PT400', message = 'Nothing to update.';
  end if;

  perform 1 from public.todo_list l where l.id = p_list_id for update;
  if not found then
    raise exception using errcode = 'PT404', message = 'We could not find that list.';
  end if;
  perform public.require_list_member(p_list_id);

  select * into v_item
  from public.todo_item i
  where i.id = p_item_id and i.list_id = p_list_id
  for update;
  if v_item.id is null then
    raise exception using errcode = 'PT404', message = 'We could not find that item.';
  end if;

  if p_patch ? 'text' then
    v_text := trim(coalesce(p_patch ->> 'text', ''));
    if char_length(v_text) < 1 then
      raise exception using errcode = 'PT400', message = 'Write what you want to do.';
    end if;
    if char_length(v_text) > 200 then
      raise exception using errcode = 'PT400', message = 'Keep it under 200 characters.';
    end if;
    v_item.text := v_text;
  end if;

  if p_patch ? 'dueDate' then
    if jsonb_typeof(p_patch -> 'dueDate') = 'null' then
      v_item.due_date := null;
    else
      v_due_text := p_patch ->> 'dueDate';
      if v_due_text !~ '^\d{4}-\d{2}-\d{2}$' then
        raise exception using errcode = 'PT400', message = 'Pick a valid due date.';
      end if;
      v_item.due_date := v_due_text::date;
    end if;
  end if;

  if p_patch ? 'done' then
    v_done := (p_patch ->> 'done')::boolean;
    if v_done is distinct from v_item.done then
      v_item.done := v_done;
      if v_done then
        v_item.completed_at := v_now;
      else
        v_item.completed_at := null;
        select coalesce(max(i.sort_order), -1) + 1 into v_sort
        from public.todo_item i
        where i.list_id = p_list_id;
        v_item.sort_order := v_sort;
      end if;
    end if;
  end if;

  v_item.updated_at := v_now;

  update public.todo_item i
     set text = v_item.text,
         done = v_item.done,
         due_date = v_item.due_date,
         sort_order = v_item.sort_order,
         completed_at = v_item.completed_at,
         updated_at = v_item.updated_at
   where i.id = v_item.id
  returning * into v_item;

  update public.todo_list set updated_at = v_now where id = p_list_id;

  return v_item;
end;
$$;

create or replace function public.delete_item(p_list_id uuid, p_item_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_list_member(p_list_id);

  delete from public.todo_item i
  where i.id = p_item_id and i.list_id = p_list_id;
  if not found then
    raise exception using errcode = 'PT404', message = 'We could not find that item.';
  end if;

  update public.todo_list set updated_at = now() where id = p_list_id;
end;
$$;

create or replace function public.reorder_items(p_list_id uuid, p_item_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[] := coalesce(p_item_ids, '{}'::uuid[]);
  v_expected integer := coalesce(array_length(coalesce(p_item_ids, '{}'::uuid[]), 1), 0);
  v_open integer;
  v_count integer;
begin
  perform 1 from public.todo_list l where l.id = p_list_id for update;
  if not found then
    raise exception using errcode = 'PT404', message = 'We could not find that list.';
  end if;
  perform public.require_list_member(p_list_id);

  select count(*)::integer into v_open
  from public.todo_item i
  where i.list_id = p_list_id and not i.done;

  select count(distinct x)::integer into v_count from unnest(v_ids) as x;
  if v_count <> v_expected or v_expected <> v_open then
    raise exception using errcode = 'PT409', message = 'This list changed while you were moving items. Refresh and try again.';
  end if;

  select count(*)::integer into v_count
  from public.todo_item i
  where i.list_id = p_list_id and not i.done and i.id = any (v_ids);
  if v_count <> v_open then
    raise exception using errcode = 'PT409', message = 'This list changed while you were moving items. Refresh and try again.';
  end if;

  update public.todo_item i
     set sort_order = (u.ord - 1)::double precision,
         updated_at = now()
    from unnest(v_ids) with ordinality as u(id, ord)
   where i.id = u.id and i.list_id = p_list_id;

  update public.todo_list set updated_at = now() where id = p_list_id;
end;
$$;

create or replace function public.clear_completed(p_list_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_deleted integer;
begin
  perform public.require_list_member(p_list_id);

  delete from public.todo_item i where i.list_id = p_list_id and i.done;
  get diagnostics v_deleted = row_count;

  if v_deleted > 0 then
    update public.todo_list set updated_at = now() where id = p_list_id;
  end if;

  return v_deleted;
end;
$$;

-- ---------------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------------

revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.is_list_member(uuid) from public, anon;
revoke all on function public.is_list_owner(uuid) from public, anon;
revoke all on function public.shares_list_with(uuid) from public, anon;
revoke all on function public.require_list_member(uuid) from public, anon;
revoke all on function public.require_list_owner(uuid) from public, anon;
revoke all on function public.get_list_summaries() from public, anon;
revoke all on function public.get_list_detail(uuid) from public, anon;
revoke all on function public.create_list(text) from public, anon;
revoke all on function public.rename_list(uuid, text) from public, anon;
revoke all on function public.delete_list(uuid) from public, anon;
revoke all on function public.add_list_member(uuid, text) from public, anon;
revoke all on function public.remove_list_member(uuid, uuid) from public, anon;
revoke all on function public.add_item(uuid, text, date) from public, anon;
revoke all on function public.update_item(uuid, uuid, jsonb) from public, anon;
revoke all on function public.delete_item(uuid, uuid) from public, anon;
revoke all on function public.reorder_items(uuid, uuid[]) from public, anon;
revoke all on function public.clear_completed(uuid) from public, anon;

grant execute on function public.is_list_member(uuid) to authenticated;
grant execute on function public.is_list_owner(uuid) to authenticated;
grant execute on function public.shares_list_with(uuid) to authenticated;
grant execute on function public.require_list_member(uuid) to authenticated;
grant execute on function public.require_list_owner(uuid) to authenticated;
grant execute on function public.get_list_summaries() to authenticated;
grant execute on function public.get_list_detail(uuid) to authenticated;
grant execute on function public.create_list(text) to authenticated;
grant execute on function public.rename_list(uuid, text) to authenticated;
grant execute on function public.delete_list(uuid) to authenticated;
grant execute on function public.add_list_member(uuid, text) to authenticated;
grant execute on function public.remove_list_member(uuid, uuid) to authenticated;
grant execute on function public.add_item(uuid, text, date) to authenticated;
grant execute on function public.update_item(uuid, uuid, jsonb) to authenticated;
grant execute on function public.delete_item(uuid, uuid) to authenticated;
grant execute on function public.reorder_items(uuid, uuid[]) to authenticated;
grant execute on function public.clear_completed(uuid) to authenticated;

commit;

-- Ask PostgREST to pick up the new functions immediately.
notify pgrst, 'reload schema';
