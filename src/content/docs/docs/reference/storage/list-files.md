---
title: "List files"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Limit the results to a folder with a prefix such as alice/."
apiOperation: {"method":"GET","path":"/storage/v1/list/{bucket}","response":"200","keyless":false}
---

## Responses

- `200` Lists files by name, as an array; `limit` 100 by default, 1000 at most
