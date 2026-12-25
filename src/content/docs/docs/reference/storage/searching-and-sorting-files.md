---
title: "Searching and sorting files"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

`GET /list/{bucket}` answers with a page as soon as it has one of these parameters, even empty:

| Parameter | Role |
| --- | --- |
| `search` | keeps the files whose name holds this text, after the `prefix` if there is one |
| `sort` | `name` (default), `size`, `created_at` or `updated_at` |
| `order` | `asc` (default) or `desc` |
| `after` | the `next_after` of the previous page |

```
GET /list/photos?prefix=alice/&search=%C3%A9t%C3%A9&sort=size&order=desc&limit=50
{"objects": [{"bucket": "photos", "name": "alice/2026/Été.jpg", "size": 48213, …}], "next_after": "eyJsIjoi…"}
```

- **Search** is literal: `%`, `_`, `*` and `.` are ordinary characters. Case does not count, in any language; accents do (`ete` does not find `été`). An accented letter is found whether its accent is part of it or apart, as in names from macOS. The text may be in a folder below the prefix, or across one: `search=photos/ch`. An empty search keeps every file.
- **Order**: files with the same size or date go by name, in the same direction, so that the order is always complete. Names are sorted as in the list without these parameters, by the database's collation.
- **Pages**: `next_after` is `null` on the last page. Otherwise, send it back in `after` with the same `prefix`, `search`, `sort` and `order`; only `limit` may change. It has no other meaning, and its content may change from one version to the next. `offset` is refused.
- **Changes between two pages**: a file is neither repeated nor skipped because others come or go, even the last one of the previous page. A file whose own sort value changes, such as `updated_at` when it is replaced, may appear twice or not at all.
- **Rights** are those of the caller at each request. Files they cannot see are left out before the page is cut: nothing, `next_after` included, tells that they exist. There is no total.

Without any of these parameters, the answer stays an array, sorted by name, with `offset`.

**Speed.** Pages by name follow the primary key and stay fast wherever they are. Sorting by size or date reads the whole prefix for each page, and a search reads names until the page is full. On a developer PC, over a bucket of a million files (`go test -tags integration -run '^$' -bench BenchmarkPage ./internal/postgres/`), a page by name took about 15 ms, by size or date up to 0.5 s, and a search that finds little or nothing about 1 s. These are measurements of one machine, not a promise. Policies add their own cost. `STATEMENT_TIMEOUT` (10 s by default) applies.
