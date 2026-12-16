---
title: "OAuth"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Redirect to a provider and exchange the returned code for a session."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"// Sends the browser to GitHub; it comes back to redirectTo with ?code=…\nawait baseveo.auth.signInWithOAuth({\n  provider: 'github',\n  redirectTo: 'https://app.example/callback',\n});\n\n// On the redirectTo page:\nconst params = new URLSearchParams(location.search);\nconst code = params.get('code');\nif (code !== null) {\n  await baseveo.auth.exchangeCodeForSession(code);\n  history.replaceState(null, '', location.pathname); // the code must not stay in the URL\n}"}]}
---

The SDK uses PKCE: `signInWithOAuth` keeps a secret verifier in `storage` under `<storageKey>-code-verifier`, and `exchangeCodeForSession` sends it with the code, then forgets it. The page that comes back must therefore use the same `storage` and `storageKey`; without a `storage`, only the same client can finish the sign-in, for example after a popup opened with `skipBrowserRedirect: true`, which returns the address without leaving the page. The code works once and for 5 minutes. `redirectTo` must have the origin of the server's `SITE_URL` or of one of its `ADDITIONAL_REDIRECT_URLS`; it defaults to `SITE_URL`. `getSettings()` lists the configured providers. A sign-in refused at the provider comes back with `?error=access_denied`, an unverified address at the provider with `?error=email_not_verified`. Web Crypto is required, which browsers only give to https and localhost pages (`crypto_unavailable` otherwise).

An email change keeps the current address until the link sent to the new one is used; meanwhile the new one is shown in `user.new_email`. It requires email sending on the server side (`email_disabled` otherwise) and answers `rate_limited` if it follows the previous one by less than a minute.
