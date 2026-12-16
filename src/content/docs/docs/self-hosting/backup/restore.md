---
title: "Restore"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
---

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
