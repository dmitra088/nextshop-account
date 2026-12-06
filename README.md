# nextshop-account

[![CI](https://github.com/dmitra088/nextshop-account/actions/workflows/ci.yml/badge.svg)](https://github.com/dmitra088/nextshop-account/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> Part of **[NextShop](https://github.com/dmitra088/nextshop-infra)**: Next.js 16 multi-zone microfrontends with Express 5 + PostgreSQL
> services. [Live demo](https://140-245-254-0.sslip.io) · [Architecture](https://github.com/dmitra088/nextshop-infra/blob/main/docs/architecture.md) ·
> [All eleven repos](https://github.com/dmitra088/nextshop-infra#repos)

The **account zone** of NextShop: the signed-in shopper's overview, orders, returns, wishlist, addresses and profile.
It's one of four Next.js 16 [multi-zones](https://nextjs.org/docs/app/guides/multi-zones) behind a single origin; the
gateway (Caddy) sends it every `/account` and `/account-static` request. Shared chrome, the mock catalog, the cookie
stores and the auth helpers come from [`@dmitra088/nextshop-web-kit`](https://github.com/dmitra088/nextshop-web-kit).

The binding rules for every NextShop repo (ports, routes, env, cookies, auth, Docker, CI) are in nextshop-infra's
`docs/contracts.md`.

## Install

`@dmitra088/nextshop-web-kit` comes from GitHub Packages, which needs a token even for your own private packages.
`.npmrc` reads it from `NODE_AUTH_TOKEN`, and the GitHub CLI's token works (it has `read:packages`):

```powershell
# PowerShell (the variable lasts for this terminal only)
$env:NODE_AUTH_TOKEN = gh auth token
npm ci
```

```sh
# Git Bash, macOS, Linux
NODE_AUTH_TOKEN=$(gh auth token) npm ci
```

Without it npm stops with `E401 Unauthorized … nextshop-web-kit`. If a failed install leaves a half-written
`node_modules` that Windows won't let npm remove (`EPERM`), close editors using the folder, delete `node_modules` and
run the install again.

On its own this repo runs only the account zone, at http://localhost:3102. To run the whole site, clone
[nextshop-infra](https://github.com/dmitra088/nextshop-infra), the workspace root: `npm run clone` there fetches every
repo into place, then `npm install` (with the same token) and `npm run dev` serve it at http://localhost:3000.

## Routes

Every page needs a signed-in user.

| Path                      | Screen             | Notes                                                                                               |
| ------------------------- | ------------------ | --------------------------------------------------------------------------------------------------- |
| `/account`                | Overview           | Greeting, Orders / Saved items / Eligible to return tiles, most recent order                        |
| `/account/orders`         | Orders             | Order cards; "Buy again" puts a delivered order's items back in the cart                            |
| `/account/orders/[id]`    | Order detail       | Delivery progress (`#tracking`), items, ship-to, payment, totals; another shopper's order is a 404  |
| `/account/returns`        | Returns            | Items on delivered orders; `?started=<id>` confirms a submitted return                              |
| `/account/returns/new`    | Start a return     | `?order=<id>&item=<productId>` preselects an item; `?error=reason` shows the missing-reason message |
| `/account/wishlist`       | Wishlist           | Saved products with Remove and a toast                                                              |
| `/account/addresses`      | Addresses          | Addresses from checkout progress and past orders                                                    |
| `/account/profile`        | Profile & security | Name (saved with Better Auth's `updateUser`), read-only email, sign out                             |
| `/account-static/healthz` | Health             | `{"ok":true,"service":"account","sha":"<GIT_SHA>"}`, `cache-control: no-store`                      |

Any other path is answered by `proxy.ts` with a plain 404 (`Not served by the account zone.`), so the zone can't pass
for the whole site when browsed on its own port.

## How auth works here

- **`proxy.ts`** (`createZoneProxy("account")` from web-kit) is optimistic: a request under `/account` without a Better
  Auth session cookie gets a `307` to `/login?next=<path>`. It never looks inside the cookie.
- **Every page and Server Action calls `requireUser()`** itself, which asks auth-service (`AUTH_INTERNAL_URL`) for the
  session and redirects to `/login?next=…` when there isn't one. The layout only draws chrome. If auth-service can't
  be reached the page fails closed with the error page; it never treats an outage as "signed out".
- **Data is per shopper:** orders come from `getOrdersFor(session.user.email)`, which returns the orders this browser
  placed with that email plus the two seed orders re-addressed to them as sample history.
- **Sign-out** (account nav and profile) runs the `clearCheckoutProgress` Server Action, then `authClient.signOut()`
  from the browser, then a full page load to `/`.

Server Actions (`lib/actions.ts`): `startReturn`, `toggleWishlist`, `clearCheckoutProgress` and `buyAgain`. Each one
checks the session and re-validates its form fields, because Server Actions are public POST endpoints.

Demo state lives in cookies shared by every zone on the origin (`cart`, `wishlist`, `checkout`, `orders`); this zone
reads them through web-kit's `server/*` stores and writes them only from Server Actions.

## Local development

From the workspace root (nextshop-infra, with this repo cloned inside it at `zones/account`):

```sh
cp zones/account/.env.example zones/account/.env.local   # once
npm run dev                                              # everything, behind the gateway on http://localhost:3000
npm run dev -w zones/account                             # just this zone, on http://localhost:3102
```

Browse through the gateway (`http://localhost:3000/account`): sign-in, `/api/auth` and the other zones only exist
there. On `:3102` alone you get this zone's pages, the health route and its 404s.

| Variable            | Local                   | Production                                                                       |
| ------------------- | ----------------------- | -------------------------------------------------------------------------------- |
| `PUBLIC_URL`        | `http://localhost:3000` | `https://140-245-254-0.sslip.io` (the VM; `https://dXXXX.cloudfront.net` on AWS) |
| `AUTH_INTERNAL_URL` | `http://localhost:4000` | `http://auth-service:4000`                                                       |
| `GIT_SHA`           | `dev`                   | set from the image's build arg                                                   |

They're read at runtime by server code (never `NEXT_PUBLIC_*`) and validated with zod when the server starts
(`instrumentation.ts`, `lib/env.ts`). Production requires both URLs; with a bad value every request, the health route
included, answers 500, so the container never turns healthy.

```sh
npm run lint -w zones/account
npm run typecheck -w zones/account
npm run test -w zones/account     # vitest: lib/account.ts and lib/env.ts
npm run build -w zones/account
```

## Code map

| Path                                                                | What it is                                                                   |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `app/layout.tsx`, `app/fonts.ts`                                    | Root document from web-kit with the Geist fonts; titles are `%s \| NextShop` |
| `app/account/layout.tsx`                                            | Storefront shell + the 248px account nav (chips on mobile)                   |
| `app/account/**/page.tsx`                                           | The screens above                                                            |
| `app/account/not-found.tsx`, `app/account/[...missing]`             | 404s that keep the account chrome                                            |
| `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx`        | Error and bare 404 pages                                                     |
| `components/account-nav.tsx`                                        | The account sub-nav                                                          |
| `components/sign-out-button.tsx`, `components/buy-again-button.tsx` | Client buttons around the Server Actions                                     |
| `lib/actions.ts`                                                    | Server Actions                                                               |
| `lib/account.ts`                                                    | Pure logic: returnable items, return form values, address de-duplication     |
| `proxy.ts`, `next.config.ts`                                        | Zone routing and config, both from web-kit                                   |

Links go through web-kit's `ZoneLink` / `ZoneNavLink`: `next/link` for this zone's paths, a plain `<a>` (full page load)
for everything else. ESLint bans importing `next/link` directly. Static files, if the zone ever needs any, go under
`public/account-static/`; anything else in `public/` would be served at a path the storefront owns.

## Docker and deploy

The `Dockerfile` builds Next's standalone output on `node:24-alpine` and runs it as uid 1001 on port 3000, with a
Node-based `HEALTHCHECK` against `/account-static/healthz`. The npm token for GitHub Packages is a BuildKit secret:

```sh
docker buildx build --secret id=npm_token,env=NODE_AUTH_TOKEN --build-arg GIT_SHA=$(git rev-parse HEAD) .
```

- **`ci.yml`** runs lint, typecheck, test and build on pull requests.
- **`deploy.yml`** runs on pushes to `main` when the repo variable `DEPLOY_ENABLED` is `true`. It calls
  `dmitra088/nextshop-infra/.github/workflows/deploy-app.yml@main` with `app: account` and
  `health-path: /account-static/healthz`. Today that workflow deploys to the Oracle VM: it builds a linux/amd64 image
  and streams it over SSH. On AWS it would push an arm64 image to ECR and roll it out with SSM. Either way it then
  checks that the health route on the public URL reports the new sha.
- **Dependabot** opens grouped updates monthly.

## Known issues

- web-kit 0.1.0's `createZoneProxy` answers with a relative `Location`, which Next 16's proxy adapter can't parse (it
  throws `Invalid URL`, a 500 on every protected path). `proxy.ts` resolves it against the request URL. Next then
  rewrites a same-host `Location` back to a relative one, so the browser still sees `/login?next=…`. Drop the wrapper
  once web-kit does this itself.

## License

[MIT](LICENSE) © 2026 Debjoy Mitra
