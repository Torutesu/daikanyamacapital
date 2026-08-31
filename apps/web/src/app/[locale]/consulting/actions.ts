"use server";

import { redirect } from "next/navigation";
import { hasSupabase, serviceClient } from "@dkc/db";
import { track } from "@/lib/analytics";
import { getSession } from "@/lib/session";

function field(formData: FormData, name: string, max: number) {
  return String(formData.get(name) ?? "").trim().slice(0, max);
}

function location(locale: string, value: string) {
  redirect(`/${locale}/consulting?${value}#consulting-form`);
}

export async function submitConsultingInquiry(formData: FormData): Promise<void> {
  const locale = field(formData, "locale", 2) === "en" ? "en" : "ja";
  if (field(formData, "website", 200)) location(locale, "sent=1");

  const input = {
    name: field(formData, "name", 100),
    email: field(formData, "email", 254).toLowerCase(),
    company: field(formData, "company", 160),
    workflow: field(formData, "workflow", 500),
    problem: field(formData, "problem", 1600),
    timing: field(formData, "timing", 160),
  };
  if (!input.name || !input.company || !input.workflow || !input.problem || !input.timing) {
    location(locale, "error=required");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) location(locale, "error=email");

  const session = await getSession();
  if (!hasSupabase) {
    console.info("[consulting-preview]", { locale, received: true });
    location(locale, "sent=preview");
  }

  const db = serviceClient();
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db.from("consulting_inquiries")
    .select("id", { count: "exact", head: true })
    .eq("email", input.email)
    .gte("created_at", tenMinutesAgo);
  if ((count ?? 0) >= 2) location(locale, "error=rate");

  const { error } = await db.from("consulting_inquiries").insert({
    ...input,
    locale,
    user_id: session?.userId ?? null,
    source_path: `/${locale}/consulting`,
  });
  if (error) location(locale, "error=send");

  await track({
    name: "consulting_lead",
    userId: session?.userId,
    locale,
    props: { timing: input.timing, signedIn: Boolean(session) },
  });
  location(locale, "sent=1");
}
