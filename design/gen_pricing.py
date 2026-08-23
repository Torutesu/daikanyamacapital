# -*- coding: utf-8 -*-
exec(open("common.py", encoding="utf-8").read())

def plan(name, price, per, sub, feats, primary=False, note=None):
    border = "2px solid var(--ink)" if primary else "1px solid var(--rule)"
    bg = "var(--card)" if primary else "transparent"
    badge = '<div class="kicker" style="color:var(--shu);margin-bottom:8px;">いちばん選ばれています</div>' if primary else '<div style="height:23px;"></div>'
    cta = ('<span class="btn" style="width:100%;">購読する</span>' if name != "Free"
           else '<span class="btn btn-ghost" style="width:100%;">無料で始める</span>')
    f = "".join(f'<li style="margin-bottom:9px;display:flex;gap:9px;"><span style="color:var(--ai);">—</span><span>{x}</span></li>' for x in feats)
    n = f'<p class="dim" style="margin:12px 0 0;font-size:12px;">{note}</p>' if note else ""
    return f"""    <div style="border:{border};background:{bg};padding:28px;display:flex;flex-direction:column;gap:14px;">
      {badge}
      <div class="serif" style="font-size:20px;font-weight:700;letter-spacing:.04em;">{name}</div>
      <div style="display:flex;align-items:baseline;gap:7px;">
        <span class="serif" style="font-size:34px;font-weight:800;">{price}</span>
        <span class="muted" style="font-size:13px;">{per}</span></div>
      <p class="muted" style="margin:0;font-size:13px;min-height:3.2em;">{sub}</p>
      <ul class="muted" style="margin:0;padding:0;list-style:none;font-size:13.5px;flex-grow:1;">{f}</ul>
      {cta}{n}
    </div>"""

TABLE = [
  ("制作ログ（毎週金曜）", "全文", "全文", "全文", "全文"),
  ("定点観測（毎週火曜）", "要約と TOP5", "全文・全順位", "全文・全順位", "全文・全順位"),
  ("時系列と CSV", "—", "○", "○", "○"),
  ("測定用タスクセットの公開", "—", "○", "○", "○"),
  ("アプリ", "無料枠", "全アプリ Pro", "全アプリ Pro", "全アプリ Pro"),
  ("コミュニティ", "—", "○", "○ 非公開チャンネル", "○ 社内チャンネル"),
  ("月2回のライブ", "告知のみ", "参加・アーカイブ", "＋ 月次オフィスアワー", "＋ 年1回の社内回"),
  ("データ API", "—", "—", "○", "○"),
  ("Partner Perks", "—", "一部", "全部", "全部"),
  ("新アプリ", "公開後", "公開と同時", "先行アクセス", "先行アクセス"),
  ("請求書払い・稟議用資料", "—", "—", "—", "○"),
]
trs = "".join(
  f"""<tr>
    <td style="padding:13px 12px;border-top:1px solid var(--rule-soft);font-size:13.5px;font-weight:500;">{a}</td>
    <td style="padding:13px 12px;border-top:1px solid var(--rule-soft);font-size:13px;color:var(--ink-2);">{b}</td>
    <td style="padding:13px 12px;border-top:1px solid var(--rule-soft);font-size:13px;background:var(--card);">{c}</td>
    <td style="padding:13px 12px;border-top:1px solid var(--rule-soft);font-size:13px;color:var(--ink-2);">{d}</td>
    <td style="padding:13px 12px;border-top:1px solid var(--rule-soft);font-size:13px;color:var(--ink-2);">{e}</td>
  </tr>""" for a, b, c, d, e in TABLE)

FAQ = [
  ("なぜ制作ログは無料なのですか？", "私たちが本当に作っていることの証明であり、いちばん広がるものだからです。ここを有料にすると、広がりも証明も同時に閉じます。"),
  ("アプリだけ使いたいのですが。", "無料枠のままずっと使えます。上限に当たったときだけ購読を検討してください。"),
  ("解約するとどうなりますか？", "その期間の終わりまで使えます。解約の前に、最大3ヶ月の一時停止も選べます。"),
  ("定点観測の数字は信用できますか？", "各記事に測定日・分母・提携関係を必ず併記しています。測定に使ったタスクセットもメンバーに公開しています。"),
]
faqs = "".join(f"""    <div style="padding:20px 0;border-top:1px solid var(--rule-soft);">
      <div class="serif" style="font-size:16.5px;font-weight:700;margin-bottom:7px;">{q}</div>
      <p class="muted" style="margin:0;font-size:14px;max-width:64ch;">{a}</p>
    </div>""" for q, a in FAQ)

