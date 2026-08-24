# 07. Implementation — サイト構造・技術スタック・運営基盤

このドキュメントは、リポジトリに実際に入っているコードの設計と、運営で毎週触る部分の仕様。

## 1. 採用したスタックと、その理由

| 層 | 採用 | なぜ |
|---|---|---|
| フレームワーク | **Next.js 16（App Router）** | 記事の配信・LP・会員ページ・API・cron を1つに収められる |
| ホスティング | **Vercel** | Cron Jobs が標準。週次パイプラインと予約投稿ディスパッチを外部基盤なしで回せる |
| DB / 認証 / ストレージ | **Supabase** | Postgres・Auth・Storage が一式。RLS で会員データを守れる。日本リージョンあり |
| 課金 | **Stripe Billing** | 年払い・多通貨・一時停止・請求書払いが標準。lookup_key で price id をコードから追い出す |
| 記事 | **Git 上の MDX** | バージョン管理が効き、依存が増えない。管理画面は後付けする（後述） |
| 図 | **自前の SVG 生成** | 定点観測のデータ＋言語別ラベルから毎回描く。PNG を焼かないので英語版が実質ゼロコスト |
| 予約投稿 | **自前キュー＋差し替え可能なアダプタ** | 審査の通っていない面で運用が止まらないようにする（後述） |
| 解析 | **自前イベントテーブル** | KPI 6本だけを取る。外部 SaaS を1つ減らす |

### 記事CMSについて

**いまは MDX が真実源、管理画面は後から足す**という構成にしてある。
`packages/content` の向こう側（ファイルシステム）を web から直接触らせていないので、
編集者用の管理画面が必要になったら、**書き込み側だけ**を `packages/content` に足して
GitHub API 経由で同じ MDX を更新すればよい。読み出し側とページは一切変わらない。

同じ理由で、本文の描画は `apps/web/src/lib/markdown.ts` の1関数に閉じてある。
MDX のカスタムコンポーネント（記事内にチャートを埋めるなど）が要る段階で、
この関数を差し替えるだけで済む。

## 2. サイト構造

```
/                         → Accept-Language で /ja か /en へ 307
/[locale]                 LP（選択肢は2つだけ：無料アプリ / 週次データ）
/[locale]/articles        記事一覧
/[locale]/articles/[slug] 記事（access: free は全文、member はプレビュー＋ペイウォール）
/[locale]/pricing         プラン表（JPY / USD を locale で出し分け）
/[locale]/account         マイページ（プラン・使用量メーター・features）
/admin                    投稿キュー（ADMIN_EMAILS で制限）

/api/entitlements         Membership API v1 ← 全アプリがここだけを見る
/api/stripe/checkout      plan + 通貨 → lookup_key → Checkout Session
/api/stripe/webhook       サブスクの状態を entitlements に書き写す
/api/track                KPI イベントの記録
/api/cron/weekly          週次パイプライン（日曜 21:00 UTC = 月曜 6:00 JST）
/api/cron/dispatch        予約投稿のディスパッチ（15分ごと）
```

**`/ja` は日本語しかない時点でも切ってある。**後から移すと全 URL が変わり、
被リンクと検索の評価を失う。この設計で最も後戻りの効かない一点。

## 3. モノレポ構成

```
apps/web/               Next.js（上記すべて）
packages/
  entitlements/         プランと features の定義、権限判定。外部依存ゼロ
  db/                   Supabase クライアントと型。未設定なら hasSupabase=false で全体が縮退
  content/              MDX ローダ、locale / translation group、ペイウォールの切り出し
  charts/               データ＋ラベル → SVG（1:1 / 4:5 / 9:16 / 16:9 × ja / en）
  social/               リパーパス生成、週次スロット、投稿アダプタ
supabase/migrations/    スキーマ（entitlements / social_posts / events / RLS）
content/{ja,en}/articles/  記事（MDX）
```

**env を1つも設定しなくても `pnpm install && pnpm dev` で起動する。**
Supabase・Stripe・X の資格情報が無い場合はそれぞれスタブに落ちる。
ペイウォールの見え方は cookie `dkc_dev_plan` に `free` / `member` / `all_access` / `team`
を入れて確認できる。

## 4. 会員管理と課金

権限の解決は `currentEntitlement()` の1関数だけ。記事サイトも会員ページも管理画面も、
**Stripe を直接見に行かない**。Stripe webhook が `entitlements` テーブルに書き写し、
以後はそこだけが真実源になる。

実装で効いている決めごと:

- **`features` は文字列配列**。プラン名で分岐しない。プラン構成を変えても全アプリを直さずに済む
- **`past_due` でも features を維持**する。支払い失敗で即座に権限を切らない
- **price id をコードに焼かない**。`{plan}_{interval}_{currency}` の lookup_key で引く
- **`features` に locale を入れない**。`articles.full` はよいが `articles.ja` は作らない

### Stripe 側で先にやること

1. Product「daikanyama capital Membership」を1つ作る
2. Price を作り、**lookup_key** を `member_month_jpy` / `member_year_jpy` /
   `all_access_year_jpy` / `team_year_jpy` と、USD 版を同名 `_usd` で付ける
3. 各 Price の **metadata に `plan`** を入れる（`member` / `all_access` / `team`）
4. Smart Retries を「3回・7日」に設定する（コード側は権限を触らない）

## 5. 自動投稿の現実と、それに合わせた設計

事実確認した結果、**「全部自動」は初期には成立しない**。

