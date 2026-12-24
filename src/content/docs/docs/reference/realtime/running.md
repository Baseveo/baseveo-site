---
title: "Running"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

```bash
make build && DATABASE_URL=... OWNER_DATABASE_URL=... JWT_PUBLIC_KEYS=... GATEWAY_SECRET=... ./bin/realtime
```

Liveness probe: `GET /healthz`, which answers `{"service":"realtime","status":"ok","version"}`: the release tag, or `dev` for a local build. Through the gateway: `GET /realtime/v1/healthz` with an API key.

`GET /readyz` says whether the service can serve requests now, where `/healthz` only says that its process runs. It answers 200, or 503 when the database does not answer or the change stream is not connected: `{"service":"realtime","status":"unavailable","version":"v1.2.3","checks":{"database":"ready","replication":"unavailable"}}`. The reason is in the service's log (`not ready`, then `ready again`), never in the answer. The service recovers by itself (the stream reconnects within 30 seconds): restarting it would not help. The checks last 2 seconds at most, and nothing listens before the migrations are applied. In the image, `/realtime healthcheck` asks for it and exits with 1 when the service is not ready.
