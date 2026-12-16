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
