---
title: "Operate"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

- **Watch** the service, its metrics and its logs: see [Watch](/docs/guides/edge-functions/watch/).
- **Back up** `compose/.env` apart from the database. The functions and their secrets are in the database's backup, but the key that decrypts them, `FUNCTIONS_ENCRYPTION_KEYS`, is not. Without it, the functions that have secrets answer 503.
- **Restore**: put the key back first. Calls that waited when the backup was made run again after a restore.
- **Stop a function at once**: `baseveo functions disable <name> --remote`. If a secret leaked, revoke it at its provider, then set the new one.
- **Upgrade** as [for every service](/docs/self-hosting/upgrading/). The calls under way end first, which takes up to 150 seconds. On Ubuntu and Debian, load the AppArmor profile again.
- **Replace the encryption key** or turn functions off: see [the settings of your install](/docs/self-hosting/docker-compose/edge-functions/).
