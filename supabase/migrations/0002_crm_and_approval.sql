-- 承認フローと CRM

-- ------------------------------------------------------------------
-- 承認: draft → (人が承認) → queued → posted
-- ------------------------------------------------------------------
alter table social_posts add column if not exists approved_by  text;
alter table social_posts add column if not exists approved_at  timestamptz;
alter table social_posts add column if not exists review_note   text;

-- ------------------------------------------------------------------
-- CRM
--   会員かどうかに関わらず「連絡が取れる相手」を contacts に集約する。
--   entitlements（権限）とは分離する。無料登録者・退会者・見込み客も育てる対象だから。
-- ------------------------------------------------------------------
create table if not exists contacts (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique,
  user_id      uuid references app_users(id) on delete set null,
  locale       text not null default 'ja' check (locale in ('ja','en')),
  -- どこから来たか。獲得チャネル別の転換率を見るための唯一の手掛かり
  src          text,
  campaign     text,
  -- ライフサイクル段階。イベントから機械的に更新する（手で触らない）
  stage        text not null default 'subscriber'
                 check (stage in ('lead','subscriber','activated','member','advocate','churned')),
  tags         text[] not null default '{}',
  last_seen_at timestamptz,
  -- 送信の上限と静穏時間を守るための状態
  last_email_at timestamptz,
  unsubscribed_at timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists contacts_stage_idx on contacts (stage);

-- シーケンスの定義はコード側（packages/crm）に置く。
-- DB が持つのは「誰がどのシーケンスのどこまで進んだか」だけ。
create table if not exists sequence_enrollments (
  id            uuid primary key default gen_random_uuid(),
  contact_id    uuid not null references contacts(id) on delete cascade,
  sequence_key  text not null,
  step_index    int  not null default 0,
  next_run_at   timestamptz not null default now(),
  status        text not null default 'active'
                  check (status in ('active','completed','stopped')),
  stopped_reason text,
  created_at    timestamptz not null default now(),
  unique (contact_id, sequence_key)
);
create index if not exists enrollments_due_idx
  on sequence_enrollments (next_run_at) where status = 'active';

create table if not exists messages_sent (
  id           bigserial primary key,
  contact_id   uuid not null references contacts(id) on delete cascade,
  sequence_key text not null,
  step_key     text not null,
  channel      text not null default 'email',
  sent_at      timestamptz not null default now(),
  provider_id  text,
  unique (contact_id, sequence_key, step_key)   -- 同じ手紙を二度送らない
);

alter table contacts             enable row level security;
alter table sequence_enrollments enable row level security;
alter table messages_sent        enable row level security;

create policy "self read contacts" on contacts
  for select using (auth.uid() = user_id);

-- ------------------------------------------------------------------
-- 運営が毎週見るビュー
-- ------------------------------------------------------------------
create or replace view v_lifecycle_funnel as
select
  locale,
  src,
  count(*) filter (where stage = 'subscriber') as subscribers,
  count(*) filter (where stage = 'activated')  as activated,
  count(*) filter (where stage = 'member')     as members,
  count(*) filter (where stage = 'advocate')   as advocates,
  count(*) filter (where stage = 'churned')    as churned
from contacts
group by 1, 2;
