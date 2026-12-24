# Upgrading

A Baseveo version is one number for the whole platform: every service and the CLI of version `v1.4.0` go together. Upgrade every service to the same version at once; mixing versions is not supported.

## What you can expect

- **Within 1.x**, any version upgrades directly to any later 1.x version. HTTP APIs under `/v1`, the SQL your policies use (the `anon`, `authenticated` and `service_role` roles, `baseveo.user_id()`, `baseveo.user_metadata()`, `baseveo.app_metadata()`, the columns of `storage.objects` and `storage.buckets`) and environment variables stay compatible.
- **A new major version** (2.0) can break them. Its release note links to a dedicated upgrade guide.
- **Security fixes** only go into the latest minor version: stay on the latest 1.x.
- **Database migrations run by themselves**: each service applies its own when it starts, in one transaction, and the services wait for each other. There is no separate migration command.
- **Migrations only go forward.** Once the new version has started, the old one cannot run on the same database: going back means restoring the backup you took before the upgrade.

## Before you upgrade

For an installation made with the [production guide](/docs/self-hosting/production/), run all server commands from the Infra checkout in Bash. Re-select the current version before taking the backup. For installations predating the release overlay, keep the original configuration for backup and test the transition on another host first.

```bash
export COMPOSE_FILE=compose/docker-compose.yml:compose/docker-compose.production.yml:compose/docker-compose.release.yml
BASEVEO_VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' HEAD) || exit 1
export BASEVEO_VERSION
```


1. **Read the release notes** of every version between yours and the target, on the [releases of `baseveo-cli`](https://github.com/Baseveo/baseveo-cli/releases). Look for the **Breaking changes**, **Manual steps** and **Security** sections.
2. **Check your version**: Using your own domain and the public key in `ANON_KEY`, `GET /healthz` of each service answers its version. Through the gateway: `curl -fsS https://api.example.com/auth/v1/healthz -H "apikey: $ANON_KEY"`.
3. **Back up** the database and the storage files, and keep a copy of `compose/.env`: its keys sign tokens and encrypt second factors, and a restore is useless without them. See [Backup and restore](/docs/self-hosting/backup/).
4. **Compare `compose/.env.example`** of the new version with your `compose/.env`: a new variable has a default that keeps the previous behavior, unless the release note says otherwise.
5. **Plan a short interruption**: each service runs as one instance, so its routes fail while it restarts.

## Upgrade with Docker Compose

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

## Upgrade a CLI project

On a development machine, the CLI runs the images of its own version. Read the release notes, stop the stack, install the new CLI and start the stack again. Install it the way you did the first time: with the script below, or in a project that has it from npm, with `npm install --save-dev @baseveo/cli@latest` and `npx baseveo`.

```bash
baseveo stop
curl -fsSL https://baseveo.com/install.sh | sh
baseveo start   # pulls the images of the new version; migrations run at startup
```

## Going back

There are no down migrations. To return to the previous version:

1. Stop application writes and retain the current volumes. Record the failure and last known working tag.
2. Follow [Backup and restore](/docs/self-hosting/backup/) on a separate host with the earlier tag, matching configuration and pre-upgrade backup. Do not start older services against upgraded volumes.
3. Check sign-in, MFA, policies, rows and file hashes before routing traffic to the restored host.

Data written since the upgrade is lost: report the problem in the [issues](https://github.com/Baseveo) rather than going back when you can.
