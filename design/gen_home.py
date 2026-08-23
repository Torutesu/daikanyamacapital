# -*- coding: utf-8 -*-
exec(open("common.py", encoding="utf-8").read())

def thumb_chart(vals, ratio="16/10"):
    bars = "".join(f'<div style="height:{v}%;flex:1;background:{"var(--accent)" if i==0 else "rgba(143,178,214,.34)"};"></div>'
                   for i, v in enumerate(vals))
    return f'<div class="thumb" style="aspect-ratio:{ratio};display:flex;align-items:flex-end;gap:6px;padding:12%;">{bars}</div>'

def thumb_date(d, ratio="16/10", size="34px"):
    return (f'<div class="thumb" style="aspect-ratio:{ratio};display:flex;align-items:flex-end;padding:8%;">'
            f'<span class="serif" style="font-size:{size};color:var(--ink-2);line-height:1;">{d}</span></div>')

def meta(date, col):
    return f'<div class="meta">{date} <em>IN {col}</em></div>'

def byline(name, size=22):
    return f'<div class="byline"><span class="avatar" style="width:{size}px;height:{size}px;"></span>{name}</div>'

def stack_card(th, date, col, title, name):
    return f"""<article style="display:flex;flex-direction:column;gap:11px;">
      {th}{meta(date, col)}
      <h3 style="margin:0;font-size:18px;">{title}</h3>
      {byline(name)}
    </article>"""

def grid_card(th, date, col, title, name):
    return f"""<article style="display:flex;flex-direction:column;gap:9px;">
      {th}{meta(date, col)}
      <h3 style="margin:0;font-size:16px;">{title}</h3>
      {byline(name)}
    </article>"""

def list_row(th, title, name):
    return f"""<div style="display:grid;grid-template-columns:68px minmax(0,1fr);gap:14px;
      padding:16px 0;border-top:1px solid var(--rule-soft);align-items:start;">
      {th}
      <div><div class="serif" style="font-size:15px;font-weight:500;line-height:1.55;">{title}</div>
      {byline(name, 18)}</div>
    </div>"""

def sec(title, sub=None, arrow=True):
    s = f'<span class="sec-sub">{sub}</span>' if sub else ""
    a = '<span class="sec-arrow">→</span>' if arrow else ""
    return f'<div class="sec"><span><span class="sec-title">{title}</span>{s}</span>{a}</div>'

feature = f"""<article style="display:flex;flex-direction:column;gap:14px;text-align:center;">
    {thumb_date("08.21", "4/3", "46px")}
    <div class="meta">2026-08-21</div>
    <h2 style="margin:0;font-size:32px;line-height:1.42;">今週の制作ログ — 承認フローを入れて、自動化を一段やめた</h2>
    <p class="muted" style="margin:0 auto;font-size:14.5px;line-height:1.9;max-width:42ch;">
      生成した投稿が承認なしで外に出ない設計にした。Instagram のブラウザ自動化はやめた話も。</p>
    <div class="byline" style="justify-content:center;"><span class="avatar"></span>[編集長の名前]</div>
  </article>"""

left_stack = (stack_card(thumb_date("08.19"), "2026-08-19", "実践",
                "毎週の図を、データとラベルだけから焼き直す手順", "[書き手の名前]")
            + stack_card(thumb_chart([100,72,58,44,33,26]), "2026-08-18", "定点観測",
                "AI ツールの実質単価が上がった順 TOP10（2026 Q3）", "[書き手の名前]"))

essay_rows = "".join([
  list_row(thumb_date("08.14","1/1","20px"), "投稿 API のない面のために、実行体をもう一つ立てた", "[編集長の名前]"),
  list_row(thumb_chart([100,66,52,40,30,22],"1/1"), "同じタスクを10本のエージェントに流して、成功率を測った", "[書き手の名前]"),
  list_row(thumb_date("08.07","1/1","20px"), "毎週の記事を、書かずに出す仕組みを作った", "[編集長の名前]"),
  list_row(thumb_date("07.31","1/1","20px"), "使われていないアプリを1本畳んだ", "[編集長の名前]"),
])

products = "".join(f"""
  <div style="border:1px solid var(--rule);background:var(--surface);padding:22px;display:flex;
    flex-direction:column;gap:10px;min-height:160px;">
    <div style="width:30px;height:30px;border:1px solid var(--rule);border-radius:3px;"></div>
    <div class="serif" style="font-size:17px;font-weight:700;">[プロダクト {i}]</div>
    <p class="muted" style="margin:0;font-size:12.5px;flex-grow:1;">[何をする道具か、1文で]</p>
    <span class="dim" style="font-size:12px;">→</span>
  </div>""" for i in range(1, 7))

