---
title: "Generate types"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Use the CLI to generate types for your database."
tableOfContents: false
toolPage: {"examples":[{"language":"bash","code":"baseveo gen types -o src/database.ts"}]}
---

`baseveo gen types -o src/database.ts` (see `baseveo-cli`) writes a zod schema per table and view, and a definition per function: `baseveo.from('todos', todosRow)` checks and types the rows, `baseveo.rpc(addTodoFunction, { title })` the arguments and the result.
