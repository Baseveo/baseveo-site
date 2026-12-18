---
title: "Production"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`baseveo db push --remote` applies the pending migrations to a self-hosted server, with the same record and the same single transaction as locally. The CLI does not open the SSH tunnel: keep one open to the Postgres port that [`baseveo-infra`](https://github.com/Baseveo/baseveo-infra#migrations-over-ssh) publishes on the server's loopback.

```bash
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:54329:127.0.0.1:5432 user@server
```

In another terminal, name the database in `BASEVEO_DB_URL`, with the server's `API_DB_PASSWORD`. The URL is only read from the environment, since a flag would leave the password in the process list. Percent-encode the special characters of the password. In bash, this reads it without showing it or keeping it in the history:

```bash
read -rs API_DB_PASSWORD
export BASEVEO_DB_URL="postgres://baseveo_api:$API_DB_PASSWORD@127.0.0.1:54329/baseveo"
baseveo db push --remote --dry-run
baseveo db push --remote
```

The command shows the database and the pending migrations, then asks for `yes`; `--yes` skips the question, for CI. It refuses a database without the `baseveo` schema, and a connection to another machine without `sslmode=require`, `verify-ca` or `verify-full`; prefer `verify-full`, the only one that also checks the server's name. Before anything else, even with `--yes` or `--dry-run`, it refuses a superuser, a member of `baseveo_platform`, and a server that does not protect its internal objects yet: [upgrade the server](https://github.com/Baseveo/baseveo-infra#upgrading-an-existing-volume) first. A connection that you deliberately open as the superuser with another tool bypasses every protection.

Releases up to v0.10.0 ran their own copy of the helpers on every remote push. On an upgraded server they are refused before applying anything; on a server that was not upgraded, they can still replace its helpers. Uninstall them from your machines and CI images once your servers are upgraded.

Each pending migration is listed with the start of its SHA-256, and the server records the digest of each migration it applies. The push applies exactly the batch that was shown, or nothing:

- If a migration was edited or added, or another push applied one, between the list and the push, the command stops with `the pending migrations are no longer the confirmed ones`, names the difference and applies nothing. Run `baseveo db push --dry-run` (with `--remote` for a server) again, check the new list, then push.
- If a migration that the database already applied was edited since, every `db push`, even `--dry-run`, stops with `an applied migration was changed`. Put the applied content back (from git) and write the change in a new migration. Migrations applied before the CLI recorded digests cannot be checked: they stay unverified, and nothing marks them as verified afterwards.

Back up the server first: the transaction undoes a migration that fails, not one that drops the wrong column. `seed.sql` is never loaded on a server.
