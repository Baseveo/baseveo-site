---
title: "Studio through an SSH tunnel"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

The strictest setup only lets the server itself reach Studio, and you reach it through SSH. On the server, find its own address, the first one printed by:

```bash
hostname -I
```

and allow only that address, for example:

```bash
DASHBOARD_ALLOWED_IPS=203.0.113.10
```

Do not use `127.0.0.1`: Docker hands a connection from the server's loopback to Caddy from the address of its own network, so Caddy never sees `127.0.0.1`. A connection to the server's own address keeps that address.

Then, on your machine, open the tunnel and leave it running:

```bash
ssh -N -L 8443:203.0.113.10:443 you@203.0.113.10
```

Caddy picks the site by name and serves its certificate, so the browser must use `STUDIO_DOMAIN`: add `127.0.0.1 studio.example.com` to `/etc/hosts` on your machine, and open `https://studio.example.com:8443`. Remove the line when you are done.

Every setting of a service is listed in its [reference page](/docs/reference/auth/).