watch_cards = "".join([
  grid_card(thumb_chart(v), d, "定点観測", t, "[書き手の名前]") for v, d, t in [
    ([100,72,58,44,33,26], "2026-08-18", "AI ツールの実質単価が上がった順 TOP10"),
    ([88,62,58,40,29,22], "2026-08-11", "同じタスクを10本のエージェントに流した"),
    ([70,66,52,38,22,18], "2026-08-04", "1年で消えた、値上げしたプロダクト"),
    ([95,55,50,44,31,25], "2026-07-28", "既定モデルが黙って変わったツール"),
  ]])
log_cards = "".join([
  grid_card(thumb_date(d[5:].replace("-", "."), "16/10", "28px"), d, "制作ログ", t, "[編集長の名前]") for d, t in [
    ("2026-08-21", "承認フローを入れて、自動化を一段やめた週"),
    ("2026-08-14", "投稿 API のない面のために、実行体をもう一つ立てた"),
    ("2026-08-07", "毎週の記事を、書かずに出す仕組みを作った"),
    ("2026-07-31", "使われていないアプリを1本畳んだ"),
  ]])
prac_cards = "".join([
  grid_card(thumb_date(d[5:].replace("-", "."), "16/10", "28px"), d, "実践", t, "[書き手の名前]") for d, t in [
    ("2026-08-19", "毎週の図を、データとラベルだけから焼き直す"),
    ("2026-08-05", "承認を1タップに減らす"),
    ("2026-07-22", "ブラウザ自動化を使ってよい場所"),
    ("2026-07-08", "権限を一箇所に集める"),
  ]])

columnist = """<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.2fr);gap:40px;padding-bottom:44px;">
    <div>
      <span class="avatar" style="width:52px;height:52px;"></span>
      <div class="serif" style="font-size:18px;font-weight:700;margin-top:11px;">[編集長の名前]</div>
      <p class="muted" style="margin:6px 0 0;font-size:12.5px;">[肩書きと、何を書く人か]</p>
    </div>
    <div style="display:flex;flex-direction:column;">""" + "".join(f"""
      <div style="display:flex;gap:18px;padding:13px 0;border-top:1px solid var(--rule-soft);">
        <span class="dim" style="font-size:11.5px;width:90px;flex-shrink:0;">{d}</span>
        <span class="serif" style="font-size:15px;font-weight:500;">{t}</span></div>""" for d, t in [
      ("2026-08-21","承認フローを入れて、自動化を一段やめた週"),
      ("2026-08-14","投稿 API のない面のために、実行体をもう一つ立てた"),
      ("2026-08-07","毎週の記事を、書かずに出す仕組みを作った"),
      ("2026-07-31","使われていないアプリを1本畳んだ"),
    ]) + """
    </div>
  </div>"""

episodes = "".join(f"""
  <article style="display:flex;flex-direction:column;gap:10px;">
    <div class="thumb" style="aspect-ratio:16/10;display:flex;align-items:flex-end;padding:8%;">
      <span class="serif" style="font-size:26px;color:var(--ink-2);">第 {n} 回</span></div>
    <h3 style="margin:0;font-size:16px;">[ゲスト名]と、{t}</h3>
  </article>""" for n, t in [(3,"作りながら考えることについて"),(2,"やめた自動化の話"),(1,"毎週出し続ける仕組み")])

launcher = """<aside style="position:absolute;right:32px;bottom:32px;width:300px;
    border:1px solid var(--rule);background:var(--surface);padding:16px 18px;">
    <div class="meta" style="margin-bottom:10px;">できることを一通り</div>
    <div style="display:flex;flex-direction:column;">""" + "".join(
      f'<span class="muted" style="font-size:12.5px;padding:6px 0;border-top:1px solid var(--rule-soft);">{x}</span>'
      for x in ["記事を読む","購読者限定のコミュニティに参加する","ポッドキャストを聴く",
                "[プロダクト 1] を使う","[プロダクト 2] を使う","チームを作る"]) + """
    </div>
    <span class="btn-outline" style="display:flex;justify-content:center;margin-top:12px;
      padding:9px;font-size:12.5px;border-radius:2px;">無料アカウントを作る →</span>
  </aside>"""

