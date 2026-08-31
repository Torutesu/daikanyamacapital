import Link from "next/link";
import { ArrowRight, Check, ClipboardText, Code, Compass, TrendUp } from "@phosphor-icons/react/ssr";
import { resolveLocale, type Locale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { submitConsultingInquiry } from "./actions";

const COPY = {
  ja: {
    title: "AIを導入する、ではなく。ひとつの仕事を、実際に変える。",
    description: "AI導入の業務診断、実装スプリント、継続アドバイザリー。企画書だけで終わらず、実データ・評価基準・承認フローを含む動く仕組みまで支援します。",
    kicker: "CONSULTING MENU",
    lead: "経営課題をAIの話へ置き換えるのではなく、時間・品質・売上に効く具体的な仕事を選びます。小さく動かし、測り、社内へ残せる状態まで一緒に進めます。",
    primary: "相談内容を送る",
    secondary: "支援の考え方を見る",
    menu: "3つの支援メニュー",
    items: [
      {
        id: "01", icon: "audit", name: "AI業務診断", duration: "10営業日", price: "個別見積もり",
        best: "何から着手すべきか、投資判断を固めたいチームへ。",
        outputs: ["業務・データ・制約の棚卸し", "優先順位つき機会マップ", "評価指標と90日実行計画"],
      },
      {
        id: "02", icon: "build", name: "実装スプリント", duration: "4週間", price: "個別見積もり",
        best: "検証ではなく、現場で使える最初の1本を動かしたいチームへ。",
        outputs: ["実データを使うワークフロー", "品質評価と人の承認点", "運用手順・コード・引き渡し"],
      },
      {
        id: "03", icon: "advisory", name: "継続アドバイザリー", duration: "月次", price: "個別見積もり",
        best: "複数部署の導入と改善を、経営・現場の両方で進めたいチームへ。",
        outputs: ["月次の優先順位レビュー", "実験・ベンダー選定の壁打ち", "効果測定とガバナンス改善"],
      },
    ],
    note: "料金は公開せず、初回相談で対象業務、データ接続、セキュリティ要件、対応範囲を確認したうえで個別に提示します。",
    process: "進め方",
    steps: [
      ["01", "30分の初回相談", "課題、対象業務、制約、意思決定者を確認します。秘密情報はまだ不要です。"],
      ["02", "範囲と成功条件を固定", "成果物、測定指標、担当、期間、費用を1枚にまとめて合意します。"],
      ["03", "実データで実装・測定", "デモ用の題材ではなく、許可された実務データと実際の担当者で検証します。"],
      ["04", "運用を引き渡す", "判断ログ、評価表、手順、コードを残し、外部支援なしでも続けられる形にします。"],
    ],
    fit: "向いている相談",
    fitItems: ["生成AIを使った業務設計と自動化", "AIプロダクトの企画・検証・品質評価", "編集・営業・採用・調査の制作フロー", "AI利用ルール、承認、評価、ベンダー選定"],
    notFit: "お受けしないもの",
    notFitBody: "成果保証だけを求める案件、目的のない全社研修、監督なしの完全自動化、法令や権利を回避する実装は対象外です。必要な専門家が別にいる場合は、最初にその前提をお伝えします。",
    finalTitle: "まず、変えたい仕事を一つ教えてください。",
    finalBody: "会社名、対象業務、現在の困りごと、希望時期の4点だけで始められます。2営業日以内を目安に返信します。",
    finalCta: "相談メールを作る",
    formKicker: "START WITH ONE WORKFLOW",
    formTitle: "相談内容を送る",
    formLead: "秘密情報や詳しい仕様はまだ不要です。こちらから2営業日以内を目安に返信します。",
    fields: { name: "お名前", email: "返信先メール", company: "会社・チーム名", workflow: "変えたい業務", problem: "現在の困りごと", timing: "希望時期" },
    placeholders: { workflow: "例: 記事制作から承認・SNS配信まで", problem: "今の手順、時間、品質、止まっている場所を教えてください。", timing: "例: 9月中に着手したい" },
    submit: "相談内容を送信する",
    consent: "送信内容は相談対応のためだけに利用します。",
    sentTitle: "相談内容を受け付けました。",
    sentBody: "内容を確認し、2営業日以内を目安にご連絡します。",
    errors: { required: "未入力の項目があります。", email: "メールアドレスを確認してください。", rate: "短時間に複数回送信されています。少し待ってからお試しください。", send: "送信できませんでした。時間を置いてもう一度お試しください。" },
  },
  en: {
    title: "Do not adopt AI. Change one real piece of work.",
    description: "AI workflow audits, implementation sprints, and ongoing advisory for teams that need working systems, measurable quality, and approval-aware operations.",
    kicker: "CONSULTING MENU",
    lead: "We do not translate every business problem into an AI project. We choose a specific workflow that can change time, quality, or revenue, then build, measure, and leave the capability inside your team.",
    primary: "Send a brief",
    secondary: "See how we work",
    menu: "Three ways to work together",
    items: [
      {
        id: "01", icon: "audit", name: "AI Workflow Audit", duration: "10 business days", price: "Scope-based proposal",
        best: "For teams deciding where to start and whether the investment is justified.",
        outputs: ["Workflow, data, and constraint inventory", "Prioritized opportunity map", "Metrics and a 90-day action plan"],
      },
      {
        id: "02", icon: "build", name: "Implementation Sprint", duration: "4 weeks", price: "Scope-based proposal",
        best: "For teams ready to move the first real implementation into day-to-day work.",
        outputs: ["A workflow using approved real data", "Quality evaluation and human review points", "Runbook, code, and handoff"],
      },
      {
        id: "03", icon: "advisory", name: "Operating Advisory", duration: "Monthly", price: "Scope-based proposal",
        best: "For teams coordinating adoption and improvement across leaders and operators.",
        outputs: ["Monthly priority review", "Experiment and vendor decision support", "Measurement and governance improvement"],
      },
    ],
    note: "We do not publish fixed prices. Scope, data connections, security requirements, and delivery conditions are confirmed on the first call before we prepare a proposal.",
    process: "How an engagement runs",
    steps: [
      ["01", "A 30-minute first call", "We confirm the problem, workflow, constraints, and decision owner. No confidential material is needed yet."],
      ["02", "Fix scope and success", "We agree on deliverables, metrics, owners, timing, and the proposal on one page."],
      ["03", "Build and measure on real work", "We test with approved operational data and the people who will actually use the system."],
      ["04", "Leave the operation behind", "Decision logs, evaluation sheets, runbooks, and code stay with your team."],
    ],
    fit: "Good fit",
    fitItems: ["Generative AI workflow design and automation", "AI product discovery, prototyping, and evaluation", "Editorial, sales, hiring, and research operations", "AI policy, approvals, evaluation, and vendor selection"],
    notFit: "What we do not take on",
    notFitBody: "We do not take outcome-guarantee-only engagements, training without an operating goal, unsupervised full automation, or work designed to evade laws or rights. If another regulated specialist is required, we say so at the start.",
    finalTitle: "Tell us one piece of work you want to change.",
    finalBody: "Start with four things: company, workflow, current problem, and preferred timing. We aim to reply within two business days.",
    finalCta: "Draft the email",
    formKicker: "START WITH ONE WORKFLOW",
    formTitle: "Send your brief",
    formLead: "No confidential details or full specification are needed yet. We aim to reply within two business days.",
    fields: { name: "Your name", email: "Reply email", company: "Company or team", workflow: "Workflow to change", problem: "Current problem", timing: "Preferred timing" },
    placeholders: { workflow: "Example: editorial approval and social distribution", problem: "Describe the current steps, time, quality, and bottleneck.", timing: "Example: Start in September" },
    submit: "Send the brief",
    consent: "We only use this information to respond to your inquiry.",
    sentTitle: "Your brief is in.",
    sentBody: "We will review it and aim to reply within two business days.",
    errors: { required: "Please complete every required field.", email: "Please check the email address.", rate: "Too many submissions in a short period. Please wait and try again.", send: "We could not submit this. Please try again shortly." },
  },
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  return pageMetadata({ locale, path: "consulting", title: locale === "ja" ? "AI導入・実装コンサルティング" : "AI Implementation Consulting", description: c.description, image: "/editorial/feature-approval-workflow.png" });
}

function ServiceIcon({ kind }: { kind: string }) {
  if (kind === "build") return <Code size={24} weight="duotone" />;
  if (kind === "advisory") return <TrendUp size={24} weight="duotone" />;
  return <ClipboardText size={24} weight="duotone" />;
}

export default async function ConsultingPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ sent?: string; error?: string }> }) {
  const [route, query] = await Promise.all([params, searchParams]);
  const locale = resolveLocale(route.locale);
  const c = COPY[locale];
  const serviceGraph = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: locale === "ja" ? "AI導入・実装コンサルティング" : "AI Implementation Consulting",
    serviceType: "AI implementation consulting",
    description: c.description,
    url: absoluteUrl(`/${locale}/consulting`),
    provider: { "@type": "Organization", name: "Daikanyama Capital", url: absoluteUrl(`/${locale}`) },
    areaServed: { "@type": "Country", name: "Japan" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: c.menu,
      itemListElement: c.items.map((item) => ({ "@type": "Offer", name: item.name, description: item.best })),
    },
  };

  return <>
    <Masthead locale={locale} />
    <main className="route-page consulting-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceGraph).replace(/</g, "\\u003c") }} />
      <header className="consulting-hero">
        <div className="eyebrow">{c.kicker}</div>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
        <div className="consulting-hero__actions">
          <a href="#consulting-form" className="btn">{c.primary}<ArrowRight size={15} /></a>
          <Link href={`/${locale}/studio`} className="btn btn-ghost">{c.secondary}<ArrowRight size={15} /></Link>
        </div>
      </header>

      <section className="consulting-menu" aria-labelledby="consulting-menu-title">
        <div className="section-label" id="consulting-menu-title"><Compass size={17} />{c.menu}</div>
        <div className="consulting-menu__grid">
          {c.items.map((item) => <article key={item.id} id={item.icon === "audit" ? "service-audit" : item.icon === "build" ? "service-build" : "service-advisory"}>
            <div className="consulting-menu__top"><span>{item.id}</span><ServiceIcon kind={item.icon} /></div>
            <h2>{item.name}</h2>
            <p>{item.best}</p>
            <div className="consulting-menu__terms"><strong>{item.price}</strong><span>{item.duration}</span></div>
            <ul>{item.outputs.map((output) => <li key={output}><Check size={15} weight="bold" />{output}</li>)}</ul>
            <a href="#consulting-form" className="route-text-link">{c.primary}<ArrowRight size={15} /></a>
          </article>)}
        </div>
        <p className="consulting-price-note">{c.note}</p>
      </section>

      <section className="consulting-process">
        <div><div className="eyebrow">PROCESS</div><h2>{c.process}</h2></div>
        <ol>{c.steps.map(([number, title, bodyText]) => <li key={number}><span>{number}</span><div><h3>{title}</h3><p>{bodyText}</p></div></li>)}</ol>
      </section>

      <section className="consulting-fit">
        <div><div className="eyebrow">SCOPE</div><h2>{c.fit}</h2><ul>{c.fitItems.map((item) => <li key={item}><Check size={16} weight="bold" />{item}</li>)}</ul></div>
        <div><div className="eyebrow">BOUNDARY</div><h2>{c.notFit}</h2><p>{c.notFitBody}</p></div>
      </section>

      <section className="route-callout route-callout--strong consulting-final">
        <div><h2>{c.finalTitle}</h2><p>{c.finalBody}</p></div>
        <a href="#consulting-form" className="btn">{c.primary}<ArrowRight size={15} /></a>
      </section>

      <section className="consulting-inquiry" id="consulting-form" aria-labelledby="consulting-form-title">
        <div className="consulting-inquiry__intro">
          <div className="eyebrow">{c.formKicker}</div>
          <h2 id="consulting-form-title">{c.formTitle}</h2>
          <p>{c.formLead}</p>
          <ol><li>01 · {c.fields.company}</li><li>02 · {c.fields.workflow}</li><li>03 · {c.fields.problem}</li><li>04 · {c.fields.timing}</li></ol>
        </div>
        {query.sent ? (
          <div className="consulting-inquiry__success" role="status">
            <Check size={30} weight="bold" />
            <h3>{c.sentTitle}</h3>
            <p>{c.sentBody}</p>
            <Link className="route-text-link" href={`/${locale}/articles`}>{locale === "ja" ? "記事を読む" : "Read articles"}<ArrowRight size={15} /></Link>
          </div>
        ) : (
          <form action={submitConsultingInquiry} className="consulting-inquiry__form">
            <input type="hidden" name="locale" value={locale} />
            <label className="consulting-honeypot" aria-hidden><span>Website</span><input name="website" tabIndex={-1} autoComplete="off" /></label>
            <label><span>{c.fields.name}</span><input name="name" required autoComplete="name" maxLength={100} /></label>
            <label><span>{c.fields.email}</span><input name="email" required type="email" autoComplete="email" maxLength={254} /></label>
            <label className="wide"><span>{c.fields.company}</span><input name="company" required autoComplete="organization" maxLength={160} /></label>
            <label className="wide"><span>{c.fields.workflow}</span><textarea name="workflow" required rows={3} maxLength={500} placeholder={c.placeholders.workflow} /></label>
            <label className="wide"><span>{c.fields.problem}</span><textarea name="problem" required rows={6} maxLength={1600} placeholder={c.placeholders.problem} /></label>
            <label className="wide"><span>{c.fields.timing}</span><input name="timing" required maxLength={160} placeholder={c.placeholders.timing} /></label>
            {query.error && <p className="consulting-inquiry__error" role="alert">{c.errors[query.error as keyof typeof c.errors] ?? c.errors.send}</p>}
            <div className="consulting-inquiry__submit"><span>{c.consent}</span><button className="btn" type="submit">{c.submit}<ArrowRight size={15} /></button></div>
          </form>
        )}
      </section>
    </main>
    <Footer locale={locale} />
  </>;
}
