# 05. Architecture — Entitlement 基盤が心臓

## 1. 設計上の唯一の重要判断

**「誰が何を使えるか」を1箇所に集約する。**

アプリが5本、記事サイト、Discord、メール配信、法人管理画面 —— これらが
それぞれ独自に「この人は有料か？」を判定し始めると、束は3ヶ月で運用不能になる。

→ **Membership API（Entitlement Service）を単一の真実源にする。**
Stripe を直接参照させない。Stripe は「課金の履歴」であって「権限」ではない。

```
                    ┌──────────────┐
   Stripe ─webhook─▶│              │
   （課金の事実）    │  Membership  │◀── Auth (JWT)
                    │     API      │
   管理画面 ────────▶│  entitlements│
   （手動付与）      └──────┬───────┘
                           │ GET /v1/entitlements
      ┌────────┬───────────┼───────────┬──────────┐
      ▼        ▼           ▼           ▼          ▼
   記事サイト  App A     App B      Discord    メール配信
                                   role sync   セグメント
```

### API 契約（v1）

```http
GET /v1/entitlements
Authorization: Bearer <JWT>

200 OK
{
  "user_id": "usr_...",
  "plan": "member",              // free | member | all_access | team
  "status": "active",            // active | past_due | paused | canceled
  "features": ["articles.full", "apps.pro", "community.discord",
               "data.csv", "live.replay"],
  "quotas": {
    "api_calls":   { "limit": 1000, "used": 132, "period": "month" },
    "ai_credits":  { "limit": 5000, "used": 800,  "unit": "jpy" }
  },
  "team":  { "org_id": "org_...", "role": "member" },
  "expires_at": "2027-03-01T00:00:00Z",
  "cache_ttl": 3600
}
```

- **features は文字列の配列**にする。プラン名で分岐を書かない。
  プラン構成を変えるたびに全アプリを直す羽目になるのを防ぐ。
- **quotas はサーバ側で減算**する。クライアントの申告を信じない。
- `cache_ttl` を返し、アプリ側は失効までローカルキャッシュで動く（オフライン耐性）。

## 2. コンポーネント構成

| 層 | 推奨 | 理由 |
|---|---|---|
| Web（メディア・LP・会員ページ） | Next.js (App Router) / Vercel | ISR で記事、Edge でペイウォール判定 |
| 認証 | Clerk or Supabase Auth（法人SSOが要るなら WorkOS） | Team プランで SAML が必要になる |
| 課金 | **Stripe Billing**（Subscriptions + Customer Portal） | 年払い・プラン変更・一時停止・請求書払いが標準で揃う |
| Entitlement | 自前サービス（Postgres + Redis） | ここだけは外部に預けない |
| 記事 | MDX を Git 管理 or Sanity | 週次データ記事は**自動生成**するので API 投稿できる形が必須。**locale を持てること** |
| メール | Resend / Loops | セグメントを Membership API と同期 |
| コミュニティ | Discord（role を webhook で同期） | 日本のBtoB個人はSlackより参加障壁が低い |
| 解析 | PostHog | LP → 登録 → 有料 のファネルを1ツールで見る |

## 3. Stripe オブジェクト設計

```
Product: "daikanyama capital Membership"
  ├─ Price: member_monthly    ¥2,480 / month
  ├─ Price: member_annual     ¥24,800 / year
  ├─ Price: all_access_annual ¥98,000 / year
  ├─ Price: founding_annual   ¥14,800 / year   （100件で archive）
  └─ Price: team_annual       ¥298,000 / year （quantity = 席数, 5〜）
```

- **plan は Price の metadata (`plan=member`, `features=...`) に持たせる**。
  Webhook で metadata を読んで entitlements に書く。コードに価格IDをハードコードしない。
- 扱う webhook: `customer.subscription.created / updated / deleted`,
  `invoice.payment_failed`, `invoice.paid`。
- **`payment_failed` → 即停止にしない**。3回リトライ＋7日の猶予（`past_due` は features を維持）。
  これだけで回収率が10ポイント単位で変わる。
- **一時停止**は `pause_collection` を使う（解約フローで先に提示する）。

## 4. 多言語を初日から入れる（後付けが最も高くつく箇所）

英語版を出すのは先でよい。だが**以下6つだけは初日に入れる**。後から入れると全部作り直しになる。

