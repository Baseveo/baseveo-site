---
title: "When something fails"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/production/README.md"
prev: false
next: false
tableOfContents: false
---

From the Infra checkout, with the [release exports](/docs/self-hosting/production/get-the-release/) set:

```bash
docker compose ps
docker compose logs --since 1h rest
```

`docker compose ps` shows each service's state: a service that keeps restarting has crashed, and its logs say why. A service that lost what it needs, such as the database, is shown as `unhealthy`, and becomes `healthy` again by itself once it is back.

Every response that goes through the gateway carries an `X-Request-Id` header. The gateway passes the same ID to the service, and every line the service logs about that request, an error for example, carries it as `request_id=` followed by the ID. When a client reports a failure, ask for the header and search every service's logs for it:

```bash
docker compose logs --since 24h | grep 'request_id=G33U72IYQCXWLLH5PDFP37RJOR'
```

The services log errors, not every request: a request that succeeded leaves no line.
