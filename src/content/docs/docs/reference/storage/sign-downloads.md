---
title: "Sign multiple URLs"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Request temporary links for up to 1,000 files in the same bucket."
apiOperation: {"method":"POST","path":"/storage/v1/sign/{bucket}","response":"200 and `[{\"name\", \"signed_url\"}]`, or `{\"name\", \"error\"}` for a refused file","keyless":false}
---

## Responses

- `200` Signs up to 1000, body `{"names", "expires_in"}`

  Returns `[{"name", "signed_url"}]`, or `{"name", "error"}` for a refused file
