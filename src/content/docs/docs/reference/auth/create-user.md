---
title: "Create a user"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Create a confirmed account without opening a session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/admin/users","input":"`service_role` key, `{\"email\", \"password\"}`","response":"201 and the user, without a session","fields":["email","password"]}
---

## Responses

- `201` the user, without a session
