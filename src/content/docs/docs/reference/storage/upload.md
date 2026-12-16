---
title: "Upload a file"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send the raw file as the request body. Set X-Upsert to true to replace an existing file."
apiOperation: {"method":"POST","path":"/storage/v1/object/{bucket}/{name}","response":"201, 200 if replaced","keyless":false}
---

## Responses

- `201` Uploads a file (raw body, type in `Content-Type`); `X-Upsert: true` to replace; optional `Cache-Control` and `X-Metadata`
- `200` if replaced
