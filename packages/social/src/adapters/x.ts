import { createHmac, randomBytes } from "node:crypto";
import type { SocialPost } from "@dkc/db";
import type { PlatformAdapter, PublishResult } from "./types";

/**
 * X API v2 への投稿。
 *
 * 2026/02/06 に無料枠が廃止され、新規は従量課金が既定になった。
 *   - 投稿 1件 $0.015
 *   - リンクを含む投稿は 1件 $0.20
 * 03-distribution.md の「1ポスト目にリンクを貼らない」は配信面の理由で決めた運用だが、
 * 課金面でも 13 倍の差になる。リンクは最終ポストかリプ欄に置く。
 *
 * OAuth 1.0a User Context を使う（単一アカウント運用なら最も単純）。
 * 依存を増やさないため署名は node:crypto で自前実装している。
 */

const ENDPOINT = "https://api.x.com/2/tweets";

function percentEncode(v: string): string {
  return encodeURIComponent(v).replace(
    /[!*'()]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function oauthHeader(method: string, url: string, creds: XCredentials): string {
  const params: Record<string, string> = {
    oauth_consumer_key: creds.apiKey,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: creds.accessToken,
    oauth_version: "1.0",
  };

  // JSON ボディは署名に含めない（application/json のため）
  const paramString = Object.keys(params)
    .sort()
    .map((k) => `${percentEncode(k)}=${percentEncode(params[k]!)}`)
    .join("&");

  const base = [method.toUpperCase(), percentEncode(url), percentEncode(paramString)].join("&");
  const signingKey = `${percentEncode(creds.apiSecret)}&${percentEncode(creds.accessTokenSecret)}`;
  const signature = createHmac("sha1", signingKey).update(base).digest("base64");

  const header = { ...params, oauth_signature: signature };
  return `OAuth ${Object.keys(header)
    .sort()
    .map((k) => `${percentEncode(k)}="${percentEncode(header[k as keyof typeof header]!)}"`)
    .join(", ")}`;
}

export type XCredentials = {
  apiKey: string;
  apiSecret: string;
  accessToken: string;
  accessTokenSecret: string;
};

export function readXCredentials(): XCredentials | null {
  const { X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET } = process.env;
  if (!X_API_KEY || !X_API_SECRET || !X_ACCESS_TOKEN || !X_ACCESS_TOKEN_SECRET) return null;
  return {
    apiKey: X_API_KEY,
    apiSecret: X_API_SECRET,
    accessToken: X_ACCESS_TOKEN,
    accessTokenSecret: X_ACCESS_TOKEN_SECRET,
  };
}

export function createXAdapter(creds: XCredentials): PlatformAdapter {
  return {
    platform: "x",
    canAutoPublish: (platform) => platform === "x",
    async publish(post: SocialPost): Promise<PublishResult> {
      // スレッドは改行2つ区切りで分割し、in_reply_to で連結する
      const chunks = post.body.split(/\n{2,}/).filter(Boolean);
      let replyTo: string | undefined;
      let firstId: string | undefined;

      for (const text of chunks) {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: {
            Authorization: oauthHeader("POST", ENDPOINT, creds),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(
            replyTo ? { text, reply: { in_reply_to_tweet_id: replyTo } } : { text },
          ),
        });

        if (!res.ok) {
          const detail = await res.text();
          return {
            ok: false,
            // 429 と 5xx だけ再試行する。4xx は本文が悪いので再試行しても同じ
            retryable: res.status === 429 || res.status >= 500,
            error: `X API ${res.status}: ${detail.slice(0, 400)}`,
          };
        }

        const json = (await res.json()) as { data?: { id?: string } };
        replyTo = json.data?.id;
        firstId ??= replyTo;
      }

      return {
        ok: true,
        externalId: firstId,
        externalUrl: firstId ? `https://x.com/i/status/${firstId}` : undefined,
      };
    },
  };
}
