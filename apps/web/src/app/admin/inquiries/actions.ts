"use server";

import { revalidatePath } from "next/cache";
import { hasSupabase, serviceClient } from "@dkc/db";
import { getSession, isAdmin } from "@/lib/session";

export async function updateInquiryStatus(formData: FormData) {
  const session = await getSession();
  if (!(await isAdmin(session))) throw new Error("admin_required");
  if (!hasSupabase) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("invalid_inquiry");
  if (!["new", "contacted", "qualified", "closed", "spam"].includes(status)) throw new Error("invalid_status");
  const { error } = await serviceClient().from("consulting_inquiries")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/inquiries");
}
