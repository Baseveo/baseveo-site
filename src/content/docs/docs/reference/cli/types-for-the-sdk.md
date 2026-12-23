---
title: "Types for the SDK"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
baseveo gen types -o src/database.ts
```

```ts
import { todosRow } from './database';

const { data } = await baseveo.from('todos', todosRow).select(); // data: TodosRow[]
```

`smallint`, `integer`, `real` and `double precision` become numbers, `bool` booleans, `json` and `jsonb` JSON, enums `z.enum`, and everything else (dates, UUIDs, text) strings. `numeric` (`decimal`) and `bigint` (`int8`) become `z.string()`, through domains and arrays (`numeric[]` gives `z.array(z.string())`), in columns, arguments and results alike: the rest API and Realtime send them as strings holding every digit, since a JavaScript number would round an amount, or a `bigint` key beyond 2^53. See [Numbers](https://github.com/Baseveo/baseveo-rest#numbers); compute with a decimal library, or in SQL. The generated file says so above its first such field. View columns are always nullable: Postgres does not keep their `NOT NULL`.

Each function callable through `/rest/v1/rpc` gives a `{ name, arguments, returns }` definition for `baseveo.rpc`:

```ts
import { addTodoFunction } from './database';

const { data } = await baseveo.rpc(addTodoFunction, { title: 'milk' }); // data: TodosRow
```

Arguments with a default value are optional. The result is an array for a `SETOF` or `TABLE` function, `null` for `void`, the table's schema for a row type, an object for `OUT` parameters, and a nullable value otherwise; a `record` without declared columns or a composite type other than a table gives `z.unknown()`. The versions of an overloaded function share one definition, with unions. Functions rest cannot call (variadic, unnamed arguments, procedures) are skipped.
