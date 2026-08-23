# -*- coding: utf-8 -*-
import json

FONTS = """  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet">
"""

STYLE = """    :root{
      --bg:#0b0b0b; --surface:#141311; --surface-2:#1b1917;
      --ink:#f7f4ee; --ink-2:#9c958b; --ink-3:#6b655d;
      --rule:#2b2724; --rule-soft:#201d1a;
      --accent:#8fb2d6; --shu:#e08063;
      --paper:var(--bg); --paper-2:var(--surface-2); --card:var(--surface); --ai:var(--accent);
      --serif:'Shippori Mincho B1','Hiragino Mincho ProN','Yu Mincho',Georgia,serif;
      --sans:'Zen Kaku Gothic New','Hiragino Sans','Noto Sans JP',system-ui,sans-serif;
      color-scheme:dark;
    }
    *{box-sizing:border-box;}
    body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--sans);
         line-height:1.8;-webkit-font-smoothing:antialiased;font-feature-settings:"palt" 1;}
    a{color:var(--ink);text-decoration:none;} a:hover{color:var(--accent);}
    h1,h2,h3,.serif{font-family:var(--serif);font-weight:700;letter-spacing:.01em;line-height:1.45;}
    .frame{padding:0 32px;}
    .meta{font-size:11px;letter-spacing:.1em;color:var(--ink-3);text-transform:uppercase;}
    .meta em{font-style:normal;color:var(--ink-2);}
    .muted{color:var(--ink-2);} .dim{color:var(--ink-3);}
    .rule{height:1px;background:var(--rule);border:0;margin:0;}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;
         background:var(--ink);color:var(--bg);padding:11px 22px;border-radius:2px;
         font-weight:700;font-size:13px;letter-spacing:.04em;font-family:var(--sans);}
    .btn-outline{background:transparent;color:var(--ink);border:1px solid var(--rule);font-weight:500;}
    .btn-ghost{background:transparent;color:var(--ink);border:1px solid var(--rule);font-weight:500;}
    .sec{border-top:1px solid var(--rule);padding:26px 0 22px;display:flex;align-items:flex-start;gap:16px;}
    .sec-title{font-family:var(--serif);font-size:20px;font-weight:700;}
    .sec-sub{font-size:13px;color:var(--ink-2);display:block;margin-top:2px;}
    .sec-arrow{margin-left:auto;color:var(--ink-2);font-size:17px;line-height:1;}
    .sec-head{display:flex;align-items:baseline;gap:16px;padding:22px 0 18px;
              border-top:1px solid var(--rule);margin-bottom:22px;}
    .sec-note{font-size:13px;color:var(--ink-2);margin-left:auto;}
    .thumb{background:var(--surface);border:1px solid var(--rule);overflow:hidden;}
    .cover{border:1px solid var(--rule);background:var(--surface);aspect-ratio:16/10;
           display:flex;flex-direction:column;justify-content:flex-end;padding:14px;overflow:hidden;}
    .card{border:1px solid var(--rule);background:var(--surface);padding:22px;}
    .eyebrow{font-size:11px;letter-spacing:.18em;font-weight:700;color:var(--ink-3);text-transform:uppercase;}
    .kicker{display:inline-block;font-size:11px;letter-spacing:.14em;font-weight:700;
            color:var(--accent);text-transform:uppercase;}
    .avatar{width:22px;height:22px;border-radius:50%;background:var(--surface-2);
            border:1px solid var(--rule);flex-shrink:0;}
    .byline{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--ink-2);}
    .grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px;}
    .grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px;}
    .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px;}
    .bar{height:7px;background:var(--accent);}
"""

def dc(inner, extra=""):
    return f"""<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}  <style>
{STYLE}{extra}  </style>
</helmet>
{inner}
</x-dc>
</body>
</html>
"""

# ---------- 共通パーツ ----------
NAV_ITEMS = ["制作ログ", "定点観測", "実践", "批評", "つくっているもの"]