### (1) URL に locale を必ず持たせる
```
✅  /ja/articles/reit-appraisal-gap-2026w34
✅  /en/articles/reit-appraisal-gap-2026w34
❌  /articles/reit-appraisal-gap        ← 後で /ja/ に移すと全URLが変わり、被リンクとSEOを失う
```
`/` にアクセスしたら `Accept-Language` と国で振り分け、`<link rel="alternate" hreflang>` を出す。
**日本語しかない時点でも `/ja/` を切っておく。**これがこの節で一番重要。

### (2) コンテンツのスキーマに locale と翻訳グループを持たせる
```
article {
  id, slug,
  locale: "ja" | "en",
  translation_group_id,   // 同じ記事の言語違いを束ねるID
  ...
}
```
記事本文を1レコードに多言語カラムで持たない（言語ごとに公開日も図も異なるため）。

### (3) 図表を「データ＋ラベル」に分離する
チャートを PNG で焼き込まない。**データと言語別ラベルから毎回生成する**。
これができていれば週次データの英語版が実質ゼロコストで出る
（[03-distribution.md](03-distribution.md) 1）。

### (4) メールリストを locale でセグメントする
配信基盤上で `locale` をユーザー属性として持つ。
日本語リストに英語版が飛ぶと、その1通で解除される。

### (5) Stripe を初日から多通貨にする
1つの Product に JPY / USD の Price をぶら下げる（[01-membership.md](01-membership.md) 5）。
**プランは増やさない。**通貨違いを別プランにすると Entitlement 側が破綻する。

### (6) Entitlement には locale を入れない
権限と言語は独立。`features` に `articles.full` はあってよいが `articles.ja` は作らない。
言語の出し分けは表示層の責務。**ここを混ぜると多言語展開のたびに権限設計が壊れる。**

### 入れなくてよいもの（過剰投資）
- UI 文言の完全な i18n 基盤（当面は日本語UIのままでよい）
- 機械翻訳パイプライン（[03-distribution.md](03-distribution.md) 7 の通り、翻訳では読まれない）
- 多言語コミュニティ（日本語のみ。分割すると両方過疎る）

## 5. 外部プラットフォームとの同期

note / Substack は**配信先であって真実源ではない**。自社サイトから push するだけで、
向こうから会員情報を引かない。

| 先 | 方式 | 注意 |
|---|---|---|
| note | 公開翌日に手動 or API で全文転載 | 自社サイト側を canonical に。SEO の共食いを避ける |
| Substack | 英語版データ記事を配信（無料運用） | 購読者は定期的に CSV で書き出し、自社リストへ誘導 |
| X / IG / TikTok | 予約投稿キューへ push | UTM を `src` + `lang` + 週番号で固定 |
| Discord | Entitlement の role sync worker | locale 別チャンネルは当面作らない |

**Substack と note の購読者は「まだ会員ではない見込み客」**として扱う。
自社の Auth に入って初めてファネルの一員になる。

## 6. コンテンツ自動生成パイプライン

週次データ記事は人が書かない。**生成 → 人がレビュー → 公開**にする。

```
cron (毎週月曜 06:00)
  ↓
1. データ抽出         : 自社DB へクエリ（ランキング・時系列）
  ↓
2. 図の生成           : データ＋ラベルから生成（X用1:1、IG用4:5、動画用9:16 × ja/en）
  ↓
3. 草稿生成           : 数値 → 記事草稿・Xスレッド・IGキャプション・動画台本
  ↓
4. 人のレビュー       : 数字の妥当性チェック（ここは必ず人）
  ↓
5. 配信               : 記事公開(ja/en) → メール / Substack → note 転載 → 予約投稿キュー
```

**3の出力物は「数値の解釈」を書かせない。「何が起きたか」だけを書かせ、
「なぜ・だから何か」は人が足す**。ここを自動化すると信頼が壊れ、事業ごと死ぬ。

## 7. リポジトリ構成（提案）

```
daikanyamacapital/
├── docs/                  # 本設計ドキュメント
├── apps/
│   ├── web/               # Next.js: メディア + LP + 会員ページ
│   └── admin/             # 会員・特典・法人席の管理
├── services/
│   ├── entitlements/      # Membership API（Stripe webhook 受け）
│   └── content-pipeline/  # 週次データ記事・図・ソーシャル素材の生成
├── packages/
│   ├── entitlement-client/# 全アプリが import する共通クライアント
│   ├── charts/            # チャート生成（各SNS比率 × 言語別ラベル）
│   └── ui/
└── infra/
```

`packages/entitlement-client` を最初に作る。これが束の物理的な実体。
