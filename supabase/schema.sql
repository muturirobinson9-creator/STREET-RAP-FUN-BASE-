-- Run this entire file in Supabase SQL Editor.
create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  artist_name text not null,
  genre text not null default 'Hip-hop',
  audio_url text not null,
  plays bigint not null default 0,
  created_at timestamptz not null default now()
);
alter table public.tracks enable row level security;
drop policy if exists "Tracks are visible to everyone" on public.tracks;
create policy "Tracks are visible to everyone" on public.tracks for select using (true);
drop policy if exists "Signed-in users can publish tracks" on public.tracks;
create policy "Signed-in users can publish tracks" on public.tracks for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Owners can update their tracks" on public.tracks;
create policy "Owners can update their tracks" on public.tracks for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Owners can delete their tracks" on public.tracks;
create policy "Owners can delete their tracks" on public.tracks for delete to authenticated using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('music','music',true,52428800,array['audio/mpeg','audio/mp3','audio/wav','audio/x-wav','audio/aac','audio/ogg','audio/mp4'])
on conflict (id) do nothing;
drop policy if exists "Public can listen to music" on storage.objects;
create policy "Public can listen to music" on storage.objects for select using (bucket_id = 'music');
drop policy if exists "Users upload to own music folder" on storage.objects;
create policy "Users upload to own music folder" on storage.objects for insert to authenticated with check (bucket_id = 'music' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete own music" on storage.objects;
create policy "Users delete own music" on storage.objects for delete to authenticated using (bucket_id = 'music' and (storage.foldername(name))[1] = auth.uid()::text);
