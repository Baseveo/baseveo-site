---
title: "Before going live"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

- [ ] `https://api.example.com` and `https://studio.example.com` answer with a valid certificate, and `http://` redirects to them.
- [ ] `https://api.example.com/meta/v1/schemas` answers 404, unless you chose to expose it.
- [ ] Only ports 22, 80 and 443 are reachable from outside: `docker compose ps` shows published ports on `caddy` only.
- [ ] Every required value of `compose/.env` is set and none contains `change-me`; the file is readable by its owner only (`chmod 600`), and a copy is kept outside the server.
- [ ] `SERVICE_ROLE_KEY` appears in no client application, only `ANON_KEY` does.
- [ ] Opening `https://studio.example.com` asks for the dashboard account, or answers 403 outside `DASHBOARD_ALLOWED_IPS`; its password was generated with `openssl rand -base64 24` and is kept in a password manager.
- [ ] SMTP works: sign up with a real address and receive the confirmation email.
- [ ] `CORS_ALLOWED_ORIGINS` lists your application's origins and not `*`.
- [ ] Each table your applications use has RLS enabled, with policies.
- [ ] Backups run every day, a copy leaves the server, and you have restored one once: see [Backup and restore](/docs/self-hosting/backup/).
- [ ] An uptime checker outside the server watches the [health probes](/docs/self-hosting/production/health-probes/) and the [read through the API](/docs/self-hosting/production/a-read-through-the-api/), with certificate expiry alerts, and a heartbeat check alerts on a missed backup.
- [ ] An alert fires when the disk is 80 % full.
- [ ] You triggered each alert once and saw it clear: see [What to do with each alert](/docs/self-hosting/production/what-to-do-with-each-alert/).
- [ ] You follow the [releases](https://github.com/Baseveo/baseveo-cli/releases) to apply security fixes: see [Upgrading](/docs/self-hosting/upgrading/).