pricing = f"""<div>
  {masthead()}
  <section style="padding:56px 56px 0;">
    <div style="max-width:50ch;margin-bottom:40px;">
      <h1 style="margin:0 0 14px;font-size:42px;line-height:1.35;">ひとつの購読で、記事とアプリとコミュニティ。</h1>
      <p class="muted" style="margin:0;font-size:16.5px;line-height:1.9;">
        束に入るアプリは四半期に1本ずつ増えます。価格は上げません。値上げせずに価値を増やす方法は、これしかないからです。</p>
    </div>
    <div class="grid4" style="gap:20px;align-items:stretch;">
{plan("Free","¥0","", "まず読む・まず使う。", ["制作ログを全文","定点観測の TOP5","アプリ無料枠（月20回）"])}
{plan("Member","¥2,480","/ 月","毎週の全部と、アプリの Pro。", ["全記事・全アーカイブ","定点観測の全順位・時系列・CSV","全アプリの Pro 機能","コミュニティと月2回のライブ"], primary=True, note="年払い ¥24,800（実質2ヶ月ぶん無料）")}
{plan("All Access","¥98,000","/ 年","作る側に回る人へ。", ["Member の全部","データ API","月次オフィスアワー","Partner Perks 全部","新アプリの先行アクセス"], note="Perks の額面合計 [¥◯◯万円相当]")}
{plan("Team","¥298,000","/ 年 5席","チームで読む・使う。", ["All Access の全部","法人管理コンソール","請求書払い・稟議用資料","社内共有権"], note="6席目以降は1席 [¥◯◯]")}
    </div>

    <div style="margin:56px 0 0;overflow-x:auto;">
      <table style="border-collapse:collapse;width:100%;">
        <thead><tr>
          <th style="text-align:left;padding:0 12px 14px;font-size:12px;letter-spacing:.14em;color:var(--ink-3);font-weight:700;"></th>
          <th style="text-align:left;padding:0 12px 14px;font-size:13px;">Free</th>
          <th style="text-align:left;padding:0 12px 14px;font-size:13px;font-weight:700;">Member</th>
          <th style="text-align:left;padding:0 12px 14px;font-size:13px;">All Access</th>
          <th style="text-align:left;padding:0 12px 14px;font-size:13px;">Team</th>
        </tr></thead>
        <tbody>{trs}</tbody>
      </table>
    </div>

    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:56px;margin:56px 0 60px;">
      <div>
        <div class="sec-head" style="margin-bottom:0;"><span class="sec-title">よくある質問</span></div>
        {faqs}
      </div>
      <aside style="border:1px solid var(--rule);background:var(--card);padding:26px;align-self:start;">
        <div class="eyebrow" style="margin-bottom:12px;">Outside Japan</div>
        <p class="muted" style="margin:0 0 14px;font-size:13.5px;line-height:1.85;">
          定点観測は日英で出しています。制作ログの英語版は要点のみ。コミュニティと批評は当面日本語だけです。</p>
        <div style="display:flex;flex-direction:column;gap:7px;font-size:13.5px;">
          <div style="display:flex;justify-content:space-between;"><span>Member</span><span style="font-weight:700;">$19 / mo</span></div>
          <div style="display:flex;justify-content:space-between;"><span>All Access</span><span style="font-weight:700;">$690 / yr</span></div>
        </div>
        <p class="dim" style="margin:14px 0 0;font-size:12px;">提供物が日本語版より少ないことを、購入前に明示します。</p>
      </aside>
    </div>
  </section>
  {FOOTER}
</div>"""
open("Pricing.dc.html","w",encoding="utf-8").write(dc(pricing))

# ---------------- Account ----------------
chips = "".join(f'<span style="border:1px solid var(--rule);background:var(--card);padding:6px 13px;font-size:12.5px;">{c}</span>'
                for c in ["articles.full","data.csv","apps.pro","community.discord","live.replay"])
account = f"""<div>
  {masthead(compact=True)}
  <section style="max-width:900px;margin:0 auto;padding:48px 56px 60px;display:flex;flex-direction:column;gap:30px;">
    <h1 style="margin:0;font-size:30px;">マイページ</h1>
    <div style="border:1px solid var(--rule);background:var(--card);padding:28px;display:flex;flex-direction:column;gap:20px;">
      <div style="display:flex;align-items:baseline;gap:12px;">
        <span class="serif" style="font-size:22px;font-weight:700;">Member</span>
        <span class="muted" style="font-size:13.5px;">年払い・2027年3月1日まで</span>
        <a style="margin-left:auto;font-size:13px;border-bottom:1px solid var(--ink);">支払い情報</a>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:7px;">
          <span>今月のアプリ利用</span><span class="muted">132 / 1,000</span></div>
        <div style="height:6px;background:var(--rule);"><div style="height:100%;width:13%;background:var(--ai);"></div></div>
      </div>
      <p class="dim" style="margin:0;font-size:12.5px;">この1年で読んだ記事 48 本／取り出したデータ 12 件／参加したライブ 7 回</p>
    </div>
    <div>
      <div class="eyebrow" style="margin-bottom:14px;">使える機能</div>
      <div style="display:flex;gap:9px;flex-wrap:wrap;">{chips}</div>
    </div>
    <div>
      <div class="eyebrow" style="margin-bottom:14px;">配信</div>
      <div style="display:flex;flex-direction:column;">
        <div style="display:flex;gap:16px;padding:13px 0;border-top:1px solid var(--rule-soft);align-items:center;">
          <span style="font-size:14px;">制作ログ（毎週金曜）</span>
          <span style="margin-left:auto;font-size:12.5px;color:var(--ai);font-weight:700;">受け取る</span></div>
        <div style="display:flex;gap:16px;padding:13px 0;border-top:1px solid var(--rule-soft);align-items:center;">
          <span style="font-size:14px;">定点観測（毎週火曜）</span>
          <span style="margin-left:auto;font-size:12.5px;color:var(--ai);font-weight:700;">受け取る</span></div>
        <div style="display:flex;gap:16px;padding:13px 0;border-top:1px solid var(--rule-soft);align-items:center;">
          <span style="font-size:14px;">月1回のまとめだけにする</span>
          <span class="dim" style="margin-left:auto;font-size:12.5px;">切り替える</span></div>
      </div>
    </div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:8px;">
      <span class="btn btn-ghost">一時停止する（最大3ヶ月）</span>
      <span class="dim" style="font-size:12.5px;align-self:center;">解約より先に、停止を出す。</span>
    </div>
  </section>
  {FOOTER}
</div>"""
open("Account.dc.html","w",encoding="utf-8").write(dc(account))
print("Pricing, Account ok")
