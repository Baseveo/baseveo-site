---
title: "Move a file"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Change the file name or move the file to another bucket."
apiOperation: {"method":"POST","path":"/storage/v1/move","response":"200","keyless":false}
---

## Responses

- `200` Renames or moves, body `{"bucket", "from", "to", "to_bucket"}` (`to_bucket` defaults to `bucket`)
