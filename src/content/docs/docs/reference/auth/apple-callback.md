---
title: "Apple callback"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Apple posts a form to this endpoint. The browser then returns to your application."
tableOfContents: false
authOperation: {"method":"POST","path":"/auth/v1/callback","input":"form posted by Apple, without an API key","response":"303 to `redirect_to?code=…` or `redirect_to?error=…`","fields":[]}
---

## Responses

- `303` to `redirect_to?code=…` or `redirect_to?error=…`
