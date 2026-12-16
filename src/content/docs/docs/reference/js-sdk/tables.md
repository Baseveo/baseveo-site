---
title: "Read and write rows"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Choose a table with from(), then chain a selection, insert, update or delete."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo\n  .from('todos')\n  .select('id,title')\n  .eq('done', false)\n  .order('id', { ascending: false })\n  .limit(20);\nawait baseveo\n  .from('todos')\n  .insert([{ title: 'milk' }, { title: 'eggs' }])\n  .select('id,title');\nawait baseveo.from('todos').update({ done: true }).eq('id', 4);\nawait baseveo.from('todos').delete().eq('id', 4);"}]}
---