| 面 | 自動投稿 | 制約 |
|---|---|---|
| **X** | ○ | 2026/02 に無料枠が廃止され従量課金へ。**1投稿 $0.015、リンクを含むと $0.20**。週15投稿でも月 $1 前後 |
| **Instagram** | △ | Business アカウント＋Facebook ページ＋アプリ審査（2〜4週）。24時間あたり100投稿まで |
| **TikTok** | △ | 直接投稿（video.publish）は個別承認が必要。承認前は下書き投稿（video.upload）まで |
| **note** | ✗ | 公開の投稿 API がない。恒久的に手動 |
| **Substack** | ✗ | 同上。手動配信 |

> OSS を使えば審査が不要になる、というのは誤解。Postiz を自前ホストしても、
> 使うのは**自分で登録したアプリの資格情報**なので、Meta の審査と TikTok の承認は結局こちらで取る。
> Postiz が省いてくれるのは OAuth トークン管理・再試行・スケジューラの実装であって、承認ではない。

そこで **env だけで自動化の段階を上げられる**構成にした。

```
何も設定しない        → 全部 manual（管理画面から本文と素材をコピーして手で投稿）
X の資格情報を入れる   → X だけ自動、他は manual のまま
POSTIZ_URL を入れる   → Postiz が繋いだ面はすべて自動
```

`resolveAdapter(platform)` が env を見てアダプタを選ぶだけなので、
**審査が下りた面から順に自動へ切り替わる**。審査待ちでパイプラインが赤くなることはない。

### 最短・最安の進め方

1. **いますぐ**: 何も設定せず手動運用。生成された本文と素材が管理画面に並ぶ（費用ゼロ）
2. **1日で**: X の資格情報を入れて X を自動化（月 $1〜2）
3. **並行して**: Meta と TikTok に審査を出す（2〜4週）
4. **審査が下りたら**: Postiz を自前ホストするか、IG / TikTok アダプタを足す

### note / Substack の定期実行は、条件が揃うまで止めてある

`.github/workflows/publish.yml` は手動実行だけにしてある。承認済みの投稿も、
ログインの storage state も、Supabase の接続先も無い状態で定期実行しても、
失敗ログが積み上がるだけで何も起きないため。次の3つが揃ってから schedule を戻す。

1. Supabase に繋がっている
2. `pnpm --filter @dkc/publisher login` で storage state を取得済み
3. `DRY_RUN=1` の手動実行で、セレクタが壊れていないことを1度確認済み

## 6. 週次パイプライン

```
日 21:00 UTC (月 6:00 JST)  /api/cron/weekly
  1. getWeeklyWatch()    ← 定点観測。各社の公開価格ページと変更履歴を取る（いまは固定値）
     getWeeklyBuildLog() ← 制作ログ。GitHub と自社アプリの使用量から雛形を作る（いまは固定値）
  2. 図を生成            定点観測から 3比率 × 2言語 = 6枚の SVG
  3. リパーパス          定点観測 12スロット ＋ 制作ログ 3スロット（テンプレート。LLM を呼ばない）
  4. status='draft' で保存
  ↓
  人が /admin で数字と本文を確認し、queued にする
  ↓
15分ごと                   /api/cron/dispatch
  自動投稿できる面だけ publish。できない面は queued のまま手動キューに残る
```

**下書き止まりにしてあるのが要点。**数字を人が見ないまま外に出る経路を作っていない。
リパーパスがテンプレートで LLM を呼ばないのも同じ理由と、原価ゼロで毎週確実に回るため。
語り口の肉付けは編集者が管理画面で上書きする。

週次スロット（曜日・時刻・面・言語）は `packages/social/src/schedule.ts` の
`WEEKLY_SLOTS` 1箇所。配信面を増やすときはここに足す。
制作ログは金曜の朝から3面（newsletter / X / note）に流す。

## 7. アナリティクス

`events` テーブルに8種類だけ記録し、`v_weekly_kpis` ビューで週次に丸める。

| イベント | 対応する KPI |
|---|---|
| `lp_view` | LP 訪問数 |
| `signup` | 無料登録数 |
| `checkout_start` / `subscribe` | 無料→有料 転換率 |
| `churn` | 月次チャーン |
| `paywall_hit` | 記事ペイウォール到達 |
| `app_limit_hit` / `upgrade_click` | **アプリ内の制限到達 → 転換**（最も転換率が高い接点） |

**インプレッションとフォロワー数は意図的に取らない。**判断を歪めるだけで、
相関するのはプロフィールクリックと無料登録数だけ。

UTM は `?src={platform}&lang={locale}&c={campaign}` で固定し、リパーパス生成が自動で付ける。

## 8. ローカルでの動かし方

```bash
pnpm install
pnpm dev                    # http://localhost:3000 → /ja にリダイレクト

# 週次パイプラインを手で回す（開発時は認証不要）
curl localhost:3000/api/cron/weekly

# 生成物を見る
open http://localhost:3000/admin           # 投稿キュー
ls apps/web/public/generated               # 図（3比率 × 2言語）

# ペイウォールの見え方を切り替える
# cookie: dkc_dev_plan = free | member | all_access | team
```

本番投入時は `.env.example` を埋め、`supabase/migrations/0001_init.sql` を適用し、
Vercel に `CRON_SECRET` を設定する（cron 経路は Bearer で保護されている）。

## 9. まだ無いもの（意識的に外した）

- **サインアップ/ログインの UI** — Supabase Auth を繋ぐだけだが、
  どの方式（マジックリンク / OAuth / パスワード）にするかは未決
- **Discord の role 同期ワーカー** — entitlements を読んで role を振るだけ。コミュニティを
  特典に入れると決めてから
- **note / Substack への自動転載** — API が無いので、管理画面のチェックリスト運用が上限
- **法人（Team）の席管理コンソール** — スキーマ（`orgs` / `org_members`）だけ用意してある
- **メール配信** — Resend / Loops のどちらかに寄せる。`locale` でセグメントする前提だけ決まっている
