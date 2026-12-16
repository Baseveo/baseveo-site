---
title: "What to do with each alert"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

Try each alert once before going live: stop the service it watches, for example `docker compose stop rest`, wait for the alert, start it again, and check that the alert clears.

| Alert | First look | Recovered when |
| --- | --- | --- |
| `/healthz` of the gateway | `docker compose ps`, `docker compose logs --since 1h gateway caddy`, the DNS records and the server itself | the probe answers 200 again |
| A service's probe | `docker compose ps`, `docker compose logs --since 1h <service>` | the probe answers 200 again |
| The read through the API, probes fine | `docker compose ps postgres`, `docker compose logs --since 1h postgres rest`, the disk | the check finds `"id":1` again |
| Disk | `df -h`, `docker system df -v`, `du -sh backups`; remove backups already copied off the server, or unused images with `docker image prune -a` | usage is back below the threshold |
| Backup heartbeat | `tail -n 50 backups/backup.log`, then run the backup by hand | the next backup succeeds and calls the heartbeat |
| Certificate expiry | `docker compose logs caddy`, the DNS records, ports 80 and 443 | the checker sees a certificate with a new expiry date |
