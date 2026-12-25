---
title: "Postgres users"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

No service connects as a superuser. On an empty volume and on every start (`database-users`), `compose/postgres/initdb/10-baseveo-users.sh` creates the `anon`, `authenticated` and `service_role` roles, then six users:

- `baseveo_authenticator` (requests of rest, storage and realtime): `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` only, owning nothing. Each request switches from it to the caller's role, so a `RESET ROLE` in a project's policy or function returns to it, and never to the owner of the project's tables. The three services check these attributes at start-up and refuse to serve otherwise.
- `baseveo_platform` (migrations of rest and storage, and storage's own queries): owner of the internal schemas `baseveo`, `rest`, `storage` and `realtime`, of the `baseveo.*` helpers that policies call, and of the services' own tables. It is a member of `baseveo_api`, and `baseveo_realtime` is its only member.
- `baseveo_api` (meta, the project's migrations with `baseveo db push --remote`): owner of the database, and therefore of the `public` schema and of what Studio creates there. Studio's SQL editor acts as this user: it reads neither the `auth` schema nor the server's files, and runs no programs. It also owns the two tables projects write policies on, `storage.objects` and `realtime.messages`, and the `baseveo_realtime` publication, since `CREATE POLICY` and `ALTER PUBLICATION ... ADD TABLE` need their owner. It is never a member of `baseveo_platform`.
- `baseveo_auth` (auth): owner of the `auth` schema only.
- `baseveo_functions` (edge functions): owner of the `baseveo_functions` schema only. `baseveo_api` can call the two SQL functions there that call an edge function, and read nothing.
- `baseveo_realtime` (migrations and change stream of realtime): acts as `baseveo_platform`, with the additional `REPLICATION` attribute that logical replication requires.

Every profile has the six users, with the same rights, but only those of its services can log in: `baseveo_auth` in all of them, `baseveo_functions` when `FUNCTIONS_DB_PASSWORD` is set, `baseveo_realtime` in `backend` and `full`, the three others from `api` up. So in the `auth` profile, `baseveo db push --remote` cannot connect.

The `baseveo` superuser (`POSTGRES_PASSWORD`) is only used by this script and for administration.

### Internal objects

The script also installs the `baseveo_guard` event triggers, owned by the superuser. For every other user than a superuser and `baseveo_platform`, they refuse any change to an object in an internal schema, including the tables that `baseveo_api` owns there, and any change to the `baseveo_realtime` publication other than adding or removing tables. Projects may still create, change and drop their policies on `storage.objects` and `realtime.messages`, grant and revoke privileges on them, and comment on them. Indexes, triggers and rules on these tables are refused, except a trigger that calls an edge function: `CREATE TRIGGER baseveo_call_<name> AFTER ... EXECUTE FUNCTION baseveo_functions.call_on_change('<function>')`, without a `WHEN`. So neither `baseveo db push`, nor Studio, nor an older CLI that still runs its own copy of the helpers can replace or break the platform's objects: the whole push fails and nothing is applied.

`baseveo_api` owns the database, so it can change the database's settings, including its `search_path`, and the functions of the `public` schema. So that this never runs its code as another user, `baseveo_platform`, `baseveo_auth`, `baseveo_functions` and `baseveo_realtime` have their own `search_path`, set on the role (`pg_catalog, pg_temp`), which wins over the database's and which only a superuser can change. The request sessions keep the database's: they run the project's own code. Other database settings can still disturb the services, but not give `baseveo_api` their rights.

These protections do not apply to a superuser: never use `POSTGRES_PASSWORD` for migrations, Studio or applications. `baseveo db push --remote` refuses to run as a superuser, as a member of `baseveo_platform`, or on a server without the guard. `baseveo_api` owns the database, so it can still drop the database itself or the project's own objects.

### Upgrading an existing volume

The `database-users` service runs the script on every start, before the services connect. An upgrade that adds a user says so in its release notes: add the missing passwords to `compose/.env` (`PLATFORM_DB_PASSWORD` for a volume created before `baseveo_platform`, generated as above), then, with the new release's Compose files:

```bash
docker compose -f compose/docker-compose.yml down
docker compose -f compose/docker-compose.yml up --build -d --wait
```

The script creates the missing users, sets every password from `compose/.env`, transfers the superuser's objects to the service users and the internal schemas to `baseveo_platform`, keeping the privileges already granted and the project's policies, and installs the guard. Extension objects stay with their owner. It can safely be run again: to replace a password, edit it in `compose/.env` and run `docker compose up -d`, which runs the script and recreates the services that use it.

Replace `BASEVEO_DB_URL` in the CI or shell that runs `baseveo db push --remote` if it used the superuser: only `baseveo_api` is accepted. Uninstall older `baseveo` binaries from developer machines and CI images after the upgrade. They cannot change the internal objects of an upgraded server, but they cannot push to it either.
