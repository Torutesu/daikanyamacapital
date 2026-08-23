import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 承認リンク用の署名トークン。
 * 通知から1タップで承認できるようにするためだけの仕組みなので、有効期限は短くする。
 */
const TTL_MS = 72 * 60 * 60 * 1000;

function secret(): string {
  return process.env.APPROVAL_SECRET ?? process.env.CRON_SECRET ?? "dev-approval-secret";
}

export function signAction(action: string, id: string, expiresAt = Date.now() + TTL_MS): string {
  const payload = `${action}.${id}.${expiresAt}`;
  const mac = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export function verifyAction(token: string): { action: string; id: string } | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [action, id, expiresRaw, mac] = parts as [string, string, string, string];

  if (Number(expiresRaw) < Date.now()) return null;

  const expected = createHmac("sha256", secret())
    .update(`${action}.${id}.${expiresRaw}`)
    .digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  return { action, id };
}
