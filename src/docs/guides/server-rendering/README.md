# Server rendering

An application that renders pages on its own server keeps its users signed in with `@baseveo/ssr`. This page holds for every framework: how sessions work, the rules that keep them safe, and what to check before going live.

Start with the guide of your framework: [Next.js](/docs/guides/nextjs/), [Nuxt](/docs/guides/nuxt/), [SvelteKit](/docs/guides/sveltekit/) or [TanStack Start](/docs/guides/tanstack-start/). They need Baseveo v0.13.0 or later. The [reference of the sessions](/docs/reference/auth/server-rendered-sessions/) has the details. An application that runs only in the browser uses the [JavaScript SDK](/docs/reference/js-sdk/) alone: see [React](/docs/guides/react/), [Vue](/docs/guides/vue/), [Angular](/docs/guides/angular/), [Astro](/docs/guides/astro/), [SolidJS](/docs/guides/solidjs/) or [JavaScript](/docs/guides/javascript/).

## How sessions work

The browser holds one `HttpOnly` cookie, which no script can read. It is a random value, without data. Neither the page nor your server gets an access token or a refresh token.

1. Your server sends the cookie's value to Baseveo with each call, together with the key of your application.
2. The gateway asks Auth whether the session is valid, every time and without a cache.
3. Postgres runs the query with the rights of that user: [row level security](/docs/guides/getting-started/create-a-table/) decides which rows come back.

Your servers keep nothing between requests. Any number of instances can answer the same visitor, without sticky routing and without Redis, and deploying a new version signs nobody out.

| | Server rendering, `@baseveo/ssr` | In the browser, `@baseveo/baseveo-js` |
| --- | --- | --- |
| Kept by the browser | an `HttpOnly` cookie | an access token and a refresh token |
| After a sign-out or a new password | refused at the next request | the access token works until it expires, 15 minutes by default |
| Ends | after 7 days without a request, 30 days in any case | when the refresh token expires |

## Set up the server

```ts
import { createBaseveoServer } from '@baseveo/ssr';

const server = createBaseveoServer({
  url: 'https://api.example.com',
  apiKey: process.env.BASEVEO_ANON_KEY!,
  applicationKey: process.env.BASEVEO_APPLICATION_KEY!,
  trustedOrigins: ['https://app.example.com'],
});
```

- **`applicationKey`** tells Baseveo which application calls. It belongs on your server only. Give each application its own: a session opened by one is refused to the others.
- **`trustedOrigins`** lists the addresses of your application. A change is accepted only from a page of this list, so another site cannot act for your visitors.
- **`apiKey`** is the `anon` key. Never use the `service_role` key here: it ignores the rights of the user.
- **`internalUrl`**, optional, is where your server reaches the gateway on a private network.

Create `server` once, and a client **for each request** with `server.client(…)`. A client kept in a shared variable would give one visitor the rows of another.

### On your machine

With origins in `http://localhost`, the cookie is called `baseveo-session` and works without TLS. With `https` origins, it is `__Host-baseveo-session`, which browsers send only over TLS to your exact domain. The package refuses a list that mixes both.

## Rules to follow

**Change nothing in a GET.** A link on another site can trigger it. Sign-in, sign-out and writes need a `POST`, which the package checks against `trustedOrigins`.

**Send the cookie before the page.** Once the response has started, it cannot take cookies. Sign in and out in an action or a route, then redirect. Rendering a page never needs to write the cookie.

**Keep caches away.** A page made for a user must have `Cache-Control: private, no-store`, in your framework, your proxy and your CDN. `privateHeaders` holds it.

**Send the page only what it shows.** What the server gives to a component is often written in the HTML.

**Check where you redirect.** Anyone can write a `next` parameter. `applicationPath(next)` returns it only when it is a path of your application, else `/`.

**Tell an outage from a sign-out.** When the session cannot be checked, answer 503 and keep the cookie. Never show the page of a visitor: only `invalid_session` means that the session is over.

## Email links and OAuth

### Email links

Set `SITE_URL` to the page that receives the links: it gets `type` and `token` in its address. That page shows a button, and only the `POST` of that button uses the token. Mail scanners open links, and would use it up.

```ts
const { data, error } = await baseveo.auth.verifyOtp({ type, token });
```

It signs the visitor in, on the browser that pressed the button. After a `recovery` link, ask for the new password and call `baseveo.auth.updateUser({ password })`: every other session of that user ends.

