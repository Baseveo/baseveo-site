---
title: "Running scripts and statements"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

- **As the `DATABASE_URL` user**, owner of the database: RLS does not apply and everything can be changed. The `service_role` key therefore gives full control of the database.
- **One connection per request**, closed afterwards, and at most `MAX_CONCURRENT_QUERIES` at once: `SET`, a transaction left open or a temporary table do not affect the next request.
- **One transaction per script**: an error rolls back the whole script, unless it contains its own `BEGIN` and `COMMIT`.
- **A stopped request keeps what it had committed**: `query_timeout`, `row_too_large`, `statement_timeout` and `query_cancelled` only undo what was not committed yet. A script without a `COMMIT` of its own, and a batch, are undone as a whole, except when they are stopped during their very last commit: check the data before running a write again.

Studio shows the `message` of these errors as is, and "only the first N rows are shown" next to a cut result, whichever limit cut it.
- **`search_path` = `DB_SCHEMA`**: `CREATE TABLE todos` creates `public.todos`, not a table in a schema named after the user.
