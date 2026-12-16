---
title: "Download a file"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Read a file with the permissions of the current caller."
apiOperation: {"method":"GET","path":"/storage/v1/object/{bucket}/{name}","response":"200","keyless":false}
---

## Responses

- `200` Downloads a file (accepts `Range`, `If-None-Match`, `HEAD`, `?download`)
