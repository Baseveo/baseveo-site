---
title: "Exchange a code"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Redeem the single-use authorization code with the original PKCE verifier."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/token?grant_type=pkce","input":"`{\"auth_code\", \"code_verifier\"}`","response":"200 and a session, after an OAuth sign-in","fields":["auth_code","code_verifier"]}
---

## Responses

- `200` a session, after an OAuth sign-in
