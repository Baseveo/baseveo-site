---
title: "baseveo db push"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
toolPage: {"syntax":"baseveo db push [--remote] [--yes] [--dry-run]","examples":[{"language":"bash","code":"baseveo db push --dry-run"}]}
---

Applies pending migrations, all in one transaction, to the local database or with `--remote` to a server's (see [Production](../production/)); `--dry-run` only lists them

Applied migrations are recorded in `baseveo_migrations.schema_migrations`, separately from the services' migrations. A name without a schema (`CREATE TABLE todos`) goes into the exposed schema from `config.yaml`. A migration that was already applied must not be changed: write a new one.

`--workdir folder` chooses the project root, the current folder by default.
