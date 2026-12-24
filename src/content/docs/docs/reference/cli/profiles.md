---
title: "Profiles"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`baseveo start --profile` runs only a part of the services:

| Profile | Services | Studio |
| --- | --- | --- |
| `auth` | gateway, auth | no |
| `api` | gateway, auth, rest | no |
| `backend` | gateway, auth, rest, realtime, storage | no |
| `full` (default) | gateway, auth, rest, realtime, storage, meta, studio | yes |

Postgres runs in every profile. The gateway answers `404 service_disabled` for a service that the profile leaves out.

To change the profile, run `start` again with another one, without `stop` first. The services left out are removed and their database users can no longer log in; rows, accounts and files stay, and come back with a larger profile. `start` without `--profile` always runs `full`.

With `auth`, the project has no database user: `db push`, `db dump` and `gen types` stop and ask for a larger profile, and `db reset` applies no migration.

`start` returns once each service answers that it is ready. A service that is still not ready after about two and a half minutes makes it fail, with the command that shows the logs. Later, `baseveo status` shows as `unhealthy` a service that lost what it needs, such as the database; it becomes `healthy` again by itself.
