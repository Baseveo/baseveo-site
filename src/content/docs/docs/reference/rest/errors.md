---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

Error format: `{"error", "message"}`, plus optional fields that only appear when they have a value.

`error` is: `missing_identity` (401), `not_found` (404, unknown table, function or route), `method_not_allowed` (405, with the `Allow` header; also for a function that writes called with `GET`), `not_acceptable` (406, `Accept` without JSON, reason `unsupported_media_type`, or a schema that is not exposed, reason `unknown_schema`), `invalid_query` (400, invalid parameters, headers or body), `invalid_input` (400, refused by Postgres: type, NOT NULL, CHECK, `RAISE EXCEPTION`), `permission_denied` (403, privileges or RLS), `conflict` (409, unique or foreign key), `body_too_large` (413, over 1 MiB), `statement_timeout` (503), `internal_error` (500).

`reason` gives the precise case:

- `not_found`: `unknown_table`, `unknown_function`, `unknown_route`;
- `invalid_query`: `unknown_column`, `unknown_operator`, `malformed_filter`, `invalid_is_value`, `malformed_list`, `unknown_order_modifier`, `invalid_integer`, `unexpected_parameter`, `missing_filter`, `invalid_body`, `empty_body`, `too_many_row_shapes`, `unknown_argument`, `no_matching_version`, `ambiguous_version`, `unsupported_preference`, `conflicting_preferences`, `unsupported_header`, `select_with_minimal_return`, `object_with_minimal_return`, `malformed_logical_filter`, `malformed_select`, `unknown_relationship`, `ambiguous_relationship`, `too_many_relationships`, `inner_on_write`, `malformed_json_path`, `unknown_quantifier`, `body_required`, `not_rows_result`;
- `not_found` and `not_acceptable` for a single object: `no_rows`, `multiple_rows`;
- Postgres errors: the name of the Postgres condition, for example `unique_violation`, `foreign_key_violation`, `not_null_violation`, `check_violation`, `invalid_text_representation`, `insufficient_privilege` or `raise_exception`, or `read_only_sql_transaction`.

Request errors:

- `parameter`: the URL parameter involved, or `body`;
- `position`: character of its value (or of the JSON body) where parsing failed, starting at 1;
- `expected`: what was accepted at that point (operators, ordering modifiers, a function's versions);
- `suggestion`: the closest existing name to an unknown column, argument, operator, table or function. Only names the caller holds a privilege on are suggested: a table or column without any grant to the caller's role, or a function it may not execute, never appears.

```json
{"error": "invalid_query", "reason": "unknown_operator", "message": "invalid query: unknown operator \"eqq\"",
 "parameter": "id", "position": 5, "expected": ["eq", "neq", "gt", "gte", "lt", "lte", "like", "ilike", "match", "imatch", "is", "isdistinct", "in", "cs", "cd", "ov", "sl", "sr", "nxl", "nxr", "adj", "fts", "plfts", "phfts", "wfts"], "suggestion": "eq"}
```

Postgres errors: `code` (SQLSTATE), `hint`, `table`, `column`, `constraint` and `columns` (columns of the constraint or unique index, read from the catalog). `detail` often quotes row values (`Key (email)=(…) already exists`), including from rows that RLS hides: it is only returned to `service_role`, and for any error raised by `RAISE EXCEPTION` without `ERRCODE` (SQLSTATE `P0001`), whose `DETAIL` and `HINT` the function's author writes for the caller:

```json
{"error": "conflict", "reason": "unique_violation", "message": "duplicate key value violates unique constraint \"profiles_email_unique\"",
 "code": "23505", "table": "profiles", "constraint": "profiles_email_unique", "columns": ["email"]}
```
