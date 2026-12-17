---
title: "Every day, and off the server"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
---

A backup that stays on the server is lost with it. Schedule the script, and copy the folder elsewhere: another server, or an object storage bucket of another provider or region, encrypted. Tools such as [restic](https://restic.net) or [Borg](https://www.borgbackup.org) encrypt, deduplicate and prune old copies. For example, with cron, every night at 3:00 with retention managed separately:

```bash
# crontab -e of the account that runs Baseveo
0 3 * * * cd /srv/baseveo/baseveo-infra && export COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml && BASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) && export BASEVEO_VERSION && mkdir -p backups && compose/backup.sh >>backups/backup.log 2>&1
```

then copy `backups/` off the server with your tool of choice, after the backup.

### Losing at most the last day

`pg_dump` takes a picture of the database: whatever was written after the last backup is lost when you restore it. If losing a day is too much, back up more often, or set up continuous archiving of the Postgres write-ahead log with a tool such as [pgBackRest](https://pgbackrest.org) or [WAL-G](https://github.com/wal-g/wal-g), which restores to any point in time. That requires changing the Postgres configuration of the Compose file, and is not covered here; keep backing up the storage files as above.

### What the backup does not contain

- Postgres roles you created yourself, and settings made with `ALTER DATABASE` or `ALTER ROLE`: `pg_dump` saves one database, not the server. The roles Baseveo uses are recreated from `compose/.env` on restore. If you created roles, save them with `pg_dumpall --roles-only` and recreate them before restoring.
- Caddy's certificates (the `caddy-data` volume): Caddy requests new ones on a new server.
