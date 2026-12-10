import { bindings, defineConfig } from "cf/config";

const dev = { connectionString: process.env.LOCAL_DATABASE_URL };

export default defineConfig({
  accountId: "4b06bd24a3e190e4923b547ced702add",
  worker: {
    name: "stack-diagram-gallery",
    compatibilityDate: "2026-10-20",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "./src/server.ts",
    observability: { enabled: true },
    env: {
      BUCKET: bindings.r2({ name: "stack-diagram-gallery" }),
      HYPERDRIVE: bindings.hyperdrive({ id: "563364cd4fb7455db474d05a0dec9d7c", dev }),
      HYPERDRIVE_CACHED: bindings.hyperdrive({ id: "417133ab627744c69db309f42e124030", dev }),
      AI: bindings.ai(),
      IMAGES: bindings.images(),
      SUBMIT_LIMITER: bindings.rateLimit({ namespace: "1001", simple: { limit: 2, period: 60 } }),
      ACTION_LIMITER: bindings.rateLimit({ namespace: "1002", simple: { limit: 30, period: 60 } }),
      READ_LIMITER: bindings.rateLimit({ namespace: "1003", simple: { limit: 120, period: 60 } }),
      SUBMISSIONS: bindings.text("open"),
      DAILY_LIMIT: bindings.text("200"),
      DAILY_LIMIT_PER_IP: bindings.text("5"),
      POW_BITS: bindings.text("20"),
      AI_GATEWAY: bindings.text("default"),
      SITE_URL: bindings.text("https://stacks.caru.moe"),
      NEON_AUTH_BASE_URL: bindings.secret(),
      NEON_AUTH_COOKIE_SECRET: bindings.secret(),
      POW_SECRET: bindings.secret(),
      IP_HASH_SECRET: bindings.secret(),
      GITHUB_TOKEN: bindings.secret(),
      TURNSTILE_SECRET: bindings.secret(),
      TURNSTILE_SITE_KEY: bindings.secret(),
      ADMIN_GITHUB_IDS: bindings.secret(),
    },
  },
});
