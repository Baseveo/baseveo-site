---
title: "Filter and search"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Narrow a query with comparisons, patterns or full-text search."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo\n  .from('articles')\n  .select('id,title')\n  .textSearch('body', 'black cat', { type: 'websearch', config: 'english' });\nawait baseveo\n  .from('articles')\n  .select()\n  .contains('tags', ['cat', 'dog'])\n  .ilikeAnyOf('title', ['*milk*', '*egg*']);\nawait baseveo\n  .from('articles')\n  .select()\n  .ilike('title', `*${escapeLike(searchTerm)}*`); // import { escapeLike } from '@baseveo/baseveo-js'"}]}
---

Filters:

- comparison: `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `isDistinct`, `is` (`null`, `true`, `false`, `'unknown'`), `in`;
- text: `like`, `ilike` (`*` is the only wildcard, `\*` a literal star and `\\` a backslash; `escapeLike(text)` escapes a term to search for as it is), `likeAnyOf`, `likeAllOf`, `ilikeAnyOf`, `ilikeAllOf`, `regexMatch`, `regexIMatch`;
- arrays, ranges and `jsonb`: `contains`, `containedBy`, `overlaps` (an array becomes a Postgres array, an object a JSON document), `rangeGt`, `rangeGte`, `rangeLt`, `rangeLte`, `rangeAdjacent`;
- full text: `textSearch(column, query, { type: 'plain' | 'phrase' | 'websearch', config: 'english' })`;
- `not(column, operator, value)`, and `filter(column, operator, value)` to write a filter as the service reads it (`filter('tags', 'not.cs', '{urgent}')`).

Several filters combine with AND; `or('age.lt.18,age.gt.65')` combines with OR, with nested `and(…)` groups; a value with a comma or a parenthesis goes in double quotes, where `\"` is a quote and `\\` a backslash. `update` and `delete` require a filter. A column name can be a JSON path (`eq('data->>name', 'cat')`), also in `select` and `order`; `select('id::text,data->>age::int')` casts.
