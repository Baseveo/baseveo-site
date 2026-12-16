---
title: "Anonymous sign-in"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

With `ANONYMOUS_SIGN_IN_ENABLED=true`, which needs `SIGNUP_ENABLED=true`, `POST /anonymous` creates a user without an address or password and opens a session for them (otherwise 403 `anonymous_sign_in_disabled`). Their `email` is `null`, `is_anonymous` is `true` and `app_metadata.provider` is `anonymous`; their Postgres role stays `authenticated`, and an RLS policy tells anonymous users apart with `baseveo.is_anonymous()`.

To keep their data when signing up, the user sends `PUT /user` with `email`: a confirmation link goes to that address, without a notice since there is no old address. The link (`POST /verify`, `type` `email_change`, with `token`) sets the address, confirms it, sets `is_anonymous` to `false` and adds `email` to `providers`. The account keeps its ID, and therefore its rows. The user then chooses a password through `PUT /user`, from the session the link opened and within 5 minutes, without another proof (see [Profile](../profile/)). Without SMTP, conversion answers 503 `email_disabled`; `PUT /admin/users/{id}` with `email` converts immediately.

The gateway's rate limit slows mass creation. No anonymous account is purged automatically: `GET /admin/users?anonymous=true` lists them to do it.
