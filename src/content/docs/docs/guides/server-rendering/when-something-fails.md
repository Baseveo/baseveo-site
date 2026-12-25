---
title: "When something fails"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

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
