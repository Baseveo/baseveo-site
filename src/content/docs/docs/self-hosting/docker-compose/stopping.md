---
title: "Stopping"
editUrl: "https://github.com/Baseveo/baseveo-infra/edit/main/README.md"
prev: false
next: false
tableOfContents: false
guideExamples: [{"title":"Stop the stack","language":"bash","code":"docker compose -f compose/docker-compose.yml down"}]
---

The data stays in the `postgres-data` and `storage-data` volumes; `down -v` deletes them.
