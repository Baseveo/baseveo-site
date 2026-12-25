---
title: "Search and sort files"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Use search, sort, order or after to request a page of files. Pass next_after as after to read the next page."
apiOperation: {"method":"GET","path":"/storage/v1/list/{bucket}","response":"200 and `{\"objects\", \"next_after\"}`","keyless":false}
---

## Responses

- `200` Searches and sorts files, page by page, see [Searching and sorting files](../searching-and-sorting-files/)

  Returns `{"objects", "next_after"}`
