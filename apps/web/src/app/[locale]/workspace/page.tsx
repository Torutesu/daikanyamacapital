import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Check, CheckCircle, Sparkle } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { getOnboardingState } from "@/lib/member-onboarding";
import { PRODUCTS } from "@/lib/product-catalog";
import { getSession } from "@/lib/session";
import { pageMetadata } from "@/lib/seo";
import { completeProductPreview } from "../welcome/actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  return { ...pageMetadata({ locale, path: "workspace", title: locale === "ja" ? "無料ワークスペース" : "Free workspace", description: locale === "ja" ? "3つのプロダクトを具体的な入力・結果・判断のサンプルで体験します。" : "Experience three products through concrete sample inputs, results, and decisions." }), robots: { index: false, follow: false } };
}

const COPY = {
  ja: { eyebrow: "FREE WORKSPACE", title: "機能ではなく、判断が変わるところまで見る。", lead: "各サンプルは「入力 → 結果 → 次の判断」の順です。まずおすすめの1つを確認してください。", recommended: "あなたへのおすすめ", input: "入力例", result: "得られる結果", decision: "次の判断", proof: "結果に残る根拠", complete: "この価値サンプルを完了", completed: "確認済み", details: "プロダクト詳細", progress: "無料体験の進捗", change: "目的を選び直す", allDone: "3つの価値サンプルを確認しました。次は自分のデータで試せる版へ進めます。", plan: "利用プランを見る" },
  en: { eyebrow: "FREE WORKSPACE", title: "See the decision change, not just the features.", lead: "Each sample follows input → result → next decision. Start with the product recommended for you.", recommended: "Recommended for you", input: "Sample input", result: "Result", decision: "Next decision", proof: "Evidence retained", complete: "Complete this value sample", completed: "Completed", details: "Product details", progress: "Free experience progress", change: "Change goal", allDone: "You completed all three value samples. Continue to a version that works with your own data.", plan: "See plans" },
} as const;

export default async function WorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const route = await params;
  const locale = resolveLocale(route.locale);
  const session = await getSession();
  if (!session) redirect(`/${locale}/signin?next=${encodeURIComponent(`/${locale}/workspace`)}`);
  const state = await getOnboardingState(session.userId);
  if (!state) redirect(`/${locale}/welcome`);
  const c = COPY[locale];
  const products = [...PRODUCTS].sort((a, b) => Number(b.slug === state.recommendedProduct) - Number(a.slug === state.recommendedProduct));
  const complete = state.completedProducts.length;

  return <>
    <Masthead locale={locale} />
    <main className="workspace-page">
      <header className="workspace-hero"><div><div className="eyebrow">{c.eyebrow}</div><h1>{c.title}</h1><p>{c.lead}</p></div><aside><span>{c.progress}</span><strong>{complete} / 3</strong><div><i style={{ width: `${complete / 3 * 100}%` }} /></div><Link href={`/${locale}/welcome`}>{c.change}<ArrowRight size={13} /></Link></aside></header>
      <section className="workspace-products">
        {products.map((product) => {
          const preview = product.valuePreview[locale];
          const recommended = product.slug === state.recommendedProduct;
          const done = state.completedProducts.includes(product.slug);
          return <article className={recommended ? "is-recommended" : ""} key={product.slug}>
            <div className="workspace-product__visual"><Image src={product.image} alt="" fill sizes="(max-width: 760px) 100vw, 360px" />{recommended && <span><Sparkle size={14} weight="fill" />{c.recommended}</span>}</div>
            <div className="workspace-product__content"><div className="eyebrow">{product.kicker[locale]}</div><h2>{product.name}</h2><p>{product.summary[locale]}</p><dl><div><dt>{c.input}</dt><dd>{preview.input}</dd></div><div><dt>{c.result}</dt><dd>{preview.result}</dd></div><div><dt>{c.decision}</dt><dd>{preview.decision}</dd></div></dl><div className="workspace-proof"><span>{c.proof}</span>{preview.proof.map((item) => <em key={item}><Check size={14} weight="bold" />{item}</em>)}</div><div className="workspace-product__actions">{done ? <span className="workspace-completed"><CheckCircle size={18} weight="fill" />{c.completed}</span> : <form action={completeProductPreview}><input type="hidden" name="locale" value={locale} /><input type="hidden" name="product" value={product.slug} /><button className="btn" type="submit">{c.complete}<ArrowRight size={15} /></button></form>}<Link className="route-text-link" href={`/${locale}/products/${product.slug}`}>{c.details}<ArrowRight size={14} /></Link></div></div>
          </article>;
        })}
      </section>
      {complete === 3 && <section className="workspace-finish"><CheckCircle size={30} weight="duotone" /><div><h2>{c.allDone}</h2></div><Link className="btn" href={`/${locale}/pricing`}>{c.plan}<ArrowRight size={15} /></Link></section>}
    </main>
    <Footer locale={locale} />
  </>;
}
