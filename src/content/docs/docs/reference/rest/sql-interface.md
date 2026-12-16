---
title: "SQL interface"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

From 1.0.0, what this section lists keeps working within a major version: policies and queries may rely on it. Anything else in the `rest` schema, and the `request.*` settings the service sets in each transaction, is internal and may change.

- The request roles: `anon`, `authenticated` and `service_role`.
- The functions `baseveo.user_id()` (`uuid`), `baseveo.role()` (`text`), `baseveo.user_metadata()` and `baseveo.app_metadata()` (`jsonb`), `baseveo.jwt()` (`jsonb`), `baseveo.aal()` (`text`) and `baseveo.is_anonymous()` (`boolean`), as described in "Making a table accessible". The claims inside `baseveo.jwt()` are those that `baseveo-auth` documents.
