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
