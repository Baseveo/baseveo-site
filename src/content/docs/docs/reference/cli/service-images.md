---
title: "Service images"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`start` uses the `ghcr.io/baseveo/baseveo-<service>` images, at the CLI's version (`latest` for a development CLI). As long as the repos are private, so are the images: `docker login ghcr.io` with a GitHub token that has `read:packages`.

To run the services from a source folder instead of the published images, `--source` builds them from a folder that contains the `baseveo-gateway`, `baseveo-auth`, `baseveo-rest`, `baseveo-realtime`, `baseveo-storage` and `baseveo-meta` repos:

```bash
baseveo start --source ~/code/baseveo
```
