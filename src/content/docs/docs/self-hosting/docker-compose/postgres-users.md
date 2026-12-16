---
title: "Postgres users"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

No service connects as a superuser. On first start, on an empty volume, `compose/postgres/initdb/10-baseveo-users.sh` creates the `anon`, `authenticated` and `service_role` roles, then four users:

- `baseveo_authenticator` (requests of rest, storage and realtime): `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` only, owning nothing. Each request switches from it to the caller's role, so a `RESET ROLE` in a project's policy or function returns to it, and never to the owner of the project's tables. The three services check these attributes at start-up and refuse to serve otherwise.
- `baseveo_api` (meta; migrations of rest and storage, and storage's own queries): owner of the database, and therefore of the `public` schema and of what Studio creates there. Studio's SQL editor acts as this user: it reads neither the `auth` schema nor the server's files, and runs no programs.
- `baseveo_auth` (auth): owner of the `auth` schema only.
- `baseveo_realtime` (migrations and change stream of realtime): acts as `baseveo_api`, with the additional `REPLICATION` attribute that logical replication requires.

The `baseveo` superuser (`POSTGRES_PASSWORD`) is only used by this script and for administration.

### Upgrading a volume created before these users

On an existing volume, Postgres does not rerun its initialization scripts. Add the missing passwords to `compose/.env` (`AUTHENTICATOR_DB_PASSWORD` for a volume created before `baseveo_authenticator`), then, with the stack stopped except Postgres:

```bash
docker compose -f compose/docker-compose.yml up -d postgres
docker compose -f compose/docker-compose.yml exec postgres bash /docker-entrypoint-initdb.d/10-baseveo-users.sh
docker compose -f compose/docker-compose.yml up --build -d
```

The script creates the users and transfers to them the superuser's schemas, tables, views, sequences, functions, types and publication, keeping the privileges already granted; extension objects stay with their owner. It can safely be run again, for example to change the passwords after editing them in `compose/.env`.
