---
title: "Reset a password"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Request a recovery email. Verify the link or code, then update the password in the resulting session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/recover","input":"`{\"email\", \"redirect_to\"}`","response":"202, whether or not an email is sent","fields":["email","redirect_to"]}
---

## Responses

- `202` whether or not an email is sent
