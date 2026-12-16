---
title: "What you can expect"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/upgrading/README.md"
prev: false
next: false
tableOfContents: false
---

- **Within 1.x**, any version upgrades directly to any later 1.x version. HTTP APIs under `/v1`, the SQL your policies use (the `anon`, `authenticated` and `service_role` roles, `baseveo.user_id()`, `baseveo.user_metadata()`, `baseveo.app_metadata()`, the columns of `storage.objects` and `storage.buckets`) and environment variables stay compatible.
- **A new major version** (2.0) can break them. Its release note links to a dedicated upgrade guide.
- **Security fixes** only go into the latest minor version: stay on the latest 1.x.
- **Database migrations run by themselves**: each service applies its own when it starts, in one transaction, and the services wait for each other. There is no separate migration command.
- **Migrations only go forward.** Once the new version has started, the old one cannot run on the same database: going back means restoring the backup you took before the upgrade.
