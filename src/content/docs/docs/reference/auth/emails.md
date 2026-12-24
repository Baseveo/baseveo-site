---
title: "Emails"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

When `SMTP_HOST` is set, sign-up sends a confirmation email, `POST /recover` a reset email and `POST /otp` a sign-in email. Without it, `POST /resend`, `POST /recover` and `POST /otp` answer 503 `email_disabled`.

Each email carries a link and a 6-digit code. The link opens `SITE_URL` with the `type` (`signup`, `recovery`, `magiclink`, `email_change` or `invite`) and `token` parameters; the application's page immediately calls `POST /verify` with these two values, removes the token from the URL and keeps the session it receives. The code is for when the link would open elsewhere, for example in a mobile application: it sends it to `POST /verify` with the type and the address. For a reset, the application then asks for the new password and sends it to `PUT /user`.

Every request that sends or generates a link (`POST /signup`, `/resend`, `/recover`, `/otp`, `PUT /user` with `email`, `POST /invite`, `POST /admin/generate_link`) accepts an optional `redirect_to`: the link then opens this page instead of `SITE_URL`, with `type` and `token` added to its own query parameters. It follows the OAuth rule: the origin of `SITE_URL` or of one of the web addresses of `ADDITIONAL_REDIRECT_URLS`. Any other address answers 400 `invalid_redirect` (`parameter` `redirect_to`) before anything else, so the answer does not depend on which accounts exist.

Unlike OAuth, email links only open web addresses: an application address (`myapp://…`) answers 400 `invalid_redirect` with reason `redirect_not_web`, even when it is listed. Any application can claim a scheme, and a link token has no PKCE verifier to keep it useless to the wrong one. A mobile application uses a universal link (iOS) or an app link (Android) instead: an https address on its domain, which the operating system only gives to the application that proves it owns the domain. List that origin in `ADDITIONAL_REDIRECT_URLS`.

The link and the code of the same email can only be used once between them; they expire after 24 h (confirmation, email change, invitation) or 1 h (reset, sign-in), and requesting new ones invalidates the previous ones. A code stops working after 5 wrong attempts. An account accepts at most 20 failed codes over any 24 hours, all types together: beyond that, `POST /verify` with a code answers 429 `rate_limited`, reason `too_many_code_attempts`, with `Retry-After` set to when the oldest failure leaves the window, even for a correct code, which would otherwise tell which guess was right. Codes refused this way do not count, and a successful code does not reset the count. Links keep working: the user signs in with the link of the same email. An account receives at most one email per minute and per purpose. Using a link or a code confirms the address.

`POST /otp` creates an account without a password for an unknown address, unless `"create_user": false`. A password sign-in to such an account fails like a wrong password; the user can choose one through `PUT /user`.

When a still unconfirmed account is confirmed by a sign-in or reset email, rather than by its sign-up email, its password is erased and its sessions are revoked: someone who registered another person's address thus loses access.

When SMTP is configured, confirmation is mandatory unless `EMAIL_CONFIRMATION_REQUIRED=false`: sign-up returns no session and a password sign-in to an unconfirmed account answers `email_not_confirmed`. Sign-up answers 202 with the same body whether the address is new or already taken, so accounts are not revealed; for a taken address that is not confirmed yet, a new confirmation email goes out, and a confirmed account receives nothing. Accounts created through `POST /admin/users` are confirmed automatically.

Without mandatory confirmation, either because SMTP is not configured or because `EMAIL_CONFIRMATION_REQUIRED=false`, `POST /signup` answers 409 `email_taken` to an address that is already registered, and the service logs a warning at startup. An identical response in both cases is impossible: a successful sign-up opens a session, which cannot be handed out for an existing account, and without an email nothing else can tell the owner of the address apart from someone else. GoTrue does the same. The gateway's rate limit then only slows enumeration; set up SMTP and keep confirmation mandatory in production.

## Email delivery

A successful response means the email is stored in the database (`auth.email_deliveries`), not that it has arrived. Each instance then sends the waiting emails over at most `EMAIL_CONCURRENCY` connections at once:

| Outcome of an attempt | What happens |
| --- | --- |
| The server takes the email | `sent` |
| The server cannot be reached, refuses the credentials, does not offer STARTTLS, or answers 4xx | Tried again after 10 s, 30 s, 1 min, 2 min, 5 min, 15 min, then every 30 min, until the link of the email expires: `expired` |
| The server refuses the sender, the recipient or the content (5xx) | `failed`, not tried again |
| The whole email was handed over but the reply was lost, or the service was killed meanwhile | Tried once more, with the same `Message-ID`; if that outcome is lost too, `uncertain` |

