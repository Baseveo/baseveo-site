---
title: "Start OAuth sign-in"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Open the authorization URL in the browser. Keep the PKCE verifier for the code exchange."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/authorize?provider&redirect_to&code_challenge&code_challenge_method=S256","input":"opened by the browser, without an API key","response":"302 to the provider","fields":[]}
---

## Responses

- `302` to the provider
