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
| 記事 | MDX を Git 管理 or Sanity | 週次データ記事は**自動生成**するので API 投稿できる形が必須 |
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

## 4. コンテンツ自動生成パイプライン

週次データ記事は人が書かない。**生成 → 人がレビュー → 公開**にする。

```
cron (毎週月曜 06:00)
  ↓
1. データ抽出         : 自社DB へクエリ（ランキング・時系列）
  ↓
2. 図の生成           : チャート PNG/SVG を規定テンプレで出力（X用1:1、IG用4:5、動画用9:16）
  ↓
3. 草稿生成           : 数値 → 記事草稿・Xスレッド・IGキャプション・動画台本
  ↓
4. 人のレビュー       : 数字の妥当性チェック（ここは必ず人）
  ↓
5. 配信               : 記事公開 → メール → 予約投稿キュー
```

**3の出力物は「数値の解釈」を書かせない。「何が起きたか」だけを書かせ、
「なぜ・だから何か」は人が足す**。ここを自動化すると信頼が壊れ、事業ごと死ぬ。

## 5. リポジトリ構成（提案）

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
│   ├── charts/            # チャート生成（各SNS比率のテンプレ込み）
│   └── ui/
└── infra/
```

`packages/entitlement-client` を最初に作る。これが束の物理的な実体。
