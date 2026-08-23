# -*- coding: utf-8 -*-
exec(open("common.py", encoding="utf-8").read())

# ---------------- Admin queue ----------------
rows = [
    ("8/25 07:00","newsletter","ja","watch","手動","承認待ち","AI ツールの実質単価が上がった順 TOP10 …"),
    ("8/25 08:00","x","ja","thread","自動","承認待ち","AI ツールの実質単価が上がった順 TOP10／上位5件は…"),
    ("8/25 12:15","x","ja","chart-1","自動","承認済み","Tool A（エージェント）：+42.0% …"),
    ("8/26 10:00","note","ja","repost","手動 → 自動投稿","承認待ち","AI ツールの実質単価が上がった順 TOP10 …"),
    ("8/26 19:00","instagram","ja","carousel","手動（審査中）","承認待ち","表紙で TOP10、1位だけ伏せる …"),
    ("8/27 19:00","tiktok","ja","short-a","手動（承認待ち）","承認待ち","［台本 / 想定尺 30秒］0.0-2.0s [hook] …"),
    ("8/28 08:00","newsletter","ja","buildlog","手動","承認待ち","今週の制作ログ／【出したもの】承認フローを入れた …"),
    ("8/25 21:00","substack","en","watch","手動 → 自動投稿","承認待ち","Top 10 AI tools by effective price increase …"),
]
tr = ""
for when, plat, loc, var, how, st, body in rows:
    pending = st == "承認待ち"
    chip = (f'<span style="background:var(--ai);color:var(--paper);padding:3px 10px;font-size:11.5px;font-weight:700;white-space:nowrap;">{st}</span>'
            if pending else f'<span class="dim" style="font-size:11.5px;">{st}</span>')
    actions = ('<span class="btn" style="padding:6px 14px;font-size:12.5px;min-height:0;">承認</span>'
               '<span class="btn btn-ghost" style="padding:6px 14px;font-size:12.5px;min-height:0;">見送る</span>') if pending else '<span class="dim" style="font-size:12.5px;">—</span>'
    tr += f"""<tr>
      <td style="white-space:nowrap;">{when}</td>
      <td style="font-weight:700;">{plat}</td><td class="dim">{loc}</td><td class="muted">{var}</td>
      <td class="muted" style="font-size:12.5px;">{how}</td>
      <td>{chip}</td>
      <td class="muted" style="font-size:12.5px;max-width:270px;">{body}</td>
      <td><div style="display:flex;gap:8px;">{actions}</div></td>
    </tr>"""

admin = f"""<div>
  <header style="border-bottom:1px solid var(--rule);padding:16px 40px;display:flex;align-items:center;gap:24px;">
    <span class="serif" style="font-size:16px;font-weight:800;letter-spacing:.06em;">daikanyama capital</span>
    <span class="dim" style="font-size:12.5px;letter-spacing:.12em;">ADMIN</span>
    <span style="margin-left:auto;font-size:12.5px;" class="muted">[運営者のメール]</span>
  </header>
  <section style="padding:34px 40px 48px;">
    <div style="display:flex;align-items:baseline;gap:16px;margin-bottom:8px;">
      <h1 style="margin:0;font-size:27px;">投稿キュー</h1>
      <span class="muted" style="font-size:13.5px;">承認待ち <strong style="color:var(--ink);">7</strong> 件</span>
    </div>
    <p class="dim" style="margin:0 0 22px;font-size:13px;">承認するまで、どの経路からも外には出ません。</p>
    <div style="display:flex;gap:12px;margin-bottom:24px;">
      <span class="btn">まとめて承認（7 件）</span>
      <span class="btn btn-ghost">図をまとめてダウンロード</span>
    </div>
    <div style="overflow-x:auto;border:1px solid var(--rule);background:var(--card);">
      <table style="border-collapse:collapse;width:100%;font-size:13.5px;">
        <thead><tr style="background:var(--paper-2);">
          <th>予定</th><th>面</th><th>言語</th><th>種類</th><th>投稿方法</th><th>状態</th><th>本文</th><th>操作</th>
        </tr></thead>
        <tbody>{tr}</tbody>
      </table>
    </div>
  </section>
</div>"""
admin_extra = """    th{text-align:left;padding:12px;font-size:11.5px;letter-spacing:.1em;color:var(--ink-3);font-weight:700;}
    td{padding:12px;border-top:1px solid var(--rule-soft);vertical-align:top;}
"""
open("AdminQueue.dc.html","w",encoding="utf-8").write(dc(admin, admin_extra))

# ---------------- Approval notice ----------------
def notice_item(when, body):
    return f"""      <div style="border-left:2px solid var(--rule);padding-left:14px;">
        <div style="font-size:12.5px;font-weight:700;">{when}</div>
        <div class="muted" style="font-size:12.5px;">{body}</div>
        <div style="margin-top:9px;"><span class="btn" style="padding:9px 18px;font-size:12.5px;">承認</span></div>
      </div>"""

