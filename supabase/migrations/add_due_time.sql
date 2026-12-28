-- Migration: add due_time to todo_item
-- Run this once in the Supabase SQL editor after schema.sql has been applied.

alter table public.todo_item
  add column if not exists due_time time;

-- Update add_item to accept an optional p_due_time parameter.
create or replace function public.add_item(
  p_list_id uuid,
  p_text     text,
  p_due_date date,
  p_due_time time default null
)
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

  insert into public.todo_item (list_id, text, done, due_date, due_time, sort_order, created_by)
  values (p_list_id, v_text, false, p_due_date, p_due_time, v_sort, v_user)
  returning * into v_item;

  update public.todo_list set updated_at = now() where id = p_list_id;

  return v_item;
end;
$$;

-- Update update_item to handle dueTime in the JSON patch.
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
  v_due_time_text text;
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

  if p_patch ? 'dueTime' then
    if jsonb_typeof(p_patch -> 'dueTime') = 'null' then
      v_item.due_time := null;
    else
      v_due_time_text := p_patch ->> 'dueTime';
      if v_due_time_text !~ '^\d{2}:\d{2}$' then
        raise exception using errcode = 'PT400', message = 'Pick a valid time.';
      end if;
      v_item.due_time := v_due_time_text::time;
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
     set text         = v_item.text,
         done         = v_item.done,
         due_date     = v_item.due_date,
         due_time     = v_item.due_time,
         sort_order   = v_item.sort_order,
         completed_at = v_item.completed_at,
         updated_at   = v_item.updated_at
   where i.id = v_item.id
  returning * into v_item;

  update public.todo_list set updated_at = v_now where id = p_list_id;

  return v_item;
end;
$$;

-- Update get_list_detail to include due_time in the item JSON.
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
        'dueTime', to_char(i.due_time, 'HH24:MI'),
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

-- Grant execute on the updated functions.
grant execute on function public.add_item(uuid, text, date, time) to authenticated;
grant execute on function public.update_item(uuid, uuid, jsonb) to authenticated;
grant execute on function public.get_list_detail(uuid) to authenticated;

notify pgrst, 'reload schema';
