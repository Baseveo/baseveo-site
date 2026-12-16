---
title: "Migrations over SSH"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

The production overlay publishes Postgres on the server's loopback at `127.0.0.1:5432`. Use [Docker Engine 28 or newer](https://docs.docker.com/engine/network/port-publishing/) to prevent machines on the same network segment from reaching loopback ports. If the port is taken, set `POSTGRES_LOCAL_PORT` in `compose/.env` before starting the stack. The container still listens on 5432.

On the server, check `docker compose port postgres 5432` with the production files. Expect `127.0.0.1:5432` by default. With Docker's userland proxy enabled, `sudo ss -tlnp` also shows `docker-proxy` listening on that address.

On your workstation, replace `user@server` with your SSH destination and keep the tunnel open during migrations. If you changed the server port, replace the last `5432` in the forwarding rule.

```bash
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:54329:127.0.0.1:5432 user@server
```

In another terminal, check the connection and enter `API_DB_PASSWORD` at the prompt. Close the tunnel with Ctrl+C when finished.

```bash
psql -h 127.0.0.1 -p 54329 -U baseveo_api -d baseveo -W -c 'SELECT 1'
```