notice = f"""<div style="min-height:100%;background:var(--paper-2);padding:26px 16px;display:flex;flex-direction:column;gap:14px;">
  <div class="eyebrow" style="padding-left:4px;">通知（Slack / LINE）</div>
  <div style="background:var(--card);border:1px solid var(--rule);padding:20px;display:flex;flex-direction:column;gap:16px;">
    <div style="display:flex;gap:10px;align-items:center;">
      <div style="width:30px;height:30px;background:var(--ink);"></div>
      <div class="serif" style="font-weight:700;font-size:13.5px;letter-spacing:.04em;">daikanyama capital</div>
    </div>
    <div class="serif" style="font-size:16px;font-weight:700;">今週の投稿 15 件が承認待ちです。</div>
    <div style="display:flex;flex-direction:column;gap:14px;">
{notice_item("8/25 07:00　newsletter / ja / watch", "AI ツールの実質単価が上がった順 TOP10…")}
{notice_item("8/28 08:00　newsletter / ja / buildlog", "今週の制作ログ／承認フローを入れて、自動化を一段…")}
      <div class="dim" style="font-size:12.5px;padding-left:16px;">ほか 13 件</div>
    </div>
    <div style="border-top:1px solid var(--rule);padding-top:16px;display:flex;flex-direction:column;gap:10px;">
      <span class="btn">まとめて承認（15 件）</span>
      <span class="btn btn-ghost">管理画面を開く</span>
    </div>
  </div>
  <div class="dim" style="font-size:11.5px;padding:0 4px;line-height:1.8;">承認リンクは署名付きで72時間で失効する。押された時点で draft → queued になり、予定時刻に投稿される。</div>
</div>"""
open("ApprovalNotice.dc.html","w",encoding="utf-8").write(dc(notice))

# ---------------- 方向の別案（低精細） ----------------
dir_b = f"""<div style="padding:44px;display:flex;flex-direction:column;gap:22px;height:100%;background:var(--paper);">
  <div class="eyebrow">別案 B — 数字が主役</div>
  <div style="border:1px solid var(--rule);padding:30px;flex-grow:1;display:flex;flex-direction:column;gap:22px;background:var(--card);">
    <div style="display:flex;gap:12px;align-items:baseline;">
      <span class="serif" style="font-size:66px;font-weight:800;line-height:1;">+42.0%</span>
      <span class="muted" style="font-size:14px;">今週いちばん値上がりした AI ツールの実質単価</span>
    </div>
    <div style="display:flex;align-items:flex-end;gap:9px;height:96px;">
""" + "".join(f'<div style="height:{h}%;width:26px;background:{"var(--ai)" if i==0 else "rgba(36,64,92,.35)"};"></div>' for i, h in enumerate([100,74,59,45,34,29,24,19,14,10])) + f"""
    </div>
    <hr class="rule">
    <p class="muted" style="margin:0;font-size:14px;max-width:52ch;">ホームの1画面目を、その週に測った数字そのものにする。読み物より先に測定を見せる型。引用されやすく、書き手の知名度に依存しない。</p>
    <p class="dim" style="margin:0;font-size:12.5px;">弱点: 制作ログ（＝人と信頼）が後ろに下がるので、コミュニティ課金の根拠が立ちにくい。</p>
  </div>
</div>"""
open("DirectionB.dc.html","w",encoding="utf-8").write(dc(dir_b))

dir_c = f"""<div style="padding:44px;display:flex;flex-direction:column;gap:22px;height:100%;background:var(--paper);">
  <div class="eyebrow">別案 C — 人が主役</div>
  <div style="border:1px solid var(--rule);padding:30px;flex-grow:1;display:flex;flex-direction:column;gap:20px;background:var(--card);">
    <div style="display:flex;gap:18px;align-items:center;">
      <span class="avatar" style="width:66px;height:66px;"></span>
      <div>
        <div class="serif" style="font-size:19px;font-weight:700;">[編集長の名前]</div>
        <div class="dim" style="font-size:12.5px;">毎週金曜、作っている途中を書いています</div>
      </div>
    </div>
    <div class="serif" style="font-size:31px;line-height:1.45;">今週は、入れたばかりの自動化を<br>自分で外した話をします。</div>
    <hr class="rule">
    <p class="muted" style="margin:0;font-size:14px;max-width:52ch;">一人称で始める型。書き手の顔と声を最前面に出し、コミュニティとライブへの導線を強くする。</p>
    <p class="dim" style="margin:0;font-size:12.5px;">弱点: 属人性が上がるので、書き手が増えたときに構造が壊れやすい。定点観測の引用されやすさも下がる。</p>
  </div>
</div>"""
open("DirectionC.dc.html","w",encoding="utf-8").write(dc(dir_c))
print("Admin, Notice, Directions ok")
