---
title: "Production from source"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`compose/docker-compose.production.yml` goes on top of `docker-compose.yml` for a server: Caddy obtains TLS certificates for `BASEVEO_DOMAIN` and `STUDIO_DOMAIN`, two different host names, and is the only service published externally, on ports 80 and 443; on `BASEVEO_DOMAIN` it sends the public API's routes to the gateway (not `/meta/v1`, which runs any SQL with the `service_role` key: Studio reaches it inside the Docker network; to expose it, add `/meta/v1 /meta/v1/*` to the `@api` matcher of `compose/caddy/Caddyfile`) and answers 404 to anything else; on `STUDIO_DOMAIN` it serves Studio, after asking for `DASHBOARD_USERNAME` and its password, generated with `openssl rand -base64 24`, whose hash (`caddy hash-password`) goes in `DASHBOARD_PASSWORD_HASH`, between single quotes; Caddy refuses to start without them (without Studio, in the smaller [profiles](/docs/self-hosting/docker-compose/profiles/), they are not used and there is no `STUDIO_DOMAIN`); `DASHBOARD_ALLOWED_IPS`, optional, lists the addresses or ranges that may reach Studio, space separated: Caddy answers 403 to any other address before asking for the password, leaves the API's routes alone, and checks the address of the TCP peer, so behind another proxy or a CDN the list names that proxy; empty, Studio is reachable from anywhere; the gateway trusts its `X-Forwarded-For` (`TRUSTED_PROXIES`), so the rate limit still counts each client on its own; every service restarts with the server. After a change of your own in `compose/caddy/`, start Caddy again: `docker compose up -d --no-build --force-recreate caddy`.

```bash
docker compose -f compose/docker-compose.yml -f compose/docker-compose.production.yml up --build -d
```

Set `SMTP_HOST` and `SITE_URL` in production: without them no email goes out, and sign-up tells whether an address already has an account. The whole procedure, from the server to the checklist before going live, is in the [production guide](/docs/self-hosting/production/).
