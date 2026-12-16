---
title: "Generate recovery codes"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Replace existing recovery codes. Show the new codes to the user once."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/recovery-codes","input":"`Authorization` header","response":"200 and `{\"codes\"}`, 10 new codes that replace the previous ones; see \"Recovery codes\"","fields":[]}
---

## Responses

- `200` `{"codes"}`, 10 new codes that replace the previous ones; see [Recovery codes](../second-factor/#recovery-codes)
