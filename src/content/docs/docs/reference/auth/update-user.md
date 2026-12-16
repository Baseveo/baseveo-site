---
title: "Update the current user"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Change profile metadata, email or password. Changing credentials requires fresh proof of identity."
tableOfContents: false
authOperation: {"method":"PUT","path":"/auth/v1/user","input":"`Authorization: Bearer <access_token>` header, `{\"password\", \"email\", \"data\", \"redirect_to\", \"current_password\", \"nonce\"}`, at least one of the first three","response":"200 and the user; see \"Profile\"","fields":["password","email","data","redirect_to","current_password","nonce"]}
---

## Responses

- `200` the user; see [Profile](../profile/)