def masthead(active=None, compact=False):
    return """<header style="padding:16px 0 0;">
    <div class="frame" style="display:flex;align-items:center;gap:18px;">
      <span style="display:inline-block;width:20px;height:14px;border-top:1.4px solid var(--ink);border-bottom:1.4px solid var(--ink);position:relative;"></span>
      <span style="display:inline-block;width:15px;height:15px;border:1.4px solid var(--ink);border-radius:50%;"></span>
      <div style="margin-left:auto;display:flex;align-items:center;gap:16px;">
        <span class="muted" style="font-size:13px;">サインイン</span>
        <span class="btn">購読する</span>
      </div>
    </div>
    <div class="frame" style="display:flex;align-items:center;gap:32px;padding-top:26px;">
      <span class="rule" style="flex:1;"></span>
      <span class="serif" style="font-size:42px;font-weight:500;letter-spacing:.16em;line-height:1;white-space:nowrap;">daikanyama</span>
      <span class="rule" style="flex:1;"></span>
    </div>
  </header>"""

def chart_cover(vals, label):
    bars = "".join(
        f'<div style="height:{v}%;width:11px;background:{"var(--ai)" if i==0 else "rgba(36,64,92,.42)"};"></div>'
        for i, v in enumerate(vals))
    return f"""<div class="cover" style="background:var(--paper-2);">
      <div style="display:flex;align-items:flex-end;gap:7px;height:74%;">{bars}</div>
      <div class="eyebrow" style="margin-top:10px;font-size:10px;">{label}</div>
    </div>"""

def type_cover(num, label, tone="var(--ink)"):
    return f"""<div class="cover" style="background:var(--card);justify-content:space-between;">
      <div class="serif" style="font-size:38px;color:{tone};line-height:1;">{num}</div>
      <div class="eyebrow" style="font-size:10px;">{label}</div>
    </div>"""

def card(cover, kicker, date, title, dek, author, size="m"):
    ts = {"s": "16px", "m": "19px", "l": "26px"}[size]
    return f"""<article style="display:flex;flex-direction:column;gap:11px;">
      {cover}
      <div style="display:flex;align-items:baseline;gap:12px;">
        <span class="kicker">{kicker}</span><span class="dim" style="font-size:12px;">{date}</span>
      </div>
      <h3 style="margin:0;font-size:{ts};">{title}</h3>
      <p class="muted" style="margin:0;font-size:13.5px;line-height:1.75;">{dek}</p>
      <div class="byline"><span class="avatar"></span><span>{author}</span></div>
    </article>"""

def section(title, note, body):
    return f"""<section style="padding:0 56px 62px;">
    <div class="sec-head"><span class="sec-title">{title}</span><span class="sec-note">{note}</span></div>
    {body}
  </section>"""

# ================= HOME =================
hero = """<section style="padding:56px 56px 50px;">
    <div style="display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:56px;align-items:start;">
      <div>
        <span class="kicker">制作ログ</span>
        <h1 style="margin:14px 0 18px;font-size:48px;line-height:1.3;letter-spacing:.005em;text-wrap:pretty;">
          承認フローを入れて、<br>自動化を一段やめた週</h1>
        <p class="muted" style="margin:0 0 22px;font-size:17px;line-height:1.85;max-width:44ch;">
          Instagram のブラウザ自動化を途中でやめた。効果がないものにアカウントを賭ける理由がない、という結論に至るまでの実測と判断。</p>
        <div class="byline" style="font-size:13.5px;"><span class="avatar" style="width:30px;height:30px;"></span>
          <span style="font-weight:700;color:var(--ink);">[編集長の名前]</span><span class="dim">2026年8月21日 · 8分</span></div>
      </div>
      <aside style="border-left:1px solid var(--rule);padding-left:36px;">
        <div class="eyebrow" style="margin-bottom:16px;">毎週かならず届く2本</div>
        <div style="display:flex;flex-direction:column;gap:22px;">
          <div>
            <div class="serif" style="font-size:17px;font-weight:700;">制作ログ<span class="dim" style="font-family:var(--sans);font-size:11px;font-weight:400;letter-spacing:.1em;margin-left:10px;">毎週金曜・全文無料</span></div>
            <p class="muted" style="margin:5px 0 0;font-size:13px;">出したもの、うまくいかなかったこと、数字。</p>
          </div>
          <hr class="rule">
          <div>
            <div class="serif" style="font-size:17px;font-weight:700;">定点観測<span class="dim" style="font-family:var(--sans);font-size:11px;font-weight:400;letter-spacing:.1em;margin-left:10px;">毎週火曜</span></div>
            <p class="muted" style="margin:5px 0 0;font-size:13px;">AI プロダクトの価格・モデル・機能を、同じタスクを流して測る。</p>
          </div>
          <hr class="rule">
          <p class="dim" style="margin:0;font-size:12.5px;line-height:1.8;">その上に、実践（月2）と批評（月1）。<br>乗せ物が書けない週があっても、床は落ちない。</p>
        </div>
      </aside>
    </div>
  </section>"""

