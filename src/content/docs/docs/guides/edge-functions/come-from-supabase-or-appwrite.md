---
title: "Come from Supabase or Appwrite"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

From **Supabase**, `Deno.serve(handler)` works as it is. Change these:

| Supabase | Baseveo |
| --- | --- |
| `supabase/functions/<name>/index.ts` | `baseveo/functions/<name>/index.ts` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | `BASEVEO_URL`, `BASEVEO_ANON_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | not given: add it as a secret of the functions that need it |
| `SUPABASE_DB_URL` | not given: use the API, or a SQL function through `rpc` |
| `verify_jwt = true` | `"access": "user"`, the default. An `anon` key alone is refused; `"key"` accepts it |
| `verify_jwt = false` | `"access": "public"` |
| secrets of the project | secrets of each function |
| CORS headers and `OPTIONS` in each function | remove them: the gateway answers |
| `EdgeRuntime.waitUntil(promise)` | `context.waitUntil(promise)` |
| `pg_cron` with `pg_net` | `schedules` in `function.json` |
| database webhooks | `baseveo_functions.call_on_change` |

From **Appwrite**, the handler changes: `req` is a standard `Request`, and you return a `Response`.

| Appwrite | Baseveo |
| --- | --- |
| `req.bodyJson`, `req.path` | `await request.json()`, `new URL(request.url).pathname` |
| `res.json(value)`, `res.empty()` | `Response.json(value)`, `new Response(null, { status: 204 })` |
| `log`, `error` | `console.log`, `console.error` |
| header `x-appwrite-user-id` | `context.user?.id` |
| `createExecution(…, async: true)` | `baseveo.functions.enqueue(name)` |
| schedule in the console | `schedules` in `function.json` |
| events | triggers in Postgres |

Functions run on your server, in TypeScript or JavaScript only.
