---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `DATABASE_URL` | required | The login role requests run from. It must be `NOINHERIT`, a member of `anon`, `authenticated` and `service_role` and of nothing else, and own nothing: the service checks this at start-up and refuses to serve otherwise. See "The login role" |
| `OWNER_DATABASE_URL` | required | The owner of the `rest` and `baseveo` schemas and of the `baseveo.*` helpers (`baseveo_platform` in `baseveo-infra`), used only at start-up to run the migrations. On first start it needs the right to create the request roles (a superuser, or `CREATEROLE`) |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` and `/readyz` answers 401 |
| `DB_SCHEMAS` | `public` | Exposed schemas, comma-separated; the first is the default. `auth`, `rest`, `storage`, `baseveo`, `pg_catalog` and `information_schema` are refused |
| `DB_SCHEMA` | | A single exposed schema, accepted instead of `DB_SCHEMAS`; giving both is an error |
| `MAX_ROWS` | `1000` | Maximum rows per read |
| `STATEMENT_TIMEOUT` | `10s` | Maximum duration of an SQL query |
| `PORT` | `8002` | Listening port |
