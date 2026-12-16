---
title: "Sign out"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "End the current session, all sessions or all other sessions. Issued access tokens remain valid until they expire."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/logout?scope=local","input":"`Authorization: Bearer <access_token>` header; `scope` is `local` (default), `global` or `others`","response":"204","fields":[]}
---

`scope` is `local` (default), `global` or `others`

## Responses

- `204`
