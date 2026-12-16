---
title: "Users and sessions"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Sign users in with a password, update their profile and listen for session changes."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo.auth.signUp({ email, password, data: { name: 'Alice' } }); // creates the account and signs in, or null until confirmed\nawait baseveo.auth.signInWithPassword({ email, password });\nconst { data: user } = await baseveo.auth.getUser();\nawait baseveo.auth.updateUser({ data: { theme: 'dark', lang: null } }); // lang is removed\nawait baseveo.auth.updateUser({ email: newEmail, currentPassword }); // confirmed by the links sent to both addresses\nawait baseveo.auth.signOut(); // or { scope: 'global' }, or { scope: 'others' } which keeps this one\nconst { data: settings } = await baseveo.auth.getSettings(); // providers, emails, confirmation\n\nconst unsubscribe = baseveo.auth.onAuthStateChange((event, session) => {\n  // SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, USER_UPDATED or MFA_CHALLENGE_VERIFIED\n});"},{"language":"ts","code":"await baseveo.auth.updateUser({ password: newPassword, currentPassword });\n// or, without a password:\nawait baseveo.auth.reauthenticate();\nawait baseveo.auth.updateUser({ password: newPassword, nonce: codeFromTheEmail });"}]}
---

`data` becomes `user_metadata`, which the user writes themselves; `app_metadata` can only be written with the `service_role` key. Both are limited to 4 KiB and travel in the access token, where RLS policies read them through `baseveo.user_metadata()` and `baseveo.app_metadata()`. Only `app_metadata` is suitable for access decisions. A change only reaches the token on refresh: call `refreshSession()` after `updateUser({ data })` so policies see it. `updateUser` updates the session's user and announces `USER_UPDATED`.

Changing the `password` or the `email` needs a fresh proof, however recent the sign-in, or `updateUser` fails with `reauthentication_needed`. Send the user's `currentPassword`; or, for a user without a password, call `reauthenticate()`, which emails a six-digit code to their address, and send it as `nonce` from the same session within 5 minutes. A second factor verified in this session less than 5 minutes ago counts too, as does the password reset or invitation link that opened the session. A wrong password or code fails with `reauthentication_not_valid`.

By default an address change is confirmed by both addresses, each with its own link or code. For the first one, `verifyOtp` answers `data: null` and opens no session; the second one opens the session as usual.

The access token lasts 15 minutes. The SDK refreshes it on its own when less than 30 seconds remain, before the request that needs it, and only once for simultaneous calls. Tabs that share the same `storage` and `storageKey` refresh one at a time, through the Web Locks API: a tab whose session another tab has already renewed takes the new one instead of sending a spent refresh token, which would make the server revoke the session, and a tab whose session another tab has ended signs out (`SIGNED_OUT`). Another tab only notices these changes at its next refresh. A refresh refused by the server signs the user out; a network failure keeps the session.

Table requests go out with the signed-in user's token, otherwise with the API key.
