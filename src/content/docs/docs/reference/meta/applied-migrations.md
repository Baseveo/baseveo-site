---
title: "Applied migrations"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

`GET /migrations` lists what `baseveo db push` recorded in `baseveo_migrations.schema_migrations`. It is read-only, and before the first `db push` the list is empty and nothing is created. The services' own migrations and the SQL of the files are never in it.

```bash
curl "$BASEVEO_URL/meta/v1/migrations?limit=2" -H "apikey: $SERVICE_ROLE_KEY"
```

```json
{"migrations": [
  {"version": "20261201090000_create_todos.sql", "applied_at": "2026-12-01T09:05:12.482913Z", "sha256": null},
  {"version": "20261225163000_add_tags.sql", "applied_at": "2026-12-25T16:31:40.120051Z", "sha256": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"}
], "next_after": "20261225163000_add_tags.sql"}
```

- **Order**: by `version`, the name of the file, in byte order, which is the order `db push` applies them in. A migration added late, with an older name, takes its place by name, not by date.
- **Pages**: `limit` is 100 by default, 1000 at most. Give `next_after` as `after`, URL-encoded, to get the next page; it is `null` on the last one. No migration comes twice.
- **`sha256`** is the digest of the content that was applied, or `null` for a migration applied before digests were recorded: nothing proves its content. The server does not have the files, so it cannot tell whether one changed since, nor which ones are pending: `baseveo db push --dry-run` compares them.
