---
title: "Disk"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

The disk fills slowly, then every service fails at once. What grows:

- the Postgres volume, `baseveo_postgres-data`, with your data and its indexes;
- the storage volume, `baseveo_storage-data`, with the uploaded files;
- the local backups, `backups/` in the Infra checkout, one folder per backup, until you remove old ones;
- the images of earlier releases, kept after each upgrade until you remove them;
- the containers' logs, bounded: each container keeps at most five files of 20 MB.

See where the space goes with:

```bash
df -h /var/lib/docker
docker system df -v
du -sh backups
```

Set an alert when the disk is 80 % full, on your provider's monitoring if it has one, or with a heartbeat check that a scheduled job calls only while usage is below the threshold:

```bash
# crontab -e, every 15 minutes
*/15 * * * * [ "$(df --output=pcent /var/lib/docker | tail -1 | tr -dc 0-9)" -lt 80 ] && curl -fsS -m 10 https://heartbeat.example.com/your-disk-check-id
```
