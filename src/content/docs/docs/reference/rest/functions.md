---
title: "Functions"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

`POST /rpc/add_todo` with `{"title": "milk"}` calls `add_todo(title => 'milk')`. Arguments are passed by name and converted to the declared type by Postgres; an absent argument takes its default value. When a function has several versions, the version called is the one whose argument names match exactly those sent (arguments with a default are optional).

The response depends on the return type:

- `RETURNS SETOF ...` or `RETURNS TABLE (...)`: a JSON array, empty if there are no rows;
- `RETURNS void`: `null`;
- other type: the JSON value, an object for a row type or `OUT` parameters.

`GET /rpc/{function}?argument=value` calls the function in a read-only transaction: parameters that carry an argument's name are arguments (a repeated parameter gives an array), the others are filters. A function that writes then answers 405 `method_not_allowed`, reason `read_only_sql_transaction`, with `Allow: POST`.

The result of a function that returns rows (`SETOF` a table or a composite type, `RETURNS TABLE (...)`, `SETOF record` with `OUT` parameters) reads like a table, with `GET` as with `POST` (filters in the URL): `select` with aliases, JSON paths and casts, filters, `or`, `order`, `limit`, `offset`, `Prefer: count`, single object. Relations do not apply. On any other function, a URL parameter, a count or a single object give `not_rows_result`.

```
GET /rest/v1/rpc/search_todos?term=milk&select=id,title&done=is.false&order=id.desc&limit=10
```

A `VARIADIC` argument receives a JSON array with `POST` (`{"numbers": [1, 2]}`), or the repeated parameter with `GET` (`?numbers=1&numbers=2`). A function whose only argument has no name receives the whole body of a `POST`: JSON for `json` and `jsonb`, the raw text for `text`, the bytes for `bytea`; with `GET`, it answers `body_required`.

Not callable: procedures, aggregates, `VARIADIC "any"` functions, those with an unnamed argument that is not the only one or not of one of these four types, and those that take or return internal types (triggers). `RAISE EXCEPTION` in a function gives `invalid_input` (400) with its message, its `detail` and its `hint`, sent to any caller. To choose the HTTP status, the function raises `ERRCODE = 'PTxyz'`, where `xyz` is an error status (400 to 599): `error` then takes the status name (`payment_required` for 402), `reason` is `raise_exception` and `code` the SQLSTATE.

```sql
RAISE EXCEPTION 'no credit left' USING ERRCODE = 'PT402', DETAIL = 'The balance is 0.', HINT = 'Top up the account.';
```

To name the case, the function writes `DETAIL` as a JSON object: `reason` (in `snake_case`) becomes the response's `reason`, and `detail` its `detail`. Any other `DETAIL` is returned as is.

```sql
RAISE EXCEPTION 'no credit left' USING ERRCODE = 'PT402',
  DETAIL = '{"reason": "insufficient_credit", "detail": "The balance is 0."}';
```

A `PTxyz` outside this range, or any other `ERRCODE` rest does not know, gives 500 `internal_error`.
