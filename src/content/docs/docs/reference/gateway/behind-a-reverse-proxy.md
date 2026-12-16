---
title: "Behind a reverse proxy"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

The rate limit counts requests per client address. By default that is the TCP peer address and `X-Forwarded-For` is ignored, since any client can send it. Behind a reverse proxy that terminates TLS, the peer is always the proxy, so every client would share one counter: list the proxy in `TRUSTED_PROXIES`.

For a request whose peer is in `TRUSTED_PROXIES`, the gateway reads `X-Forwarded-For` from right to left, skips every trusted address, and counts the request against the first one that is not trusted. Entries to the left of it were written by the client and are never read. Only `X-Forwarded-For` is read, not `Forwarded`: the proxy must append the client address to it, which Caddy, Traefik, nginx (`proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for`) and HAProxy (`option forwardfor`) do.

- List only addresses that only your proxies can use, such as the Compose network's range when the gateway's port is not published elsewhere. A peer in that list can make the gateway count its requests against any address.
- Leave it empty when clients reach the gateway directly.
