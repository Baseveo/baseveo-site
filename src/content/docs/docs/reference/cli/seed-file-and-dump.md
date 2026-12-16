---
title: "Seed file and dump"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

`baseveo db reset` loads `baseveo/seed.sql` after the migrations, in one transaction: on an error, none of it is loaded, and the database keeps the migrations and any rows they created. It runs as `baseveo_api`, like the migrations, so it writes the project's tables but not the `auth` schema. `db push` does not load it: the rows would be added again on every push. A project without `seed.sql` (created by an older CLI) skips this step.

Create test users after reset through the Auth admin API so Auth enforces its password policy and hashes the password. Run this example in a local server-side Node.js script with the project's `SERVICE_ROLE_KEY` and a test-only `TEST_PASSWORD` in the environment. Keep both out of browser code and version control.

```js
const response = await fetch('http://127.0.0.1:54400/auth/v1/admin/users', {
  method: 'POST',
  headers: { apikey: process.env.SERVICE_ROLE_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'tester@example.com', password: process.env.TEST_PASSWORD }),
});
if (!response.ok) throw new Error(`Creating the test user failed with HTTP ${response.status}`);
```

`baseveo db dump` runs `pg_dump` inside the stack's Postgres, as `baseveo_api`, so no Postgres client is needed. It exports all application schemas, including those outside the configured API schema. Repeat `--schema name` to select exact application schema names. Internal, system and extension-owned schemas are excluded, including `auth` and `storage`: users, their password hashes and file records stay out. By default it writes the schema, for example to turn tables made in Studio into a migration; `--data-only` writes the rows as `INSERT` statements, ready for `seed.sql`:

```bash
baseveo db dump -o baseveo/migrations/20261211100000_studio_tables.sql
baseveo db dump --data-only -o baseveo/seed.sql
```

Use `--file path` (or `--output path`, `-o path`) to replace a file with owner-only permissions on Unix. Without a file option, SQL goes to standard output. Review dumps before committing them. Application rows can contain personal data. A seed syntax error reports the line when PostgreSQL supplies a position.
