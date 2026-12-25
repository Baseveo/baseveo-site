---
title: "Call Postgres functions"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Call a Postgres function by name or use a generated definition."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const { data } = await baseveo.rpc('add_todo', { title: 'milk' }); // data: unknown\nconst { data: total } = await baseveo.rpc('count_todos', {}, z.string()); // checked and typed: count() is a bigint\nconst { data: todo } = await baseveo.rpc(addTodoFunction, { title: 'milk' }); // generated definition"},{"language":"ts","code":"const { data, count } = await baseveo\n  .rpc('search_todos', { term: 'milk' }, z.array(todo), { get: true, count: 'exact' })\n  .select('id,title')\n  .eq('done', false)\n  .order('id', { ascending: false })\n  .range(0, 9);"}]}
---

`rpc` calls a Postgres function through `POST /rest/v1/rpc/{name}` with its named arguments. A function that returns a set answers an array, a `void` function answers `null`. A definition written by `baseveo gen types` types the arguments and the result, and checks the result. Permissions are those of the signed-in user: see `baseveo-rest/README.md` to grant `EXECUTE`.

`{ get: true }` calls with `GET`, arguments in the URL, in a read-only transaction: a function that writes then fails with `method_not_allowed`. An array argument is sent as a repeated parameter, which is what a `VARIADIC` argument expects.

The call goes out when awaited: before that, a function that returns rows accepts `select`, filters, `order`, pagination, `single()` and `maybeSingle()`, and `{ count }` counts its rows:
