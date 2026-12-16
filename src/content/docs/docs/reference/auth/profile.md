---
title: "Profile"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

`PUT /user` accepts three fields. Each one is checked before anything changes: a refused field leaves the account as it was.

- **`data`** is merged into `user_metadata`: a key sent replaces the key of the same name, a key set to `null` is removed, the others stay. The result must not exceed 1 KiB in compact JSON (`metadata_too_large`); `app_metadata` must not exceed 512 bytes, its `provider` and `providers` keys included. Both travel in every access token, which must fit in a proxy's 8 KB header line: see [Metadata in policies](../metadata-in-policies/).
- **`password`** closes the other sessions and cancels a pending email change: that is how a stolen account is taken back.
- **`email`** requests an email change. With secure email change (`SECURE_EMAIL_CHANGE_ENABLED`, on by default), a link goes to each address, and the address changes once both are used, in either order: the first answers 200 with `{"message"}` and no session, the second answers with a session as usual. Each link warns that a change the user did not ask for is cancelled by changing the password. With `SECURE_EMAIL_CHANGE_ENABLED=false`, only the link sent to the new address confirms the change, and a notice goes to the old address; it advises changing the password, which cancels the change. A new request starts over: a confirmation of an earlier one no longer counts. The response gives the pending address in `new_email`, and it is the same whether or not the new address is free. If the address is taken at confirmation time, `POST /verify` answers 409 `email_taken`. The email's code is verified with `type` `email_change` and the account's current address, which the application knows. A second request within the minute answers 429 `rate_limited` (reason `email_sent_recently`, `Retry-After` header). Without SMTP, the request answers 503 `email_disabled`.

As soon as a user has a verified factor, `password` and `email` require an `aal2` session (403 `insufficient_aal` otherwise): a stolen password is not enough to take over the account.

`password` and `email` also require a fresh proof of identity, given for this change in this session, however recent the session: a stolen access token, or a session taken over on an unlocked device, must not be enough to lock the owner out. The proof is one of:

- `current_password`, sent with the change, for users who have a password. A wrong one answers 400 `reauthentication_not_valid` (`parameter` `current_password`) and counts as a failed sign-in of the address: 10 within 15 minutes give 429 `rate_limited` (reason `too_many_sign_in_attempts`, `Retry-After`), for sign-ins too.
- `nonce`: the six-digit code that `POST /reauthenticate` emails to the current address, for users without a password (OAuth, email links). It only works in the session that asked for it, once, within 5 minutes. At most one email per minute (429 `rate_limited`, reason `email_sent_recently`, beyond). A wrong, used or expired code answers 400 `reauthentication_not_valid` (`parameter` `nonce`) and counts as a wrong email code (see [Emails](../emails/)). `POST /reauthenticate` answers 503 `email_disabled` without SMTP and 422 `anonymous_user` for an anonymous user.
- A proof the session itself made less than 5 minutes ago: a second factor or recovery code verified in it (a new challenge, not the aal2 the session already had), or the password recovery or invitation link or code that opened it. It covers one change; a refused field does not use it.

Without a proof, `PUT /user` answers 401 `reauthentication_needed`, with `expected` `["current_password", "nonce"]`. `data` alone needs none, nor does an anonymous user giving their first address and then, in the session that confirmed it, a password. Administration routes (`service_role`) need none. An anonymous user can only choose a password after confirming an address (422 `anonymous_user`).
