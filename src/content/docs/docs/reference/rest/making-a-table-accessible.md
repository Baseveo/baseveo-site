---
title: "Making a table accessible"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

At startup, the service creates the `anon`, `authenticated` and `service_role` roles, and the functions `baseveo.user_id()`, `baseveo.role()`, `baseveo.user_metadata()` and `baseveo.app_metadata()` (the token's objects as `jsonb`, `{}` without a token), `baseveo.jwt()` (all the token's claims as `jsonb`, passed by the gateway in `X-Baseveo-Claims`), `baseveo.aal()` (`aal1` or `aal2`, `null` without a token) and `baseveo.is_anonymous()`. For example `USING (baseveo.aal() = 'aal2')` restricts a table to sessions verified by a second factor. A password sign-in gives an `aal1` session even to a user who has enrolled a factor, until they verify it: a table meant for those users must require `aal2` in its policies. A new table is only accessible to `service_role`; for the other roles, it must be granted and framed by policies:

```sql
CREATE TABLE todos (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner uuid NOT NULL DEFAULT baseveo.user_id(),
    title text NOT NULL,
    done boolean NOT NULL DEFAULT false
);
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON todos TO authenticated;
CREATE POLICY own_todos ON todos
    USING (owner = baseveo.user_id())
    WITH CHECK (owner = baseveo.user_id());
```

Anonymous users have the `authenticated` role, like users who signed in: a policy that must keep them out checks `NOT baseveo.is_anonymous()`.

Only `app_metadata`, which only `service_role` writes, is suitable for access decisions; the user writes `user_metadata` however they like. For example, to restrict a table to subscribers:

```sql
CREATE POLICY paying_readers ON reports FOR SELECT
    USING (baseveo.app_metadata()->>'plan' = 'pro');
```

A view runs with its owner's privileges and bypasses RLS: create exposed views `WITH (security_invoker = true)`.
