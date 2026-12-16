---
title: "Request bodies"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

`POST /query` takes exactly one of `query` or `statements`:

| Body | Runs |
| --- | --- |
| `{"query": "..."}` | a script: one or several statements, without values apart |
| `{"query": "...", "params": [...]}` | one statement with its values, in one transaction; an empty `params` list counts |
| `{"statements": [{"query": "...", "params": [...]}, ...]}` | 1 to 1000 statements, each with optional `params`, in one transaction |

```json
{"query": "UPDATE public.todos SET title = $1 WHERE id = $2", "params": ["milk", "7"]}
```

```json
{"statements": [
  {"query": "INSERT INTO public.todos (title) VALUES ($1)", "params": ["eggs"]},
  {"query": "DELETE FROM public.todos WHERE id = $1", "params": ["3"]}
]}
```

- **Values are never interpolated into the SQL**: they travel apart from it, as Postgres parameters. Put every value that comes from a person in `params`, never in `query`.
- **A parameter is a string or `null`**, in the text form Postgres displays and accepts, which it converts to the type expected there: `"42"` for an `int`, `"{\"a\":1}"` for a `jsonb`. JSON numbers and booleans are refused, since their conversion would be ambiguous (`1.10` or `1.1`). A statement takes at most 65535 parameters.
- **In a batch, the first error rolls back everything**, and `statement` in the error gives the index, from 0, of the statement at fault. Like a script, a batch that holds its own `COMMIT` or `ROLLBACK` gives up this guarantee.
