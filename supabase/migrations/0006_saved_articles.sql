-- 読者の「あとで読む」。未登録時は端末保存、登録後はこの表へ引き継ぐ。
create table if not exists saved_articles (
  user_id      uuid not null references app_users(id) on delete cascade,
  article_slug text not null check (article_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  locale       text not null check (locale in ('ja','en')),
  saved_at     timestamptz not null default now(),
  primary key (user_id, article_slug, locale)
);

create index if not exists saved_articles_recent_idx
  on saved_articles(user_id, saved_at desc);

alter table saved_articles enable row level security;

create policy "self read saved articles" on saved_articles
  for select using (auth.uid() = user_id);
