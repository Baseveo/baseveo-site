---
title: "Sign in with a password"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Exchange an email address and password for a session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/token?grant_type=password","input":"`{\"email\", \"password\"}`","response":"200 and a session; 429 after 10 failed sign-ins for the address within 15 minutes, see \"Errors\"","fields":["email","password"]}
---

## Responses

- `200` a session
- `429` after 10 failed sign-ins for the address within 15 minutes, see [Errors](../errors/)
