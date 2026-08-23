import type { NextConfig } from "next";

const config: NextConfig = {
  // モノレポの packages/* を TS のままトランスパイルする（ビルド段を増やさない）
  transpilePackages: ["@dkc/content", "@dkc/entitlements", "@dkc/db", "@dkc/social", "@dkc/charts", "@dkc/crm"],
  outputFileTracingRoot: new URL("../../", import.meta.url).pathname,
};

export default config;
