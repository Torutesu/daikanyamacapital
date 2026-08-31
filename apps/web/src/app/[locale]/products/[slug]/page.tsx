import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle, ShieldCheck } from "@phosphor-icons/react/ssr";
import { resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { getProduct, PRODUCT_SLUGS } from "@/lib/product-catalog";
import { pageMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const COPY = {
  ja: {
    back: "プロダクト一覧",
    try: "無料で試す",
    workspace: "無料ワークスペースで試す",
    member: "Memberで使う",
    includes: "できること",
    how: "3つの手順で使い始める",
    trust: "判断の根拠を残す",
    trustBody: "測定条件、入力、出力、承認者を記録します。数字や自動化を、出どころの分からないブラックボックスにしません。",
    next: "次につくるものを見る",
  },
  en: {
    back: "All products",
    try: "Try for free",
    workspace: "Try in free workspace",
    member: "Use with Member",
    includes: "What it does",
    how: "Start in three steps",
    trust: "Keep the reasoning attached",
    trustBody: "Measurement conditions, inputs, outputs, and approvals stay recorded. Numbers and automation never become an unexplained black box.",
    next: "See what we are building next",
  },
} as const;

export function generateStaticParams() {
  return PRODUCT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const product = getProduct(slug);
  if (!product) return {};
  return pageMetadata({ locale, path: `products/${product.slug}`, title: product.name, description: product.description[locale], image: product.image });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale = resolveLocale(rawLocale);
  const product = getProduct(slug);
  if (!product) notFound();
  const c = COPY[locale];
  const session = await getSession();

  return (
    <>
      <Masthead locale={locale} />
      <main className="route-page product-detail-page">
        <Link className="route-back" href={`/${locale}/products`}><ArrowLeft size={15} />{c.back}</Link>

        <header className="product-detail-hero">
          <div className="product-detail-hero__copy">
            <div className="eyebrow">{product.status[locale]} · {product.kicker[locale]}</div>
            <h1>{product.name}</h1>
            <p className="product-detail-hero__summary">{product.summary[locale]}</p>
            <p>{product.description[locale]}</p>
            <div className="product-detail-actions">
              <Link className="btn" href={session ? `/${locale}/workspace` : `/${locale}/signin?next=${encodeURIComponent(`/${locale}/welcome`)}`}>
                {session ? c.workspace : c.try}<ArrowRight size={15} />
              </Link>
              <Link className="btn btn-ghost" href={`/${locale}/pricing`}>{c.member}<ArrowRight size={15} /></Link>
            </div>
          </div>
          <div className="product-detail-hero__image">
            <Image src={product.image} alt="" fill priority sizes="(max-width: 760px) 100vw, 520px" />
          </div>
        </header>

        <section className="product-detail-section">
          <div className="section-label">{c.includes}</div>
          <div className="product-feature-grid">
            {product.outcomes[locale].map((outcome, index) => (
              <article key={outcome}>
                <span>0{index + 1}</span>
                <CheckCircle size={21} weight="duotone" />
                <h2>{outcome}</h2>
              </article>
            ))}
          </div>
        </section>

        <section className="product-detail-section">
          <div className="section-label">{c.how}</div>
          <ol className="product-workflow">
            {product.workflow[locale].map((item) => (
              <li key={item.step}>
                <span>{item.step}</span>
                <div><h2>{item.title}</h2><p>{item.body}</p></div>
              </li>
            ))}
          </ol>
        </section>

        <section className="product-trust-band">
          <ShieldCheck size={34} weight="duotone" />
          <div><h2>{c.trust}</h2><p>{c.trustBody}</p></div>
          <Link href={`/${locale}/columns/buildlog`} className="route-text-link">{c.next}<ArrowRight size={15} /></Link>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
