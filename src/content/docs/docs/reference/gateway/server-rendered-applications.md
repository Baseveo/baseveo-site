---
title: "Server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

The server of an application, a Next.js one for example, can act for the user of each page with one opaque session, without any token in the browser. [`@baseveo/ssr`](https://github.com/Baseveo/baseveo-js/tree/main/packages/ssr) sends these headers; the guide is [Server rendering](https://baseveo.com/docs/guides/server-rendering/).

| Header | Value |
| --- | --- |
| `apikey` | the `anon` key |
| `Baseveo-Application-Key` | the application's key, one of `SSR_APPLICATION_KEYS` |
| `Authorization` | `Bearer` and the session credential (`bvs_...`); absent for a visitor who is not signed in |
| `Baseveo-Client-IP` | the visitor's IP address, without a port |

- **Setting it up**: give each application a name and a key, `SSR_APPLICATION_KEYS=web:<key>`, with `openssl rand -base64 48`. The key belongs on the application's server only: CORS never lets a browser send it.
- **Replacing a key**: add the new one next to the old one (`web:<old>,web:<new>`), restart the gateway, change the application, then remove the old one. The name must not change: sessions belong to it.
- **The check**: the gateway asks auth about the credential on every request and keeps no answer, so a session that ended is refused at once by every gateway instance. When auth does not answer within 2 seconds, the answer is 503 `session_check_unavailable`. The request is never forwarded as `anon` instead.
- **Where**: `/auth/v1`, `/rest/v1` and `/storage/v1`, with the `anon` key. Realtime takes a token of its own, from `POST /auth/v1/realtime-token`.
- **Rate limits**: a visitor has the same limits as any client, counted by `Baseveo-Client-IP`. Without that header, only the limits of the application apply. Every other client's `Baseveo-Client-IP` is ignored.

The application's server calls the gateway directly or through a reverse proxy, over TLS unless both are on the same private network.
