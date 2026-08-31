-- 企画ブリーフ、コンサル問い合わせ、無料登録後オンボーディング。
-- 公開フォームと会員画面からの書き込みは、検証済み Server Action + service role のみに限定する。

alter table editorial_articles add column if not exists audience text not null default '';
alter table editorial_articles add column if not exists reader_problem text not null default '';
alter table editorial_articles add column if not exists core_claim text not null default '';
alter table editorial_articles add column if not exists evidence_plan text not null default '';
alter table editorial_articles add column if not exists conversion_goal text not null default 'subscribe'
  check (conversion_goal in ('subscribe','product_trial','consulting','community','none'));

alter table editorial_article_versions add column if not exists brief_snapshot jsonb not null default '{}'::jsonb;

drop function if exists editorial_save_article(uuid,uuid,int,text,text,text,text,jsonb,text);

create or replace function editorial_save_article(
  p_article_id uuid,
  p_actor_id uuid,
  p_expected_version int,
  p_title text,
  p_summary text,
  p_audience text,
  p_reader_problem text,
  p_core_claim text,
  p_evidence_plan text,
  p_conversion_goal text,
  p_body_markdown text,
  p_methodology text,
  p_sources jsonb,
  p_change_summary text
) returns editorial_articles
language plpgsql security definer set search_path = public as $$
declare
  current_article editorial_articles;
  actor_role text;
  next_version int;
  brief jsonb;
begin
  select * into current_article from editorial_articles where id = p_article_id for update;
  if current_article.id is null then raise exception 'article not found'; end if;
  if current_article.current_version <> p_expected_version then raise exception 'article changed by another editor'; end if;
  select role into actor_role from editorial_profiles where user_id = p_actor_id and status = 'active';
  if actor_role is null then raise exception 'editorial access required'; end if;
  if current_article.status not in ('draft','changes_requested','in_review') then raise exception 'article is not editable'; end if;
  if current_article.author_id <> p_actor_id and actor_role not in ('editor','managing_editor','admin') then
    raise exception 'editor permission required';
  end if;
  if p_conversion_goal not in ('subscribe','product_trial','consulting','community','none') then
    raise exception 'invalid conversion goal';
  end if;

  brief := jsonb_build_object(
    'audience', p_audience,
    'reader_problem', p_reader_problem,
    'core_claim', p_core_claim,
    'evidence_plan', p_evidence_plan,
    'conversion_goal', p_conversion_goal
  );
  next_version := current_article.current_version + 1;
  update editorial_articles set
    title = p_title,
    summary = p_summary,
    audience = p_audience,
    reader_problem = p_reader_problem,
    core_claim = p_core_claim,
    evidence_plan = p_evidence_plan,
    conversion_goal = p_conversion_goal,
    body_markdown = p_body_markdown,
    methodology = nullif(p_methodology, ''),
    sources = coalesce(p_sources, '[]'::jsonb),
    current_version = next_version,
    updated_at = now()
  where id = p_article_id returning * into current_article;

  insert into editorial_article_versions(
    article_id, version, title, summary, body_markdown, methodology, sources,
    brief_snapshot, change_summary, created_by
  ) values (
    p_article_id, next_version, p_title, p_summary, p_body_markdown,
    nullif(p_methodology, ''), coalesce(p_sources, '[]'::jsonb),
    brief, nullif(p_change_summary, ''), p_actor_id
  );
  insert into editorial_audit(article_id, actor_id, action, detail)
    values (p_article_id, p_actor_id, 'save_version', jsonb_build_object('version', next_version, 'brief', brief));
  return current_article;
end;
$$;

revoke all on function editorial_save_article(uuid,uuid,int,text,text,text,text,text,text,text,text,text,jsonb,text)
  from public, anon, authenticated;
grant execute on function editorial_save_article(uuid,uuid,int,text,text,text,text,text,text,text,text,text,text,jsonb,text)
  to service_role;

create table if not exists consulting_inquiries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references app_users(id) on delete set null,
  locale      text not null default 'ja' check (locale in ('ja','en')),
  name        text not null,
  email       text not null,
  company     text not null,
  workflow    text not null,
  problem     text not null,
  timing      text not null,
  source_path text,
  status      text not null default 'new'
                check (status in ('new','contacted','qualified','closed','spam')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists consulting_inquiries_queue_idx
  on consulting_inquiries(status, created_at desc);
create index if not exists consulting_inquiries_email_idx
  on consulting_inquiries(lower(email), created_at desc);
alter table consulting_inquiries enable row level security;

create table if not exists member_onboarding (
  user_id              uuid primary key references app_users(id) on delete cascade,
  goal                 text not null check (goal in ('measure','publish','operate')),
  recommended_product  text not null check (recommended_product in ('signal-watch','chart-press','agent-ledger')),
  completed_products   text[] not null default '{}',
  completed_at         timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
alter table member_onboarding enable row level security;
create policy "self read member onboarding" on member_onboarding
  for select using (auth.uid() = user_id);

