-- BillTrack initial schema. Run in Supabase Dashboard > SQL Editor.

create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  utility text not null check (utility in ('electricity','gas','water','internet')),
  file_path text not null,
  file_name text not null,
  status text not null default 'uploaded'
    check (status in ('uploaded','processing','analyzed','needs_review','failed')),
  error text,
  provider text,
  billing_month date,          -- first day of billing month
  due_date date,
  units numeric,               -- kWh / m3 / etc.
  unit_label text,
  total_amount numeric,
  currency text default 'PKR',
  line_items jsonb not null default '[]',   -- [{label, amount, kind}]
  extracted jsonb,             -- raw structured extraction
  verification jsonb,          -- deterministic checks result
  anomalies jsonb not null default '[]',    -- [{code, severity, message}]
  insights jsonb not null default '[]',     -- [string]
  created_at timestamptz not null default now()
);

create index if not exists bills_user_month_idx on public.bills (user_id, billing_month desc);

alter table public.bills enable row level security;

create policy "bills select own" on public.bills for select using (auth.uid() = user_id);
create policy "bills insert own" on public.bills for insert with check (auth.uid() = user_id);
create policy "bills update own" on public.bills for update using (auth.uid() = user_id);
create policy "bills delete own" on public.bills for delete using (auth.uid() = user_id);

-- Private storage bucket for bill files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bills', 'bills', false, 8388608,
        array['application/pdf','image/jpeg','image/png'])
on conflict (id) do nothing;

-- Files live under "<user_id>/<filename>"
create policy "bill files select own" on storage.objects for select
  using (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bill files insert own" on storage.objects for insert
  with check (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bill files delete own" on storage.objects for delete
  using (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
