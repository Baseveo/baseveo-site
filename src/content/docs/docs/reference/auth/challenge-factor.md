---
title: "Create a challenge"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Start a five-minute challenge for this factor and session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/factors/{id}/challenge","input":"`Authorization` header","response":"200 and `{\"id\", \"expires_at\"}`","fields":[]}
---

## Responses

- `200` `{"id", "expires_at"}`
