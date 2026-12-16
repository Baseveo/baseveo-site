---
title: "Edit a user"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Change only the specified account fields. A password change or ban closes all sessions."
tableOfContents: false
authOperation: {"method":"PUT","path":"/auth/v1/admin/users/{id}","input":"`service_role` key, `{\"email\", \"password\", \"email_confirm\", \"user_metadata\", \"app_metadata\", \"ban_duration\"}`","response":"200 and the user","fields":["email","password","email_confirm","user_metadata","app_metadata","ban_duration"]}
---

## Responses

- `200` the user
