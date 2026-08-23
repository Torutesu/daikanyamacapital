import { redirect } from "next/navigation";
import { resolveLocale } from "@dkc/content";

/**
 * 「記事一覧」という単位は置かない。読者は連載で選ぶので、
 * 一覧を求めてきた人は最初の連載（制作ログ）に送る。
 */
export default async function ArticlesIndex({ params }: { params: Promise<{ locale: string }> }) {
  const locale = resolveLocale((await params).locale);
  redirect(`/${locale}/columns/buildlog`);
}
