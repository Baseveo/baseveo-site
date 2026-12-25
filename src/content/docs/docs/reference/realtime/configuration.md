---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `PORT` | `8003` | Listening port |
| `DATABASE_URL` | required | The login role visibility checks run from: `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` and of nothing else, owning nothing (checked at start-up). A `RESET ROLE` in a project's policy then stops at this role. `baseveo-infra` creates it as `baseveo_authenticator`; the `baseveo-rest` README shows the two statements |
| `OWNER_DATABASE_URL` | required | Postgres database, with `wal_level=logical`; the user must have the `REPLICATION` attribute (`baseveo_realtime`, acting as `baseveo_platform`, in `baseveo-infra`). Auth must let this user itself run `auth.open_credentials`, for the pages of server-rendered applications; without it, only their tokens are refused. Runs the migrations, the change stream and the service's own catalog reads, none of which run project SQL. When it is not the owner of the database, it must be a member of it: the migrations hand `realtime.messages` and the `baseveo_realtime` publication to the database owner, who writes the project's policies and publishes its tables |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` and `/readyz` answers 401 |
| `JWT_PUBLIC_KEYS` | required | Public keys of the access tokens sent in `auth` (hybrid ML-DSA-65 + Ed25519 signature), comma-separated; `auth generate-signing-key` prints them |
| `JWT_ISSUER` | `baseveo-auth` | Expected token issuer |
| `DB_SCHEMA` | `public` | Broadcast schema; internal schemas are refused |
| `STATEMENT_TIMEOUT` | `10s` | Timeout of a visibility check |
| `MAX_SUBSCRIPTIONS` | `100` | Subscriptions and channels per connection |
| `PUBLIC_CHANNELS` | `true` | `false` only accepts private channels |
| `MAX_MESSAGES_PER_SECOND` | `100` | Messages a client sends per second |
