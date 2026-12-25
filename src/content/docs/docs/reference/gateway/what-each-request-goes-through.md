---
title: "What each request goes through"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

0. **Request ID**: the gateway gives each request a random ID (26 base32 characters), returned to the client in `X-Request-Id` on every response, gateway errors included, and passed to the service in the same header. A value sent by the client is replaced, and a service's value is removed from its response. CORS exposes it to browsers. It is the ID to give to find an `internal_error` in the logs.
1. **CORS**: preflights are handled directly, without a key.
2. **Routing**: the path is normalized (`.` and `..`), then matched to a prefix; otherwise 404 `not_found`. A service that the profile leaves out gets 404 `service_disabled`.
3. **Rate limiting** per IP address (token bucket); beyond it, 429 `rate_limited` with `Retry-After`. The server of an application is recognized here, see [Server-rendered applications](../server-rendered-applications/).
4. **API key** in the `apikey` header (except on keyless routes, see Routes, where no token is verified or forwarded): `anon` key (public clients) or `service_role` (trusted servers); otherwise 401 `invalid_api_key`. The `service_role` key is refused in a `?apikey=` parameter on every route, even next to a header, with 401 `invalid_api_key` and reason `key_not_allowed_in_query`, and the request is not forwarded: proxy and CDN access logs record URLs, and this key bypasses row-level security. Server code sets the header on the WebSocket handshake instead.
5. **User token**: an `Authorization: Bearer` that differs from the API key is verified as a baseveo-auth access token: hybrid ML-DSA-65 + Ed25519 signature, with one of the keys in `JWT_PUBLIC_KEYS`; if invalid, 401 `invalid_token`. The gateway only has public keys: it cannot forge a token. The value of a server-rendered application is a session credential instead, checked by auth.
6. **Required role**: a restricted route (`/meta/v1`) refuses any role other than `service_role`, 403 `forbidden`.
7. **Forwarding** to the service with `X-Baseveo-Role` (`anon`, `service_role` or `authenticated`) and, for a signed-in user, `X-Baseveo-User-Id`, plus `X-Baseveo-User-Metadata` and `X-Baseveo-App-Metadata` (the token's `user_metadata` and `app_metadata` objects, as compact JSON), and `X-Baseveo-Claims` (all of the token's claims, as compact JSON). `X-Baseveo-*` headers sent by the client are removed, as are `apikey`, `Cookie`, `Baseveo-*` headers and session credentials. A request of an application also carries its name in `X-Baseveo-Application`. Each request also carries the service's secret in `X-Baseveo-Gateway-Secret`: the service refuses any request without it (`baseveo-go/gatewayauth`). Service unreachable: 503 `service_unavailable`. Service that has the whole request and does not start its answer within `UPSTREAM_TIMEOUT`: 504 `gateway_timeout`, and its connection is closed.

Connections: the request headers must arrive within 5 seconds, the body within `BODY_READ_TIMEOUT` (`STORAGE_BODY_READ_TIMEOUT` for storage), and an idle keep-alive connection is closed after 2 minutes.
