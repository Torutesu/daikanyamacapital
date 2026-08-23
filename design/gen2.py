# -*- coding: utf-8 -*-
exec(open("gen.py", encoding="utf-8").read().split("# ================= HOME =================")[0])

# ================= ARTICLE =================
body_para = lambda t: f'<p style="margin:0 0 22px;font-size:17px;line-height:2.0;">{t}</p>'

article = f"""<div>
  {masthead(compact=True)}
  <article style="max-width:1000px;margin:0 auto;padding:52px 64px 0;">
    <span class="kicker">定点観測</span>
    <h1 style="margin:16px 0 20px;font-size:42px;line-height:1.35;text-wrap:pretty;">
      AI ツールの実質単価が上がった順 TOP10</h1>
    <p class="muted" style="margin:0 0 28px;font-size:19px;line-height:1.8;max-width:46ch;">
      月額表示の据え置きは、値下げを意味しない。30本のツールを同じ作業量で通し直して並べた。</p>
    <div style="display:flex;align-items:center;gap:20px;padding:18px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);">
      <div class="byline" style="font-size:13.5px;">
        <span class="avatar" style="width:34px;height:34px;"></span>
        <span><span style="font-weight:700;color:var(--ink);">[書き手の名前]</span>
        <span class="dim" style="margin-left:10px;">2026年8月18日 · 6分</span></span>
      </div>
      <div style="margin-left:auto;display:flex;gap:14px;" class="dim">
        <span style="font-size:12.5px;">X で共有</span><span style="font-size:12.5px;">リンクをコピー</span>
      </div>
    </div>
  </article>

  <figure style="max-width:1000px;margin:36px auto 12px;padding:0 64px;">
    <div style="border:1px solid var(--rule);background:var(--paper-2);padding:34px;">
      <div style="display:flex;flex-direction:column;gap:14px;">
""" + "".join(f"""        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:14px;">
            <span style="font-weight:700;">{r}位　{n}</span><span style="font-weight:700;">+{v}%</span></div>
          <div style="height:13px;background:{'var(--ai)' if r==1 else 'rgba(36,64,92,.5)'};width:{w}%;"></div>
        </div>""" for r, n, v, w in [
      (1,"Tool A（エージェント）","42.0",100),(2,"Tool B（コード補完）","31.5",75),
      (3,"Tool C（検索）","24.8",59),(4,"Tool D（文章）","19.2",46),(5,"Tool E（音声）","15.6",37)]) + """
      </div>
    </div>
    <figcaption class="dim" style="font-size:12.5px;margin-top:12px;line-height:1.8;">
      前四半期比・個人向けプラン／測定 2026年8月15日／分母は当社が毎週実際に流している作業量で固定。
      Tool D は Partner Perks の提携先です。
    </figcaption>
  </figure>

  <div style="max-width:1000px;margin:0 auto;padding:24px 64px 0;">
    <div style="max-width:44em;">
      <h2 style="margin:24px 0 16px;font-size:25px;">今週の数字</h2>
""" + body_para("主要な AI ツール30本の公開価格を四半期ごとに記録している。ここで並べているのは「月額いくらか」ではなく、<strong>同じ作業量を通したときに実際いくら払うことになるか</strong>だ。") \
    + body_para("上位3本はいずれも、月額表示を据え置いたまま、従量部分の単価か、1タスクあたりの消費レートを上げている。表示価格だけを見ていると、値上げが起きたことに気づけない。") + """
      <blockquote class="serif" style="margin:32px 0;padding:0 0 0 24px;border-left:2px solid var(--ai);font-size:22px;line-height:1.7;">
        表示価格の据え置きは、値下げでも据え置きでもない。</blockquote>
      <h2 style="margin:34px 0 16px;font-size:25px;">読み方の注意</h2>
""" + body_para("分母は「当社が毎週実際に流している作業量」で固定している。使い方が違えば順位は変わる。ここで言えるのは、表示価格の据え置きが値下げを意味しないことだけだ。") + """
      <div style="position:relative;">
""" + body_para("四半期をまたいで比較できるように、測定用のタスクセットは1年間固定している。タスクセットそのものも公開して…") + """
        <div style="position:absolute;inset:0;background:linear-gradient(to bottom,rgba(247,244,238,0) 0%,rgba(247,244,238,.97) 72%);"></div>
      </div>
    </div>

    <div style="border:2px solid var(--ink);padding:34px;margin:8px 0 48px;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:center;">
      <div>
        <div class="serif" style="font-size:23px;font-weight:700;margin-bottom:10px;">続きと、30本の全順位</div>
        <p class="muted" style="margin:0;font-size:14.5px;">過去4四半期の推移と CSV、測定に使ったタスクセット、アプリの Pro 機能、コミュニティ。全部ひとつの購読に入っています。</p>
        <p class="dim" style="margin:12px 0 0;font-size:13px;">制作ログはいつでも全文無料で読めます。</p>
      </div>
      <div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:16px;">
          <span class="serif" style="font-size:32px;font-weight:800;">¥2,480</span><span class="muted" style="font-size:13px;">/ 月</span>
        </div>
        <span class="btn" style="width:100%;">購読する</span>
      </div>
    </div>

    <div style="display:flex;gap:20px;padding:26px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);margin-bottom:44px;">
      <span class="avatar" style="width:52px;height:52px;"></span>
      <div><div class="serif" style="font-size:17px;font-weight:700;">[書き手の名前]</div>
        <p class="muted" style="margin:6px 0 0;font-size:13.5px;max-width:58ch;">定点観測と実践を担当。測ってから書く。</p></div>
    </div>
  </div>

  <section style="max-width:1000px;margin:0 auto;padding:0 64px 64px;">
    <div class="sec-head"><span class="sec-title">続けて読む</span></div>
    <div class="grid3">
""" + card(chart_cover([88,62,58,40,29],"成功率"), "定点観測", "8月11日",
          "同じタスクを10本のエージェントに流した", "ベンチマークではなく、毎週流している仕事で測る。", "[書き手]", size="s") \
    + card(type_cover("38","+38 登録"), "制作ログ", "8月21日",
          "承認フローを入れて、自動化を一段やめた週", "効果がないものにアカウントを賭ける理由がない。", "[編集長]", size="s") \
    + card(type_cover("07","手順 07","var(--ai)"), "実践", "8月19日",
          "図をデータとラベルだけから焼き直す", "PNG を保存しない。言語違いの図が無料で増える。", "[書き手]", size="s") + """
    </div>
  </section>
""" + footer_placeholder if False else ""
