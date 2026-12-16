---
title: "Verify a challenge"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Exchange the challenge ID and authenticator code for an aal2 session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/factors/{id}/verify","input":"`Authorization` header, `{\"challenge_id\", \"code\"}`","response":"200 and an `aal2` session","fields":["challenge_id","code"]}
---

## Responses

- `200` an `aal2` session