### OAuth

```ts
// In a POST: redirect the browser to data.url
const { data, error } = await baseveo.auth.signInWithOAuth({
  provider: 'github',
  redirectTo: 'https://app.example.com/auth/callback',
  returnTo: '/account',
});
```

```ts
// In GET /auth/callback: redirect to data.returnTo
const { data, error } = await baseveo.auth.finishOAuth(new URL(request.url).searchParams);
```

`redirectTo` must have the origin of `SITE_URL` or of `ADDITIONAL_REDIRECT_URLS`. The sign-in must finish in the browser that started it, within 10 minutes.

## Second factor

```ts
const { data: level } = await baseveo.auth.mfa.getAuthenticatorAssuranceLevel();
if (level && level.currentLevel !== level.nextLevel) {
  // Show a form for the code. In its POST:
  await baseveo.auth.mfa.challengeAndVerify({ factorId, code });
}
```

A right code replaces the cookie. Protect the rows as well, with a [policy](/docs/reference/auth/metadata-in-policies/) that requires `aal2`: a hidden page does not protect the data behind it.

## Realtime

The page connects to Realtime by itself, with a token that only Realtime accepts and that lasts 5 minutes at most. Add a `POST` route on your server that returns it:

```ts
return baseveo.realtimeTokenResponse();
```

Then name that route in the page:

```ts
import { createClient } from '@baseveo/baseveo-js';

const page = createClient({ url, apiKey: anonKey, realtimeTokenUrl: '/realtime-token' });
page.realtime.subscribe({ table: 'todos' }, { onChange: (change) => console.log(change) });
```

The SDK renews the token. Realtime closes the connection within 5 seconds after the session ends. Allow your application's address in `CORS_ALLOWED_ORIGINS`.

## Go live

Create the application's key on the server that runs Baseveo, and restart the gateway:

```bash
key=$(openssl rand -hex 32)
sed -i "s|^SSR_APPLICATION_KEYS=.*|SSR_APPLICATION_KEYS=web:$key|" compose/.env
docker compose -f compose/docker-compose.yml up -d gateway
echo "$key"
```

With the production files, use the same `docker compose` options as for [your install](/docs/self-hosting/production/start/).

- Serve your application and the gateway over TLS.
- Keep the key in your host's secrets. To replace it, list the name twice, `web:<old key>,web:<new key>`, deploy the new key, then remove the old one. Nobody is signed out.
- Pass `clientIp` to `server.client`, from the header that your own proxy sets, so that rate limits apply to each visitor. Never read it from a header that visitors can write.
- Run two instances, sign in on one and reload on the other.
- Sign in as two users in two browsers, and compare the pages.
- Sign out, then open the page again with the old cookie: it must show the sign-in form.
- Search the HTML of a signed-in page for `bvs_`, which starts every session value, and for your keys. It must find nothing.

`SSR_SESSION_INACTIVITY` (7 days) and `SSR_SESSION_LIFETIME` (30 days) say how long a session lasts. Auth deletes the ended ones by itself. [All the settings](/docs/self-hosting/docker-compose/server-rendered-applications/).

## When something fails

| Code | Cause | What to do |
| --- | --- | --- |
| `invalid_session` | the session is over: sign-out, new password, expiry, or another application's cookie | show the sign-in form |
| `session_check_unavailable`, `network_error`, `timeout` | the gateway, Auth or Postgres does not answer | answer 503; look at the gateway's log |
| `invalid_application` | the gateway does not know the application key | compare it with `SSR_APPLICATION_KEYS`, and restart the gateway |
| `untrusted_origin` | the address of the page is not in `trustedOrigins` | compare scheme, host and port |
| `action_required`, `read_only_cookies` | a sign-in or sign-out while rendering a page | move it to an action or a route |
| `sessions_not_supported` | Baseveo is older than v0.13.0 | [upgrade](/docs/self-hosting/upgrading/) |
| visitors signed out at each page | the response that sets the cookie is lost, or the site is not in `https` | look for `Set-Cookie` in the response of the sign-in |

The package never sends a request twice. When the answer to a write is lost, read the rows before you send it again. When the answer to a sign-in is lost, the visitor signs in again.

Each answer of the gateway has an `X-Request-Id`, which finds the same request in the logs of the services. The logs never hold the session or the keys.
