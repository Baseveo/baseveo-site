---
title: "Before you upgrade"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/upgrading/README.md"
prev: false
next: false
tableOfContents: false
---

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
