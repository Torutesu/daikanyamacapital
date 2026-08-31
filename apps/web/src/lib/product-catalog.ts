import type { Locale } from "@dkc/content";

export const PRODUCT_SLUGS = ["signal-watch", "chart-press", "agent-ledger"] as const;
export type ProductSlug = (typeof PRODUCT_SLUGS)[number];

type Localized = Record<Locale, string>;

export type ProductDefinition = {
  slug: ProductSlug;
  name: string;
  kicker: Localized;
  summary: Localized;
  description: Localized;
  image: string;
  status: Localized;
  free: Localized;
  member: Localized;
  outcomes: Record<Locale, string[]>;
  workflow: Record<Locale, Array<{ step: string; title: string; body: string }>>;
  valuePreview: Record<Locale, { input: string; result: string; decision: string; proof: string[] }>;
};

export const PRODUCTS: ProductDefinition[] = [
  {
    slug: "signal-watch",
    name: "Signal Watch",
    kicker: { ja: "価格と性能の定点観測", en: "Pricing and performance intelligence" },
    summary: {
      ja: "AIツールの価格・性能・更新を、同じ基準で追う。",
      en: "Track AI pricing, performance, and releases on one consistent baseline.",
    },
    description: {
      ja: "値上げ、プラン改定、モデル更新をひとつのタイムラインに集約します。チームが本当に使っているタスクで毎週測り直し、乗り換えるべきかを判断できる形にします。",
      en: "Bring price changes, plan revisions, and model releases into one timeline. Re-run the tasks your team actually uses every week and know when switching is worth it.",
    },
    image: "/editorial/ai-tool-pricing.png",
    status: { ja: "公開ベータ", en: "Public beta" },
    free: { ja: "5製品・直近30日", en: "5 products · last 30 days" },
    member: { ja: "全製品・履歴・CSV", en: "All products · history · CSV" },
    outcomes: {
      ja: ["価格改定を同じ通貨・単位へ正規化", "更新前後の実タスク性能を比較", "チーム別のコスト変化をCSVで共有"],
      en: ["Normalize plan changes to one currency and unit", "Compare real-task performance before and after updates", "Share team-level cost changes as CSV"],
    },
    workflow: {
      ja: [
        { step: "01", title: "追う製品を選ぶ", body: "契約中と比較候補だけをウォッチリストに入れます。" },
        { step: "02", title: "測定条件を固定する", body: "同じタスク、分母、モデル条件で差分を取ります。" },
        { step: "03", title: "判断を共有する", body: "コストと性能の変化を、会議に持ち込める1枚にします。" },
      ],
      en: [
        { step: "01", title: "Choose what to watch", body: "Keep active contracts and realistic alternatives on one list." },
        { step: "02", title: "Lock the baseline", body: "Compare with the same tasks, denominator, and model conditions." },
        { step: "03", title: "Share the decision", body: "Turn cost and performance movement into a meeting-ready brief." },
      ],
    },
    valuePreview: {
      ja: { input: "3製品の現行プランと、毎週使う2タスク", result: "単位と通貨を揃え、前週比23%の実質コスト上昇を検出", decision: "性能差が小さいため、今週は移行せず契約席数だけを見直す", proof: ["測定日と対象版", "正規化前の価格", "同条件のタスク結果"] },
      en: { input: "Current plans for 3 products and 2 weekly tasks", result: "Normalize units and currency; detect a 23% effective cost increase", decision: "Keep the current tool this week and review seats because performance is unchanged", proof: ["Measurement date and versions", "Raw prices before normalization", "Same-condition task results"] },
    },
  },
  {
    slug: "chart-press",
    name: "Chart Press",
    kicker: { ja: "毎週の図版を再現可能に", en: "Repeatable editorial charts" },
    summary: {
      ja: "データとラベルから、公開できる図版を毎週焼き直す。",
      en: "Turn data and labels into publication-ready charts every week.",
    },
    description: {
      ja: "表計算から画像へ変換する間の、配色、注記、出典、書き出しをテンプレート化します。数字が更新されても同じ品質で図版を作り直せます。",
      en: "Template the color, annotation, sourcing, and export steps between a spreadsheet and a finished graphic. Refresh the data without rebuilding the design.",
    },
    image: "/editorial/chart-pipeline.png",
    status: { ja: "招待制ベータ", en: "Private beta" },
    free: { ja: "月8枚・PNG", en: "8 charts/mo · PNG" },
    member: { ja: "無制限・SVG・テンプレート", en: "Unlimited · SVG · templates" },
    outcomes: {
      ja: ["CSVから同じレイアウトを再生成", "出典と測定日を必須項目として保持", "Web・SNS・資料向けを同時書き出し"],
      en: ["Regenerate one layout from fresh CSV data", "Keep source and measurement date attached", "Export web, social, and deck sizes together"],
    },
    workflow: {
      ja: [
        { step: "01", title: "データを接続する", body: "CSVかスプレッドシートを読み込み、列の役割を決めます。" },
        { step: "02", title: "編集ルールを選ぶ", body: "色、注記、出典、比較軸をテンプレートに保存します。" },
        { step: "03", title: "一括で書き出す", body: "掲載面ごとのサイズと形式を同じ更新から生成します。" },
      ],
      en: [
        { step: "01", title: "Connect the data", body: "Import CSV or a sheet and assign each column a role." },
        { step: "02", title: "Set editorial rules", body: "Save color, annotations, sourcing, and comparison axes." },
        { step: "03", title: "Export every surface", body: "Generate each publication size and format from the same update." },
      ],
    },
    valuePreview: {
      ja: { input: "週次KPIのCSV、出典URL、ブランドテンプレート", result: "Web・SNS・資料用の3サイズを同じデータから生成", decision: "数値更新のたびに作り直さず、公開前の出典確認だけを人が行う", proof: ["元CSV", "測定日と出典", "書き出し設定"] },
      en: { input: "A weekly KPI CSV, source URL, and brand template", result: "Generate web, social, and deck sizes from the same data", decision: "Only review sourcing before publication; do not rebuild the graphic", proof: ["Source CSV", "Measurement date and source", "Export settings"] },
    },
  },
  {
    slug: "agent-ledger",
    name: "Agent Ledger",
    kicker: { ja: "エージェント運用の記録", en: "An operating record for agents" },
    summary: {
      ja: "エージェントの実行、承認、失敗をひとつの記録にする。",
      en: "Keep agent runs, approvals, and failures in one accountable record.",
    },
    description: {
      ja: "どのエージェントが、何を入力に、どこまで実行し、誰が承認したかを残します。成功率だけでなく、止めた判断ややり直しも含めて運用を改善できます。",
      en: "Record which agent ran, what it received, how far it went, and who approved it. Improve operations using stopped decisions and retries, not just success rates.",
    },
    image: "/editorial/agent-success-rate.png",
    status: { ja: "先行公開", en: "Early access" },
    free: { ja: "1ワークスペース・7日", en: "1 workspace · 7 days" },
    member: { ja: "履歴無制限・承認フロー", en: "Full history · approval flows" },
    outcomes: {
      ja: ["実行・承認・失敗を同じIDで追跡", "人の確認が必要な箇所をルール化", "タスク別の成功率と再実行理由を集計"],
      en: ["Trace runs, approvals, and failures under one ID", "Turn human-review points into explicit policy", "Measure success and retry reasons by task"],
    },
    workflow: {
      ja: [
        { step: "01", title: "実行を取り込む", body: "エージェントとタスクを接続し、入力と出力を記録します。" },
        { step: "02", title: "承認点を置く", body: "外部送信や公開の前に、必要な確認だけを挟みます。" },
        { step: "03", title: "失敗から更新する", body: "再実行の理由を集計し、次のルールとタスクへ反映します。" },
      ],
      en: [
        { step: "01", title: "Ingest the run", body: "Connect an agent and task, then record inputs and outputs." },
        { step: "02", title: "Place approvals", body: "Add only the human checks needed before external or public actions." },
        { step: "03", title: "Update from failure", body: "Aggregate retry reasons and feed them into the next policy and task." },
      ],
    },
    valuePreview: {
      ja: { input: "同じ記事タスクを実行した10件のエージェント履歴", result: "成功7件、再実行2件、承認待ち1件を同じIDで整理", decision: "外部公開の直前だけ人の承認を必須にし、再実行理由を次のルールへ反映", proof: ["入力と出力", "承認者と時刻", "失敗・再実行理由"] },
      en: { input: "Ten agent runs for the same editorial task", result: "Group 7 successes, 2 retries, and 1 pending approval under one ID", decision: "Require human approval only before publishing and feed retry reasons into policy", proof: ["Inputs and outputs", "Approver and timestamp", "Failure and retry reasons"] },
    },
  },
];

export function getProduct(slug: string): ProductDefinition | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}
