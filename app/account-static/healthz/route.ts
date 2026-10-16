// The zone's health route. The gateway sends /account-static/** here, the proxy lets this path through, and the deploy
// workflow asserts the returned sha after each deploy.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { ok: true, service: "account", sha: process.env.GIT_SHA || "dev" },
    { headers: { "cache-control": "no-store" } }
  );
}
