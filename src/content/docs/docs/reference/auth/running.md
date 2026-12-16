---
title: "Running"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

```bash
make build && ./bin/auth generate-signing-key
```

The command prints `JWT_SIGNING_KEY`, to give to this service, and `JWT_PUBLIC_KEYS`, to give to the gateway and realtime. `./bin/auth generate-mfa-key` likewise prints an `MFA_ENCRYPTION_KEY`. Then:

```bash
DATABASE_URL=postgres://... JWT_SIGNING_KEY=... GATEWAY_SECRET=... ./bin/auth
```

For development, Mailpit catches the emails and shows them at `http://localhost:8025`. It does not offer STARTTLS, so TLS must be turned off by name:

```bash
docker run -d --rm --name mailpit -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit
SMTP_HOST=localhost SMTP_PORT=1025 SMTP_REQUIRE_TLS=false SMTP_SENDER='Baseveo <no-reply@localhost>' SITE_URL=http://localhost:3000 DATABASE_URL=postgres://... JWT_SIGNING_KEY=... GATEWAY_SECRET=... ./bin/auth
```

To change keys without downtime: add the new public key to the gateway's and realtime's `JWT_PUBLIC_KEYS`; give this service the new `JWT_SIGNING_KEY`, with the old public key in `JWT_PUBLIC_KEYS`; remove the old public key everywhere one access token lifetime later (15 minutes by default).
