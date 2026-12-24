---
title: "Profiles"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`COMPOSE_PROFILES` in `compose/.env` chooses the services. The profiles are the same in the gateway and in `baseveo start`; no other set of services is supported:

| Profile | Services, besides Postgres and the gateway | Needs, besides the values of the profiles above it |
| --- | --- | --- |
| `auth` | auth | `POSTGRES_PASSWORD`, `AUTH_DB_PASSWORD`, `JWT_SIGNING_KEY`, `JWT_PUBLIC_KEYS`, `ANON_KEY`, `SERVICE_ROLE_KEY`, `AUTH_SERVICE_SECRET` |
| `api` | auth, rest | `API_DB_PASSWORD`, `AUTHENTICATOR_DB_PASSWORD`, `PLATFORM_DB_PASSWORD`, `REST_SERVICE_SECRET` |
| `backend` | auth, rest, realtime, storage | `REALTIME_DB_PASSWORD`, `REALTIME_SERVICE_SECRET`, `STORAGE_SERVICE_SECRET` |
| `full` | auth, rest, realtime, storage, meta, Studio | `META_SERVICE_SECRET`; with the production overlay, `STUDIO_DOMAIN`, `DASHBOARD_USERNAME` and `DASHBOARD_PASSWORD_HASH` |

- **`auth`** is for an application with a backend of its own, which verifies the access tokens with `JWT_PUBLIC_KEYS`.
- **A service left out** answers 404 `service_disabled` through the gateway. Its database user exists but cannot log in, and its secrets can stay empty.
- **Something missing** stops the stack rather than running a smaller one: Compose names the values that every profile needs; the logs of `database-users`, `gateway` or `caddy` name the others. `COMPOSE_PROFILES` itself has no default.
- `docker compose --profile` does not work alone: the setting also reaches the gateway and Postgres.

To add services, set `COMPOSE_PROFILES` and the new secrets, then start the stack again on the same data. To remove some, stop everything first, or the containers left out would keep running:

```bash
docker compose -f compose/docker-compose.yml --profile "*" down
docker compose -f compose/docker-compose.yml up --build -d --wait
```

Both keep the volumes: accounts, tables and files are there again when their service comes back. `compose/backup.sh` refuses a profile without Storage once the stack has stored files: go back to `backend` or `full` to back up.

**Upgrading a stack set up before profiles existed:** add `COMPOSE_PROFILES=full` to `compose/.env`. Compose refuses to run until it is there.
