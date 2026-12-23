---
title: "Validate rows with Zod"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Check the shape of the rows returned by a query."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const todo = z.object({ id: z.string(), title: z.string() }); // id is a bigint: see Numbers\nconst { data } = await baseveo.from('todos', todo).select('id,title'); // data: { id: string; title: string }[] | null"}]}
---

Without a schema, a row is a `Record<string, unknown>`. With a zod schema, each row is checked and typed; a row that does not match gives an `invalid_response` error:
