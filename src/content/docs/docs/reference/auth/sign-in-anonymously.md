---
title: "Sign in anonymously"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Start a session without an email address. The user can later add an email and keep the same ID."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/anonymous","input":"`{\"data\"}`, optional, becomes `user_metadata`","response":"201 and a session for an anonymous user; see \"Anonymous sign-in\"","fields":["data"]}
---

## Responses

- `201` a session for an anonymous user; see [Anonymous sign-in](../anonymous-sign-in/)
