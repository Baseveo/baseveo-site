---
title: "Check remaining codes"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Check when recovery codes were last generated and how many remain."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/recovery-codes","input":"`Authorization` header","response":"200 and `{\"remaining\", \"created_at\"}`","fields":[]}
---

## Responses

- `200` `{"remaining", "created_at"}`
