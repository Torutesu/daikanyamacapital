# daikanyama capital — Media × Community × Apps

「アプリやプロダクトをフックに、コミュニティとメディアを売る」ための事業設計リポジトリ。

## この事業の一行定義

> 自社データ（不動産・REIT・企業財務）から生まれるアプリを**無料の入り口**にし、
> ソーシャル（X / TikTok / Instagram / YouTube）で**リーチを取り**、
> 記事とコミュニティの**サブスクで回収する**。

Every（every.to）が「メディア → アプリ」の順で作った束を、こちらは
**「アプリ・データ → メディア → コミュニティ」の順**で作る。入り口が違うだけで、
売っているものは同じ「1本のサブスク」。

## ドキュメント

| # | ドキュメント | 中身 |
|---|---|---|
| 00 | [thesis.md](docs/00-thesis.md) | なぜこの形が正しいのか / Every の分解 |
| 01 | [membership.md](docs/01-membership.md) | プラン・価格・特典の設計 |
| 02 | [apps.md](docs/02-apps.md) | アプリを「無料 / 会員割引 / 有料維持」に振り分けるルール |
| 03 | [social.md](docs/03-social.md) | ソーシャル・ハックの運用プレイブック |
| 04 | [economics.md](docs/04-economics.md) | ファネル数値モデルと KPI（MRR 逆算） |
| 05 | [architecture.md](docs/05-architecture.md) | 技術アーキテクチャ（Entitlement 基盤が心臓） |
| 06 | [roadmap.md](docs/06-roadmap.md) | 0→90日 / 12ヶ月ロードマップとリスク |

## 前提（要確認）

本設計は「daikanyama capital が **FUDOSAN DB / EDINET DB 相当の自社データ資産とアプリ**を
すでに持っている」ことを前提に具体化している。前提が違う場合は 02 と 04 の数値を差し替える。
