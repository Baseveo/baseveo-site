---
title: "Domain and HTTPS"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
BASEVEO_DOMAIN=api.example.com
STUDIO_DOMAIN=studio.example.com
ACME_EMAIL=admin@example.com
```

Caddy obtains a certificate for `BASEVEO_DOMAIN` and `STUDIO_DOMAIN` from Let's Encrypt when it starts, and renews them by itself; `ACME_EMAIL` receives the certificate authority's notices. Both DNS records must already point to the server, otherwise the certificate request fails, and the certificate authority limits how often you can retry.

On `BASEVEO_DOMAIN`, Caddy sends the public API's routes (`/auth/v1`, `/rest/v1`, `/realtime/v1`, `/storage/v1`, `/healthz`) to the gateway and answers 404 to anything else. `STUDIO_DOMAIN` serves the dashboard: `https://studio.example.com` opens Studio. Two host names keep Studio's pages, and the server that calls the API with the `service_role` key on their behalf, in another origin than the API's, so that the browser keeps them apart.

`/meta/v1`, the API that runs any SQL with the `service_role` key, is not public: Studio reaches it through the gateway inside the Docker network. If a tool of yours needs it from outside, add `/meta/v1 /meta/v1/*` to the `@api` matcher in `compose/caddy/Caddyfile`, and keep the `service_role` key on that tool's server.

### Client addresses and the rate limit

The gateway limits requests per client address: `RATE_LIMIT_PER_MINUTE` (600) in general and `AUTH_RATE_LIMIT_PER_MINUTE` (30) on sign-in and sign-up. Behind a proxy, every request comes from the proxy's address, so all clients would share one limit. The production file therefore sets the gateway's `TRUSTED_PROXIES` to `EDGE_SUBNET`, a small network that only Caddy and the gateway share: the gateway reads the client address from the `X-Forwarded-For` header that Caddy sets, and ignores that header from any other peer.

`EDGE_SUBNET` defaults to `172.31.255.0/28`. Change it only if that range is already used on the server (`ip route` lists the ones in use).

If you already run another reverse proxy on the server instead of Caddy, leave out the production file's Caddy service, keep the gateway unpublished or published on `127.0.0.1` only, and set `TRUSTED_PROXIES` to the address your proxy connects from. Make sure the proxy replaces `X-Forwarded-For` rather than passing on the one the client sent, or appends the client address to it: the gateway reads the header from the right.

Give that proxy, and any load balancer in front of the gateway, room for 16 KB request headers: an access token fits in 8 KB today, and the extra room keeps a later change of keys or algorithms from depending on the last few hundred bytes. For nginx, whose default is 8 KB per header line:

```nginx
large_client_header_buffers 4 16k;
```

Caddy accepts much larger headers by default.
