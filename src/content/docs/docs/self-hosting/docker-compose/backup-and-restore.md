---
title: "Backup and restore"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`compose/backup.sh` writes the database (`pg_dump`) and the storage files into one folder, `backups/<date>` by default, stopping only the storage service meanwhile so that both match. `compose/restore.sh <folder>` puts them back into a stopped stack whose volumes do not exist yet, with the `compose/.env` of the backed-up stack and every MFA key in use when it was taken, then runs the users script again: a backup taken before an upgrade comes back with the current owners and guard. Schedule, off-site copies and the restore test are in the [backup guide](/docs/self-hosting/backup/).

Use Linux with Bash, jq, flock, cmp and sha256sum. Run both scripts from the same directory with the same Docker context, exported `COMPOSE_FILE` and active profiles as the stack. Without that export they use `compose/docker-compose.yml`. Compose resolves the project (including `COMPOSE_PROJECT_NAME` in `compose/.env` or the shell) and any volume name overrides. Keep the configuration fixed and run one operation at a time.

Postgres must be running. For local Storage, both services must have containers with distinct Compose-managed local volumes at `/var/lib/postgresql` and `/data`. Missing volumes, bind mounts, remote drivers and mismatched mounts stop the operation before Storage is stopped. These scripts cannot back up S3 or R2: any Storage setting other than `STORAGE_PATH` that starts with `STORAGE_`, `S3_`, `AWS_` or `R2_` stops them. If a Compose profile explicitly disables Storage, no Storage container or `storage.objects` table may remain. The database-only backup then contains a checksummed `storage.disabled` marker instead of `storage.tar`. Restore with the same Storage mode.

The scripts take an exclusive lock on the Compose directory. A stopped Storage stays stopped. For running Storage, backup requires a clean shutdown, attempts a restart even on failure and retries an anonymous bucket read for up to 30 seconds after starting. Only a successful backup publishes `SHA256SUMS`. After any failure, interruption or host crash, run `docker compose ps -a`, inspect `docker compose logs storage` privately and, if previously running, use `docker compose start storage` and verify a known file through the gateway. A forced kill or power loss can prevent automatic recovery. Keep the last good backup and retry in a fresh directory.

On a fresh target, run `compose/restore.sh --check <folder>` first. Compare the printed project and both volume names with the intended destination. This recomputes the complete manifest for the selected profile, requires no project containers or existing data volumes and creates nothing. Run the same command without `--check` to restore. If interrupted, preserve any partial volumes for inspection and retry on a fresh target. Never delete the source to make room for a drill.

### Isolated recovery tests

Run `bash compose/check-volumes.sh` and `bash compose/check-backup-errors.sh` offline. On a disposable local Docker engine, `bash compose/check-restore.sh` builds Postgres and checks extensions, project isolation, profile changes, refusal of a running container without a working Storage API and the guard after restoring a backup taken before `baseveo_platform`. `bash compose/check-roles.sh` checks the users, the owners of the internal objects and the guard on a fresh volume and on an upgraded one. These CI jobs need no private service sources.

For live qualification, use the matching Gateway, Auth and Storage checkouts alongside Infra. Use Linux with Go, Python 3, OpenSSL and an already built Baseveo Postgres image. With a local Docker daemon and a clean environment, run:

```bash
env -i HOME="$HOME" PATH="$PATH" bash compose/check-live.sh baseveo-postgres:latest
```

This compiles vendored sources offline, generates disposable keys, binds only the gateway to a random loopback port and uses separate source, control and restore projects. It exercises active uploads, interrupted dumps and copies, restart failures, policies, sign-in and TOTP. Record the source revisions, image digest and results for each release rehearsal. Repeat on the actual candidate and a fresh host before release.

For the upgrade from the previous release, the Rest, Realtime and CLI checkouts must also be present and hold its tag:

```bash
env -i HOME="$HOME" PATH="$PATH" bash compose/check-upgrade.sh baseveo-postgres:latest v0.11.1
```

This runs the previous release with its own services and CLI, applies a project migration with policies on `storage.objects` and `realtime.messages`, backs it up, then upgrades it in place as described above. It checks the owners and the guard, the files, rows, account and second factor, that the previous CLI changes no internal object (up to v0.10, it is refused), that the current CLI refuses a superuser and `baseveo_platform` and applies as `baseveo_api` without changing internal objects, and restores both backups on fresh installs.
