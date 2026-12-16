---
title: "Sign a download URL"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Share a specific version of a file for up to seven days."
apiOperation: {"method":"POST","path":"/storage/v1/sign/{bucket}/{name}","response":"200 and `{\"signed_url\"}`","keyless":false}
---

## Responses

- `200` Creates a signed download URL, body `{"expires_in": 3600}` (seconds, 7 days at most)

  Returns `{"signed_url"}`
