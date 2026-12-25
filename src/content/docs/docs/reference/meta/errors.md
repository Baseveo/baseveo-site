---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

Error format: `{"error", "message"}`, plus optional fields that only appear when they have a value: `reason` (precise case), `parameter` (body field or path segment involved, or `body`), `position` and `expected` (accepted values).

| `error` | Status | Fields |
| --- | --- | --- |
| `query_failed` | 400 | Postgres error: `code` (SQLSTATE), `reason` (name of the condition, such as `undefined_column`, or of its class), `detail`, `hint`, `table`, `column`, `constraint`, `position` (character in the script or the statement, starting at 1), `statement` (index in a batch, starting at 0; absent when the error only appears at the final commit, such as a deferred constraint, which `table` and `constraint` then name). `detail` is sent as is: only the `service_role` key reaches meta |
| `statement_timeout` | 503 | same fields, `reason` = `query_canceled` |
| `query_timeout` | 503 | the whole request took longer than `QUERY_TIMEOUT`, and Postgres was told to stop it |
| `too_many_queries` | 503 | `MAX_CONCURRENT_QUERIES` requests were already running, and none ended within 2 seconds: nothing was run. With `Retry-After` |
| `row_too_large` | 400 | a single row is over 64 MB, more than the service holds in memory; the request was stopped |
| `query_cancelled` | 499 | the client closed its request: Postgres stops the script at once and rolls back what it had not committed. This is how Studio's Cancel button works; nobody reads this answer, it marks the access logs |
| `invalid_query` | 400 | `reason`: `invalid_json` (with `position` in the body), `unknown_field` (with `expected` and `suggestion`), `invalid_field_type` (a parameter that is not a string or `null` included), `empty_query`, `query_and_statements` (both or neither given, or `params` next to `statements`), `too_many_statements` (with `expected`), `too_many_params`; `parameter` gives the path in the body, such as `statements.2.params.0`; 413 with `reason` = `body_too_large` for a body over 1 MiB |
| `invalid_input` | 400 | a parameter of `GET /migrations`, named in `parameter`: `invalid_integer`, `out_of_range`, `invalid_version` |
| `database_unavailable` | 503 | |
| `not_found` | 404 | `unknown_schema` (existing schemas in `expected`), `unknown_route` |
| `method_not_allowed` | 405 | accepted methods in `expected` and `Allow` |
| `missing_identity` | 401 | |
| `forbidden` | 403 | `role_not_allowed` |
| `internal_error` | 500 | unreadable catalog or migrations; the details stay in the logs |
