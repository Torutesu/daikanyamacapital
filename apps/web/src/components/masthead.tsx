import type { Locale } from "@dkc/content";
import { getSession } from "@/lib/session";
import { ActionLauncher, SiteHeader } from "@/components/site-controls";

/**
 * ヘッダー。
 * 左にメニューと検索、中央にワードマーク、右にサインインと購読。
 * ワードマークの左右へ罫線を伸ばして1本の線に乗せる。
 */
export async function Masthead({ locale }: { locale: Locale; active?: string }) {
  const session = await getSession();
  return <>
    <SiteHeader locale={locale} signedIn={Boolean(session)} />
    <ActionLauncher locale={locale} signedIn={Boolean(session)} />
  </>;
}
