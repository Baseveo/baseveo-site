---
title: "Backup and restore"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`compose/backup.sh` writes the database (`pg_dump`) and the storage files into one folder, `backups/<date>` by default, stopping only the storage service meanwhile so that both match. `compose/restore.sh <folder>` puts them back into a stopped stack whose volumes do not exist yet, with the `compose/.env` of the backed-up stack. Schedule, off-site copies and the restore test are in the [backup guide](/docs/self-hosting/backup/).
