---
title: "Add services"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

Accounts, sessions and second factors stay in place. Take a backup first, then create the values that the larger profile needs. This fills in those of every profile and changes none that is already set:

```bash
for name in API_DB_PASSWORD AUTHENTICATOR_DB_PASSWORD PLATFORM_DB_PASSWORD REALTIME_DB_PASSWORD; do
  sed -i "s|^$name=$|$name=$(openssl rand -hex 24)|" compose/.env
done
for name in REST_SERVICE_SECRET REALTIME_SERVICE_SECRET STORAGE_SERVICE_SECRET META_SERVICE_SECRET; do
  sed -i "s|^$name=$|$name=$(openssl rand -base64 48)|" compose/.env
done
```

Set `COMPOSE_PROFILES` to `api`, `backend` or `full`. For `full`, also set `STUDIO_DOMAIN` and the dashboard account, as in [Studio and its password](/docs/self-hosting/production/studio-and-its-password/). Then start the stack again:

```bash
docker compose config --quiet
docker compose pull --ignore-buildable
docker compose up -d --no-build --wait
```

Sign in with an existing account to check. To go back to a smaller profile, stop everything first with `docker compose --profile "*" down`, which keeps the data, then change `COMPOSE_PROFILES` and start again. Once the stack has stored files, `compose/backup.sh` refuses a profile without storage: go back to `backend` or `full` to back up.
