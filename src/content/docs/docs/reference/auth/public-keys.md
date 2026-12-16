---
title: "Get public keys"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Retrieve the public keys used to verify access tokens."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/.well-known/jwks.json","input":"","response":"200 and `{\"keys\"}`, the accepted public keys; public cache of 5 minutes","fields":[]}
---

## Responses

- `200` `{"keys"}`, the accepted public keys; public cache of 5 minutes
