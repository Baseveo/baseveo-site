---
title: "Generate a link"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Create a link for delivery by your own server. Auth does not send an email."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/admin/generate_link","input":"`service_role` key, `{\"type\", \"email\", \"password\", \"new_email\", \"data\", \"redirect_to\"}`","response":"200 and `{\"action_link\", \"email_otp\", \"verification_type\", \"user\"}`, without an email","fields":["type","email","password","new_email","data","redirect_to"]}
---

## Responses

- `200` `{"action_link", "email_otp", "verification_type", "user"}`, without an email
