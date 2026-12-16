---
title: "Get settings"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Check which sign-in methods are available."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/settings","input":"`anon` key","response":"200 and `{\"providers\", \"signup_enabled\", \"email_enabled\", \"email_confirmation_required\", \"mfa_enabled\", \"anonymous_sign_in_enabled\", \"password_min_length\"}`","fields":[]}
---

## Responses

- `200` `{"providers", "signup_enabled", "email_enabled", "email_confirmation_required", "mfa_enabled", "anonymous_sign_in_enabled", "password_min_length"}`
