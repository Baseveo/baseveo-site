---
title: "Errors"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

Error format: `{"error", "message"}`, plus optional fields that only appear when they have a value: `reason` (precise case), `parameter` (body field or URL parameter involved, or `body`), `position` (character of the JSON body where parsing failed, starting at 1), `expected` (accepted values) and `suggestion` (closest accepted value).

## invalid_request

`invalid_json`, `unknown_field`, `invalid_field_type`, `body_too_large` (status 413, over 1 MiB), `unknown_link_type`, `invalid_field_combination`, `invalid_code_challenge`, `invalid_integer`, `empty_update`, `metadata_too_large`, `reserved_metadata_key`, `unknown_scope`, `invalid_duration`, `invalid_boolean`, `unknown_factor_type`, `friendly_name_too_long`, `missing_application_key`

## mfa_verification_failed

`unknown_challenge` (unknown challenge, or one from another factor or another session), `challenge_expired`, `challenge_used`, `too_many_attempts`, `invalid_code` (wrong code or one already accepted, TOTP or recovery code)

## rate_limited

`email_sent_recently`, `too_many_code_attempts` (see [Emails](../emails/)), `too_many_factor_attempts` (see [Second factor](../second-factor/)), `too_many_sign_in_attempts` (below); status 429, with `Retry-After`

## invalid_grant

`invalid_credentials` (unknown email or wrong password, without distinction), `unknown_refresh_token`, `refresh_token_expired`, `refresh_token_reused` (the session is then closed), `session_revoked` (also for a sign-in under way, see "Revocation"), `invalid_auth_code`, `code_verifier_mismatch`, `user_not_found` (account deleted between the OAuth code and its exchange)

## invalid_link

`unknown_link` (unknown link or one replaced by a more recent email), `link_used`, `link_expired`, `invalid_code` (wrong, expired or exhausted code, or unknown address, without distinction)

## weak_password

`password_too_short` (fewer than `PASSWORD_MIN_LENGTH` characters, 15 by default), `password_too_long` (more than 256 bytes), `password_too_common` (in the embedded list of leaked passwords), `password_contains_email` (contains the address, or the part before `@` from 4 characters)

## invalid_token

`missing_token`, `invalid_token`, `token_expired` (refresh the session), `user_not_found` (account deleted since), `session_revoked` (session closed during a factor verification)

## invalid_session

status 401, for a server-rendered application only: `unknown_session` (no session, an unknown credential, or one of another application), `session_expired`, `session_revoked` (signed out, or user banned or deleted), `session_replaced` (the session has a newer credential)

## not_found

`unknown_route`


## Password requirements

Password rules follow NIST SP 800-63B: length first, no composition rules. The minimum length is 15 characters by default, what NIST asks of a password that is the only factor; `PASSWORD_MIN_LENGTH` lowers it to 8 at least, NIST's minimum for a password used with a second factor, for applications that cannot impose 15 characters. The list of common passwords is embedded (`internal/password/common_passwords.txt.gz`, about 477,000 entries, decompressed on the first check): no password, nor any part of its hash, leaves the service. It comes from SecLists' "1 million" list (MIT license, see `common_passwords.LICENSE`), reduced to entries of 8 characters or more, in lowercase; the comparison ignores case.

## Other errors

Other values of `error`, without `reason`: `invalid_email`, `email_taken`, `reauthentication_needed` (401), `reauthentication_not_valid`, `unsupported_grant_type`, `unsupported_provider`, `invalid_redirect`, `invalid_state`, `email_not_confirmed`, `email_disabled`, `email_queue_full` (503, with `Retry-After`, see "Email delivery"), `links_disabled`, `user_banned` (status 403), `mfa_disabled` (503), `insufficient_aal` (403), `anonymous_user`, `anonymous_sign_in_disabled` (403), `signup_disabled` (403, from `POST /signup` with `SIGNUP_ENABLED=false`), `factor_not_found` (404), `factor_name_taken` (409), `too_many_factors` (422), `no_verified_factor` (422), `method_not_allowed` (with the `Allow` header), `missing_identity`, `session_check_unavailable` (503), `forbidden`, `user_not_found` and `internal_error`.

A reason is only precise if it reveals nothing about other accounts: a link, a refresh token or an authorization code are random secrets that only their holder can present, whereas an address and a six-digit code can be guessed. The one exception is `too_many_code_attempts`: it tells that someone has been guessing codes, but only to a caller who already knows the address and sends codes for it.

## Sign-in limits

Password sign-in accepts at most 10 failures for one address over any 15 minutes, counted by address whether or not it has an account: beyond that, `POST /token?grant_type=password` answers 429 `rate_limited`, reason `too_many_sign_in_attempts`, with `Retry-After` set to when the oldest failure leaves the window, even for the right password. The answer is the same for an address without an account, so it reveals none. Refused attempts do not count, and the right password clears the count. Other ways to sign in, such as a link by email, keep working meanwhile. The gateway limits each client address too; this limit also slows guesses spread over many addresses.
