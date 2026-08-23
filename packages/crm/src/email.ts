export type OutboundEmail = {
  to: string;
  subject: string;
  text: string;
  /** 1通ごとに List-Unsubscribe を付ける。付いていないメールは迷惑メール判定を受けやすい */
  unsubscribeUrl: string;
};

export type EmailResult = { ok: true; providerId?: string } | { ok: false; error: string };

export interface EmailSender {
  send(mail: OutboundEmail): Promise<EmailResult>;
}

/** env 未設定なら送らずにログへ。開発中に誤送信しないための既定値 */
export const consoleSender: EmailSender = {
  async send(mail) {
    console.info(`[email] → ${mail.to} | ${mail.subject}\n${mail.text.slice(0, 200)}…`);
    return { ok: true, providerId: "console" };
  },
};

export function createResendSender(apiKey: string, from: string): EmailSender {
  return {
    async send(mail) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: mail.to,
          subject: mail.subject,
          text: mail.text,
          headers: { "List-Unsubscribe": `<${mail.unsubscribeUrl}>` },
        }),
      });
      if (!res.ok) return { ok: false, error: `Resend ${res.status}: ${(await res.text()).slice(0, 300)}` };
      const json = (await res.json()) as { id?: string };
      return { ok: true, providerId: json.id };
    },
  };
}

export function resolveSender(): EmailSender {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  return key && from ? createResendSender(key, from) : consoleSender;
}
