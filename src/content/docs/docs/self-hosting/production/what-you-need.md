---
title: "What you need"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

- A Linux server with Docker Engine and the Compose plugin, version 2.24.4 or later (`docker compose version`). Size its disk for the database, the uploaded files and a few local backups.
- Two domain names, one for the API and one for Studio, for example `api.example.com` and `studio.example.com`, each with an `A` record (and `AAAA` for IPv6) pointing to the server.
- Ports 80 and 443 open to the internet, TCP, plus 443 UDP for HTTP/3. Port 80 is needed for the certificate and redirects to HTTPS. Nothing else needs to be reachable, except SSH for you.
- An SMTP account to send email: your provider's, or a transactional email service.

Docker opens the ports it publishes in the firewall by itself, bypassing tools such as `ufw`. The production files only publish Caddy's ports 80 and 443: do not add `ports` to any other service.
