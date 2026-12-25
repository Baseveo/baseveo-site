---
title: "Sessions of server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

The server of an application can sign users in without giving their browser any token. The browser holds one opaque credential in an `HttpOnly` cookie, and the gateway has it checked here on every request. The guide for applications is [Server rendering](https://baseveo.com/docs/guides/server-rendering/).

The gateway names the application in the `X-Baseveo-Application` header, once it has checked the application's key. The routes then keep their inputs, with these differences:

- a route that opens a session answers `{"user", "session": {"credential", "expires_at"}}` instead of tokens, `expires_at` being the end of the session in RFC 3339;
- `grant_type=refresh_token` answers 400 `unsupported_grant_type`: there is nothing to refresh;
- routes for a signed-in user take the caller from the session that the gateway checked, not from an access token. Their refusals are 401 `invalid_session`.

The credential is `bvs_` followed by 256 random bits. Only its SHA-256 is stored. It never changes with time, only in two cases:

- **A second factor or a recovery code** gives a new credential at `aal2`. The old one keeps working at its own level, without the fresh proof, until the new one is first used; so an answer lost on the way costs another code, not the session.
- **A password change** answers with a new credential, and the old one stops at once. The new password, the end of the other sessions and the new credential are one transaction.

A session ends after `SSR_SESSION_INACTIVITY` without a request, and after `SSR_SESSION_LIFETIME` in any case. Both limits are checked on every request. The last use is written at most every 5 minutes, so that a session can end up to 5 minutes before its full inactivity limit, never after. A sign-out, a ban or a deletion applies to every check that starts after it.

`POST /internal/sessions/resolve` is that check. It needs `X-Baseveo-Internal: gateway`, which the gateway only adds to its own calls, and answers 404 `not_found` without it. The claims are those of an access token, with `credential_id` in addition, which names the credential and is not a secret. The check reads the database in one statement. When it cannot, it answers 503 `session_check_unavailable`, which says nothing about the session: the browser keeps its cookie.

For a call of an edge function, the gateway asks with `"access_token": true`. The answer then also holds an access token of 5 minutes at most, which never outlives the session. The function calls the API with it as the user, and never sees the credential. Like any access token, it lasts until it expires, even if the session ends before.

## Realtime

The page connects to realtime itself. The application's server gives it the token of `POST /realtime-token`: an access token of 5 minutes at most, with the audience `baseveo-realtime`, that every other service refuses. It names the credential of the request in `credential_id`.

`auth.open_credentials(uuid[])` returns which of these credentials are still accepted, so that realtime closes the connections of the others: signed out, banned, deleted, expired, or replaced by a password change or a second factor. The inactivity limit is not part of it, since asking for a token is a use of the session. Only `baseveo_realtime`, the login of realtime in `baseveo-infra`, may run it, and it has no other right in the `auth` schema than to name it. That login acts as `baseveo_platform` by default: realtime calls the function after `SET ROLE NONE`. A database where the role is created after auth's migrations needs `GRANT USAGE ON SCHEMA auth` and `GRANT EXECUTE ON FUNCTION auth.open_credentials(uuid[])` to it.

## Routes for the server of an application

| Route | Response |
| --- | --- |
| `GET /auth/v1/session` | 200 and `{"user", "session": {"aal", "amr"}}`: how the user signed in, which other clients read in their access token |
| `POST /auth/v1/realtime-token` | 200 and `{"token", "expires_at"}`; see "Realtime" |
