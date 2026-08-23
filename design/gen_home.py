# -*- coding: utf-8 -*-
exec(open("common.py", encoding="utf-8").read())

def grid(n, body):
    return f'<div style="display:grid;grid-template-columns:repeat({n},minmax(0,1fr));gap:28px;">{body}</div>'

def sec(title, note, body, link=False):
    t = f'<a class="sec-title">{title}</a>' if link else f'<span class="sec-title">{title}</span>'
    n = f'<span class="sec-note">{note}</span>' if note else ""
    return f'<section style="padding:0 56px 54px;"><div class="sec-head">{t}{n}</div>{body}</section>'

def empty(hint):
    return f'<p class="dim" style="margin:0;font-size:13.5px;">{hint}</p>'

# --- 素材 ---
LOG = [("38","+38 登録 / +4 転換","8月21日","承認フローを入れて、自動化を一段やめた週","生成した投稿が承認なしで外に出ない設計にした。やめた自動化の話も。","[編集長]"),
       ("2","2つの実行体","8月14日","投稿 API のない面のために、実行体をもう一つ立てた","note と Substack だけは別の場所で動かすことにした理由。","[編集長]"),
       ("¥0","原価ゼロの床","8月7日","毎週の記事を、書かずに出す仕組みを作った","数字の解釈だけは人が書く。そこを自動化した瞬間に価値が消える。","[編集長]"),
       ("−1","1本畳んだ","7月31日","使われていないアプリを1本畳んだ","束の本数は減らさない。後継を先に用意してから畳む。","[編集長]")]
WATCH = [([100,74,59,45,34],"Q3 / 30 tools","8月18日","AI ツールの実質単価が上がった順 TOP10","月額表示の据え置きは値下げを意味しない。","[書き手]"),
         ([88,62,58,40,29],"成功率","8月11日","同じタスクを10本のエージェントに流した","毎週実際に流している仕事で測る。","[書き手]"),
         ([70,66,52,38,22],"12ヶ月の生存","8月4日","1年で消えた、値上げしたプロダクト","去年並んでいた30本のうち何本が残ったか。","[書き手]"),
         ([95,55,50,44,31],"モデル切替","7月28日","既定モデルが黙って変わったツール","出力の差分から拾う。","[書き手]")]
PRAC = [("07","8月19日","毎週の図を、データとラベルだけから焼き直す","PNG を保存しない。言語違いの図が無料で増える。"),
        ("06","8月5日","承認を1タップに減らす","生成物を溜めて、スマホから一度だけ触る。"),
        ("05","7月22日","ブラウザ自動化を使ってよい場所","分かれ目は規約ではなく効果だった。"),
        ("04","7月8日","権限を一箇所に集める","課金基盤を権限の真実源にしない最小構成。")]

recent = "".join([
  card(type_cover(LOG[0][0], LOG[0][1]), "制作ログ", LOG[0][2], LOG[0][3], LOG[0][4], LOG[0][5]),
  card(type_cover(PRAC[0][0], "手順 07", "var(--ai)"), "実践", PRAC[0][1], PRAC[0][2], PRAC[0][3], "[書き手]"),
  card(chart_cover(WATCH[0][0], WATCH[0][1]), "定点観測", WATCH[0][2], WATCH[0][3], WATCH[0][4], WATCH[0][5]),
])
watch_cards = "".join(card(chart_cover(v, l), "定点観測", d, t, k, a) for v, l, d, t, k, a in WATCH)
log_cards = "".join(card(type_cover(n, l), "制作ログ", d, t, k, a) for n, l, d, t, k, a in LOG)
prac_cards = "".join(card(type_cover(n, f"手順 {n}", "var(--ai)"), "実践", d, t, k, "[書き手]") for n, d, t, k in PRAC)

products = "".join(f"""
  <div style="border:1px solid var(--rule);background:var(--card);padding:24px;display:flex;flex-direction:column;gap:11px;min-height:176px;">
    <div style="width:32px;height:32px;border:1px solid var(--ink);border-radius:3px;"></div>
    <div class="serif" style="font-size:18px;font-weight:700;">[プロダクト {i}]</div>
    <p class="muted" style="margin:0;font-size:13px;flex-grow:1;">[何をする道具か、1文で]</p>
    <a style="font-size:12.5px;font-weight:700;border-bottom:1px solid var(--ink);align-self:flex-start;">使ってみる</a>
  </div>""" for i in range(1, 7))

