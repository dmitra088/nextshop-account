// Runs once when the server starts, before it takes requests: a misconfigured container fails its health check and
// the deploy rolls back, instead of serving pages that can't reach auth-service.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { parseEnv } = await import("./lib/env");
  parseEnv();
}
