"use server";

import { redirect } from "next/navigation";
import { track } from "@/lib/analytics";
import { getOnboardingState, GOAL_PRODUCT, saveOnboardingState, type OnboardingGoal } from "@/lib/member-onboarding";
import { PRODUCT_SLUGS, type ProductSlug } from "@/lib/product-catalog";
import { getSession } from "@/lib/session";

function localeValue(formData: FormData) {
  return String(formData.get("locale") ?? "ja") === "en" ? "en" : "ja";
}

export async function chooseOnboardingGoal(formData: FormData): Promise<void> {
  const locale = localeValue(formData);
  const session = await getSession();
  if (!session) redirect(`/${locale}/signin?next=${encodeURIComponent(`/${locale}/welcome`)}`);
  const goal = String(formData.get("goal") ?? "") as OnboardingGoal;
  if (!(["measure", "publish", "operate"] as OnboardingGoal[]).includes(goal)) throw new Error("invalid_onboarding_goal");
  const recommendedProduct = GOAL_PRODUCT[goal];
  await saveOnboardingState(session.userId, { goal, recommendedProduct, completedProducts: [] });
  await track({ name: "onboarding_goal_selected", userId: session.userId, locale, props: { goal, recommendedProduct } });
  redirect(`/${locale}/workspace?recommended=${recommendedProduct}`);
}

export async function completeProductPreview(formData: FormData): Promise<void> {
  const locale = localeValue(formData);
  const session = await getSession();
  if (!session) redirect(`/${locale}/signin?next=${encodeURIComponent(`/${locale}/welcome`)}`);
  const product = String(formData.get("product") ?? "") as ProductSlug;
  if (!PRODUCT_SLUGS.includes(product)) throw new Error("invalid_product");
  const current = await getOnboardingState(session.userId);
  if (!current) redirect(`/${locale}/welcome`);
  const completedProducts = [...new Set([...current.completedProducts, product])];
  await saveOnboardingState(session.userId, { ...current, completedProducts });
  await track({ name: "product_value_viewed", userId: session.userId, locale, props: { product, completedCount: completedProducts.length } });
  redirect(`/${locale}/workspace?completed=${product}`);
}
