import { redirect } from "next/navigation";
import { ArrowRight, ChartLineUp, FlowArrow, Pulse, Sparkle } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { getOnboardingState } from "@/lib/member-onboarding";
import { getSession } from "@/lib/session";
import { pageMetadata } from "@/lib/seo";
import { chooseOnboardingGoal } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return { ...pageMetadata({ locale, path: "welcome", title: locale === "ja" ? "最初のプロダクト体験" : "Your first product experience", description: locale === "ja" ? "目的を選び、Daikanyama Capitalの無料プロダクトを具体的なサンプルで試します。" : "Choose a goal and see the value of a Daikanyama Capital product with a concrete sample." }), robots: { index: false, follow: false } };
}

const COPY = {
  ja: {
    eyebrow: "WELCOME TO DAIKANYAMA CAPITAL",
    title: "最初に、いま変えたい仕事を選ぶ。",
    lead: "機能一覧から始めません。目的をひとつ選ぶと、最短で価値が分かるプロダクトとサンプルを用意します。",
    saved: "前回の選択があります。選び直すか、そのまま無料ワークスペースへ進めます。",
    goals: [
      { key: "measure", title: "AIの価格・性能を測りたい", body: "契約やモデル更新を、同じ条件の数字で判断する。", product: "Signal Watch" },
      { key: "publish", title: "データから図版を作りたい", body: "CSVの更新からWeb・SNS・資料用を同時に作る。", product: "Chart Press" },
      { key: "operate", title: "エージェントを安全に運用したい", body: "実行、承認、失敗をひとつの判断ログへまとめる。", product: "Agent Ledger" },
    ],
    cta: "この目的で始める",
    note: "無料体験ではサンプルデータを使います。外部接続やカード登録は不要です。",
  },
  en: {
    eyebrow: "WELCOME TO DAIKANYAMA CAPITAL",
    title: "Start with the work you want to change.",
    lead: "We do not begin with a feature list. Choose one goal and we will lead with the product and sample that shows value fastest.",
    saved: "You already made a selection. Choose again or continue to the free workspace.",
    goals: [
      { key: "measure", title: "Measure AI price and performance", body: "Make contract and model decisions from the same baseline.", product: "Signal Watch" },
      { key: "publish", title: "Turn data into publishable charts", body: "Generate web, social, and deck formats from one CSV update.", product: "Chart Press" },
      { key: "operate", title: "Operate agents safely", body: "Keep runs, approvals, and failures in one decision record.", product: "Agent Ledger" },
    ],
    cta: "Start with this goal",
    note: "The free experience uses sample data. No external connection or card is required.",
  },
} as const;

export default async function WelcomePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const session = await getSession();
  if (!session) redirect(`/${locale}/signin?next=${encodeURIComponent(`/${locale}/welcome`)}`);
  const state = await getOnboardingState(session.userId);
  const c = COPY[locale];
  const icons = [Pulse, ChartLineUp, FlowArrow];

  return <>
    <Masthead locale={locale} />
    <main className="onboarding-page">
      <header className="onboarding-hero"><Sparkle size={28} weight="duotone" /><div className="eyebrow">{c.eyebrow}</div><h1>{c.title}</h1><p>{c.lead}</p>{state && <p className="onboarding-return">{c.saved}</p>}</header>
      <section className="onboarding-goals" aria-label={locale === "ja" ? "目的を選ぶ" : "Choose your goal"}>
        {c.goals.map((goal, index) => {
          const Icon = icons[index]!;
          const selected = state?.goal === goal.key;
          return <form action={chooseOnboardingGoal} className={selected ? "is-selected" : ""} key={goal.key}>
            <input type="hidden" name="locale" value={locale} /><input type="hidden" name="goal" value={goal.key} />
            <div><span>0{index + 1}</span><Icon size={26} weight="duotone" /></div>
            <h2>{goal.title}</h2><p>{goal.body}</p><strong>{goal.product}</strong>
            <button type="submit">{c.cta}<ArrowRight size={15} /></button>
          </form>;
        })}
      </section>
      <p className="onboarding-note">{c.note}</p>
    </main>
    <Footer locale={locale} />
  </>;
}
