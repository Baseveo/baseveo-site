---
title: "Use a recovery code"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Use a single recovery code in place of a TOTP challenge."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/recovery-codes/verify","input":"`Authorization` header, `{\"code\"}`","response":"200 and an `aal2` session","fields":["code"]}
---

## Responses

- `200` an `aal2` session
