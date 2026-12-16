---
title: "Running scripts and statements"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

- **As the `DATABASE_URL` user**, owner of the database: RLS does not apply and everything can be changed. The `service_role` key therefore gives full control of the database.
- **One connection per request**, closed afterwards: `SET`, a transaction left open or a temporary table do not affect the next request.
- **One transaction per script**: an error rolls back the whole script, unless it contains its own `BEGIN` and `COMMIT`.
- **`search_path` = `DB_SCHEMA`**: `CREATE TABLE todos` creates `public.todos`, not a table in a schema named after the user.
