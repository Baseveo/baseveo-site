---
title: "List tables and views"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Inspect columns, keys, constraints and publication settings in one schema."
apiOperation: {"method":"GET","path":"/meta/v1/schemas/{schema}/tables","response":"","keyless":false}
---

## Response

The schema's tables and views: kind, RLS enabled, estimated rows, primary key
- columns (type, nullable, default, identity, generated)
- foreign keys (name, columns, referenced schema, table and columns, in key order, `on_update` and `on_delete`: `no action`, `restrict`, `cascade`, `set null` or `set default`)
- `unique_constraints` (name and columns in key order, without the primary key)
- `check_constraints` (name and `expression`, such as `(price > 0)`)
- `constraints` (every primary key, foreign key, unique, check and exclusion constraint: name, `type` as `primary_key`, `foreign_key`, `unique`, `check` or `exclusion`, and the complete `definition` to put after `ADD CONSTRAINT name`, options such as `NOT VALID` or `DEFERRABLE` included and names qualified by their schema), all three sorted by name and empty for a view, and `realtime`, `true` when the table is in the `baseveo_realtime` publication

`404` `not_found` if the schema does not exist
