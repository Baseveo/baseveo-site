---
title: "Response"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

```json
{"results": [
  {"command": "CREATE TABLE", "columns": [], "rows": [], "truncated": false},
  {"command": "SELECT 2", "columns": [{"name": "title", "type": "text"}], "rows": [["milk"], [null]], "truncated": false}
]}
```

Values are text, as Postgres displays them, or `null`. Beyond `MAX_ROWS` rows, the rest is read but not returned, and `truncated` is `true`.

Numbers keep every digit: a `numeric` is `"19.90"` or `"1000.00"`, a `bigint` is `"9223372036854775807"`, and an array is its Postgres text, `"{1.50,NULL}"`. `type` is the name of the column's type in Postgres's catalog (`int4`, `int8`, `numeric`, `float8`, `_numeric` for `numeric[]`), the same for a view, an alias or an expression. A domain is named by its base type, and an array of a domain by the array of that base type: a column of a domain over `numeric(14,2)` is `numeric`, an array of it `_numeric`. A type the service does not know by name, such as an enum, is `oid <number>`. A client reads `numeric` and `int8` values from the text, never through a JavaScript number, which rounds them; `int2`, `int4` and the floats fit in one. This is the rule rest and realtime follow in JSON, where `numeric` and `bigint` values are strings: see [Numbers](https://github.com/Baseveo/baseveo-rest#numbers).
