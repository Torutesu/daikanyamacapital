export type Locale = "ja" | "en";

export type SequenceContext = {
  email: string;
  locale: Locale;
  firstName?: string;
  /** 差し込み用。記事タイトルや使用量など、送信時点で解決する */
  vars: Record<string, string>;
};

export type SequenceStep = {
  key: string;
  /** 前のステップ（または登録）からの待ち時間 */
  delayHours: number;
  subject: Record<Locale, string>;
  body: Record<Locale, string>;
};

export type SequenceTrigger =
  | { kind: "event"; event: string; minCount?: number; withinDays?: number }
  | { kind: "dormant"; days: number }
  | { kind: "renewal"; daysBefore: number };

export type Sequence = {
  key: string;
  purpose: string;
  trigger: SequenceTrigger;
  /** このイベントが来たらシーケンスを止める（目的を達したのに送り続けない） */
  stopOn: string[];
  steps: SequenceStep[];
};

const SIGNATURE = {
  ja: "\n\n——\ndaikanyama capital\n配信停止: {{unsubscribe_url}}",
  en: "\n\n——\ndaikanyama capital\nUnsubscribe: {{unsubscribe_url}}",
};

/**
 * ライフサイクル・シーケンス。
 *
 * 設計の原則:
 *  1. どのシーケンスも「目的が達成されたら即座に止まる」。stopOn がそれ。
 *  2. 送るのは「次の一歩」だけ。プランの全機能を並べたメールは読まれない。
 *  3. 数字を持っているのが強みなので、営業文ではなく数字を送る。
 */
