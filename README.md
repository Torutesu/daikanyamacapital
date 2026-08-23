# daikanyama capital — Media × Community × Apps

「アプリやプロダクトをフックに、コミュニティとメディアを売る」ための事業設計リポジトリ。

## この事業の一行定義

> 自社データ（不動産・REIT・企業財務）から生まれるアプリを**無料の入り口**にし、
> note・Substack・X・Instagram・TikTok で**リーチを取り**、
> 記事とコミュニティの**サブスクで回収する**。
>
> **コミュニティは日本語・日本から始める。ただしシステムは初日から多言語前提で作る。**

Every（every.to）が「メディア → アプリ」の順で作った束を、こちらは
**「アプリ・データ → メディア → コミュニティ」の順**で作る。入り口が違うだけで、
売っているものは同じ「1本のサブスク」。

## ドキュメント

| # | ドキュメント | 中身 |
|---|---|---|
| 00 | [thesis.md](docs/00-thesis.md) | なぜこの形が正しいのか / Every の分解 |
| 01 | [membership.md](docs/01-membership.md) | プラン・価格・特典の設計 |
| 02 | [editorial.md](docs/02-editorial.md) | 「オタク的リサーチができる編集者」の採用・選考課題・編集フロー |
| 03 | [distribution.md](docs/03-distribution.md) | 多言語前提の配信設計（note / Substack / X / IG / TikTok） |
| 04 | [economics.md](docs/04-economics.md) | ファネル数値モデルと KPI（MRR 逆算） |
| 05 | [architecture.md](docs/05-architecture.md) | 技術アーキテクチャ（Entitlement 基盤が心臓） |
| 06 | [roadmap.md](docs/06-roadmap.md) | 0→90日 / 12ヶ月ロードマップとリスク |
| 07 | [implementation.md](docs/07-implementation.md) | **実装**: サイト構造・スタック・投稿基盤・課金・解析 |
| 08 | [crm.md](docs/08-crm.md) | ライフサイクル段階とシーケンス7本、送信で守る4つ |
| 09 | [gtm.md](docs/09-gtm.md) | 日本で決めきり、英語圏を初日から薄く動かす |

## 動かす

```bash
pnpm install
pnpm dev        # http://localhost:3000 → /ja
```

env を1つも設定しなくても起動する（Supabase / Stripe / X はそれぞれスタブに落ちる）。
コードの構成と運営の仕様は [docs/07-implementation.md](docs/07-implementation.md)。

## 3つの設計方針

1. **束で売る** — 記事・アプリ・コミュニティを1本のサブスクにする。個別課金は解約リスクを掛け算する。
2. **日本語から始めて、多言語前提で作る** — 後から英語を足すのは「翻訳の追加」ではなく
   URL 設計・スキーマ・課金通貨の作り直しになる。そこだけ先に払う。
3. **権限は1箇所に集約する** — note も Substack も出張所。会員と課金の本店は自社サイト。

## 前提（要確認）

本設計は「daikanyama capital が **FUDOSAN DB / EDINET DB 相当の自社データ資産とアプリ**を
すでに持っている」ことを前提に具体化している。前提が違う場合は 04 の数値を差し替える。
アプリの本数は多くないため、どれを無料／有料にするかはルール化せず個別判断とする。
