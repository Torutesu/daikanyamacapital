import Link from "next/link";
import { hasSupabase, serviceClient } from "@dkc/db";
import { PLANS, type Plan } from "@dkc/entitlements";
import { getSession, isAdmin } from "@/lib/session";
import { grantPlan, revokePlan } from "./actions";

export const dynamic = "force-dynamic";

type Row = {
  user_id: string;
  email: string;
  plan: Plan;
  status: string;
  source: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  paused_until: string | null;
  note: string | null;
};

/**
 * 会員の権限を運営が触る画面。
 *
 * ここが無いと、返金対応・創業会員の付与・法人の試用のたびに DB を直接叩くことになる。
 * 触った記録は entitlement_audit に必ず残る。
 */
export default async function MembersPage() {
  const session = await getSession();
  if (!(await isAdmin(session))) {
    return (
      <main className="wrap" style={{ padding: "3rem 3.5rem" }}>
        <h1>会員管理</h1>
        <p className="muted">権限がありません。ADMIN_EMAILS に自分のメールアドレスを追加してください。</p>
      </main>
    );
  }

  let rows: Row[] = [];
  let audit: { at: string; actor: string; action: string; to_plan: string | null }[] = [];

  if (hasSupabase) {
    const db = serviceClient();
    const { data } = await db
      .from("entitlements")
      .select("user_id, plan, status, source, current_period_end, cancel_at_period_end, paused_until, note, app_users!inner(email)")
      .order("updated_at", { ascending: false })
      .limit(100);
    rows = (data ?? []).map((r) => ({
      ...(r as unknown as Row),
      email: (r as unknown as { app_users: { email: string } }).app_users.email,
    }));

    const { data: a } = await db
      .from("entitlement_audit")
      .select("at, actor, action, to_plan")
      .order("at", { ascending: false })
      .limit(20);
    audit = a ?? [];
  }

  return (
    <main className="wrap" style={{ padding: "2.4rem 3.5rem 4rem" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "1.2rem", marginBottom: "1.4rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.7rem" }}>会員管理</h1>
        <Link href="/admin" className="muted" style={{ fontSize: ".82rem" }}>投稿キューへ</Link>
      </div>

      {!hasSupabase && (
        <p className="dim" style={{ fontSize: ".84rem" }}>
          Supabase が未設定のため一覧は空です。付与フォームの形だけ確認できます。
        </p>
      )}

      {/* 手で付ける */}
      <form action={grantPlan} style={{
        border: "1px solid var(--rule)", background: "var(--surface)", padding: "1.2rem",
        display: "flex", gap: ".7rem", flexWrap: "wrap", alignItems: "flex-end", marginBottom: "2rem",
      }}>
        <label style={{ display: "flex", flexDirection: "column", gap: ".3rem", fontSize: ".76rem" }}>
          <span className="dim">user_id</span>
          <input name="user_id" required style={inputStyle} placeholder="uuid" />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: ".3rem", fontSize: ".76rem" }}>
          <span className="dim">プラン</span>
          <select name="plan" defaultValue="member" style={inputStyle}>
            {PLANS.filter((p) => p !== "free").map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: ".3rem", fontSize: ".76rem" }}>
          <span className="dim">期間（月）</span>
          <input name="months" type="number" defaultValue={12} min={1} max={120} style={{ ...inputStyle, width: "6rem" }} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: ".3rem", fontSize: ".76rem", flex: 1, minWidth: "16rem" }}>
          <span className="dim">理由（監査に残る）</span>
          <input name="note" style={inputStyle} placeholder="創業会員 / 既存有料からの引き継ぎ / 返金対応 など" />
        </label>
        <button className="btn" type="submit" style={{ cursor: "pointer", fontFamily: "inherit" }}>付与する</button>
      </form>

      <div className="scroll-x" style={{ border: "1px solid var(--rule)" }}>
        <table style={{ fontSize: ".82rem" }}>
          <thead>
            <tr style={{ background: "var(--surface)" }}>
              {["メール", "プラン", "状態", "由来", "期限", "予定", "理由", "操作"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: ".7rem", fontSize: ".7rem", letterSpacing: ".1em", color: "var(--ink-3)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.user_id}>
                <td style={cell}>{r.email}</td>
                <td style={{ ...cell, fontWeight: 700 }}>{r.plan}</td>
                <td style={cell}>{r.status}</td>
                <td style={cell}>{r.source}</td>
                <td style={cell}>{r.current_period_end?.slice(0, 10) ?? "—"}</td>
                <td style={cell}>
                  {r.cancel_at_period_end ? "解約予定" : r.paused_until ? `停止〜${r.paused_until.slice(0, 10)}` : "—"}
                </td>
                <td style={{ ...cell, color: "var(--ink-2)" }}>{r.note ?? "—"}</td>
                <td style={cell}>
                  <form action={revokePlan}>
                    <input type="hidden" name="user_id" value={r.user_id} />
                    <button type="submit" className="btn-outline"
                      style={{ padding: ".3rem .7rem", fontSize: ".74rem", cursor: "pointer", fontFamily: "inherit", borderRadius: 2 }}>
                      外す
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: "1.1rem", margin: "2.4rem 0 .8rem" }}>直近の権限変更</h2>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {audit.map((a, i) => (
          <div key={i} style={{ display: "flex", gap: "1.2rem", padding: ".55rem 0", borderTop: "1px solid var(--rule-soft)", fontSize: ".8rem" }}>
            <span className="dim" style={{ width: "11rem", flexShrink: 0 }}>{a.at.slice(0, 16).replace("T", " ")}</span>
            <span style={{ width: "12rem", flexShrink: 0 }}>{a.actor}</span>
            <span className="muted">{a.action}{a.to_plan ? ` → ${a.to_plan}` : ""}</span>
          </div>
        ))}
        {audit.length === 0 && <p className="dim" style={{ fontSize: ".82rem" }}>まだ記録がありません。</p>}
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  background: "var(--bg)", border: "1px solid var(--rule)", color: "var(--ink)",
  padding: ".5rem .6rem", fontSize: ".82rem", fontFamily: "inherit", borderRadius: 2,
};
const cell: React.CSSProperties = { padding: ".7rem", borderTop: "1px solid var(--rule-soft)", verticalAlign: "top" };