export const SEQUENCES: Sequence[] = [
  {
    key: "welcome",
    purpose: "無料登録直後。何を受け取れるのかを4通で体感させる",
    trigger: { kind: "event", event: "signup" },
    stopOn: ["subscribe"],
    steps: [
      {
        key: "w1",
        delayHours: 0,
        subject: {
          ja: "ようこそ。まず今週の数字から",
          en: "Welcome — start with this week's number",
        },
        body: {
          ja: "登録ありがとうございます。\n\n毎週火曜の朝に、不動産・REIT・企業財務のデータから「初めて見る数字」をひとつお送りします。\n\n今週のぶんはこちらです。\n{{latest_article_url}}\n\n読み方の注意（分母・期間・定義）も毎回書いています。数字だけ持ち帰っても構いません。" + SIGNATURE.ja,
          en: "Thanks for signing up.\n\nEvery Tuesday morning you'll get one number you haven't seen before, pulled from Japanese real estate and corporate filings.\n\nHere's this week's:\n{{latest_article_url}}\n\nWe always spell out the denominator, the period and the definition. Take just the number if that's all you need." + SIGNATURE.en,
        },
      },
      {
        key: "w2",
        delayHours: 48,
        subject: { ja: "無料で使えるものだけ先に", en: "What's free, up front" },
        body: {
          ja: "アプリは無料で使えます。会員登録の前に、まずこちらを触ってみてください。\n\n{{free_app_url}}\n\n有料にしているのは、全順位・時系列・CSV と、コミュニティです。無料の範囲で十分なら、それで構いません。" + SIGNATURE.ja,
          en: "The apps are free. Try one before you consider a membership.\n\n{{free_app_url}}\n\nWhat's paid: full rankings, time series, CSV, and the community. If the free tier is enough for you, that's fine." + SIGNATURE.en,
        },
      },
      {
        key: "w3",
        delayHours: 120,
        subject: { ja: "この数字は他では出ていません", en: "You won't find this elsewhere" },
        body: {
          ja: "先週いちばん読まれた記事です。\n\n{{top_article_url}}\n\nこの数字が出せるのは、鑑定評価・登記・有報を毎週まとめて処理しているからです。同じ形式の記事が毎週届きます。" + SIGNATURE.ja,
          en: "Last week's most-read piece:\n\n{{top_article_url}}\n\nWe can produce this because we process appraisals, registries and filings every week. The same format lands every Tuesday." + SIGNATURE.en,
        },
      },
      {
        key: "w4",
        delayHours: 240,
        subject: { ja: "メンバーになると何が増えるか", en: "What a membership adds" },
        body: {
          ja: "ここまで4通お送りしました。有料に切り替えると増えるのは3つだけです。\n\n1. 全順位・過去の時系列・CSV\n2. アプリの Pro 機能\n3. コミュニティと月2回のライブ\n\n年払いは実質2ヶ月ぶん無料です。\n{{pricing_url}}" + SIGNATURE.ja,
          en: "Four emails in. A membership adds exactly three things.\n\n1. Full rankings, historical time series, CSV\n2. Pro features in the apps\n3. The community and two live sessions a month\n\n{{pricing_url}}" + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "app_limit_upsell",
    purpose: "アプリ内で制限に到達した直後。転換率が最も高い接点",
    // 手を動かして価値を体感した直後なので、記事のペイウォールより効く
    trigger: { kind: "event", event: "app_limit_hit" },
    stopOn: ["subscribe"],
    steps: [
      {
        key: "a1",
        delayHours: 1,
        subject: { ja: "先ほどの続き、メンバーなら制限なしです", en: "Pick up where you left off" },
        body: {
          ja: "さきほど {{app_name}} で無料枠の上限に達しました。\n\nメンバーになると、この上限がなくなり、同じ画面から全順位と CSV も取れます。\n{{pricing_url}}\n\n今月の使用量: {{quota_used}} / {{quota_limit}}" + SIGNATURE.ja,
          en: "You just hit the free-tier limit in {{app_name}}.\n\nA membership removes it, and unlocks full rankings and CSV from the same screen.\n{{pricing_url}}\n\nThis month: {{quota_used}} / {{quota_limit}}" + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "paywall_nudge",
    purpose: "記事のペイウォールに繰り返し当たっている人",
    trigger: { kind: "event", event: "paywall_hit", minCount: 2, withinDays: 14 },
    stopOn: ["subscribe"],
    steps: [
      {
        key: "p1",
        delayHours: 24,
        subject: { ja: "読もうとしていた記事の全文です", en: "The piece you were reading" },
        body: {
          ja: "この2週間で何度か続きを開こうとされていました。\n\n{{blocked_article_url}}\n\n1本ぶんの価格で全アーカイブとアプリが付きます。合わなければ月払いでいつでも止められます。\n{{pricing_url}}" + SIGNATURE.ja,
          en: "You've tried to open the rest a couple of times in the past two weeks.\n\n{{blocked_article_url}}\n\nOne membership covers the full archive and the apps. Monthly, cancel anytime.\n{{pricing_url}}" + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "member_onboarding",
    purpose: "課金直後。最初の7日で使い始めないと解約率が跳ね上がる",
    trigger: { kind: "event", event: "subscribe" },
    stopOn: ["churn"],
    steps: [
      {
        key: "m1",
        delayHours: 0,
        subject: { ja: "最初にやる3つ", en: "Three things to do first" },
        body: {
          ja: "ありがとうございます。最初の週にこの3つだけ済ませてください。\n\n1. コミュニティに参加する: {{community_url}}\n2. アプリで Pro 機能を1回使う: {{app_url}}\n3. 今月のライブをカレンダーに入れる: {{live_url}}\n\nこの3つを終えた方は、そうでない方より継続率が大きく変わります。" + SIGNATURE.ja,
          en: "Thank you. Do these three things in your first week.\n\n1. Join the community: {{community_url}}\n2. Use one Pro feature: {{app_url}}\n3. Put this month's live session in your calendar: {{live_url}}" + SIGNATURE.en,
        },
      },
      {
        key: "m2",
        delayHours: 168,
        subject: { ja: "先週の全データ、取り出せます", en: "Your first week of data" },
        body: {
          ja: "メンバーは全順位と時系列を CSV で取り出せます。\n{{csv_url}}\n\n過去のアーカイブも同じ形式で揃っています。" + SIGNATURE.ja,
          en: "Members can export full rankings and time series as CSV.\n{{csv_url}}" + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "dormant_winback",
    purpose: "21日開いていない無料登録者。解約の前段階は「思い出さない」",
    trigger: { kind: "dormant", days: 21 },
    stopOn: ["subscribe", "lp_view"],
    steps: [
      {
        key: "d1",
        delayHours: 0,
        subject: { ja: "3週間ぶんの数字をまとめました", en: "Three weeks of numbers, condensed" },
        body: {
          ja: "しばらく開かれていないので、この3週間で出した数字を1通にまとめました。\n\n{{digest}}\n\n頻度が多い場合は、月1回のまとめに切り替えられます。\n{{preferences_url}}" + SIGNATURE.ja,
          en: "You haven't opened us in a while, so here are the last three weeks in one email.\n\n{{digest}}\n\nToo frequent? Switch to a monthly digest.\n{{preferences_url}}" + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "renewal_recap",
    purpose: "年払い更新の30日前。使った量を見せる（01-membership.md 4）",
    trigger: { kind: "renewal", daysBefore: 30 },
    stopOn: ["churn"],
    steps: [
      {
        key: "r1",
        delayHours: 0,
        subject: { ja: "この1年であなたが使ったもの", en: "Your year in review" },
        body: {
          ja: "更新まで30日です。この1年の記録です。\n\n・読んだ記事: {{articles_read}} 本\n・アプリの利用: {{app_uses}} 回\n・取り出したデータ: {{csv_downloads}} 件\n・参加したライブ: {{live_attended}} 回\n\n束に入るアプリはこの1年で {{apps_added}} 本増えましたが、価格は据え置きです。" + SIGNATURE.ja,
          en: "Your renewal is 30 days out. Here's the year.\n\n· Articles read: {{articles_read}}\n· App sessions: {{app_uses}}\n· Data exports: {{csv_downloads}}\n· Live sessions attended: {{live_attended}}\n\nWe added {{apps_added}} apps to the bundle this year at the same price." + SIGNATURE.en,
        },
      },
    ],
  },

  {
    key: "cancel_pause",
    purpose: "解約直後。解約の3〜4割は一時停止に流れる",
    trigger: { kind: "event", event: "churn" },
    stopOn: ["subscribe"],
    steps: [
      {
        key: "c1",
        delayHours: 2,
        subject: { ja: "解約ではなく一時停止もできます", en: "You can pause instead" },
        body: {
          ja: "手続きは完了しています。もし「今は忙しいだけ」であれば、最大3ヶ月の一時停止に切り替えられます。停止中は課金されず、権限もそのまま戻ります。\n{{pause_url}}\n\n合わなかった理由を1行いただけると助かります。返信はこのまま届きます。" + SIGNATURE.ja,
          en: "Your cancellation is processed. If it's just bad timing, you can pause for up to three months instead — no charges, and everything comes back.\n{{pause_url}}\n\nIf you have one line on why it didn't fit, just reply." + SIGNATURE.en,
        },
      },
    ],
  },
];

export function findSequence(key: string): Sequence | undefined {
  return SEQUENCES.find((s) => s.key === key);
}

/** {{var}} を差し込む。未解決の変数は空文字にせず、そのまま残して送信前に気づけるようにする */
export function render(template: string, ctx: SequenceContext): string {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, name: string) => ctx.vars[name] ?? whole);
}
