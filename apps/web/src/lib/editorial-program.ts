import type { Locale } from "@dkc/content";

export type EditorialGoal = "subscribe" | "product_trial" | "consulting" | "community" | "none";

export type EditorialTemplate = {
  key: string;
  column: "buildlog" | "watch" | "practice" | "essay";
  cadence: Record<Locale, string>;
  name: Record<Locale, string>;
  promise: Record<Locale, string>;
  audience: Record<Locale, string>;
  readerProblem: Record<Locale, string>;
  evidencePlan: Record<Locale, string>;
  conversionGoal: EditorialGoal;
  tags: string[];
  summaryPrompt: Record<Locale, string>;
  bodyStarter: Record<Locale, string>;
};

export const EDITORIAL_TEMPLATES: EditorialTemplate[] = [
  {
    key: "weekly-build-log",
    column: "buildlog",
    cadence: { ja: "毎週1本", en: "Weekly" },
    name: { ja: "今週の制作ログ", en: "This Week's Build Log" },
    promise: {
      ja: "実際に作ったもの、止めた自動化、数字の変化を公開する。",
      en: "Publish what shipped, what automation was removed, and what changed in the numbers.",
    },
    audience: { ja: "AIを業務へ入れる実務責任者・制作者", en: "Operators and builders putting AI into real work" },
    readerProblem: { ja: "成功談だけでは、自分の現場で再現できない", en: "Success stories alone are not reproducible" },
    evidencePlan: { ja: "変更前後、判断ログ、失敗、所要時間、成果物", en: "Before/after, decision log, failures, time spent, artifact" },
    conversionGoal: "product_trial",
    tags: ["buildlog", "workflow", "operations"],
    summaryPrompt: { ja: "何を変え、何が分かり、読者が何を再現できるかを80〜120字で書く。", en: "State what changed, what was learned, and what the reader can repeat." },
    bodyStarter: {
      ja: "## 先に結論\n\n今回変えた仕事と、変化を一文で。\n\n## 変更前\n\n人、時間、品質、詰まり方。\n\n## 作ったもの\n\n実装、判断点、承認点。\n\n## うまくいかなかったこと\n\nやめた方法と、その理由。\n\n## 数字\n\n変更前後を同じ条件で比較。\n\n## 次に試すこと\n\n未解決の問いを残す。",
      en: "## The answer first\n\nName the workflow and the change in one sentence.\n\n## Before\n\nPeople, time, quality, and bottlenecks.\n\n## What we built\n\nImplementation, decisions, and approvals.\n\n## What failed\n\nWhat we removed and why.\n\n## The numbers\n\nCompare before and after under the same conditions.\n\n## Next experiment\n\nLeave the unresolved question explicit.",
    },
  },
  {
    key: "benchmark-watch",
    column: "watch",
    cadence: { ja: "隔週1本", en: "Biweekly" },
    name: { ja: "定点観測・比較", en: "Benchmark Watch" },
    promise: { ja: "価格、性能、品質を同じ条件で測り直す。", en: "Re-measure price, performance, and quality under fixed conditions." },
    audience: { ja: "AIツールの選定・更新判断をする人", en: "People choosing and reviewing AI tools" },
    readerProblem: { ja: "比較記事がすぐ古くなり、条件も揃っていない", en: "Comparisons age quickly and use inconsistent conditions" },
    evidencePlan: { ja: "測定日、対象版、入力、評価表、生データ、再現手順", en: "Date, versions, prompts, rubric, raw data, reproduction steps" },
    conversionGoal: "product_trial",
    tags: ["benchmark", "pricing", "evaluation"],
    summaryPrompt: { ja: "今回どの判断が変わるのかを、測定条件とともに書く。", en: "Explain which decision changes and under what test conditions." },
    bodyStarter: {
      ja: "## 今回の判断\n\n先に推奨と例外を書く。\n\n## 測定条件\n\n日時、版、入力、評価軸。\n\n## 結果\n\n比較表と差分。\n\n## なぜ差が出たか\n\n観測と推測を分ける。\n\n## 選び方\n\n読者の条件別に判断を示す。\n\n## 再現方法\n\nデータと手順を残す。",
      en: "## Decision\n\nState the recommendation and exceptions first.\n\n## Conditions\n\nDate, versions, inputs, and rubric.\n\n## Results\n\nTable and deltas.\n\n## Why it changed\n\nSeparate observation from inference.\n\n## How to choose\n\nMap conditions to decisions.\n\n## Reproduce it\n\nLeave the data and steps.",
    },
  },
  {
    key: "operating-playbook",
    column: "practice",
    cadence: { ja: "月2本", en: "Twice monthly" },
    name: { ja: "実務プレイブック", en: "Operating Playbook" },
    promise: { ja: "明日から同じ手順で動かせる実装方法を渡す。", en: "Give readers a workflow they can run tomorrow." },
    audience: { ja: "編集・営業・採用・調査の現場担当者", en: "Editorial, sales, hiring, and research operators" },
    readerProblem: { ja: "AI活用例は分かるが、承認や評価を含む運用に落とせない", en: "AI examples do not include approvals and evaluation" },
    evidencePlan: { ja: "入力例、テンプレート、チェックリスト、担当、例外処理", en: "Inputs, template, checklist, owners, exception handling" },
    conversionGoal: "subscribe",
    tags: ["practice", "playbook", "template"],
    summaryPrompt: { ja: "対象業務、完成状態、必要時間を具体的に書く。", en: "Name the workflow, finished state, and time required." },
    bodyStarter: {
      ja: "## 完成状態\n\n何ができれば終わりか。\n\n## 用意するもの\n\n権限、データ、担当者。\n\n## 手順\n\n番号つきで再現可能に。\n\n## 人が確認する場所\n\n承認、例外、停止条件。\n\n## 評価方法\n\n品質と時間をどう測るか。\n\n## テンプレート\n\nそのまま使える形で残す。",
      en: "## Definition of done\n\nWhat must be true at the end.\n\n## What you need\n\nAccess, data, and owners.\n\n## Steps\n\nMake them reproducible.\n\n## Human review points\n\nApprovals, exceptions, and stop conditions.\n\n## Evaluation\n\nHow quality and time are measured.\n\n## Template\n\nLeave a copy-ready artifact.",
    },
  },
  {
    key: "decision-essay",
    column: "essay",
    cadence: { ja: "月1本", en: "Monthly" },
    name: { ja: "意思決定の批評", en: "Decision Essay" },
    promise: { ja: "流行ではなく、現場の証拠から立場を示す。", en: "Take a position from operating evidence, not hype." },
    audience: { ja: "AI投資と組織設計を決める経営者・責任者", en: "Leaders making AI investment and organization decisions" },
    readerProblem: { ja: "選択肢が多く、何をやらないか決められない", en: "Too many options make it hard to decide what not to do" },
    evidencePlan: { ja: "反証、一次情報、現場事例、適用範囲、利益相反", en: "Counterevidence, primary sources, field cases, scope, conflicts" },
    conversionGoal: "consulting",
    tags: ["essay", "strategy", "decision"],
    summaryPrompt: { ja: "主張、根拠、誰には当てはまらないかを一段落で書く。", en: "State the claim, evidence, and who it does not apply to." },
    bodyStarter: {
      ja: "## 主張\n\n一文で立場を示す。\n\n## なぜ今この問いか\n\n現場で起きている変化。\n\n## 根拠\n\n一次情報と実例。\n\n## 反対意見\n\n強い反証を先に扱う。\n\n## 適用範囲\n\n誰に当てはまり、誰には当てはまらないか。\n\n## 次の意思決定\n\n読者が何を決められるか。",
      en: "## Claim\n\nTake a position in one sentence.\n\n## Why this question now\n\nName the operating change.\n\n## Evidence\n\nPrimary sources and field cases.\n\n## The strongest objection\n\nHandle counterevidence first.\n\n## Scope\n\nWho this applies to and who it does not.\n\n## The next decision\n\nWhat the reader can decide now.",
    },
  },
];

export function getEditorialTemplate(key: string | undefined) {
  return EDITORIAL_TEMPLATES.find((template) => template.key === key);
}

