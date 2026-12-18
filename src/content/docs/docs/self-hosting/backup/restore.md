---
title: "Restore"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
---

`compose/restore.sh` loads a backup into a stack that is stopped and has no volumes yet: a new server, or the same one after its volumes were removed. It never deletes anything itself.

1. **Prepare a fresh host** with the matching Infra tag and saved `compose/.env`, including every MFA key in use when the backup was taken: auth refuses to start without one, and names it. Follow [Production install](/docs/self-hosting/production/) through the environment exports. Keep the original host and volumes intact. Use an isolated test domain and test mail delivery during drills.
2. **Prepare the images** without starting the application. Check the Docker context and directory. The target must have no project containers or existing data volumes. Run the read-only check and compare the project and both volume names with your intended destination. An exported `COMPOSE_PROJECT_NAME` overrides the value in `compose/.env`, and an explicit volume name can be independent of the project. Avoid printing the full Compose configuration because it contains secrets.
   ```bash
   compose/restore.sh --check backups/20261210T030000Z
   docker compose pull gateway auth rest realtime storage meta studio caddy
   docker compose build postgres
   ```
3. **Restore:**
   ```bash
   compose/restore.sh backups/20261210T030000Z
   ```
   The script recomputes the complete checksum manifest for the selected profile, starts Postgres on a new volume, which creates the database users from `compose/.env`, loads the dump in one transaction, then extracts the files into a new storage volume when enabled. Use only a trusted backup. Checksums detect corruption but do not authenticate the sender. Keep the configuration unchanged and prevent concurrent operations. After a failure or interruption, preserve partial volumes for inspection and retry on a fresh target.
4. **Start the stack** as usual, `docker compose up -d`, and check it: `docker compose ps`, a sign-in, a table read through `/rest/v1`, a file download through `/storage/v1`.

The services find their migrations already applied, and apply only those of a newer release if you restored into one. A backup can be restored into the same release or a later one, never an earlier one.
