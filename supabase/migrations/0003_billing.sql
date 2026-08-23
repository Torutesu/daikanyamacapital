-- 課金の状態を entitlements に集約する。
-- Stripe は課金の履歴であって権限ではないので、判断に使う値はすべてこちらへ書き写す。

alter table entitlements add column if not exists stripe_subscription_id text;
alter table entitlements add column if not exists cancel_at_period_end   boolean not null default false;
-- 一時停止の解除予定日。停止中も features は維持する（戻ってきてほしいので）
alter table entitlements add column if not exists paused_until           timestamptz;
-- 誰が付与したか。manual / grandfathered の行は Stripe の webhook で上書きしない
alter table entitlements add column if not exists granted_by             text;
alter table entitlements add column if not exists note                   text;

create index if not exists entitlements_subscription_idx
  on entitlements (stripe_subscription_id);

-- 権限が動いた履歴。「なぜこの人がこのプランなのか」を後から説明できるようにする
create table if not exists entitlement_audit (
  id          bigserial primary key,
  at          timestamptz not null default now(),
  user_id     uuid references app_users(id) on delete set null,
  actor       text not null,                 -- 'stripe' | 'admin:<email>' | 'system'
  action      text not null,                 -- grant | revoke | pause | resume | cancel | change_plan | payment_failed
  from_plan   text,
  to_plan     text,
  from_status text,
  to_status   text,
  detail      jsonb not null default '{}'::jsonb
);
create index if not exists entitlement_audit_user_idx on entitlement_audit (user_id, at desc);

-- 回収の状態。past_due の間に何通送ったかを持つ
create table if not exists dunning (
  user_id       uuid primary key references app_users(id) on delete cascade,
  started_at    timestamptz not null default now(),
  attempts      int not null default 0,
  last_invoice  text,
  resolved_at   timestamptz
);

alter table entitlement_audit enable row level security;
alter table dunning           enable row level security;
create policy "self read dunning" on dunning for select using (auth.uid() = user_id);
