---
title: "Configuration"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
---

| Variable | Default | Role |
| --- | --- | --- |
| `DATABASE_URL` | required | Database connection, with the user that will run the scripts |
| `GATEWAY_SECRET` | required | The service's own secret, which the gateway sends in `X-Baseveo-Gateway-Secret`; at least 32 bytes. Without it, every route except `/healthz` answers 401 |
| `DB_SCHEMA` | `public` | Schema where names without a schema land; the one rest exposes |
| `MAX_ROWS` | `1000` | Maximum rows returned per statement |
| `STATEMENT_TIMEOUT` | `30s` | Maximum duration of a statement |
| `PORT` | `8005` | Listening port |

`GET /healthz` answers without the gateway secret: `{"service":"meta","status":"ok","version"}`, the version being the release tag, or `dev` for a local build. Through the gateway: `GET /meta/v1/healthz` with the `service_role` key.
