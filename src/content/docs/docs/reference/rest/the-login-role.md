---
title: "The login role"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
---

A request runs SQL that the project writes, in its policies and functions, and a `RESET ROLE` there returns to the user the service connects as. That user is therefore a login role that can only switch to the request roles, as PostgREST's authenticator; the owner of the project's tables is only used for migrations:

```sql
CREATE ROLE baseveo_authenticator LOGIN NOINHERIT PASSWORD '…';
GRANT anon, authenticated, service_role TO baseveo_authenticator;
```

`baseveo-infra` creates it. From such a role, a request can still switch to `service_role`, which reads and writes every table granted to it, but it can never own, alter or drop the project's objects.

`GET /healthz` answers without the gateway secret: `{"service":"rest","status":"ok","version"}`, the version being the release tag, or `dev` for a local build. Through the gateway: `GET /rest/v1/healthz` with an API key.

`GET /readyz` says whether the service can serve requests now, where `/healthz` only says that its process runs. It answers 200, or 503 when the database does not answer: `{"service":"rest","status":"unavailable","version":"v1.2.3","checks":{"database":"unavailable"}}`. The reason is in the service's log (`not ready`, then `ready again`), never in the answer. The service recovers by itself: restarting it would not help. The checks last 2 seconds at most, and nothing listens before the migrations are applied. In the image, `/rest healthcheck` asks for it and exits with 1 when the service is not ready.
