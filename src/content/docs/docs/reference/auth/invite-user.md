---
title: "Invite a user"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Create an account and send an invitation by email."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/invite","input":"`service_role` key, `{\"email\", \"data\", \"redirect_to\"}`","response":"201 and the user; an invitation link is sent","fields":["email","data","redirect_to"]}
---

## Responses

- `201` the user; an invitation link is sent
