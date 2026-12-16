---
title: "Resend confirmation"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Send another sign-up confirmation email."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/resend","input":"`{\"email\", \"redirect_to\"}`","response":"202, whether or not an email is sent","fields":["email","redirect_to"]}
---

## Responses

- `202` whether or not an email is sent
