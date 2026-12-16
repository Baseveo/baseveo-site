---
title: "Refresh a session"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Exchange the refresh token for a new session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/token?grant_type=refresh_token","input":"`{\"refresh_token\"}`","response":"200 and a new session","fields":["refresh_token"]}
---

## Responses

- `200` a new session
