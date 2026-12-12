---
title: Getting started
description: Run Baseveo for your app on your machine, create a table and call it from the SDK.
---

The CLI runs a complete Baseveo stack for your project with Docker: Postgres, the gateway and every service. Nothing else to clone.

## Install the CLI

Prerequisite: Docker with the compose plugin.

Download the binary for your system from the [`baseveo-cli` releases](https://github.com/Baseveo/baseveo-cli/releases), check it against `SHA256SUMS`, and put it on your `PATH` as `baseveo`.

```bash
sha256sum --check --ignore-missing SHA256SUMS
```

## Start a project

```bash
cd my-app
baseveo init    # creates baseveo/: config.yaml, .env with generated secrets, migrations/
baseveo start   # runs the stack and prints its URL and keys
```

The API answers on `http://localhost:54400`. `baseveo status` prints the URL and the `anon` and `service_role` keys again. Commit `baseveo/config.yaml` and `baseveo/migrations/`; `baseveo/.env` holds secrets and is ignored by git.

## Create a table

Tables are created by migrations. Access is decided by RLS policies:

```bash
baseveo migration new todos
```

```sql
-- baseveo/migrations/<date>_todos.sql
CREATE TABLE todos (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner uuid NOT NULL DEFAULT baseveo.user_id(),
    title text NOT NULL
);
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON todos TO authenticated;
CREATE POLICY own_todos ON todos
    USING (owner = baseveo.user_id()) WITH CHECK (owner = baseveo.user_id());
```

```bash
baseveo db push                        # applies the migration
baseveo gen types -o src/database.ts   # zod schemas and types of your tables
```

## Call it from your app

From the root of your TypeScript application, install the SDK and the Zod dependency imported by the generated types. For a private preview, verify the supplied SDK tarball against the pilot checksum and use `npm install ./baseveo-sdk.tgz zod` with its actual local filename instead of the public command.

```bash
npm install @baseveo/baseveo-js zod
```

This example assumes the local default, without mandatory email confirmation. On a server with confirmation enabled, confirm the email and sign in before inserting a row.

```ts
import { createClient } from '@baseveo/baseveo-js';
import { todosRow } from './database';

const baseveo = createClient({ url: 'http://localhost:54400', apiKey: '<anon key>' });

const signup = await baseveo.auth.signUp({ email: 'alice@example.com', password: 'correct horse battery' });
if (signup.error) throw signup.error;
if (!signup.data) throw new Error('Confirm your email and sign in first.');
const inserted = await baseveo.from('todos').insert({ title: 'milk' });
if (inserted.error) throw inserted.error;
const { data, error } = await baseveo.from('todos', todosRow).select(); // only Alice's rows
```

The `anon` key can ship in your app. The `service_role` key bypasses RLS: keep it on your servers.

## Next

- Every route of each service: see [Reference](/docs/reference/auth/).
- Run Baseveo on your own server: [Docker Compose](/docs/self-hosting/docker-compose/).
