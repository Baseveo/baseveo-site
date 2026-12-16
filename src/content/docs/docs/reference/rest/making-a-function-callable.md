---
title: "Making a function callable"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

Postgres grants `EXECUTE` to `PUBLIC` when each function is created: without care, `anon` can call any function in the exposed schema. Revoke this privilege, then grant it to the intended roles:

```sql
CREATE FUNCTION add_todo(title text) RETURNS todos
    LANGUAGE sql AS $$ INSERT INTO todos (title) VALUES (title) RETURNING * $$;
REVOKE EXECUTE ON FUNCTION add_todo(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION add_todo(text) TO authenticated;
```

To apply this to every function this role creates afterwards: `ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;`. Helper functions that clients should not call belong in a schema that is not exposed (not in `DB_SCHEMAS`).

A function runs with the caller's role, and therefore under RLS. A `SECURITY DEFINER` function runs with its owner's privileges and bypasses RLS: keep it for cases that require it, check the caller with `baseveo.user_id()` inside, and set its `search_path` (`SET search_path = ''` and qualified names).

Never build SQL text from a function's arguments. The service connects as the database owner and switches to the caller's role only inside each request's transaction, so SQL assembled from client values runs in a session that can return to the owner's role, beyond every grant and policy. When a function needs dynamic SQL, pass values as parameters and quote identifiers, choosing them from a fixed list:

```sql
EXECUTE format('SELECT count(*) FROM %I WHERE owner = $1', table_name) USING baseveo.user_id();
```

Here `table_name` must first be checked against the tables the function allows: `%I` quotes a name, it does not limit which one.
