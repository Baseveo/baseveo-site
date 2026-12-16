---
title: "Container logs"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

Each Compose service, including Caddy, uses Docker's local driver with five files of up to 20 MB each. Budget roughly 100 MB per container before compression, separate from application volumes and backups. Read recent entries with `docker compose logs --since 1h auth` using the active stack's Compose files. Recreate existing containers during the next planned upgrade for new logging options to apply.
