---
title: "Certificates"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

Caddy renews the certificates by itself, well before they expire. Turn on the uptime checker's certificate expiry alert, most have one, for both `BASEVEO_DOMAIN` and `STUDIO_DOMAIN`: it catches a renewal that failed, for example after a DNS change. `docker compose logs caddy` says why.
