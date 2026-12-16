---
title: "baseveo migration new"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
toolPage: {"syntax":"baseveo migration new <name>","examples":[{"language":"bash","code":"baseveo migration new create_todos"}]}
---

Creates `baseveo/migrations/<UTC date>_<name>.sql`

Applied migrations are recorded in `baseveo_migrations.schema_migrations`, separately from the services' migrations. A name without a schema (`CREATE TABLE todos`) goes into the exposed schema from `config.yaml`. A migration that was already applied must not be changed: write a new one.

`--workdir folder` chooses the project root, the current folder by default.
