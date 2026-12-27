-- شغّل الملف كاملًا مرة واحدة في Supabase ← SQL Editor.
-- جداول مستقلة لا تمس جداول دعواتك السابقة، وتخدم أكثر من عريس (لكل عريس slug).

create table if not exists public.wedding_events (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  owner uuid references auth.users (id) on delete set null,
  media jsonb not null default '{}'
);

create table if not exists public.wedding_replies (
  id uuid primary key,
  event text not null references public.wedding_events (slug) on delete restrict,
  guest text not null check (char_length(guest) between 1 and 80),
  message text not null default '' check (char_length(message) <= 1200),
  attendance text not null check (attendance in ('تهنئة فقط', 'أؤكد حضوري', 'أعتذر عن الحضور')),
  created timestamptz not null default now()
);
create index if not exists wedding_replies_event on public.wedding_replies (event, created desc);

create or replace function public.owns_wedding(p_event text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.wedding_events e where e.slug = p_event and e.owner = (select auth.uid()));
$$;

-- الضيف يرسل فقط ولا يقرأ. العريس وحده يقرأ ردود دعوته.
alter table public.wedding_events enable row level security;
alter table public.wedding_replies enable row level security;
revoke all on public.wedding_events, public.wedding_replies from anon, authenticated;
grant select (slug, media) on public.wedding_events to anon, authenticated;
grant update (media) on public.wedding_events to authenticated;
grant select on public.wedding_replies to authenticated;

drop policy if exists "read media settings" on public.wedding_events;
create policy "read media settings" on public.wedding_events
  for select to anon, authenticated using (true);
drop policy if exists "owner updates media" on public.wedding_events;
create policy "owner updates media" on public.wedding_events
  for update to authenticated using (public.owns_wedding(slug)) with check (public.owns_wedding(slug));
drop policy if exists "owner reads replies" on public.wedding_replies;
create policy "owner reads replies" on public.wedding_replies
  for select to authenticated using (public.owns_wedding(event));

-- المنفذ الوحيد للضيوف. إعادة الإرسال بنفس المعرّف لا تكرر الرد.
create or replace function public.send_wish(p_event text, p_id uuid, p_guest text, p_message text, p_attendance text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_guest text := btrim(coalesce(p_guest, ''));
  v_message text := btrim(coalesce(p_message, ''));
begin
  if (select count(*) from public.wedding_replies r
      where r.event = p_event and r.created > now() - interval '1 minute') >= 60 then
    raise exception 'too_many' using errcode = 'P0429';
  end if;
  if p_attendance = 'تهنئة فقط' and v_message = '' then
    raise exception 'empty' using errcode = '22023';
  end if;
  insert into public.wedding_replies (id, event, guest, message, attendance)
  values (p_id, p_event, v_guest, v_message, p_attendance)
  on conflict (id) do nothing;
end $$;

-- لك أنت فقط، بعد إنشاء حساب العريس:  select public.add_wedding('hassan');
create or replace function public.add_wedding(p_event text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_owner uuid;
begin
  select id into v_owner from auth.users where email = p_event || '@groom.invalid';
  if v_owner is null then
    raise exception 'أنشئ أولًا حساب %@groom.invalid من Authentication', p_event;
  end if;
  insert into public.wedding_events (slug, owner) values (p_event, v_owner)
  on conflict (slug) do update set owner = excluded.owner;
  return 'تم تفعيل دعوة ' || p_event;
end $$;

revoke execute on function public.owns_wedding(text) from public, anon;
grant execute on function public.owns_wedding(text) to authenticated;
revoke execute on function public.send_wish(text, uuid, text, text, text) from public;
grant execute on function public.send_wish(text, uuid, text, text, text) to anon, authenticated;
revoke execute on function public.add_wedding(text) from public, anon, authenticated;

-- ملفات الفيديو والصوت التي يرفعها العريس من لوحته
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wedding-media', 'wedding-media', true, 52428800, array['video/mp4', 'audio/mpeg'])
on conflict (id) do nothing;
drop policy if exists "wedding owner reads media" on storage.objects;
create policy "wedding owner reads media" on storage.objects for select to authenticated
  using (bucket_id = 'wedding-media' and public.owns_wedding(split_part(name, '/', 1)));
drop policy if exists "wedding owner adds media" on storage.objects;
create policy "wedding owner adds media" on storage.objects for insert to authenticated
  with check (bucket_id = 'wedding-media' and public.owns_wedding(split_part(name, '/', 1)));
drop policy if exists "wedding owner deletes media" on storage.objects;
create policy "wedding owner deletes media" on storage.objects for delete to authenticated
  using (bucket_id = 'wedding-media' and public.owns_wedding(split_part(name, '/', 1)));
