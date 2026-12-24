---
title: "Backups"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

`compose/backup.sh` works as in [Backup and restore](/docs/self-hosting/backup/). Without the storage service, the backup folder holds an empty marker, `storage.disabled`, in place of the files. Restore it with the same `COMPOSE_PROFILES`; you can add services afterwards.
