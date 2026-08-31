-- 多言語編集ワークフロー
-- 認証は Supabase Auth、永続化と監査は Postgres、公開物の真実源は Git 上の MDX とする。

create table if not exists editorial_profiles (
  user_id          uuid primary key references app_users(id) on delete cascade,
  slug             text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  display_name     text not null,
  role             text not null default 'contributor'
                     check (role in ('contributor','translator','editor','managing_editor','admin')),
  native_locale    text not null default 'ja' check (native_locale ~ '^[a-z]{2}(?:-[A-Z]{2})?$'),
  working_locales  text[] not null default array['ja']::text[],
  timezone         text not null default 'UTC',
  bio              text,
  expertise        text[] not null default '{}',
  avatar_url       text,
  status           text not null default 'active' check (status in ('invited','active','suspended')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists editorial_articles (
  id                    uuid primary key default gen_random_uuid(),
  translation_group_id  uuid not null default gen_random_uuid(),
  source_article_id     uuid references editorial_articles(id) on delete set null,
  locale                text not null check (locale in ('ja','en')),
  slug                  text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title                 text not null,
  summary               text not null,
  body_markdown         text not null default '',
  column_key            text not null default 'essay'
                          check (column_key in ('buildlog','watch','practice','essay')),
  access                text not null default 'free' check (access in ('free','member')),
  tags                  text[] not null default '{}',
  sources               jsonb not null default '[]'::jsonb,
  methodology           text,
  status                text not null default 'draft'
                          check (status in ('draft','in_review','changes_requested','approved','scheduled','publishing','published','archived')),
  author_id             uuid not null references editorial_profiles(user_id),
  assigned_editor_id    uuid references editorial_profiles(user_id),
  current_version       int not null default 1 check (current_version > 0),
  review_note           text,
  submitted_at          timestamptz,
  approved_at           timestamptz,
  approved_by           uuid references editorial_profiles(user_id),
  scheduled_for         timestamptz,
  published_at          timestamptz,
  published_commit_sha  text,
  public_url            text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (locale, slug)
);
create index if not exists editorial_articles_status_idx on editorial_articles(status, updated_at desc);
create index if not exists editorial_articles_author_idx on editorial_articles(author_id, updated_at desc);
create index if not exists editorial_articles_group_idx on editorial_articles(translation_group_id, locale);
create index if not exists editorial_articles_schedule_idx
  on editorial_articles(scheduled_for) where status = 'scheduled';

create table if not exists editorial_article_versions (
  article_id       uuid not null references editorial_articles(id) on delete cascade,
  version          int not null,
  title            text not null,
  summary          text not null,
  body_markdown    text not null,
  methodology      text,
  sources          jsonb not null default '[]'::jsonb,
  change_summary   text,
  created_by       uuid not null references editorial_profiles(user_id),
  created_at       timestamptz not null default now(),
  primary key (article_id, version)
);

create table if not exists editorial_reviews (
  id               uuid primary key default gen_random_uuid(),
  article_id       uuid not null references editorial_articles(id) on delete cascade,
  article_version  int not null,
  reviewer_id      uuid not null references editorial_profiles(user_id),
  decision         text not null check (decision in ('changes_requested','approved')),
  note             text not null default '',
  checklist        jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now()
);
create index if not exists editorial_reviews_article_idx on editorial_reviews(article_id, created_at desc);

create table if not exists editorial_audit (
  id          bigserial primary key,
  article_id  uuid references editorial_articles(id) on delete set null,
  actor_id    uuid references editorial_profiles(user_id) on delete set null,
  action      text not null,
  from_status text,
  to_status   text,
  detail      jsonb not null default '{}'::jsonb,
  at          timestamptz not null default now()
);
create index if not exists editorial_audit_article_idx on editorial_audit(article_id, at desc);

alter table social_posts add column if not exists editorial_article_id uuid
  references editorial_articles(id) on delete set null;
alter table social_posts add column if not exists created_by uuid
  references editorial_profiles(user_id) on delete set null;
create index if not exists social_posts_editorial_idx on social_posts(editorial_article_id, created_at desc);

-- 状態の巻き戻しや、公開済み本文の無言差し替えを DB でも拒否する。
create or replace function enforce_editorial_transition() returns trigger
language plpgsql as $$
begin
  if old.status = new.status then return new; end if;
  if not (
    (old.status = 'draft' and new.status in ('in_review','archived')) or
    (old.status = 'changes_requested' and new.status in ('draft','in_review','archived')) or
    (old.status = 'in_review' and new.status in ('changes_requested','approved','archived')) or
    (old.status = 'approved' and new.status in ('changes_requested','scheduled','publishing','published','archived')) or
    (old.status = 'scheduled' and new.status in ('approved','publishing','published','archived')) or
    (old.status = 'publishing' and new.status in ('approved','scheduled','published')) or
    (old.status = 'published' and new.status = 'archived')
  ) then
    raise exception 'invalid editorial transition: % -> %', old.status, new.status;
  end if;
  return new;
end;
$$;

drop trigger if exists editorial_transition_guard on editorial_articles;
create trigger editorial_transition_guard before update of status on editorial_articles
for each row execute function enforce_editorial_transition();

-- 本文・根拠・版を楽観ロック付きで一つのトランザクションに保存する。
create or replace function editorial_save_article(
  p_article_id uuid,
  p_actor_id uuid,
  p_expected_version int,
  p_title text,
  p_summary text,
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

  next_version := current_article.current_version + 1;
  update editorial_articles set
    title = p_title, summary = p_summary, body_markdown = p_body_markdown,
    methodology = nullif(p_methodology, ''), sources = coalesce(p_sources, '[]'::jsonb),
    current_version = next_version, updated_at = now()
  where id = p_article_id returning * into current_article;

  insert into editorial_article_versions(
    article_id, version, title, summary, body_markdown, methodology, sources, change_summary, created_by
  ) values (
    p_article_id, next_version, p_title, p_summary, p_body_markdown,
    nullif(p_methodology, ''), coalesce(p_sources, '[]'::jsonb), nullif(p_change_summary, ''), p_actor_id
  );
  insert into editorial_audit(article_id, actor_id, action, detail)
    values (p_article_id, p_actor_id, 'save_version', jsonb_build_object('version', next_version));
  return current_article;
end;
$$;

revoke all on function editorial_save_article(uuid,uuid,int,text,text,text,text,jsonb,text) from public, anon, authenticated;
grant execute on function editorial_save_article(uuid,uuid,int,text,text,text,text,jsonb,text) to service_role;

alter table editorial_profiles         enable row level security;
alter table editorial_articles         enable row level security;
alter table editorial_article_versions enable row level security;
alter table editorial_reviews          enable row level security;
alter table editorial_audit            enable row level security;

create policy "read own editorial profile" on editorial_profiles
  for select using (auth.uid() = user_id);
create policy "read participating articles" on editorial_articles
  for select using (auth.uid() = author_id or auth.uid() = assigned_editor_id or auth.uid() = approved_by);
create policy "read participating versions" on editorial_article_versions
  for select using (exists (
    select 1 from editorial_articles a where a.id = article_id
      and (a.author_id = auth.uid() or a.assigned_editor_id = auth.uid() or a.approved_by = auth.uid())
  ));
create policy "read own reviews" on editorial_reviews
  for select using (auth.uid() = reviewer_id);
