---
title: "Starting a project"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

Prerequisite: Docker with the compose plugin.

```bash
cd my-app
baseveo init      # creates baseveo/: config.yaml, .env (generated secrets), migrations/, seed.sql
baseveo start     # runs the project's stack and prints its URL and keys
```

`init` writes:

- `baseveo/config.yaml`, to commit: project identifier, local ports (API 54400, Postgres 54401; Studio takes the API's port + 2, 54402), exposed schema (`public`) and, under `auth`, `anonymous_sign_in` (`false` by default; `true` turns on anonymous sign-in);
- `baseveo/.env`, mode `0600` and ignored by git: Postgres passwords, the key pair that signs access tokens (`JWT_SIGNING_KEY`, for auth only, and `JWT_PUBLIC_KEYS`, for auth, gateway and realtime), `anon` and `service_role` keys, the gateway's secrets for each service, the `MFA_ENCRYPTION_KEY` that encrypts second factors (for auth only), all drawn at random for this project;
- `baseveo/.gitignore`, `baseveo/migrations/` and `baseveo/seed.sql`, sample rows that `db reset` loads (only comments at first).

No service connects to Postgres as a superuser. `start` first runs Postgres, then the `10-baseveo-users.sh` script (the same as in `baseveo-infra`), which creates the `anon`, `authenticated` and `service_role` roles and four users:

- `baseveo_authenticator` (requests of rest, storage and realtime): `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` only, owning nothing. Each request switches from it to the caller's role, so a `RESET ROLE` in a policy or function returns to it, never to the owner of your tables;
- `baseveo_api` (meta, the migrations of rest and storage, storage's own queries, as well as `db push` and `gen types`): owner of the database. Studio's SQL editor acts as this user: it reads neither the `auth` schema nor the server's files, and runs no programs;
- `baseveo_auth` (auth): owner of the `auth` schema only;
- `baseveo_realtime` (migrations and change stream of realtime): acts as `baseveo_api`, with the additional `REPLICATION` attribute.

The `baseveo` superuser (`POSTGRES_PASSWORD`) is only used by this script. The script runs again on every `start`: on a project created before these users existed, `start` draws the missing passwords into `baseveo/.env`, creates the users and transfers the superuser's objects to them. The passwords in `baseveo/.env` are also reapplied on every `start`.

Each service only accepts requests that carry its own secret, which only the gateway sends it (`AUTH_SERVICE_SECRET`, `REST_SERVICE_SECRET`, `REALTIME_SERVICE_SECRET`, `STORAGE_SERVICE_SECRET`, `META_SERVICE_SECRET`): a forged identity header sent directly to a service gets 401.

On a project created by an older version of the CLI, any command appends to `baseveo/.env` the secrets the current stack is missing, without touching the other lines. A project created when access tokens were still signed with `JWT_SECRET` thus gets a signing key pair; its `JWT_SECRET` line is no longer used and can be removed. Access tokens already issued are refused: users have to sign in again.

Each project has its own Docker stack (`baseveo-<project_id>`): several projects run side by side if they have different ports. Only the gateway, Postgres and Studio are published, on `127.0.0.1` only. Studio opens without signing in, as `supabase start`'s does: its server holds the `service_role` key and calls the gateway with it, so the key never reaches the browser, and whoever can reach `127.0.0.1` can already read `baseveo/.env`. Locally, the gateway accepts every CORS origin: each call must still carry the project's key.
