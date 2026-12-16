---
title: "Update a bucket"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send only the settings to change. Use null to remove a limit."
apiOperation: {"method":"PUT","path":"/storage/v1/bucket/{bucket}","response":"200","keyless":false}
---

## Responses

- `200` Changes `public`, `file_size_limit` or `allowed_mime_types`; an absent field stays, `null` removes the limit
