-- Run this once in Supabase: SQL Editor > New query > paste > Run

create table if not exists reviews (
  id             bigint generated always as identity primary key,
  employee_id    text      not null,            -- e1..e20, matches src/users.js
  month          text      not null,            -- 'YYYY-MM'
  output_quality smallint  not null check (output_quality between 1 and 5),
  attendance     smallint  not null check (attendance between 1 and 5),
  teamwork       smallint  not null check (teamwork between 1 and 5),
  comment        text      not null,
  created_at     timestamptz not null default now(),
  unique (employee_id, month)                   -- one review per employee per month
);

-- Prototype access: logins are hardcoded, so the anon key may read/write.
-- (A production version would use Supabase Auth + per-user policies.)
alter table reviews enable row level security;
create policy "prototype read"   on reviews for select using (true);
create policy "prototype insert" on reviews for insert with check (true);
create policy "prototype update" on reviews for update using (true) with check (true);

-- Optional demo data: 3 past months for the first 8 employees
with s as (
  select e as employee_id,
         to_char(date_trunc('month', now()) - make_interval(months => m), 'YYYY-MM') as month,
         (2 + floor(random() * 4))::int as oq,
         (2 + floor(random() * 4))::int as att,
         (2 + floor(random() * 4))::int as tw
  from unnest(array['e1','e2','e3','e4','e5','e6','e7','e8']) as e,
       generate_series(1, 3) as m
)
insert into reviews (employee_id, month, output_quality, attendance, teamwork, comment)
select employee_id, month, oq, att, tw,
  case
    when oq + att + tw >= 12 then 'Strong month. Delivered work on time and helped teammates when asked.'
    when oq + att + tw >= 9  then 'Steady month. Met expectations, with room to take on more ownership.'
    else 'Below expectations this month. Missed some deadlines and needs closer follow-up.'
  end
from s
on conflict do nothing;
