"use server";

import { revalidatePath } from "next/cache";
import { hasSupabase, serviceClient } from "@dkc/db";
import { getSession, isAdmin } from "@/lib/session";

/**
 * 承認は「draft → queued」の一方向だけ。
 * queued 以降を管理画面から巻き戻せるようにはしていない（投稿済みを消せる導線を作らない）。
 */
async function assertAdmin() {
  const session = await getSession();
  if (!(await isAdmin(session))) throw new Error("forbidden");
  return session;
}

export async function approvePost(formData: FormData): Promise<void> {
  const session = await assertAdmin();
  const id = String(formData.get("id") ?? "");
  if (!hasSupabase || !id) return;

  await serviceClient().from("social_posts").update({
    status: "queued",
    approved_at: new Date().toISOString(),
    approved_by: session?.email ?? "admin",
  }).eq("id", id).eq("status", "draft");

  revalidatePath("/admin");
}

export async function skipPost(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = String(formData.get("id") ?? "");
  if (!hasSupabase || !id) return;

  await serviceClient().from("social_posts").update({
    status: "skipped",
    review_note: String(formData.get("note") ?? "") || null,
  }).eq("id", id).eq("status", "draft");

  revalidatePath("/admin");
}

export async function approveAll(): Promise<void> {
  const session = await assertAdmin();
  if (!hasSupabase) return;

  await serviceClient().from("social_posts").update({
    status: "queued",
    approved_at: new Date().toISOString(),
    approved_by: session?.email ?? "admin",
  }).eq("status", "draft");

  revalidatePath("/admin");
}
