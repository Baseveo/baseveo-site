---
title: "Filters"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

`filter` is one condition, `column=operator.value`, or a list of at most 10 that must all hold:

```json
{"type": "subscribe", "id": "1", "table": "orders", "filter": "amount=gt.100"}
{"type": "subscribe", "id": "2", "table": "orders", "filter": ["amount=gte.100", "amount=lt.500", "status=in.(new,paid)"]}
```

| Operator | Keeps the rows whose column is |
| --- | --- |
| `eq`, `neq` | equal to the value, different from it |
| `lt`, `lte`, `gt`, `gte` | less than the value, at most, greater, at least |
| `in` | one of 1 to 100 values: `in.(1,2,3)`. As in rest, double quotes protect a value's commas, and between them `\"` is a quote and `\\` a backslash: `in.("a,b","say \"hi\"")` |

- Postgres compares, as the column's type: numbers, dates, times, texts (in the column's collation), booleans, `uuid`, enums (in their own order), and any other type that has the operator. `json` has none: `unsupported_column_type`.
- The value must be one the type accepts, or the subscription is refused (`invalid_filter_value`): `id=eq.abc` on an integer.
- A `NULL` column matches no filter, not even `neq`. An empty string is a value like any other: `title=eq.` keeps empty titles, not `NULL` ones.
- An INSERT or an UPDATE is compared with the row as the subscriber reads it at send time. When an update makes a row stop matching, nothing is sent.
- Deletes follow the rule of "Making a table realtime": under RLS, every condition must be on the primary key.
- Subscriptions of the same user with the same `filter` share one query per change; each different one adds a query.
