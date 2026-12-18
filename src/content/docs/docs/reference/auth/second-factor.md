---
title: "Second factor"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

RFC 6238 TOTP codes (SHA-1, 6 digits, 30 seconds), those of authenticator apps. An MFA key (`MFA_ENCRYPTION_KEY` or `MFA_ENCRYPTION_KEYS`) is required; without one, the `/factors` and `/recovery-codes` routes answer 503 `mfa_disabled`.

1. `POST /factors` creates an `unverified` factor and returns its secret, only once: as text (`secret`), as an `otpauth://` URI (`uri`) and as an SVG QR code to display in an `<img>` tag (`qr_code`). `issuer`, the name shown in the app, defaults to the host of `SITE_URL`.
2. `POST /factors/{id}/challenge` opens a 5-minute challenge, tied to the request's session.
3. `POST /factors/{id}/verify` checks the code. A correct code verifies the factor if it was not verified yet, raises the session to `aal2` and returns a new session; the previous access token stays `aal1` until it expires, and a refresh keeps the level.

The codes of the previous and next steps are also accepted, but a code already accepted for a factor is refused, even if still displayed. A challenge can be used only once and stops working after 5 wrong codes. A user gets at most 10 wrong codes over any 15 minutes, TOTP and recovery codes together and whatever the number of challenges: beyond that, `POST /factors/{id}/verify` and `POST /recovery-codes/verify` answer 429 `rate_limited`, reason `too_many_factor_attempts`, with `Retry-After` set to when the oldest wrong code leaves the window, even for a correct code. Codes refused this way do not count, and a correct code clears the count. `friendly_name` (100 characters at most) is unique among a user's factors, of which there are at most 10; only one can stay unverified, and creating another one replaces it.

As soon as a factor is verified, enrolling another one or deleting one requires an `aal2` session (403 `insufficient_aal`). An administrator deletes the factor of a user who lost their device through `DELETE /admin/users/{id}/factors/{factor_id}`. An anonymous user cannot enroll a factor (403 `anonymous_user`).

The secret is encrypted with AES-256-GCM under the MFA key, with a random nonce, bound to the factor's ID and to the key's ID: a copy of the database alone does not give away the second factors. Losing the key makes the factors unusable: start the service without any MFA key, then delete them through the administration route. To replace the key, see "Rotating the MFA key".

## Recovery codes

Recovery codes stand in for the second factor of a user who lost their device, without waiting for an administrator.

1. `POST /recovery-codes` returns 10 codes such as `7k2mq-x9df4`, only once: the application shows them to the user, who keeps them somewhere safe. It needs a verified factor (422 `no_verified_factor` otherwise) and an `aal2` session, and replaces any previous codes.
2. After a sign-in with their password, a user without their device sends one of them to `POST /recovery-codes/verify`, in place of a challenge and a TOTP code. A correct code raises the session to `aal2` (`amr` method `recovery_code`) and returns a new session, with which the user deletes the lost factor and enrolls a new one. A code works once; a wrong or used code gives 400 `mfa_verification_failed` with reason `invalid_code`.
3. `GET /recovery-codes` returns how many codes remain unused and when they were created (`null` without codes), so that the application can suggest new ones when few remain.

A code has 10 characters of Crockford's base32 (50 bits): hyphens, spaces and capitals are ignored, and `i`, `l` and `o` are read as `1`, `1` and `0`. Only an HMAC-SHA256 of each code, under a key derived from the MFA key and bound to the user, is stored, with the ID of that key: a copy of the database alone does not give away the codes. Deleting a user's last verified factor, by the user or an administrator, deletes their codes.

## Rotating the MFA key

Several MFA keys can be configured: all of them open secrets and recognize recovery codes, and the one named by `MFA_ENCRYPTION_KEY_ID` encrypts new ones. `MFA_ENCRYPTION_KEY`, the single key of earlier versions, is the key `legacy`. To replace it:

1. Deploy this version everywhere with the current key alone. Nothing changes in the database apart from the new `key_id` columns.
2. Generate a key (`auth generate-mfa-key`) and add it to every instance, still writing with the current key: `MFA_ENCRYPTION_KEYS=2027:<new key>` and `MFA_ENCRYPTION_KEY_ID=legacy`. Restart them all before going on, so that every instance reads the new key before any of them writes with it.
3. Write with the new key on every instance: `MFA_ENCRYPTION_KEY_ID=2027`.
4. Run `auth mfa-keys rotate` once, with the same settings. It reseals every TOTP secret under the writing key in batches (`-batch-size`, 500 by default), each change applying only to the secret it read, so sign-ins go on meanwhile. Stopped, it resumes from what is left when run again. Its log gives counts and the IDs of the factors it could not open, never a secret.
5. Run `auth mfa-keys status`: for each key, how many factors and unused recovery codes still need it. Recovery codes cannot be resealed, since only their digests are stored: the previous key stays needed until those codes are used or generated again. Ask the users concerned to generate new codes, or delete the codes after warning them.
6. Remove the previous key once `status` shows nothing left for it. Keep it, with the backups, as long as a backup taken before the rotation may be restored: a restored factor or code needs the key that wrote it.

The service refuses to start when a factor or an unused recovery code needs a key that is not configured, and names the key with its counts. Up to step 2, an earlier version can be put back as it is. From step 3, first write with `legacy` again and run `auth mfa-keys rotate`, then put back the earlier version: recovery codes generated under the new key will not work with it, and their users have to generate them again.
