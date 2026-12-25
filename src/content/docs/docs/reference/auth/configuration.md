---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `DATABASE_URL` | required | Postgres; the service creates and migrates the `auth` schema at startup |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` and `/readyz` answers 401 |
| `JWT_SIGNING_KEY` | required | Private key that signs access tokens; only this service holds it. `auth generate-signing-key` creates one |
| `JWT_PUBLIC_KEYS` | empty | Other public keys still accepted, comma-separated, for example the old key during a rotation |
| `JWT_ISSUER` | `baseveo-auth` | `iss` claim |
| `ACCESS_TOKEN_LIFETIME` | `15m` | Access token lifetime |
| `REFRESH_TOKEN_LIFETIME` | `720h` | Refresh token lifetime |
| `SSR_SESSION_INACTIVITY` | `168h` | How long a session of a server-rendered application lasts without a request; at least `10m`, at most `SSR_SESSION_LIFETIME` |
| `SSR_SESSION_LIFETIME` | `720h` | How long such a session lasts in any case. A change applies to new sessions |
| `SMTP_HOST` | empty: emails disabled | SMTP server |
| `SMTP_PORT` | `587` | `465` for TLS from the start of the connection; otherwise STARTTLS, which the server must offer (see `SMTP_REQUIRE_TLS`) |
| `SMTP_REQUIRE_TLS` | `true` | `true` refuses to send to a server that does not offer STARTTLS on a port other than 465: the email waits and is tried again (see "Email delivery"), and the failure is logged with the reason `starttls_not_offered`. `false` sends in clear to such a server, only for a local test server such as Mailpit (see [Running](../running/)); the service logs a warning at startup when `SMTP_HOST` is then neither `localhost` nor a loopback address |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | empty | SMTP credentials, only sent over an encrypted connection (or to localhost) |
| `SMTP_SENDER` | required with `SMTP_HOST` | Sender, for example `Baseveo <no-reply@example.com>` |
| `SITE_URL` | required with `SMTP_HOST` or an OAuth provider | Application page opened by links, and default return after OAuth, in http or https |
| `ADDITIONAL_REDIRECT_URLS` | empty | Other addresses OAuth can return to, comma-separated: web origins (for example `http://localhost:3000`), which email links can also open, and native application addresses (for example `myapp://auth/callback`) |
| `PUBLIC_URL` | required with an OAuth provider | Public address of the gateway; register `PUBLIC_URL/auth/v1/callback` with each provider |
| `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET` | empty | Enables Google sign-in |
| `OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET` | empty | Enables GitHub sign-in |
| `OAUTH_MICROSOFT_CLIENT_ID`, `OAUTH_MICROSOFT_CLIENT_SECRET` | empty | Enables Microsoft sign-in |
| `OAUTH_MICROSOFT_TENANT` | `common` | `common`, `organizations` (work and school accounts), `consumers` (personal accounts), or one tenant's ID or domain |
| `OAUTH_APPLE_CLIENT_ID`, `OAUTH_APPLE_TEAM_ID`, `OAUTH_APPLE_KEY_ID`, `OAUTH_APPLE_PRIVATE_KEY` | empty | Enables Sign in with Apple: Services ID, team ID, key ID and the content of the `.p8` key file (line breaks may be written `\n`) |
| `OAUTH_OIDC_PROVIDERS` | empty | Names of the OpenID Connect providers, comma-separated: lowercase letters, digits and `_`, 32 characters at most, other than `google`, `github`, `apple`, `microsoft`, `email` and `anonymous` |
| `OAUTH_<NAME>_ISSUER` | required for each OpenID Connect provider | Issuer URL, in https (http only on `localhost`, for development) |
| `OAUTH_<NAME>_CLIENT_ID`, `OAUTH_<NAME>_CLIENT_SECRET` | required for each OpenID Connect provider | Baseveo's client at the provider |
| `OAUTH_<NAME>_SCOPES` | `email` | Scopes requested besides `openid`, separated by commas or spaces |
| `EMAIL_CONFIRMATION_REQUIRED` | `true` with `SMTP_HOST`, `false` without | `true` refuses sign-in until the address is confirmed, and keeps sign-up from revealing accounts; requires `SMTP_HOST`. `false` opens a session at sign-up but answers 409 `email_taken` to a registered address |
| `EMAIL_TEMPLATES_DIR` | empty: built-in templates | Directory of email templates, see [Email templates](../emails/#email-templates); requires `SMTP_HOST` |
| `EMAIL_QUEUE_LIMIT` | `10000` | Emails that may wait, all instances together, before requests that send one answer 503 `email_queue_full`; from 1 to 1000000. See "Email delivery" |
| `EMAIL_CONCURRENCY` | `4` | SMTP connections an instance opens at once, from 1 to 100; stay under what the mail server allows |
| `MFA_ENCRYPTION_KEY` | empty: second factor disabled | Base64 AES-256 key that encrypts TOTP secrets and keys the digests of recovery codes, the key `legacy`; `auth generate-mfa-key` creates one. Keep it outside the database, and do not lose it |
| `MFA_ENCRYPTION_KEYS` | empty | Other MFA keys, as `ID:key` separated by commas or new lines; an ID has 1 to 32 lowercase letters, digits, `-` or `_`. See "Rotating the MFA key" |
| `MFA_ENCRYPTION_KEYS_FILE` | empty | File holding the value of `MFA_ENCRYPTION_KEYS`, for a secrets manager or a Docker secret; not with `MFA_ENCRYPTION_KEYS` |
| `MFA_ENCRYPTION_KEY_ID` | the only key | ID of the key that encrypts; required with more than one key |
| `SIGNUP_ENABLED` | `true` | `false` for an application open by invitation only: `POST /signup` answers 403 `signup_disabled`, and email codes and OAuth sign-in reach existing accounts only (an unknown address gets no email, and OAuth comes back with `error=signup_disabled`). `POST /invite` and `POST /admin/users` still create users |
| `ANONYMOUS_SIGN_IN_ENABLED` | `false` | `true` opens `POST /anonymous`; needs `SIGNUP_ENABLED=true` |
| `UNCONFIRMED_USER_RETENTION` | `0`: kept | How long an account that never confirmed its address nor signed in is kept, see [Cleanup](../cleanup/); at least `24h`, for example `168h` |
| `SECURE_EMAIL_CHANGE_ENABLED` | `true` | Both the current and the new address confirm an email change; `false` lets the new address confirm it alone, with a notice to the current one. See [Profile](../profile/) |
| `PASSWORD_MIN_LENGTH` | `15` | Fewest characters a password may have, from 8 to 64. Below 15, NIST SP 800-63B expects a second factor; `GET /settings` returns the value so that sign-up forms can show it |
| `PORT` | `8001` | Listening port |
