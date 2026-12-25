---
title: "Sessions and users"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

Access tokens are signed twice, with ML-DSA-65 and Ed25519, and are only valid if both signatures are: `alg` is `baseveo-ML-DSA-65-Ed25519` and `kid` names the key. A token weighs about 5 KB. Third parties can verify tokens with `baseveo-go`'s `accesstoken` package and the JWKS keys, published with type `AKP` (ML-DSA-65 then Ed25519 key in `pub`).

## Session fields

A session is `{"access_token", "token_type": "bearer", "expires_in", "expires_at", "refresh_token", "user"}`.

A refresh token works once. Using it and storing the next one is a single transaction: when auth fails in between, neither happens and the token still works. When the answer is lost after that, on a cut connection or behind a 503 or 504 from the gateway, the token is already used. Presenting it again then ends the session (`refresh_token_reused`), as for a stolen token, and the user signs in again.

## User fields

A user is `{"id", "email", "new_email", "created_at", "updated_at", "email_confirmed_at", "last_sign_in_at", "banned_until", "deleted_at", "user_metadata", "app_metadata", "is_anonymous", "factors"}`. Absent dates are `null`, as is `new_email` outside a pending email change, and `email` for an anonymous user. `factors` lists the second factors, from oldest to newest: `{"id", "friendly_name", "factor_type", "status", "created_at", "updated_at"}`.

## Token claims

Besides identity and metadata, the access token carries `aal` (`aal1` or `aal2`), `amr` (`[{"method", "timestamp"}]`, the session's authentication methods: `password`, `otp`, `magiclink`, `oauth`, `anonymous`, `totp`, `recovery_code`) and `is_anonymous`. `last_sign_in_at` changes with each new session (password, link, code, OAuth), not on refresh.

## Session expiry

Access tokens are checked by signature alone, without a database lookup, so signing out, banning a user or deleting them ends their sessions but not the access tokens already issued: those stay valid until they expire, 15 minutes by default (`ACCESS_TOKEN_LIFETIME`). Shorten that lifetime when a ban or sign-out must take effect sooner.
