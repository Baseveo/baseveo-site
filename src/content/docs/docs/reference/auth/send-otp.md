---
title: "Send a magic link"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Email a sign-in link and a one-time code. Set create_user to false to limit sign-in to existing accounts."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/otp","input":"`{\"email\", \"create_user\", \"data\", \"redirect_to\"}`; `create_user` is `true` by default, `data` becomes the `user_metadata` of a created account; with `SIGNUP_ENABLED=false` no account is created","response":"202, whether or not an email is sent","fields":["email","create_user","data","redirect_to"]}
---

`create_user` is `true` by default, `data` becomes the `user_metadata` of a created account; with `SIGNUP_ENABLED=false` no account is created

## Responses

- `202` whether or not an email is sent