home = f"""<div style="position:relative;">
  {masthead()}

  <section class="frame" style="padding-top:32px;">
    <div style="border:1px solid var(--rule);display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);">
      <div style="padding:36px 38px;">
        <h1 style="margin:0 0 13px;font-size:30px;line-height:1.5;text-wrap:pretty;">[今期のアンカー企画の見出し]</h1>
        <p class="muted" style="margin:0 0 24px;font-size:13.5px;line-height:1.85;max-width:52ch;">
          [その企画がどういうものか、1〜2文で。参考媒体ではここに年次カンファレンスが入っている]</p>
        <div style="display:flex;gap:11px;flex-wrap:wrap;">
          <span class="btn-outline" style="padding:9px 16px;font-size:12.5px;border-radius:2px;">[主たる導線] ↗</span>
          <span class="btn-outline" style="padding:9px 16px;font-size:12.5px;border-radius:2px;">[副たる導線] ↗</span>
        </div>
      </div>
      <div style="position:relative;background:var(--surface);border-left:1px solid var(--rule);min-height:210px;">
        <div class="meta" style="position:absolute;left:18px;bottom:16px;line-height:1.7;">[日付]<br>[時間]<br>[場所]</div>
      </div>
    </div>
  </section>

  <section class="frame" style="padding-top:32px;">
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.75fr) minmax(0,1fr);gap:32px;">
      <div style="display:flex;flex-direction:column;gap:32px;">{left_stack}</div>
      <div style="border-left:1px solid var(--rule);border-right:1px solid var(--rule);padding:0 32px;">{feature}</div>
      <div>
        <div style="display:flex;align-items:baseline;gap:8px;padding-bottom:6px;">
          <span style="font-size:14px;font-weight:700;">最近のエッセイ</span><span class="sec-arrow">→</span>
        </div>
        {essay_rows}
      </div>
    </div>
  </section>

  <section class="frame" style="padding-top:48px;">
    {sec("つくっているもの", "私たちの道具を試してください。")}
    <div class="grid3" style="padding-bottom:32px;">{products}</div>
    <div style="border:1px solid var(--rule);padding:22px 26px;display:flex;gap:24px;
      align-items:center;flex-wrap:wrap;margin-bottom:48px;">
      <div style="flex:1;min-width:320px;">
        <div class="serif" style="font-size:17px;font-weight:700;margin-bottom:4px;">近く増えます</div>
        <p class="muted" style="margin:0;font-size:12.5px;">次のアプリは制作ログで先に出しています。公開前に触りたい方はベータに登録してください。</p>
      </div>
      <span class="btn-outline" style="padding:9px 16px;font-size:12.5px;border-radius:2px;">ベータに登録する</span>
    </div>

    {sec("スタジオ")}
    <p class="dim" style="margin:0 0 40px;font-size:13px;">実装の知見。tags に studio を付けた記事がここに入ります。</p>

    {sec("定点観測")}
    <div class="grid4" style="padding-bottom:48px;">{watch_cards}</div>

    {sec("実践")}
    <div class="grid4" style="padding-bottom:48px;">{prac_cards}</div>

    {sec("作り方の話")}
    <div class="grid4" style="padding-bottom:48px;">{log_cards}</div>

    {sec("書くことの話")}
    <p class="dim" style="margin:0 0 40px;font-size:13px;">書くことについての記事。tags に writing を付けるとここに入ります。</p>

    {sec("連載から", arrow=False)}
    {columnist}

    {sec("ポッドキャスト", "作っている人と、作り方の話をします。毎週。")}
    <div style="display:flex;gap:18px;padding-bottom:20px;" class="dim">
      <span style="font-size:12px;">YouTube</span><span style="font-size:12px;">Spotify</span><span style="font-size:12px;">Apple Podcasts</span>
    </div>
    <div class="grid3" style="padding-bottom:48px;">{episodes}</div>

    <div style="border-top:1px solid var(--rule);padding:48px 0;display:grid;
      grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:48px;align-items:center;">
      <div>
        <h2 style="margin:0 0 13px;font-size:29px;line-height:1.45;">AI の導入計画を立てるのをやめて、動かすところから始める。</h2>
        <p class="muted" style="margin:0 0 22px;font-size:14px;max-width:44ch;">私たちが自分たちのために作った仕組みを、そのまま持ち込みます。研修と、最初の1本の実装まで。</p>
        <span class="btn">詳しく見る</span>
      </div>
      <div style="border:1px solid var(--rule);background:var(--surface);aspect-ratio:4/3;"></div>
    </div>
  </section>

  {FOOTER}
  {launcher}
</div>"""
open("Main.dc.html","w",encoding="utf-8").write(dc(home))
print("Main rebuilt (dark)")
