---
title: "Email links and codes"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Request a sign-in or recovery email and verify the link or code."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo.auth.signInWithOtp({ email }); // or { email, createUser: false }, or { email, data }\nawait baseveo.auth.resetPasswordForEmail(email, { redirectTo: 'https://app.example/reset' });\nawait baseveo.auth.resend({ email }); // the sign-up confirmation, again\n\n// On the page the link opens (SITE_URL, or redirectTo), with ?type=…&token=… in its URL:\nconst params = new URLSearchParams(location.search);\nawait baseveo.auth.verifyOtp({\n  type: params.get('type') as EmailLinkType,\n  token: params.get('token') ?? '',\n});\nhistory.replaceState(null, '', location.pathname); // the token must not stay in the URL\n\n// Or with the 6-digit code of the same email, typed by the user:\nawait baseveo.auth.verifyOtp({ type: 'magiclink', email, code: '123456' });"}]}
---

Each email carries a link and a 6-digit code, usable once between them. `type` is `signup`, `recovery`, `magiclink`, `email_change` or `invite`. `verifyOtp` signs the user in and announces `SIGNED_IN`; after `recovery`, the application asks for the new password and sends it with `updateUser({ password })`. When the server requires address confirmation, `signUp` returns `data: null` and the session only comes from `verifyOtp` with type `signup`, whether or not the address already had an account. `signInWithOtp`, `resetPasswordForEmail` and `resend` answer the same whether or not the address has an account, and `email_disabled` when the server has no SMTP. A refused link or code gives `invalid_link`, with `details.reason` `link_used`, `link_expired`, `unknown_link` or `invalid_code`.

`signUp`, `signInWithOtp`, `resetPasswordForEmail`, `resend`, `updateUser` (second argument, for an address change), `admin.inviteUserByEmail` and `admin.generateLink` take a `redirectTo` option: the link then opens that page instead of the server's `SITE_URL`. As for OAuth, its origin must be `SITE_URL`'s or one of `ADDITIONAL_REDIRECT_URLS`, otherwise the request fails with `invalid_redirect`. Unlike OAuth, it must be an http or https address: a mobile application gives a universal link or an app link, since `myapp://` is refused (`details.reason` `redirect_not_web`).
