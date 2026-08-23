# -*- coding: utf-8 -*-
exec(open("common.py", encoding="utf-8").read())

# ---------------- Column（連載）----------------
def row(cover, kicker, date, title, dek, author):
    return f"""    <a style="display:grid;grid-template-columns:212px minmax(0,1fr);gap:28px;padding:26px 0;border-top:1px solid var(--rule-soft);align-items:start;">
      <div>{cover}</div>
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div style="display:flex;align-items:baseline;gap:12px;"><span class="kicker">{kicker}</span><span class="dim" style="font-size:12px;">{date}</span></div>
        <h3 style="margin:0;font-size:22px;">{title}</h3>
        <p class="muted" style="margin:0;font-size:14px;line-height:1.8;max-width:62ch;">{dek}</p>
        <div class="byline"><span class="avatar"></span><span>{author}</span></div>
      </div>
    </a>"""

rows = "".join([
  row(chart_cover([100,74,59,45,34],"Q3 / 30 tools"),"定点観測","2026年8月18日",
      "AI ツールの実質単価が上がった順 TOP10",
      "月額表示の据え置きは値下げを意味しない。30本のツールを同じ作業量で通し直して並べた。","[書き手]"),
  row(chart_cover([88,62,58,40,29],"成功率"),"定点観測","2026年8月11日",
      "同じタスクを10本のエージェントに流して、成功率を測った",
      "公開ベンチマークではなく、私たちが毎週実際に流している仕事で測る。だから順位が違う。","[書き手]"),
  row(chart_cover([70,66,52,38,22],"12ヶ月の生存"),"定点観測","2026年8月4日",
      "1年で消えたプロダクト、値上げしたプロダクト",
      "去年この欄に並んでいた30本のうち、いま同じ条件で使えるのは何本か。","[書き手]"),
  row(chart_cover([95,55,50,44,31],"モデル切替"),"定点観測","2026年7月28日",
      "既定モデルが黙って変わったツール",
      "リリースノートに書かれない変更を、同じ入力に対する出力の差分から拾う。","[書き手]"),
])

column = f"""<div>
  {masthead(active="定点観測")}
  <section style="padding:52px 56px 0;">
    <div style="display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:56px;align-items:end;padding-bottom:30px;border-bottom:2px solid var(--ink);">
      <div>
        <h1 style="margin:0 0 12px;font-size:44px;letter-spacing:.02em;">定点観測</h1>
        <p class="muted" style="margin:0 0 20px;font-size:17px;max-width:44ch;">AI プロダクトの価格・モデル・機能を、同じタスクを流して毎週測る。意見ではなく測定を出す欄。</p>
        <div class="byline" style="font-size:13.5px;"><span class="avatar" style="width:32px;height:32px;"></span>
          <span style="font-weight:700;color:var(--ink);">[書き手の名前]</span><span class="dim">毎週火曜</span></div>
      </div>
      <div style="border:1px solid var(--rule);background:var(--card);padding:22px;">
        <div class="eyebrow" style="margin-bottom:10px;">測り方</div>
        <p class="muted" style="margin:0 0 14px;font-size:13px;line-height:1.8;">分母は1年間固定したタスクセット。測定日・提携関係を各記事に必ず併記します。</p>
        <a style="font-size:13px;font-weight:700;border-bottom:1px solid var(--ink);">タスクセットを見る</a>
      </div>
    </div>
    <div style="display:flex;gap:26px;padding:18px 0 6px;">
      <span style="font-size:13px;font-weight:700;border-bottom:2px solid var(--ink);padding-bottom:3px;">新着</span>
      <span class="muted" style="font-size:13px;">よく読まれた順</span>
      <span class="muted" style="font-size:13px;">古い順</span>
      <span class="dim" style="font-size:12.5px;margin-left:auto;">全 38 本</span>
    </div>
{rows}
    <div style="display:flex;justify-content:center;padding:34px 0 60px;">
      <span class="btn btn-ghost">もっと読む</span>
    </div>
  </section>
  {FOOTER}
</div>"""
open("Column.dc.html","w",encoding="utf-8").write(dc(column))

# ---------------- Products ----------------
def product(i, name, desc, free, pro):
    return f"""    <div style="border:1px solid var(--rule);background:var(--card);padding:32px;display:flex;flex-direction:column;gap:16px;">
      <div style="width:40px;height:40px;border:1px solid var(--ink);border-radius:3px;"></div>
      <div class="serif" style="font-size:24px;font-weight:700;">{name}</div>
      <p class="muted" style="margin:0;font-size:14.5px;line-height:1.85;">{desc}</p>
      <hr class="rule">
      <div style="display:flex;flex-direction:column;gap:10px;font-size:13.5px;">
        <div style="display:flex;gap:12px;"><span class="dim" style="width:5.5em;flex-shrink:0;">無料</span><span class="muted">{free}</span></div>
        <div style="display:flex;gap:12px;"><span style="width:5.5em;flex-shrink:0;color:var(--ai);font-weight:700;">メンバー</span><span>{pro}</span></div>
      </div>
      <span class="btn btn-ghost" style="margin-top:4px;">使ってみる</span>
    </div>"""

products_page = f"""<div>
  {masthead(active="つくっているもの")}
  <section style="padding:56px 56px 0;">
    <div style="max-width:52ch;margin-bottom:44px;">
      <h1 style="margin:0 0 16px;font-size:42px;line-height:1.35;">つくっているもの</h1>
      <p class="muted" style="margin:0;font-size:17px;line-height:1.9;">
        アプリは全部無料で使えます。メンバーになると上限が外れ、Pro 機能が開きます。
        束に入るアプリは四半期に1本ずつ増えますが、購読の価格は据え置きます。</p>
    </div>
    <div class="grid3" style="gap:26px;">
{product(1,"[プロダクト 1]","日々の仕事をひとつ減らす小さな道具。使い始めるのに設定が要らないことを最優先に作っています。","月20回まで","上限なし・書き出し")}
{product(2,"[プロダクト 2]","作り手のための道具。手元の作業に食い込む形で動きます。","1プロジェクト","無制限・API")}
{product(3,"[プロダクト 3]","[何をする道具か、1〜2文で]","[無料枠]","[Pro で開くもの]")}
    </div>
    <div style="border:1px dashed var(--rule);padding:30px;margin:26px 0 56px;display:flex;gap:32px;align-items:center;flex-wrap:wrap;">
      <div style="flex:1;min-width:340px;">
        <div class="serif" style="font-size:20px;font-weight:700;margin-bottom:6px;">次のアプリは制作ログで先に見られます</div>
        <p class="muted" style="margin:0;font-size:14px;">作っている途中を毎週金曜に出しています。All Access のメンバーは公開前に触れます。</p>
      </div>
      <span class="btn">制作ログを読む</span>
    </div>
  </section>
  {FOOTER}
</div>"""
open("Products.dc.html","w",encoding="utf-8").write(dc(products_page))
print("Column, Products ok")
