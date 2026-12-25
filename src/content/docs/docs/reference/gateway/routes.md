---
title: "Routes"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

| Public prefix | Service | Notes |
| --- | --- | --- |
| `/auth/v1` | [auth](/docs/reference/auth/) | `/auth/v1/token`, `signup`, `verify`, `otp`, `recover`, `resend`, `factors/{id}/challenge`, `factors/{id}/verify` and `recovery-codes/verify` have a strict rate limit; `GET /auth/v1/authorize`, `GET /auth/v1/callback` and `POST /auth/v1/callback` (OAuth redirects; Apple posts a form) as well as `GET /auth/v1/.well-known/jwks.json` (token public keys) need no API key and run as `anon` |
| `/rest/v1` | [rest](/docs/reference/rest/) | |
| `/realtime/v1` | [realtime](/docs/reference/realtime/) | also accepts the `anon` key as a `?apikey=` parameter, since browsers cannot set a header on a WebSocket; the `service_role` key goes in the header only (see API key below) |
| `/storage/v1` | [storage](/docs/reference/storage/) | `GET` and `HEAD` under `/storage/v1/public/` and `/storage/v1/sign/`, and `PUT` under `/storage/v1/upload/sign/`, go through without a key, as `anon`: links and `<img>` cannot send headers, and a signed URL carries its own permission |
| `/meta/v1` | [meta](/docs/reference/meta/) | `service_role` key only, without a user token: 403 otherwise |
| `/functions/v1` | functions | off unless `FUNCTIONS_SERVICE_SECRET` is set, see [Edge functions](../edge-functions/) |

Nothing under `/auth/v1/internal/` exists for clients, whatever their key: 404 `not_found`. Auth keeps these routes for the gateway.

The prefix is removed before forwarding: `/auth/v1/token` reaches auth as `/token`. `GET /healthz` answers without a key, with the gateway's own status and version: `{"service":"gateway","status":"ok","version":"v1.2.3"}`. Each service's probe is reachable through its prefix with an API key, for example `GET /auth/v1/healthz` or `GET /storage/v1/healthz` (`/meta/v1/healthz` with the `service_role` key), and answers the same shape with the service's name and version. A published image reports its release tag; an image built locally reports `dev`.

`GET /readyz` answers without a key too: 200 as soon as the gateway can route requests. It does not depend on the services, since the other routes keep working when one is down. Each service says whether it can serve requests through its prefix, with the same keys as its probe: `GET /rest/v1/readyz` answers 200, or 503 with the state of what the service needs. A service that the profile leaves out answers 404 `service_disabled` there. In the image, `/gateway healthcheck` asks for the gateway's own and exits with 1 when it is not ready.
