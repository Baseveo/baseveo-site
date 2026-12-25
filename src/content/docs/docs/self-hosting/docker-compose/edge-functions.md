---
title: "Edge functions"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

[Edge functions](https://github.com/baseveo/baseveo-docs/blob/main/functions.md) run the project's own TypeScript on the server, each in a gVisor sandbox. They are an overlay, on top of any profile:

```bash
sed -i "s|^FUNCTIONS_DB_PASSWORD=$|FUNCTIONS_DB_PASSWORD=$(openssl rand -hex 24)|; \
  s|^FUNCTIONS_SERVICE_SECRET=$|FUNCTIONS_SERVICE_SECRET=$(openssl rand -base64 48)|; \
  s|^FUNCTIONS_ENCRYPTION_KEYS=$|FUNCTIONS_ENCRYPTION_KEYS=k1:$(openssl rand -base64 32)|" compose/.env
sudo install -m 0644 services/functions/docker/apparmor.profile /etc/apparmor.d/baseveo-functions
sudo apparmor_parser --replace /etc/apparmor.d/baseveo-functions
docker compose -f compose/docker-compose.yml -f compose/docker-compose.functions.yml up --build -d --wait
```

A stack set up before this version has none of these names in `compose/.env`: copy them from `compose/.env.example` first.

- **The host** needs Linux with cgroups v2 and [Docker Engine 28.4](https://docs.docker.com/engine/release-notes/28/) or later. Ubuntu 24.04 and Debian 13 have cgroups v2. Without AppArmor, on Fedora for example, skip the two `sudo` lines and set `FUNCTIONS_APPARMOR_PROFILE=unconfined`. Load the profile again after an upgrade.
- **A host that cannot isolate a function runs none**: the service stops and `docker compose logs functions` says what is missing.
- **On a server**, add `:compose/docker-compose.functions.yml` at the end of `COMPOSE_FILE`, and keep it there for every command, `compose/backup.sh` and `compose/restore.sh` included. With released images, run `docker compose pull functions` before `up --no-build`.
- **To deploy from Git**, give the CI a key of `FUNCTIONS_DEPLOY_KEYS`, never the `service_role` key: `echo "ci:$(openssl rand -hex 32)"`. It lists, deploys and goes back, and opens nothing else. The log of the service says which key deployed. Whoever deploys a function can read that function's secrets with it. To replace a key, list the same name twice, start the stack again, change the CI, then remove the old one.
- **Memory**: all functions together get `FUNCTIONS_MEMORY` (3 GiB), for `FUNCTIONS_PROCESSES` (8) at once. On a small server, 2 processes and 1 GiB are enough to begin.
- **Backups** hold the functions, their versions and their encrypted secrets, since they are in PostgreSQL. `FUNCTIONS_ENCRYPTION_KEYS` is not in them: keep it with `compose/.env`. After a restore without the right key, `functions` stays unhealthy and the functions that have secrets answer 503. The other ones run.
- **To replace the encryption key**, put the new one first, `k2:<new>,k1:<old>`, and start the stack again. Then run `docker compose exec functions /functions reencrypt`, remove `k1` and start again.
- **To turn functions off**, start the stack without the overlay and with `--remove-orphans`. `/functions/v1` then answers 404 `service_disabled`. The functions are kept. Triggers of the project keep adding calls, which run when functions are back: drop these triggers if they are off for long.
- **Stopping** takes up to 150 seconds, the longest call a client can wait for.

`python3 compose/check-functions.py` checks all of this with the real services.
