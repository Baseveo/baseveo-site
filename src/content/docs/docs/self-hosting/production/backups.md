---
title: "Backups"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

A backup that silently stopped running is found the day you need it. Most uptime checkers also offer heartbeat checks: they give you a URL to call, and alert you when it has not been called for a given time. Call it at the end of the [scheduled backup](/docs/self-hosting/backup/#every-day-and-off-the-server), only when the backup succeeded, and set the check to expect a call every 24 hours, with an hour or two of grace:

```bash
compose/backup.sh >>backups/backup.log 2>&1 && curl -fsS -m 10 --retry 3 https://heartbeat.example.com/your-check-id
```

If a script then copies the backup off the server, call the heartbeat after that copy instead, so that the alert also covers it.
