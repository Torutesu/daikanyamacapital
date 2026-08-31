import Link from "next/link";
import { Clock, EnvelopeSimple, FlowArrow } from "@phosphor-icons/react/ssr";
import { hasSupabase, serviceClient, type ConsultingInquiry } from "@dkc/db";
import { getSession, isAdmin } from "@/lib/session";
import { updateInquiryStatus } from "./actions";

export const dynamic = "force-dynamic";

export default async function InquiryQueue() {
  const session = await getSession();
  if (!(await isAdmin(session))) return <main className="editorial-shell"><p>管理権限がありません。</p></main>;
  let inquiries: ConsultingInquiry[] = [];
  if (hasSupabase) {
    const { data, error } = await serviceClient().from("consulting_inquiries")
      .select("*").order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error(error.message);
    inquiries = (data ?? []) as ConsultingInquiry[];
  }

  return (
    <main className="editorial-shell inquiry-queue">
      <header className="editorial-topbar">
        <div><div className="eyebrow">CONSULTING INBOX</div><h1>相談問い合わせ</h1><p>フォームから届いた相談を、返信・商談・完了まで管理します。</p></div>
        <nav><Link href="/admin/editorial">制作デスク</Link><Link href="/admin">SNS投稿</Link></nav>
      </header>
      {!hasSupabase && <p className="editorial-notice editorial-notice--warn">Supabase接続後に、本番フォームの問い合わせがここへ表示されます。</p>}
      <section className="inquiry-queue__summary"><div><strong>{inquiries.filter((item) => item.status === "new").length}</strong><span>未対応</span></div><div><strong>{inquiries.filter((item) => item.status === "qualified").length}</strong><span>商談候補</span></div><div><strong>{inquiries.length}</strong><span>合計</span></div></section>
      <section className="inquiry-queue__list">
        {inquiries.map((inquiry) => (
          <article key={inquiry.id}>
            <header><div><span className="editorial-status">{inquiry.status}</span><span>{inquiry.locale}</span></div><time><Clock size={14} />{new Date(inquiry.created_at).toLocaleString("ja-JP")}</time></header>
            <h2>{inquiry.workflow}</h2>
            <p>{inquiry.problem}</p>
            <dl><div><dt>会社</dt><dd>{inquiry.company}</dd></div><div><dt>担当</dt><dd>{inquiry.name}</dd></div><div><dt>希望時期</dt><dd>{inquiry.timing}</dd></div></dl>
            <footer><a href={`mailto:${encodeURIComponent(inquiry.email)}`}><EnvelopeSimple size={16} />{inquiry.email}</a><form action={updateInquiryStatus}><input type="hidden" name="id" value={inquiry.id} /><FlowArrow size={16} /><select name="status" defaultValue={inquiry.status}><option value="new">未対応</option><option value="contacted">返信済み</option><option value="qualified">商談候補</option><option value="closed">完了</option><option value="spam">スパム</option></select><button className="btn" type="submit">更新</button></form></footer>
          </article>
        ))}
        {inquiries.length === 0 && <p className="editorial-empty">問い合わせはまだありません。</p>}
      </section>
    </main>
  );
}
