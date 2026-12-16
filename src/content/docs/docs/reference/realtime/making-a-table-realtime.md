---
title: "Making a table realtime"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

Only tables in the `baseveo_realtime` publication (created empty at startup) are broadcast, and they need a primary key:

```sql
ALTER PUBLICATION baseveo_realtime ADD TABLE public.notes;
-- Optional: to filter deletes on a column other than the key (only for
-- a subscriber that RLS does not restrict, see below)
ALTER TABLE public.notes REPLICA IDENTITY FULL;
```

A subscriber receives a change if their role has `SELECT` on the table and, for an INSERT or an UPDATE, if RLS lets them read the row. Policies see the subscriber as the REST API does: `baseveo.user_id()`, `baseveo.role()`, and `baseveo.user_metadata()`, `baseveo.app_metadata()`, `baseveo.jwt()`, `baseveo.aal()` and `baseveo.is_anonymous()` read from their token, until they send a new one. A deleted row can no longer be reread: a delete is sent, key only, to roles that have `SELECT` on the table.

A filter on a delete compares the old value carried by the stream, which RLS does not protect. On a table where RLS is enabled, a role that does not bypass it (everything except `service_role`) therefore only receives a filtered delete if the filter is on the primary key: otherwise each message would tell it whether a row it cannot read had that value. A `DELETE` subscription filtered outside the key is refused in that case (`invalid_filter`); a `*` subscription filtered outside the key receives its INSERTs and UPDATEs, but not the deletes.
