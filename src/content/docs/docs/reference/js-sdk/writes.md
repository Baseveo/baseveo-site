---
title: "Upserts and returning rows"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Handle conflicts or skip returning rows after a write."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo\n  .from('members')\n  .upsert({ email: 'a@example.com', name: 'Ada' }, { onConflict: 'email' });\nawait baseveo.from('messages').insert({ body: 'hello' }, { returning: 'minimal' }); // without reading back"}]}
---

`upsert` updates the rows whose key exists (or leaves them with `ignoreDuplicates: true`). `returning: 'minimal'` on a write returns no rows (`data` is `[]`): the role does not need to be able to read the table. `single()` and `.maybeSingle()` on a write roll it back if it does not touch exactly one row. A write also returns the relations requested in `select`. `replace(row).eq('id', 4)` replaces a whole row, or creates it: every column, filtered by the primary key.
