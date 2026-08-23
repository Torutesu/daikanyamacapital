-- daikanyama capital — 初期スキーマ
-- 設計方針: 権限(entitlements)は単一の真実源。Stripe は課金の履歴であって権限ではない。
--           locale は表示層の関心事なので entitlements には持たせない。

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------
-- 会員
-- ------------------------------------------------------------------
create table if not exists app_users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  locale      text not null default 'ja' check (locale in ('ja','en')),
  created_at  timestamptz not null default now()
);

create table if not exists customers (
  user_id             uuid primary key references app_users(id) on delete cascade,
  stripe_customer_id  text not null unique
);

-- 権限。全アプリ・記事サイト・Discord・メールはここだけを見る
create table if not exists entitlements (
  user_id             uuid primary key references app_users(id) on delete cascade,
  plan                text not null default 'free'
                        check (plan in ('free','member','all_access','team')),
  status              text not null default 'active'
                        check (status in ('active','past_due','paused','canceled')),
  features            text[] not null default '{}',
  quotas              jsonb  not null default '{}'::jsonb,
  source              text   not null default 'stripe'   -- stripe | manual | grandfathered
  ,current_period_end timestamptz,
  updated_at          timestamptz not null default now()
);

-- 法人（Team プラン）
create table if not exists orgs (
  id                      uuid primary key default gen_random_uuid(),
  name                    text not null,
  seats                   int  not null default 5,
  stripe_subscription_id  text unique,
  created_at              timestamptz not null default now()
);

create table if not exists org_members (
  org_id   uuid references orgs(id) on delete cascade,
  user_id  uuid references app_users(id) on delete cascade,
  role     text not null default 'member' check (role in ('owner','admin','member')),
  primary key (org_id, user_id)
);

-- 従量クォータの消費（サーバ側で減算する。クライアントの申告は信じない）
create table if not exists quota_usage (
  user_id  uuid not null references app_users(id) on delete cascade,
  key      text not null,              -- 'api_calls' | 'ai_credits' ...
  period   text not null,              -- '2026-08'
  used     numeric not null default 0,
  primary key (user_id, key, period)
);

-- ------------------------------------------------------------------
-- 投稿キュー（予約投稿・投稿管理）
-- ------------------------------------------------------------------
create table if not exists social_posts (
  id            uuid primary key default gen_random_uuid(),
  article_slug  text,
  platform      text not null
                  check (platform in ('x','instagram','tiktok','youtube','note','substack','newsletter')),
  locale        text not null default 'ja' check (locale in ('ja','en')),
  variant       text,                              -- 'thread' | 'carousel' | 'reel' ...
  body          text not null,
  media         jsonb not null default '[]'::jsonb, -- [{kind:'image',url,aspect:'1:1'}]
  scheduled_at  timestamptz not null,
  status        text not null default 'queued'
                  check (status in ('draft','queued','posted','failed','skipped')),
  posted_at     timestamptz,
  external_id   text,                              -- 投稿先での ID
  external_url  text,
  error         text,
  attempts      int not null default 0,
  created_at    timestamptz not null default now()
);
create index if not exists social_posts_due_idx
  on social_posts (scheduled_at) where status = 'queued';

-- ------------------------------------------------------------------
-- アナリティクス（KPI 6本を取るための最小イベント）
-- ------------------------------------------------------------------
create table if not exists events (
  id        bigserial primary key,
  ts        timestamptz not null default now(),
  name      text not null,          -- lp_view | signup | checkout_start | subscribe | churn ...
  user_id   uuid references app_users(id) on delete set null,
  anon_id   text,
  locale    text,
  src       text,                   -- utm: tiktok | x | note | substack ...
  campaign  text,                   -- utm: 2026w34
  props     jsonb not null default '{}'::jsonb
);
create index if not exists events_ts_idx    on events (ts desc);
create index if not exists events_name_idx  on events (name, ts desc);

-- 週次 KPI（04-economics.md の6本に対応）
create or replace view v_weekly_kpis as
select
  date_trunc('week', ts)                                              as week,
  src,
  count(*) filter (where name = 'lp_view')                            as lp_views,
  count(*) filter (where name = 'signup')                             as signups,
  count(*) filter (where name = 'checkout_start')                     as checkout_starts,
  count(*) filter (where name = 'subscribe')                          as subscribes,
  count(*) filter (where name = 'churn')                              as churns
from events
group by 1, 2;

-- ------------------------------------------------------------------
-- RLS: 会員は自分の行だけ。書き込みは service role のみ
-- ------------------------------------------------------------------
alter table app_users   enable row level security;
alter table entitlements enable row level security;
alter table quota_usage enable row level security;
alter table customers   enable row level security;

create policy "self read app_users"   on app_users   for select using (auth.uid() = id);
create policy "self read entitlements" on entitlements for select using (auth.uid() = user_id);
create policy "self read quota_usage" on quota_usage for select using (auth.uid() = user_id);
create policy "self read customers"   on customers   for select using (auth.uid() = user_id);
