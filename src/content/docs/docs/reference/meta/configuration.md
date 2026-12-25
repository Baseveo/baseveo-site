---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `DATABASE_URL` | required | Database connection, with the user that will run the scripts; it must be allowed to create a schema in the database |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` and `/readyz` answers 401 |
| `DB_SCHEMA` | `public` | Schema where names without a schema land; the one rest exposes |
| `MAX_ROWS` | `1000` | Maximum rows returned per statement |
| `MAX_RESULT_BYTES` | `10485760` (10 MiB) | Maximum size of the values returned by one request, all its results together; each value counts for its text plus 32 bytes. The request body has its own limit, 1 MiB |
| `STATEMENT_TIMEOUT` | `30s` | Maximum duration of a statement; a script can change it for itself |
| `QUERY_TIMEOUT` | `2m`, or `STATEMENT_TIMEOUT` if longer | Maximum duration of a request, all its statements together; a script cannot change it |
| `MAX_CONCURRENT_QUERIES` | `10` | Requests to `POST /query` that run at once, each on its own connection; keep it well under Postgres's `max_connections` |
| `PORT` | `8005` | Listening port |

`GET /healthz` answers without the gateway secret: `{"service":"meta","status":"ok","version"}`, the version being the release tag, or `dev` for a local build. Through the gateway: `GET /meta/v1/healthz` with the `service_role` key.

`GET /readyz` says whether the service can serve requests now, where `/healthz` only says that its process runs. It answers 200, or 503 when the database does not answer: `{"service":"meta","status":"unavailable","version":"v1.2.3","checks":{"database":"unavailable"}}`. The reason is in the service's log (`not ready`, then `ready again`), never in the answer. The service recovers by itself: restarting it would not help. The checks last 2 seconds at most, and nothing listens before the migrations are applied. In the image, `/meta healthcheck` asks for it and exits with 1 when the service is not ready.
