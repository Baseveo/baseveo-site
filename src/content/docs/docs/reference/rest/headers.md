---
title: "Headers"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

Headers that rest would not apply are refused rather than ignored:

- `Accept` must allow `application/json` (`*/*` and `application/*` are enough; without `Accept`, anything goes): otherwise 406 `not_acceptable`.
- `Accept: application/vnd.baseveo.object+json` asks for exactly one row, returned as an object with this content type, on a table or a function that returns rows. It must be named explicitly: a wildcard gives the usual array. Zero rows: 404 `not_found`, reason `no_rows`; several: 406 `not_acceptable`, reason `multiple_rows`. A write that does not touch exactly one row is then rolled back: nothing changes. With `return=minimal`, it is refused (`object_with_minimal_return`).
- `Range` is refused (400 `unsupported_header`): pagination goes through `limit` and `offset`.
- `Prefer` only accepts what the request applies; any other preference gives 400 `unsupported_preference` (accepted values in `expected`), and two contradictory values 400 `conflicting_preferences`:
  - read: `count=exact` (visible rows that pass the filters, without `limit` or `offset`), `count=planned` (planner estimate, without reading the table) or `count=estimated` (exact up to `MAX_ROWS`, estimated beyond);
  - write: `return=representation` (default) or `return=minimal`: no body, 201 for `POST`, 204 for `PATCH` and `DELETE`. The statement has no `RETURNING`: the role needs neither `SELECT` nor a select policy, which allows writing to a table it cannot read. `select` is then refused (`select_with_minimal_return`);
  - `/rpc`: `return=representation`, and `count` for a function that returns rows.
- `Accept-Profile` (read, `GET /`) and `Content-Profile` (write, `POST /rpc`) choose the schema among those in `DB_SCHEMAS`; without them, the first one. A schema that is not exposed gives 406 `not_acceptable`, reason `unknown_schema`, with the exposed schemas in `expected`. The response names the schema served in `Content-Profile`. Relations only link tables of the same schema.

Upsert: `POST` with `Prefer: resolution=merge-duplicates` updates, with the columns sent, a row whose key exists; `resolution=ignore-duplicates` leaves it as is and omits it from the response. `on_conflict=col1,col2` chooses the unique constraint (the primary key by default). `PUT /{table}?id=eq.1` replaces a whole row or creates it: an `eq` filter on each primary key column and nothing else, a body that gives every column with the same key values. Reasons: `on_conflict_without_resolution`, `missing_conflict_target`, `missing_primary_key`, `invalid_put_filter`, `incomplete_row`, `primary_key_mismatch`.

A read, or a call to a function that returns rows, answers `Content-Range`: the rows returned, counted from 0, then the total if it was requested (`0-19/134`, `0-19/*`, `*/0` when no row comes back). The status stays 200.

The estimates of `count=planned` and `count=estimated` take RLS policies into account in the plan, but come from statistics on the whole table: a role can deduce an order of magnitude of its size. Like a read, they need `SELECT` on the table. `count=exact` only counts visible rows.

On a table or a view, the rows and an exact total (`count=exact`, or `count=estimated` up to `MAX_ROWS`) come from one snapshot of the database: a write that commits during the read shows in both or in neither. This does not cover what a `VOLATILE` function in a policy or a view reads by itself. A function that returns rows is called once for the rows and once more for the total, so its total may include a write made in between. Two pages are two requests: rows added or deleted between them can shift the next page and change its total.
