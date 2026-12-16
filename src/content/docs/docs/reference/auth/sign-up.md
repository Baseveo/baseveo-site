---
title: "Sign up"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Create an account with an email address and password. If confirmation is required, verify the email before starting a session."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/signup","input":"`{\"email\", \"password\", \"data\", \"redirect_to\"}`; `data`, optional, becomes `user_metadata`; `redirect_to`: see \"Emails\"","response":"201 and a session; 202 `{\"confirmation_sent\": true}` if confirmation is mandatory (the default when SMTP is configured), even for an address already taken","fields":["email","password","data","redirect_to"]}
---

`data`, optional, becomes `user_metadata`; `redirect_to`: see [Emails](../emails/)

## Responses

- `201` a session
- `202` `{"confirmation_sent": true}` if confirmation is mandatory (the default when SMTP is configured), even for an address already taken
