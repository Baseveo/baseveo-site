---
title: "Request a security code"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Email a code for a sensitive profile change in this session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/reauthenticate","input":"`Authorization: Bearer <access_token>` header","response":"202; emails a code to the user's address, for the `nonce` of `PUT /user` from the same session; see \"Profile\"","fields":[]}
---

## Responses

- `202` emails a code to the user's address, for the `nonce` of `PUT /user` from the same session; see [Profile](../profile/)
