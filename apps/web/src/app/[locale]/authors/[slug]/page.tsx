import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, GlobeHemisphereWest, UserCircle } from "@phosphor-icons/react/ssr";
import { listArticles, resolveLocale } from "@dkc/content";
import { Footer } from "@/components/footer";
import { Masthead } from "@/components/masthead";
import { getPublicEditorialProfile } from "@/lib/editorial-workflow";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const profile = await getPublicEditorialProfile(slug);
  if (!profile) return {};
  return pageMetadata({
    locale,
    path: `authors/${slug}`,
    title: profile.display_name,
    description: profile.bio ?? `${profile.display_name} — Daikanyama Capital editorial contributor`,
  });
}

export default async function ContributorPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale = resolveLocale(raw);
  const profile = await getPublicEditorialProfile(slug);
  if (!profile) notFound();
  const articles = (await listArticles(locale)).filter((article) => article.authorSlug === slug);
  const profileUrl = absoluteUrl(`/${locale}/authors/${slug}`);
  const graph = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${profileUrl}#profile`,
    url: profileUrl,
    mainEntity: {
      "@type": "Person",
      name: profile.display_name,
      url: profileUrl,
      description: profile.bio,
      knowsAbout: profile.expertise,
      knowsLanguage: profile.working_locales,
      worksFor: { "@type": "Organization", name: "Daikanyama Capital", url: absoluteUrl(`/${locale}`) },
    },
  };

  return (
    <>
      <Masthead locale={locale} />
      <main className="author-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />
        <Link href={`/${locale}/articles`} className="article-back"><ArrowLeft size={15} />{locale === "ja" ? "記事一覧" : "All articles"}</Link>
        <header className="author-hero">
          <div className="author-mark"><UserCircle size={54} weight="duotone" /></div>
          <div><div className="eyebrow">CONTRIBUTOR PROFILE</div><h1>{profile.display_name}</h1><p>{profile.bio}</p></div>
        </header>
        <section className="author-trust-grid">
          <article><GlobeHemisphereWest size={24} /><h2>{locale === "ja" ? "制作言語" : "Working languages"}</h2><p>{profile.working_locales.join(" · ")}</p></article>
          <article><h2>{locale === "ja" ? "専門領域" : "Expertise"}</h2><ul>{profile.expertise.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article><h2>{locale === "ja" ? "編集責任" : "Editorial accountability"}</h2><p>{locale === "ja" ? "記事は本人のアカウントへ紐づき、別の編集者によるレビューと編集長の公開承認を経ます。" : "Articles are attributed to this account, independently reviewed, and released only after managing-editor approval."}</p></article>
        </section>
        <section className="author-work">
          <div className="section-label">{locale === "ja" ? "執筆・制作した記事" : "Articles and contributions"}</div>
          {articles.map((article) => <Link href={`/${locale}/articles/${article.slug}`} key={article.slug}><div><span>{article.publishedAt}</span><h2>{article.title}</h2><p>{article.summary}</p></div><ArrowRight size={18} /></Link>)}
          {articles.length === 0 && <p className="dim">{locale === "ja" ? "公開記事は準備中です。" : "Published work is coming soon."}</p>}
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
