-- Run in Supabase SQL Editor. Review before production use.
create extension if not exists pgcrypto;
create type public.account_role as enum ('user','super_admin');
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text,
 display_name text default '',
 role public.account_role not null default 'user',
 unlimited_credits boolean not null default false,
 created_at timestamptz not null default now()
);
create table if not exists public.projects (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 kind text not null check (kind in ('image','video')),
 prompt text not null,
 status text not null default 'created',
 provider_task_id text,
 result_url text,
 source_image_path text,
 created_at timestamptz not null default now()
);
create table if not exists public.subscriptions (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 plan text not null check (plan in ('free','premium')),
 status text not null default 'active' check (status in ('active','cancelled','past_due','trialing')),
 period_end timestamptz,
 provider_subscription_id text,
 created_at timestamptz not null default now()
);
create table if not exists public.generation_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 project_id uuid references public.projects(id) on delete set null,
 provider text not null,
 kind text not null,
 status text not null,
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.subscriptions enable row level security;
alter table public.generation_events enable row level security;

create or replace function public.new_profile()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.profiles(id,email,display_name)
 values(new.id,new.email,coalesce(new.raw_user_meta_data->>'name',''));
 insert into public.subscriptions(user_id,plan,status) values(new.id,'free','active');
 return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.new_profile();

create policy "profile read own" on public.profiles for select to authenticated using (id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='super_admin'));
-- Profile role and unlimited_credits are server/admin-managed only; no self-update policy is granted.
create policy "projects own all" on public.projects for all to authenticated using (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='super_admin')) with check (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='super_admin'));
create policy "subscriptions read own or admin" on public.subscriptions for select to authenticated using (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='super_admin'));
create policy "events read own or admin" on public.generation_events for select to authenticated using (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='super_admin'));

-- Create a PRIVATE bucket named "saim-assets" in Supabase Storage first.
-- These policies allow each signed-in user to access only their own folder.
create policy "saim assets upload own folder" on storage.objects
for insert to authenticated
with check (bucket_id='saim-assets' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "saim assets read own folder" on storage.objects
for select to authenticated
using (bucket_id='saim-assets' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "saim assets delete own folder" on storage.objects
for delete to authenticated
using (bucket_id='saim-assets' and (storage.foldername(name))[1]=auth.uid()::text);
-- Never expose the service-role key to browser code.

-- ONE-TIME OWNER PROMOTION: after signing up with the owner email, run:
-- update public.profiles set role='super_admin', unlimited_credits=true
-- where lower(email)=lower('OWNER_EMAIL_CONFIRMED_BY_ADULT');
-- Never let users set their own role or unlimited_credits from client code.
