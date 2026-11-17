create extension if not exists pgcrypto;

create table if not exists public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  role text not null default 'client' check(role in('admin','client')),
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,email,full_name)
  values(new.id,new.email,coalesce(new.raw_user_meta_data->>'full_name',''))
  on conflict(id) do update set email=excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.services(
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  starting_price numeric(12,2),
  billing_period text default 'one-time',
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.clients(
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text,
  email text,
  phone text,
  website text,
  notes text,
  status text default 'lead',
  created_at timestamptz default now()
);

create table if not exists public.projects(
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  title text not null,
  service text,
  description text,
  status text default 'planning',
  start_date date,
  due_date date,
  created_at timestamptz default now()
);

create table if not exists public.inquiries(
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  service text,
  message text not null,
  status text default 'new',
  created_at timestamptz default now()
);

create table if not exists public.payments(
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  amount numeric(12,2) not null check(amount>=0),
  currency text default 'INR',
  payment_status text default 'pending',
  payment_reference text,
  paid_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.seo_reports(
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  website_url text not null,
  report_title text not null,
  score int check(score between 0 and 100),
  findings jsonb default '[]'::jsonb,
  report_date date default current_date,
  created_at timestamptz default now()
);

create index if not exists inquiries_created_idx on public.inquiries(created_at desc);
create index if not exists clients_created_idx on public.clients(created_at desc);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;

do $$ declare t text; begin
  foreach t in array array['profiles','services','clients','projects','inquiries','payments','seo_reports'] loop
    execute format('alter table public.%I enable row level security',t);
  end loop;
end $$;

create policy "profile self or admin read" on public.profiles for select to authenticated
using(id=auth.uid() or public.is_admin());
create policy "admin update profiles" on public.profiles for update to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "public active services read" on public.services for select to anon,authenticated
using(active=true or public.is_admin());
create policy "admin manage services" on public.services for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "admin manage clients" on public.clients for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "admin manage projects" on public.projects for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "admin manage inquiries" on public.inquiries for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "admin manage payments" on public.payments for all to authenticated
using(public.is_admin()) with check(public.is_admin());
create policy "admin manage seo reports" on public.seo_reports for all to authenticated
using(public.is_admin()) with check(public.is_admin());

-- Public enquiries are inserted only by Express using the server-only service role key.
