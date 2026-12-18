---
title: "Backup and restore"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
description: "Protect the database and uploaded files, then rehearse recovery on an isolated host."
guideSteps: [{"title":"Back up","slug":"back-up","anchors":[]},{"title":"Every day, and off the server","slug":"every-day-and-off-the-server","anchors":["losing-at-most-the-last-day","what-the-backup-does-not-contain"]},{"title":"Restore","slug":"restore","anchors":[]},{"title":"Test your restores","slug":"test-your-restores","anchors":[]}]
---

A Baseveo install keeps its data in two places that only make sense together: the Postgres database, which includes the metadata of every file in `storage.objects`, and the contents of the files, which the storage service writes to its own volume (`STORAGE_PATH`). A backup takes both at the same moment. A third piece is not data but is needed to use it: `compose/.env`.

| What | Where | Backed up by |
| --- | --- | --- |
| Database: every schema (`public` and those of the services, with their migration history), rows, policies, privileges and the realtime publication | Compose volume mounted at `/var/lib/postgresql` | `compose/backup.sh` |
| Uploaded files | Compose volume mounted at `/data` | `compose/backup.sh` |
| Keys and passwords | `compose/.env` | you, once and after each change: see [Production install](/docs/self-hosting/production/#secrets) |

`compose/.env` is not in the backup folder on purpose: keep it apart, in a password manager or another vault. Without it, a restored install needs a new `JWT_SIGNING_KEY`, which makes every access token already issued invalid, and loses every enrolled second factor for good (new `MFA_ENCRYPTION_KEY`). After a [rotation of the MFA key](/docs/self-hosting/production/secrets/#rotate-the-mfa-key), keep the old key next to the backups taken before it: restoring one of them needs it back.
