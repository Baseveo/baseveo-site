---
title: "Readiness"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
---

`GET /readyz` says whether the service can serve requests now, where `/healthz` only says that its process runs. It answers 200, or 503 when the database does not answer: `{"service":"auth","status":"unavailable","version":"v1.2.3","checks":{"database":"unavailable"}}`. The reason is in the service's log (`not ready`, then `ready again`), never in the answer. The service recovers by itself: restarting it would not help. The checks last 2 seconds at most, and nothing listens before the migrations are applied. In the image, `/auth healthcheck` asks for it and exits with 1 when the service is not ready. The SMTP server is not checked: emails wait for it in their queue.