watch_cards = "".join([
  card(chart_cover([100,74,59,45,34],"Q3 / 30 tools"), "定点観測", "8月18日",
       "AI ツールの実質単価が上がった順 TOP10", "月額表示の据え置きは値下げを意味しない。同じ作業量で測り直した。", "[書き手]"),
  card(chart_cover([88,62,58,40,29],"エージェント成功率"), "定点観測", "8月11日",
       "同じタスクを10本のエージェントに流して、成功率を測った", "ベンチマークではなく、私たちが毎週実際に流している仕事で測る。", "[書き手]"),
  card(chart_cover([70,66,52,38,22],"12ヶ月の生存"), "定点観測", "8月4日",
       "1年で消えたプロダクト、値上げしたプロダクト", "去年この欄に並んでいた30本のうち、いま同じ条件で使えるのは何本か。", "[書き手]"),
  card(chart_cover([95,55,50,44,31],"モデル切替"), "定点観測", "7月28日",
       "既定モデルが黙って変わったツール", "リリースノートに書かれない変更を、出力の差分から拾う。", "[書き手]"),
])

log_cards = "".join([
  card(type_cover("38","+38 登録 / +4 転換"), "制作ログ", "8月21日",
       "承認フローを入れて、自動化を一段やめた週", "生成した投稿が承認なしで外に出ない設計にした。やめた自動化の話も。", "[編集長]"),
  card(type_cover("2","2つの実行体"), "制作ログ", "8月14日",
       "投稿 API のない面のために、実行体をもう一つ立てた", "note と Substack だけは別の場所で動かすことにした理由。", "[編集長]"),
  card(type_cover("¥0","原価ゼロの床"), "制作ログ", "8月7日",
       "毎週の記事を、書かずに出す仕組みを作った", "数字の解釈だけは人が書く。そこを自動化した瞬間に価値が消える。", "[編集長]"),
  card(type_cover("−1","1本畳んだ"), "制作ログ", "7月31日",
       "使われていないアプリを1本畳んだ", "束の本数は減らさない。後継を先に用意してから畳む。", "[編集長]"),
])

practice_cards = "".join([
  card(type_cover("07","手順 07", "var(--ai)"), "実践", "8月19日",
       "毎週の図を、データとラベルだけから焼き直す手順", "PNG を保存しない。言語違いの図が無料で増える。", "[書き手]"),
  card(type_cover("06","手順 06", "var(--ai)"), "実践", "8月5日",
       "承認を1タップに減らす", "生成物を溜めて、スマホから一度だけ触る形にする。", "[書き手]"),
  card(type_cover("05","手順 05", "var(--ai)"), "実践", "7月22日",
       "ブラウザ自動化を使ってよい場所、使ってはいけない場所", "判断の分かれ目は、規約ではなく「効果があるか」だった。", "[書き手]"),
  card(type_cover("04","手順 04", "var(--ai)"), "実践", "7月8日",
       "権限を一箇所に集める", "課金基盤を権限の真実源にしないための最小構成。", "[書き手]"),
])

