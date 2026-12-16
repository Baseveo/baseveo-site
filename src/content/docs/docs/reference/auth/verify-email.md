---
title: "Verify a link or code"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Redeem an email token or a six-digit code. Only one of the two can be used."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/verify","input":"`{\"type\", \"token\"}` or `{\"type\", \"email\", \"code\"}`; `type` is `signup`, `recovery`, `magiclink`, `email_change` or `invite`","response":"200 and a session; 200 and `{\"message\"}`, without a session, for the first of the two confirmations of a secure email change","fields":["type","token","email","code"]}
---

`type` is `signup`, `recovery`, `magiclink`, `email_change` or `invite`

## Responses

- `200` a session
- `200` `{"message"}`, without a session, for the first of the two confirmations of a secure email change