**An email can therefore arrive twice**, with the same link: when the server's last reply is lost, nothing tells whether it took the email. An email whose link was used, replaced by a newer one, cancelled or expired is never sent, nor is the email of a deleted account. A notice, which has no link, is worth sending for 24 hours.

**Full queue.** Once `EMAIL_QUEUE_LIMIT` emails are waiting, all instances together, requests that send one answer 503 `email_queue_full` with `Retry-After`, for any address, before anything is looked up or changed: the answer reveals no account, and earlier links keep working. Concurrent requests can go slightly beyond the limit. Sign-up goes on without its email when confirmation is not mandatory; `POST /resend` sends it later.

**Restart.** On shutdown the service starts no new attempt, gives those in progress 5 seconds, and leaves the rest in the database for the next start. An attempt whose process was killed is taken again 2 minutes later.

**Confidentiality.** The recipient, subject and content are encrypted (AES-256-GCM) with a key derived from `JWT_SIGNING_KEY`, and erased as soon as the email is sent or given up. After a change of `JWT_SIGNING_KEY`, the few emails still waiting under the old key are not sent, and their users ask for a new one; to avoid it, wait until `auth emails status` shows nothing waiting. The rest of the row (account ID, kind, status, dates, reason) is deleted after 24 hours, see [Cleanup](../cleanup/). Logs name an email by its ID and kind, with a reason such as `smtp_recipient: reply 550`, never by its recipient, subject or content.

**Watching it.** `auth emails status` counts the emails by status and gives the age of the oldest one waiting. In the logs, alert on:

- `emails are waiting`: logged every minute while the oldest email has waited for more than 5 minutes, or the queue is 80% full. The mail server is unavailable or too slow: see the reasons of `email not sent yet`, and raise `EMAIL_CONCURRENCY` if the server accepts more connections;
- `email not sent`: a refusal, or an outcome lost twice;
- `emails ended without being sent`: links expired before the server took their email.

Nothing needs to be done once the server is back: the waiting emails go out by themselves, at their next attempt.

## Email templates

Emails are in plain text and in English by default. To change them, point `EMAIL_TEMPLATES_DIR` at a directory holding, for each email to change, up to three files:

- `<kind>.subject.txt`: the subject, on one line;
- `<kind>.txt`: the plain-text content;
- `<kind>.html`: optional, an HTML version, sent along with the text (`multipart/alternative`); it requires `<kind>.txt`, which mail clients that do not show HTML display instead.

`<kind>` is `confirmation` (sign-up), `recovery` (`POST /recover`), `magic_link` (`POST /otp`), `email_change` (sent to the new address), `invite` (`POST /invite`), `email_change_notice` (sent to the current address during an email change without secure email change, without a link), `reauthentication` (`POST /reauthenticate`, with a code and without a link) or `email_change_current` (sent to the current address during a secure email change, which it confirms too). A missing file keeps the built-in one, which [`internal/emailtemplate/defaults`](https://github.com/Baseveo/baseveo-auth/blob/main/internal/emailtemplate/defaults) holds and which can be copied as a starting point.

Files are Go templates ([`text/template`](https://pkg.go.dev/text/template) for the subject and text, [`html/template`](https://pkg.go.dev/html/template) for HTML, which escapes what it inserts). They can show:

| Value | Content |
| --- | --- |
| `{{.Link}}` | Link that opens `SITE_URL`, or the request's `redirect_to`, with the token; empty in `email_change_notice` and `reauthentication` |
| `{{.Code}}` | 6-digit code; empty in `email_change_notice` |
| `{{.Email}}` | Address of the account; for `email_change`, the current address (empty for an anonymous user) |
| `{{.NewEmail}}` | Requested address, in `email_change`, `email_change_current` and `email_change_notice` |
| `{{.SiteURL}}` | `SITE_URL` |

The service checks the templates at startup and refuses to start on an unknown file name, a syntax error, an unknown value, an empty subject or one on several lines, or an email with a link whose text shows neither `{{.Link}}` nor `{{.Code}}`. Names starting with a dot are ignored. `user_metadata` is not available: a stranger could otherwise write the text of an email sent to someone else's address.

With Docker Compose, mount the directory read-only into the container and set the variable:

```yaml
  auth:
    environment:
      EMAIL_TEMPLATES_DIR: /etc/baseveo/email-templates
    volumes:
      - ./email-templates:/etc/baseveo/email-templates:ro
```
