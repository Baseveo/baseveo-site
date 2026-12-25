---
title: "Readiness, start and stop"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

A container that runs is not always able to serve. Each service has two probes, neither of which shows any setting or secret:

- `GET /healthz`: the process is alive. It stays 200 during an outage.
- `GET /readyz`: the service can serve requests now, 200, or 503 with the state of what it needs: its database, the replication stream for realtime, the folder of the files for storage. The reason is only in the service's log. Through the gateway: `GET /rest/v1/readyz` with an API key.

Compose asks for the second one, with the `healthcheck` command of each image. `docker compose ps` shows the result, and `up --wait` returns once every service of the profile is ready.

| Event | What to expect |
| --- | --- |
| Start | Postgres, then `database-users`, which prepares the database users and ends, then the services, which run their migrations. A few seconds on an empty volume. Checked every second |
| Slow start | A service has 2 minutes to become ready, then 3 more checks 10 seconds apart; then it is `unhealthy` and `up --wait` fails, about two and a half minutes after its start. The service itself goes on, and is ready when its migrations end. Add `--wait-timeout 180` to bound the whole command |
| Outage | `unhealthy` after 3 failed checks, about 30 seconds; the gateway answers for the other services. Nothing is restarted: the service is ready again within seconds of what it needs, up to 30 seconds for realtime's stream |
| Stop | A service takes no new request and gives those under way 10 seconds; Docker kills it after 15 seconds, Postgres after a minute |

When a service stays `unhealthy`:

```bash
docker compose -f compose/docker-compose.yml ps
docker compose -f compose/docker-compose.yml logs --since 10m rest | grep "not ready"
docker compose -f compose/docker-compose.yml logs database-users
```

The second command gives the reason, the third one tells whether the database users could be prepared. If Postgres is down, start with it: `docker compose logs postgres`. Caddy has no check of its own: its log tells whether it got its certificates.

`python3 compose/check-profiles.py` checks all of this on a disposable stack, built from the sibling checkouts on a local Docker engine: each profile with its own secrets only, delayed migrations, Postgres and the replication stream cut, a stop during a request, changes of profile in both directions, and the sessions of server-rendered applications during a restart, an outage and a sign-out. It takes about 3 minutes once the images are built. CI runs it too.
