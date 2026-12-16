---
title: "Provider callback"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "The provider redirects the browser here. Start the flow with the authorization URL instead of calling this endpoint directly."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/callback","input":"opened by the provider, without an API key","response":"302 to `redirect_to?code=…` or `redirect_to?error=…`","fields":[]}
---

## Responses

- `302` to `redirect_to?code=…` or `redirect_to?error=…`
