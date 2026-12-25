---
title: "Commands"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

| Command | Role |
| --- | --- |
| [`baseveo init`](../init/) | Creates `baseveo/`; the identifier comes from the folder name by default |
| [`baseveo start`](../start/) | Runs the services of a [profile](../profiles/), all of them by default, waits until they are ready, then prints the URLs and the keys |
| [`baseveo status`](../status/) | Container status, profile, URLs and keys |
| [`baseveo stop`](../stop/) | Stops the stack, keeping its data |
| [`baseveo migration new`](../migration-new/) | Creates `baseveo/migrations/<UTC date>_<name>.sql` |
| [`baseveo db push`](../db-push/) | Applies pending migrations, all in one transaction, to the local database or with `--remote` to a server's (see [Production](../production/)); `--dry-run` only lists them |
| [`baseveo db reset`](../db-reset/) | Deletes rows, users and files, restarts the stack, with the profile of the last `start` by default, and applies all migrations, then `baseveo/seed.sql` |
| [`baseveo db dump`](../db-dump/) | Writes the schema of the project's tables, or their rows as `INSERT` statements, as SQL |
| [`baseveo gen types`](../gen-types/) | Writes a zod schema and a type per table and view of the exposed schema |
| [`baseveo functions`](../functions/) | Writes, runs and deploys [edge functions](../edge-functions/), on the local stack or with `--remote` on a server |
| [`baseveo doctor`](../doctor/) | Checks that this machine can isolate edge functions |
| [`baseveo licenses`](../licenses/) | Prints the licenses of the software the CLI contains |

`--workdir folder` chooses the project root, the current folder by default.

Applied migrations are recorded in `baseveo_migrations.schema_migrations`, separately from the services' migrations. A name without a schema (`CREATE TABLE todos`) goes into the exposed schema from `config.yaml`. A migration that was already applied must not be changed: write a new one.
