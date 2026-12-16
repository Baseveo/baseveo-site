---
title: "Sign an upload URL"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Issue a single-use link that expires after two hours."
apiOperation: {"method":"POST","path":"/storage/v1/upload/sign/{bucket}/{name}","response":"200 and `{\"signed_url\", \"token\"}`","keyless":false}
---

## Responses

- `200` Creates a signed upload URL, optional body `{"upsert": false}`

  Returns `{"signed_url", "token"}`
