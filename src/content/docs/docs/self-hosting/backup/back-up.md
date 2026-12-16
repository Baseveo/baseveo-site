---
title: "Back up"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/backup/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Create the backup","language":"bash","code":"compose/backup.sh"}]
---

From the tagged Infra checkout with the stack running, repeat the [release exports](/docs/self-hosting/production/#get-the-release) for this shell. Scheduled jobs also need these values.

The script writes `backups/<UTC date and time>/` (or the folder given as its argument), readable by its owner only:

- `database.dump`: `pg_dump` of the `baseveo` database, custom format, taken by the superuser;
- `storage.tar`: the contents of the storage volume;
- `SHA256SUMS`: their checksums.

While it runs, the storage service is stopped, so that no file is added or deleted between the database dump and the copy of the files: the `/storage/v1` routes answer an error for that time, a few seconds for a small install, longer with many files. Everything else keeps working. The dump itself is consistent: Postgres takes it from a snapshot, while the other services keep writing.

The backup holds your users' data, password hashes and sessions included: protect it as well as the database itself.
