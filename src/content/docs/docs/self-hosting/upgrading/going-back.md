---
title: "Going back"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/upgrading/README.md"
prev: false
next: false
tableOfContents: false
---

There are no down migrations. To return to the previous version:

1. Stop application writes and retain the current volumes. Record the failure and last known working tag.
2. Follow [Backup and restore](/docs/self-hosting/backup/) on a separate host with the earlier tag, matching configuration and pre-upgrade backup. Do not start older services against upgraded volumes.
3. Check sign-in, MFA, policies, rows and file hashes before routing traffic to the restored host.

Data written since the upgrade is lost: report the problem in the [issues](https://github.com/Baseveo) rather than going back when you can.
