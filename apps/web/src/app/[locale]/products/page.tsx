import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle, CreditCard, EnvelopeSimple, Sparkle } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { PRODUCTS } from "@/lib/product-catalog";
import { pageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return pageMetadata({ locale, path: "products", title: locale === "ja" ? "AI運用プロダクト" : "AI operations products", description: locale === "ja" ? "AIの価格・性能の定点観測、再現可能な図版制作、エージェント運用の記録を、無料から試せます。" : "Try practical tools for AI pricing intelligence, repeatable editorial charts, and agent operations." });
}

const COPY = {
  ja: {
    kicker: "DAIKANYAMA PRODUCT STUDIO",
    title: "自分たちが毎週使うものだけを、プロダクトにする。",
    lead: "記事で検証した手順を、繰り返し使える小さな道具にします。無料で試せて、メンバーになると履歴・書き出し・チーム機能が開きます。",
    open: "詳しく見る",
    free: "無料",
    member: "Member",
    freeKicker: "FREE EXPERIENCE",
    freeTitle: "登録して、3つの道具をまず無料で試す。",
    freeLead: "メールに届くリンクを押すだけ。無料枠の間は支払い情報を求めず、必要になったときだけプランを選べます。",
    freeSteps: [
      ["01", "メールで登録", "パスワードなし。ログインリンクを送ります。", "mail"],
      ["02", "無料枠で試す", "3つのプロダクトを月20回まで使えます。", "spark"],
      ["03", "必要なら拡張", "履歴・書き出し・チーム機能が必要な時だけ。", "card"],
    ],
    freeCta: "無料アカウントを作る",
    workspaceCta: "無料ワークスペースを開く",
    freeNote: "クレジットカード不要",
    buildTitle: "制作途中から公開します。",
    buildBody: "決めたこと、やめた自動化、失敗した測定も制作ログに残します。正式公開前の版はAll Accessメンバーが先に試せます。",
    buildCta: "制作ログを読む",
  },
  en: {
    kicker: "DAIKANYAMA PRODUCT STUDIO",
    title: "We only productize what we use every week.",
    lead: "We turn workflows tested in our reporting into small, repeatable tools. Try them free; membership unlocks history, exports, and team features.",
    open: "View product",
    free: "Free",
    member: "Member",
    freeKicker: "FREE EXPERIENCE",
    freeTitle: "Create an account and try all three tools free.",
    freeLead: "Open the link in your email. We won't ask for payment details while you're on the free tier; choose a plan only when you need more.",
    freeSteps: [
      ["01", "Sign up by email", "No password. We send a secure sign-in link.", "mail"],
      ["02", "Try the free tier", "Use all three products up to 20 times a month.", "spark"],
      ["03", "Upgrade if needed", "Only for history, exports, and team features.", "card"],
    ],
    freeCta: "Create a free account",
    workspaceCta: "Open free workspace",
    freeNote: "No credit card required",
    buildTitle: "We ship the work in progress.",
    buildBody: "Decisions, removed automation, and failed measurements all stay in the Build Log. All Access members try releases before launch.",
    buildCta: "Read the Build Log",
  },
} as const;

export default async function ProductsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  const c = COPY[locale];
  const session = await getSession();

  return (
    <>
      <Masthead locale={locale} />
      <main className="route-page product-index-page">
        <header className="route-hero route-hero--split">
          <div>
            <div className="eyebrow">{c.kicker}</div>
            <h1>{c.title}</h1>
          </div>
          <p>{c.lead}</p>
        </header>

        <section className="free-experience" aria-labelledby="free-experience-title">
          <div className="free-experience__intro">
            <div className="eyebrow">{c.freeKicker}</div>
            <h2 id="free-experience-title">{c.freeTitle}</h2>
            <p>{c.freeLead}</p>
            <Link className="btn" href={session ? `/${locale}/workspace` : `/${locale}/signin?next=/${locale}/welcome`}>
              {session ? c.workspaceCta : c.freeCta}<ArrowRight size={15} />
            </Link>
            <span>{c.freeNote}</span>
          </div>
          <ol className="free-experience__steps">
            {c.freeSteps.map(([number, title, body, icon]) => (
              <li key={number}>
                <div className="free-experience__step-head">
                  {icon === "mail" ? <EnvelopeSimple size={20} /> : icon === "card" ? <CreditCard size={20} /> : <Sparkle size={20} />}
                  <span>{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="product-directory" aria-label={locale === "ja" ? "プロダクト一覧" : "Product directory"}>
          {PRODUCTS.map((product, index) => (
            <article className="product-directory__item" key={product.slug}>
              <Link className="product-directory__image" href={`/${locale}/products/${product.slug}`}>
                <Image
                  src={product.image}
                  alt=""
                  fill
                  priority={index === 0}
                  sizes="(max-width: 760px) 100vw, 420px"
                />
                <span>{product.status[locale]}</span>
              </Link>
              <div className="product-directory__copy">
                <div className="eyebrow">{product.kicker[locale]}</div>
                <h2>{product.name}</h2>
                <p>{product.description[locale]}</p>
                <div className="product-access-grid">
                  <div><span>{c.free}</span><strong>{product.free[locale]}</strong></div>
                  <div><span>{c.member}</span><strong>{product.member[locale]}</strong></div>
                </div>
                <ul className="product-outcome-list">
                  {product.outcomes[locale].slice(0, 2).map((outcome) => (
                    <li key={outcome}><CheckCircle size={16} weight="fill" />{outcome}</li>
                  ))}
                </ul>
                <Link className="route-text-link" href={`/${locale}/products/${product.slug}`}>
                  {c.open}<ArrowRight size={15} />
                </Link>
              </div>
            </article>
          ))}
        </section>

        <section className="route-callout">
          <Sparkle size={28} weight="duotone" />
          <div>
            <h2>{c.buildTitle}</h2>
            <p>{c.buildBody}</p>
          </div>
          <Link href={`/${locale}/columns/buildlog`} className="btn btn-ghost">{c.buildCta}<ArrowRight size={15} /></Link>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