columnist = """<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:48px;align-items:start;">
    <div style="border:1px solid var(--rule);background:var(--card);padding:24px;">
      <span class="avatar" style="width:56px;height:56px;"></span>
      <div class="serif" style="font-size:19px;font-weight:700;margin-top:12px;">[編集長の名前]</div>
      <p class="muted" style="margin:8px 0 0;font-size:13.5px;">[肩書きと、何を書く人か]</p>
    </div>
    <div style="display:flex;flex-direction:column;">""" + "".join(f"""
      <a style="display:flex;gap:18px;padding:13px 0;border-top:1px solid var(--rule-soft);">
        <span class="dim" style="font-size:12px;width:64px;flex-shrink:0;">{d}</span>
        <span class="serif" style="font-size:15.5px;font-weight:500;">{t}</span></a>""" for _, _, d, t, _, _ in LOG) + """
      <a style="font-size:13px;font-weight:700;margin-top:16px;border-bottom:1px solid var(--ink);align-self:flex-start;">[編集長の名前] の記事をもっと読む</a>
    </div>
  </div>"""

episodes = "".join(f"""
  <article style="display:flex;flex-direction:column;gap:10px;">
    <div class="cover" style="background:var(--paper-2);"><div class="serif" style="font-size:26px;">第 {n} 回</div></div>
    <h3 style="margin:0;font-size:16px;">[ゲスト名]と、{t}</h3>
  </article>""" for n, t in [(3, "作りながら考えることについて"), (2, "やめた自動化の話"), (1, "毎週出し続ける仕組み")])

home = f"""<div>
  {masthead()}

  <section style="padding:52px 56px 48px;">
    <div style="display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:56px;align-items:center;">
      <div>
        <h1 style="margin:0 0 16px;font-size:48px;line-height:1.3;text-wrap:pretty;">[今期のアンカー企画の見出し]</h1>
        <p class="muted" style="margin:0 0 26px;font-size:17px;line-height:1.85;max-width:46ch;">[その企画がどういうものか、1〜2文で。参考媒体では年次カンファレンスがここに入っている]</p>
        <div style="display:flex;gap:13px;flex-wrap:wrap;"><span class="btn">[主たる導線]</span><span class="btn btn-ghost">[副たる導線]</span></div>
        <p class="dim" style="margin:18px 0 0;font-size:12.5px;letter-spacing:.04em;">[日付] | [時間] | [場所]</p>
      </div>
      <div style="border:1px solid var(--rule);background:var(--paper-2);aspect-ratio:4/3;"></div>
    </div>
  </section>

  {sec("最新", "", grid(3, recent))}
  {sec("最新のエッセイ", "", empty("批評の連載から5本。tags / column: essay の記事がここに入ります。"))}
  {sec("つくっているもの", "アプリは無料。メンバーは全部の Pro 機能が使える", grid(3, products), link=True)}

  <section style="padding:0 56px 54px;">
    <div style="border:1px dashed var(--rule);padding:26px;display:flex;gap:32px;align-items:center;flex-wrap:wrap;">
      <div style="flex:1;min-width:360px;">
        <div class="serif" style="font-size:19px;font-weight:700;margin-bottom:5px;">近く増えます</div>
        <p class="muted" style="margin:0;font-size:13.5px;">次のアプリは制作ログで先に出しています。公開前に触りたい方はベータに登録してください。</p>
      </div>
      <span class="btn btn-ghost">ベータに登録する</span>
    </div>
  </section>

  {sec("スタジオ", "", empty("実装の知見。tags に studio を付けた記事がここに入ります。"))}
  {sec("定点観測", "", grid(4, watch_cards))}
  {sec("実践", "", grid(4, prac_cards))}
  {sec("作り方の話", "", grid(4, log_cards))}
  {sec("書くことの話", "", empty("書くことについての記事。tags に writing を付けるとここに入ります。"))}
  {sec("連載から", "", columnist)}
  {sec("ポッドキャスト", "作っている人と、作り方の話をします。毎週。",
      '<div style="display:flex;gap:18px;margin-bottom:20px;" class="dim">'
      + "".join(f'<span style="font-size:12.5px;border-bottom:1px solid var(--rule);">{p}</span>' for p in ["YouTube","Spotify","Apple Podcasts"])
      + "</div>" + grid(3, episodes), link=True)}

  <section style="background:var(--paper-2);border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);padding:52px 56px;">
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:48px;align-items:center;">
      <div>
        <h2 style="margin:0 0 14px;font-size:30px;line-height:1.4;">AI の導入計画を立てるのをやめて、動かすところから始める。</h2>
        <p class="muted" style="margin:0 0 22px;font-size:15px;max-width:44ch;">私たちが自分たちのために作った仕組みを、そのまま持ち込みます。研修と、最初の1本の実装まで。</p>
        <span class="btn">詳しく見る</span>
      </div>
      <div style="border:1px solid var(--rule);background:var(--card);aspect-ratio:4/3;"></div>
    </div>
  </section>

  {FOOTER}
</div>"""
open("Main.dc.html","w",encoding="utf-8").write(dc(home))
print("Main rebuilt")
