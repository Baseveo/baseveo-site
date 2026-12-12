---
title: Backup and restore
description: Back up the database and the uploaded files of a self-hosted Baseveo together, and restore them.
sidebar:
  order: 2
---

A Baseveo install keeps its data in two places that only make sense together: the Postgres database, which includes the metadata of every file in `storage.objects`, and the contents of the files, which the storage service writes to its own volume (`STORAGE_PATH`). A backup takes both at the same moment. A third piece is not data but is needed to use it: `compose/.env`.

| What | Where | Backed up by |
| --- | --- | --- |
| Database: every schema (`public` and those of the services, with their migration history), rows, policies, privileges and the realtime publication | `baseveo_postgres-data` volume | `compose/backup.sh` |
| Uploaded files | `baseveo_storage-data` volume | `compose/backup.sh` |
| Keys and passwords | `compose/.env` | you, once and after each change: see [Production install](/docs/self-hosting/production/#secrets) |

`compose/.env` is not in the backup folder on purpose: keep it apart, in a password manager or another vault. Without it, a restored install needs a new `JWT_SIGNING_KEY`, which makes every access token already issued invalid, and loses every enrolled second factor for good (new `MFA_ENCRYPTION_KEY`).

## Back up

From the tagged Infra checkout with the stack running, repeat the [release exports](/docs/self-hosting/production/#get-the-release) for this shell. Scheduled jobs also need these values.

```bash
compose/backup.sh
```

The script writes `backups/<UTC date and time>/` (or the folder given as its argument), readable by its owner only:

- `database.dump`: `pg_dump` of the `baseveo` database, custom format, taken by the superuser;
- `storage.tar`: the contents of the storage volume;
- `SHA256SUMS`: their checksums.

While it runs, the storage service is stopped, so that no file is added or deleted between the database dump and the copy of the files: the `/storage/v1` routes answer an error for that time, a few seconds for a small install, longer with many files. Everything else keeps working. The dump itself is consistent: Postgres takes it from a snapshot, while the other services keep writing.

The backup holds your users' data, password hashes and sessions included: protect it as well as the database itself.

### Every day, and off the server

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
- Caddy's certificates (`baseveo_caddy-data`): Caddy requests new ones on a new server.

## Restore

`compose/restore.sh` loads a backup into a stack that is stopped and has no volumes yet: a new server, or the same one after its volumes were removed. It never deletes anything itself.

1. **Prepare a fresh host** with the matching Infra tag and saved `compose/.env`. Follow [Production install](/docs/self-hosting/production/) through the environment exports. Keep the original host and volumes intact. Use an isolated test domain and test mail delivery during drills.
2. **Prepare the images** without starting the application. Check the directory and project name before proceeding. The target must have no existing project volumes.
   ```bash
   docker compose config --quiet
   docker compose pull gateway auth rest realtime storage meta studio caddy
   docker compose build postgres
   ```
3. **Restore:**
   ```bash
   compose/restore.sh backups/20261210T030000Z
   ```
   The script checks the checksums, starts Postgres on a new volume, which creates the database users from `compose/.env`, loads the dump in one transaction, then extracts the files into a new storage volume. If any step fails, it stops there.
4. **Start the stack** as usual, `docker compose up -d`, and check it: `docker compose ps`, a sign-in, a table read through `/rest/v1`, a file download through `/storage/v1`.

The services find their migrations already applied, and apply only those of a newer release if you restored into one. A backup can be restored into the same release or a later one, never an earlier one.

## Test your restores

A backup you never restored is a hope. Rehearse the full procedure above on an isolated host after installation and regularly thereafter. Compare file hashes, sign in with a test account, exercise MFA and verify the same policies and rows. Record the recovery time and the age of the restored data. Keep test data isolated until the drill is complete.
