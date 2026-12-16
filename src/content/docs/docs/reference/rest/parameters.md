---
title: "Parameters"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

Every method on a table answers with a JSON array of the rows involved. `PATCH` and `DELETE` require at least one filter.

- `select=id,title`: columns returned (all by default), also on writes. `alias:column` renames a column, `column::type` casts it (`id::text`, `tags::character varying[]`: letters, digits and `_`, then an optional `[]`; Postgres refuses an unknown type).
- JSON paths on a `json` or `jsonb` column, in `select`, filters, `or` and `order`: `data->key` returns `jsonb`, `data->>key` text, an integer targets an array element (`data->items->0->>sku`). In `select`, the output key is the last element of the path, unless aliased; a cast applies after the path (`data->>age::int`). A filter on `->` compares as `jsonb`: `data->age=gt.18`, `data->name=eq."cat"`. Error: `malformed_json_path`.
- Relations: `select=title,author:users(email),comments(*)`. They come from foreign keys between tables of the schema: the table read references the related table (an object or `null`), the related table references the table read (an array, or an object if the key is unique), or a junction table links the two through two foreign keys included in its primary key or a unique constraint (an array). Relations nest. When two keys link the same tables, name the key or its column: `users!posts_author_id_fkey(email)`, `users!author_id(email)` (otherwise `ambiguous_relationship`, possible forms in `expected`). Filters, `or`, ordering and pagination of a relation: prefixed by its output name, `comments.approved=is.true`, `comments.order=id.desc`, `comments.limit=5`, `posts.comments.hidden=is.false`. `!inner` (`users!inner(email)`) only keeps the rows read that have a matching related row. The RLS of each related table applies: an invisible row does not appear. At most 10 relations per request; an array is only bounded by its `limit`. Views have no relations. A write also returns its rows' relations, as they were before the statement for the tables it does not itself change; `!inner` is refused there (`inner_on_write`).

## Filters

- Filters `column=operator.value`, combined with AND. `not.` prefix for negation: `done=not.is.true`. Values are converted to the column's type by Postgres.
  - Comparison: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `isdistinct` (`IS DISTINCT FROM`, which treats `NULL` as a value), `is` (`null`, `true`, `false`, `unknown`), `in.(a,b,"c,d")`. In a list, double quotes protect a value's commas; between them, `\"` is a quote and `\\` a backslash (`name=in.("say \"hi\"",plain)`). Any other escape gives `malformed_list`, with the position.
  - Text: `like` and `ilike`, where `*` is the only wildcard: `\*` is a literal star and `\\` a backslash, while `%` and `_` stand for themselves (`title=like.100%25` only matches `100%`; for any single character, use `match`); `match` and `imatch` (regular expressions `~` and `~*`).
  - Arrays, ranges and `jsonb`: `cs` (`@>`), `cd` (`<@`), `ov` (`&&`), `sl` (`<<`), `sr` (`>>`), `nxl` (`&<`), `nxr` (`&>`), `adj` (`-|-`): `tags=cs.{cat,dog}`, `period=ov.[2026-01-01,2026-02-01)`.
  - Full text: `fts` (`to_tsquery`), `plfts` (`plainto_tsquery`), `phfts` (`phraseto_tsquery`), `wfts` (`websearch_to_tsquery`), with an optional configuration: `body=wfts(english).black cat`. A `tsvector` column is compared as is, any other goes through `to_tsvector`. An unknown configuration gives `invalid_input`.
  - Quantifiers: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `like`, `ilike`, `match` and `imatch` accept `(any)` or `(all)` before a list in Postgres array format: `name=like(any).{a*,b*}`, `id=eq(any).{1,2}`. The array format has its own backslash escapes, read before those of `like`: a literal star is `{"\\*"}`. Error: `unknown_quantifier`.
- `or=(age.lt.18,age.gt.65)` and `and=(…)`, nestable (`or=(status.eq.draft,and(status.eq.published,author_id.eq.7))`), with `not.` in front (`not.or=(…)`): each element is a `column.operator.value` filter; double quotes protect a value's commas and parentheses (`title.eq."a, b"`), with the same escapes as in a list (`title.eq."a \"b\""`). Several `or` are combined with AND with the other filters. Syntax error: `malformed_logical_filter`, with the position.

## Order and pagination

- `order=column.desc.nullslast,other`: ordering.
- `limit` and `offset`: pagination; at most `MAX_ROWS` rows per read.

Examples:

```
GET  /rest/v1/todos?select=id,title&done=is.false&order=id.desc&limit=20
POST /rest/v1/todos              [{"title":"milk"},{"title":"eggs","done":true}]
PATCH /rest/v1/todos?id=eq.4     {"done":true}
```

In a bulk insert, a column absent from one row takes its default value, even if other rows set it.