products = """<div class="grid3">
""" + "".join(f"""
    <div style="border:1px solid var(--rule);background:var(--card);padding:26px;display:flex;flex-direction:column;gap:12px;min-height:210px;">
      <div style="width:34px;height:34px;border:1px solid var(--ink);border-radius:3px;"></div>
      <div class="serif" style="font-size:20px;font-weight:700;">[プロダクト {i}]</div>
      <p class="muted" style="margin:0;font-size:13.5px;flex-grow:1;">{d}</p>
      <div style="display:flex;align-items:center;gap:14px;">
        <a style="font-size:13px;font-weight:700;border-bottom:1px solid var(--ink);">使ってみる</a>
        <span class="dim" style="font-size:11.5px;letter-spacing:.06em;">{tag}</span>
      </div>
    </div>""" for i, d, tag in [
      (1,"日々の仕事を一つ減らす小さな道具。使い始めるのに設定が要らないことを最優先に作っています。","無料 / メンバーは Pro"),
      (2,"作り手のための道具。手元の作業に食い込む形で動きます。","無料 / メンバーは Pro"),
      (3,"[何をする道具か、1〜2文で]","無料 / メンバーは Pro"),
    ]) + """
  </div>
  <div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--rule);margin-top:26px;padding-top:22px;">
    <div style="flex:1;min-width:360px;">
      <span class="serif" style="font-size:18px;font-weight:700;">四半期に1本ずつ増える。価格は据え置く。</span>
      <p class="dim" style="margin:5px 0 0;font-size:13px;">値上げせずに価値を増やす方法は、これしかない。次に出すものは制作ログで先に見られます。</p>
    </div>
    <a style="font-size:13px;font-weight:700;border-bottom:1px solid var(--ink);">プロダクト一覧を見る</a>
  </div>"""

writers = """<div class="grid2" style="gap:56px;">
    <div>
      <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:22px;">
        <span class="avatar" style="width:56px;height:56px;"></span>
        <div>
          <div class="serif" style="font-size:20px;font-weight:700;">[編集長の名前]</div>
          <p class="muted" style="margin:4px 0 0;font-size:13.5px;">作りながら書く人。制作ログを毎週金曜に。</p>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;">""" + "".join(f"""
        <a style="display:flex;gap:16px;padding:13px 0;border-top:1px solid var(--rule-soft);">
          <span class="dim" style="font-size:12px;width:60px;flex-shrink:0;">{d}</span>
          <span class="serif" style="font-size:15.5px;font-weight:500;">{t}</span></a>""" for d, t in [
        ("8月21日","承認フローを入れて、自動化を一段やめた週"),
        ("8月14日","投稿 API のない面のために、実行体をもう一つ立てた"),
        ("8月7日","毎週の記事を、書かずに出す仕組みを作った"),
      ]) + """
      </div>
    </div>
    <div>
      <div style="display:flex;gap:16px;align-items:flex-start;margin-bottom:22px;">
        <span class="avatar" style="width:56px;height:56px;"></span>
        <div>
          <div class="serif" style="font-size:20px;font-weight:700;">[編集者の名前]</div>
          <p class="muted" style="margin:4px 0 0;font-size:13.5px;">定点観測と実践。一次資料を読むのが趣味。</p>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;">""" + "".join(f"""
        <a style="display:flex;gap:16px;padding:13px 0;border-top:1px solid var(--rule-soft);">
          <span class="dim" style="font-size:12px;width:60px;flex-shrink:0;">{d}</span>
          <span class="serif" style="font-size:15.5px;font-weight:500;">{t}</span></a>""" for d, t in [
        ("8月18日","AI ツールの実質単価が上がった順 TOP10"),
        ("8月11日","同じタスクを10本のエージェントに流して、成功率を測った"),
        ("8月4日","1年で消えたプロダクト、値上げしたプロダクト"),
      ]) + """
      </div>
    </div>
  </div>"""

