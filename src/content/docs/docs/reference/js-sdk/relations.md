---
title: "Relations and pagination"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Select related rows, count matches and limit the result range."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"// Relations, from foreign keys: an object for the author, an array for the comments.\nconst { data, count } = await baseveo\n  .from('posts')\n  .select('title,author:users(email),comments(body)', { count: 'exact' })\n  .eq('comments.approved', true)\n  .order('id', { ascending: false, referencedTable: 'comments' })\n  .limit(3, { referencedTable: 'comments' })\n  .range(0, 19); // rows 0 to 19; count: total rows that pass the filters\n\nconst { data: todo } = await baseveo.from('todos').select().eq('id', 4).single(); // object, error otherwise\nconst { data: maybe } = await baseveo.from('todos').select().eq('id', 4).maybeSingle(); // object or null"}]}
---

Another schema exposed by `baseveo-rest` (`DB_SCHEMAS`) is targeted with `schema`: `baseveo.schema('api').from('todos')`, `baseveo.schema('api').rpc('stats')`.
