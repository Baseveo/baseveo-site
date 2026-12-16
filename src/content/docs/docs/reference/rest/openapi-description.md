---
title: "OpenAPI description"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

`GET /rest/v1/` returns an OpenAPI 3.1 description of the schema chosen by `Accept-Profile`, as `application/openapi+json`: paths of tables and views with the allowed methods, `/rpc` paths of functions, and a JSON schema per table (types, whether `NULL` is allowed, default value, primary key, `COMMENT ON` comments). Required properties are those an insert must give: `NOT NULL` without a default value.

It only shows what the caller's role can use: a table if there is a privilege, each method according to the matching privilege (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), the columns on which it has one, and the functions it can execute, which includes those `PUBLIC` can execute (see below). RLS, for its part, does not show up there: it applies to rows.
