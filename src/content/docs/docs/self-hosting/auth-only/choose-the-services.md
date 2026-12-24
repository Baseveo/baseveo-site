---
title: "Choose the services"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/auth-only/README.md"
prev: false
next: false
tableOfContents: false
---

`COMPOSE_PROFILES`, in `compose/.env`, chooses the services. Four sets are supported, and no other:

| Profile | Services, besides Postgres and the gateway |
| --- | --- |
| `auth` | auth |
| `api` | auth, rest |
| `backend` | auth, rest, realtime, storage |
| `full` | auth, rest, realtime, storage, meta, Studio |

With `auth`, there is no API for your tables, no file storage and no Studio.
