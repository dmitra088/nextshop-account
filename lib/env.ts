import { z } from "zod";

// The zone's runtime config (docs/contracts.md §3), validated once at startup by instrumentation.ts. Server code reads
// process.env at runtime, never NEXT_PUBLIC_*, so one image runs in every environment. Locally the web-kit defaults
// (http://localhost:3000 and :4000) apply; production must set both URLs or the server refuses to start.

const httpUrl = z.url({ protocol: /^https?$/, error: "must be an http(s) URL" });

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PUBLIC_URL: httpUrl.optional(),
    AUTH_INTERNAL_URL: httpUrl.optional(),
    GIT_SHA: z.string().trim().min(1).max(64).optional(),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    for (const key of ["PUBLIC_URL", "AUTH_INTERNAL_URL"] as const) {
      if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: "is required in production" });
    }
  });

export type Env = {
  PUBLIC_URL: string;
  AUTH_INTERNAL_URL: string;
  GIT_SHA: string;
};

/** Parses an environment (process.env by default). Throws one error that lists every bad variable. */
export function parseEnv(source: Record<string, string | undefined> = process.env): Env {
  // Treat empty strings as unset, as a blank line in an env file means.
  const values = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ""));
  const result = schema.safeParse(values);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `${issue.path.join(".")} ${issue.message}`).join("; ");
    throw new Error(`[account] invalid environment: ${problems}`);
  }
  return {
    PUBLIC_URL: result.data.PUBLIC_URL ?? "http://localhost:3000",
    AUTH_INTERNAL_URL: result.data.AUTH_INTERNAL_URL ?? "http://localhost:4000",
    GIT_SHA: result.data.GIT_SHA ?? "dev",
  };
}
