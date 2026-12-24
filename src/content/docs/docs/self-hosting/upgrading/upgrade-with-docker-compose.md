---
title: "Upgrade with Docker Compose"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/upgrading/README.md"
prev: false
next: false
tableOfContents: false
---

Record your current tag and keep the original backup off the server. Check that the selected target is a **newer** release. Fetch the new tag without changing your running containers. Review the environment example and apply any manual steps before startup.

```bash
set -e
read -r -p "Target release tag: " target
git fetch --tags
git checkout --detach "refs/tags/$target"
export COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml
BASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) || exit 1
export BASEVEO_VERSION
test "$BASEVEO_VERSION" = "$target"
```

**From v0.11.1 or earlier**, add `COMPOSE_PROFILES=full` to `compose/.env`: Compose refuses to run until it is there. It keeps every service of your install; the smaller sets are in [Auth only](/docs/self-hosting/auth-only/choose-the-services/).

After reviewing your local settings, run:

```bash
docker compose config --quiet
docker compose pull --ignore-buildable
docker compose build postgres
docker compose up -d --no-build --wait
docker compose ps
```

Allow for service interruptions. Check each service and Studio. A single service can roll back its own failed migration while other services have already upgraded. Inspect the affected logs before deciding whether to recover.

- `GET /<service>/v1/healthz` of each service answers the new version.
- Apply the **Manual steps** of the release notes, if any.