community = """<section style="background:var(--paper-2);border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);padding:52px 56px;">
    <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:56px;align-items:center;">
      <div>
        <div class="eyebrow" style="margin-bottom:12px;">ライブとコミュニティ</div>
        <h2 style="margin:0 0 14px;font-size:29px;">月に2回、作っている途中を開く</h2>
        <p class="muted" style="margin:0 0 20px;font-size:15px;max-width:42ch;">
          その週に踏んだ失敗と、まだ答えの出ていない判断をそのまま出します。アーカイブはメンバーがいつでも見られます。</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <span class="btn btn-ai">次回に参加する</span>
          <span class="btn btn-ghost">過去回を見る</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;">""" + "".join(f"""
        <div style="display:flex;gap:20px;padding:15px 0;border-top:1px solid var(--rule);align-items:baseline;">
          <span class="serif" style="font-size:15px;width:82px;flex-shrink:0;">{d}</span>
          <div><div class="serif" style="font-size:16px;font-weight:700;">{t}</div>
          <div class="dim" style="font-size:12.5px;">{n}</div></div></div>""" for d, t, n in [
        ("9月3日","制作ログ公開収録：やめた自動化の話","参加 42 / アーカイブあり"),
        ("9月17日","定点観測の測り方を全部見せる","参加 38 / アーカイブあり"),
        ("10月1日","[次回のテーマ]","申込受付中"),
      ]) + """
      </div>
    </div>
  </section>"""

subscribe_band = """<section style="padding:64px 56px;">
    <div style="border:2px solid var(--ink);padding:44px;display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:48px;align-items:center;">
      <div>
        <h2 style="margin:0 0 12px;font-size:31px;line-height:1.4;">記事とアプリとコミュニティを、<br>ひとつの購読に。</h2>
        <p class="muted" style="margin:0;font-size:15px;max-width:46ch;">
          制作ログは誰でも全文読めます。有料になるのは、定点観測の全順位と時系列、アプリの Pro 機能、コミュニティ。</p>
      </div>
      <div>
        <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:6px;">
          <span class="serif" style="font-size:38px;font-weight:800;">¥2,480</span>
          <span class="muted" style="font-size:14px;">/ 月</span>
        </div>
        <p class="dim" style="margin:0 0 20px;font-size:13px;">年払いなら ¥24,800（実質2ヶ月ぶん無料）</p>
        <span class="btn" style="width:100%;">購読する</span>
        <p class="dim" style="margin:12px 0 0;font-size:12px;text-align:center;">月払いはいつでも停止できます</p>
      </div>
    </div>
  </section>"""

footer = """<footer style="border-top:1px solid var(--rule);padding:44px 56px 56px;">
    <div style="display:grid;grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,1fr));gap:40px;">
      <div>
        <div class="serif" style="font-size:17px;font-weight:800;letter-spacing:.06em;">daikanyama capital</div>
        <p class="dim" style="margin:10px 0 0;font-size:12.5px;max-width:30ch;">作りながら書く。ソフトウェアと、その周りのカルチャー。</p>
      </div>
      <div><div class="eyebrow" style="margin-bottom:12px;">読む</div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;" class="muted">
          <a>制作ログ</a><a>定点観測</a><a>実践</a><a>批評</a></div></div>
      <div><div class="eyebrow" style="margin-bottom:12px;">つくる</div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;" class="muted">
          <a>プロダクト一覧</a><a>コミュニティ</a><a>ライブ</a><a>法人プラン</a></div></div>
      <div><div class="eyebrow" style="margin-bottom:12px;">その他</div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;" class="muted">
          <a>English</a><a>プラン</a><a>お問い合わせ</a><a>定点観測の測り方</a></div></div>
    </div>
    <div style="margin-top:36px;padding-top:20px;border-top:1px solid var(--rule-soft);display:flex;gap:20px;" class="dim">
      <span style="font-size:11.5px;">定点観測の数字は、測定時点・分母・提携関係を必ず併記しています。</span>
      <span style="font-size:11.5px;margin-left:auto;">© 2026 daikanyama capital</span>
    </div>
  </footer>"""

home = f"""<div>
  {masthead()}
  {hero}
  <hr class="rule" style="margin:0 56px;">
  {section("制作ログ", "毎週金曜・全文無料", f'<div class="grid4">{log_cards}</div>')}
  {section("定点観測", "毎週火曜・要約は無料、全順位はメンバー", f'<div class="grid4">{watch_cards}</div>')}
  {section("つくっているもの", "アプリは無料。メンバーは全部の Pro 機能が使える", products)}
  {section("実践", "月2本・今週楽になった手順", f'<div class="grid4">{practice_cards}</div>')}
  {section("書き手", "", writers)}
  {community}
  {subscribe_band}
  {footer}
</div>"""

open("Main.dc.html","w",encoding="utf-8").write(dc(home))
print("Main ok")
