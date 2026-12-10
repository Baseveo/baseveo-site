---
title: Upgrading
description: Move a self-hosted Baseveo from one version to the next, and go back if needed.
sidebar:
  order: 2
---

A Baseveo version is one number for the whole platform: every service and the CLI of version `v1.4.0` go together. Upgrade every service to the same version at once; mixing versions is not supported.

## What you can expect

- **Within 1.x**, any version upgrades directly to any later 1.x version. HTTP APIs under `/v1`, the SQL your policies use (the `anon`, `authenticated` and `service_role` roles, `baseveo.user_id()`, `baseveo.user_metadata()`, `baseveo.app_metadata()`, the columns of `storage.objects` and `storage.buckets`) and environment variables stay compatible.
- **A new major version** (2.0) can break them. Its release note links to a dedicated upgrade guide.
- **Security fixes** only go into the latest minor version: stay on the latest 1.x.
- **Database migrations run by themselves**: each service applies its own when it starts, in one transaction, and the services wait for each other. There is no separate migration command.
- **Migrations only go forward.** Once the new version has started, the old one cannot run on the same database: going back means restoring the backup you took before the upgrade.

## Before you upgrade

1. **Read the release notes** of every version between yours and the target, on the [releases of `baseveo-cli`](https://github.com/Baseveo/baseveo-cli/releases). Look for the **Breaking changes**, **Manual steps** and **Security** sections.
2. **Check your version**: `GET /healthz` of each service answers its version. Through the gateway: `curl -s localhost:8000/auth/v1/healthz -H "apikey: $ANON_KEY"`.
3. **Back up** the database and the storage files, and keep a copy of `compose/.env`: its keys sign tokens and encrypt second factors, and a restore is useless without them. See [Backup and restore](https://github.com/Baseveo/baseveo-infra/issues/6).
4. **Compare `compose/.env.example`** of the new version with your `compose/.env`: a new variable has a default that keeps the previous behavior, unless the release note says otherwise.
5. **Plan a short interruption**: each service runs as one instance, so its routes fail while it restarts.

## Upgrade with Docker Compose

The Compose stack of `baseveo-infra` builds each service from the repository next to it. Check out the same tag everywhere, then rebuild:

```bash
version=v1.4.0
for repo in baseveo-infra baseveo-gateway baseveo-auth baseveo-rest baseveo-realtime baseveo-storage baseveo-meta; do
  git -C "$repo" fetch --tags && git -C "$repo" checkout "$version"
done
cd baseveo-infra
docker compose -f compose/docker-compose.yml up --build -d
```

Postgres keeps running; the services restart with the new version and apply their migrations. Then:

- `docker compose -f compose/docker-compose.yml ps`: every service is `running`. A service that stops right away failed its migrations: `docker compose -f compose/docker-compose.yml logs auth` says why, and the database was left as it was.
- `GET /<service>/v1/healthz` of each service answers the new version.
- Apply the **Manual steps** of the release notes, if any.

## Upgrade a CLI project

On a development machine, the CLI runs the images of its own version:

```bash
baseveo stop
# install the new baseveo binary, see Getting started
baseveo start   # pulls the images of the new version; migrations run at startup
```

## Going back

There are no down migrations. To return to the previous version:

1. Stop the stack: `docker compose -f compose/docker-compose.yml down` (without `-v`).
2. Restore the database and the storage files from the backup taken before the upgrade, and the previous `compose/.env`.
3. Check out the previous tag in every repository and run `up --build -d` again.

Data written since the upgrade is lost: report the problem in the [issues](https://github.com/Baseveo) rather than going back when you can.
