---
title: "Back up"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Create the backup","language":"bash","code":"compose/backup.sh"}]
---

From the tagged Infra checkout with the stack running, repeat the [release exports](/docs/self-hosting/production/#get-the-release) for this shell. Scheduled jobs also need these values. Use Linux with Bash, jq, flock, cmp and sha256sum. Keep the same Docker context, working directory, Compose files and profiles throughout. Postgres must be running. For local Storage, keep its container present, even if stopped. Both mounts must be distinct local volumes managed by this Compose project. Remote Storage such as S3 or R2 requires a separate recovery procedure: the scripts stop if Storage has any `STORAGE_`, `S3_`, `AWS_` or `R2_` setting other than `STORAGE_PATH`. A profile that explicitly disables Storage can back up just Postgres if no Storage container or `storage.objects` table remains. In that case the scripts use a checksummed `storage.disabled` marker in place of `storage.tar`. Use the same mode for restore.

The script writes `backups/<UTC date and time>/` (or the folder given as its argument), readable by its owner only:

- `database.dump`: `pg_dump` of the `baseveo` database, custom format, taken by the superuser;
- `storage.tar`: the contents of the storage volume;
- `SHA256SUMS`: their checksums.

If Storage was running, the script stops it temporarily, so that no file is added or deleted between the database dump and the copy of the files: the `/storage/v1` routes answer an error for that time, a few seconds for a small install, longer with many files. Everything else keeps working. The dump itself is consistent: Postgres takes it from a snapshot, while the other services keep writing.

The script leaves a previously stopped Storage alone. Otherwise it restarts Storage and checks that the service can read buckets from Postgres. It publishes `SHA256SUMS` only after success. Copy off-site only complete backups from successful runs.

After an interruption or a failed restart, check `docker compose ps -a` and review `docker compose logs storage` privately. If Storage was running, run `docker compose start storage` and download a known file through the gateway. A host crash or forced kill can prevent automatic restart. Preserve the previous good backup and retry in a new folder. Avoid concurrent operations, including from separate checkouts.

The backup holds your users' data, password hashes and sessions included: protect it as well as the database itself.
