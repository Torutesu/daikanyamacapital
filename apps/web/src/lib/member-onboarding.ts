import { cookies } from "next/headers";
import { hasSupabase, serviceClient, type MemberOnboarding } from "@dkc/db";
import type { ProductSlug } from "./product-catalog";

export type OnboardingGoal = "measure" | "publish" | "operate";
export type OnboardingState = {
  goal: OnboardingGoal;
  recommendedProduct: ProductSlug;
  completedProducts: ProductSlug[];
};

export const GOAL_PRODUCT: Record<OnboardingGoal, ProductSlug> = {
  measure: "signal-watch",
  publish: "chart-press",
  operate: "agent-ledger",
};

const COOKIE = "dkc-onboarding";

function isProduct(value: string): value is ProductSlug {
  return ["signal-watch", "chart-press", "agent-ledger"].includes(value);
}

function parseCookie(raw: string | undefined): OnboardingState | null {
  if (!raw) return null;
  const [goal, recommended, completed = ""] = raw.split("|");
  if (!(["measure", "publish", "operate"] as string[]).includes(goal ?? "") || !isProduct(recommended ?? "")) return null;
  return {
    goal: goal as OnboardingGoal,
    recommendedProduct: recommended as ProductSlug,
    completedProducts: (completed ?? "").split(",").filter(isProduct),
  };
}

export async function getOnboardingState(userId: string): Promise<OnboardingState | null> {
  if (!hasSupabase) return parseCookie((await cookies()).get(COOKIE)?.value);
  const { data } = await serviceClient().from("member_onboarding").select("*").eq("user_id", userId).maybeSingle();
  if (!data) return null;
  const row = data as MemberOnboarding;
  return { goal: row.goal, recommendedProduct: row.recommended_product, completedProducts: row.completed_products.filter(isProduct) };
}

export async function saveOnboardingState(userId: string, state: OnboardingState) {
  if (!hasSupabase) {
    const jar = await cookies();
    jar.set(COOKIE, `${state.goal}|${state.recommendedProduct}|${state.completedProducts.join(",")}`, {
      httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365,
    });
    return;
  }
  const complete = state.completedProducts.length === 3;
  const { error } = await serviceClient().from("member_onboarding").upsert({
    user_id: userId,
    goal: state.goal,
    recommended_product: state.recommendedProduct,
    completed_products: state.completedProducts,
    completed_at: complete ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}
