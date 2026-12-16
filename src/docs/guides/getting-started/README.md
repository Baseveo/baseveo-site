# Getting started

The CLI runs a complete Baseveo stack for your project with Docker: Postgres, the gateway and every service. Nothing else to clone.

## Install the CLI

Install Docker with the Compose plugin before starting your first project.

Download the binary for your system from the [`baseveo-cli` releases](https://github.com/Baseveo/baseveo-cli/releases), check it against `SHA256SUMS`, and put it on your `PATH` as `baseveo`.

```bash
sha256sum --check --ignore-missing SHA256SUMS
```

During the private preview, use the CLI binary and checksum supplied with your project.

## Start a project

Replace `my-app` with the directory of your application, initialize the project and start the local stack.

<!-- cli:startup -->

The API answers on `http://localhost:54400`. `baseveo status` prints the URL and the `anon` and `service_role` keys again. Commit `baseveo/config.yaml` and `baseveo/migrations/`; `baseveo/.env` holds secrets and is ignored by git.

## Create a table

Create a migration, then paste the SQL from the example into the new file. The policy limits each signed-in user to their own rows. Apply the migration before generating the types for your app.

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
if (error) throw error;
```

The `anon` key can ship in your app. The `service_role` key bypasses RLS: keep it on your servers.

## Next

Your app can now write and read a private row. Choose what to build next.

- [Handle errors in the SDK](/docs/reference/js-sdk/results-and-errors/).
- [Filter and sort rows](/docs/reference/rest/read-rows/).
- [Subscribe to changes](/docs/reference/js-sdk/realtime/).
- [Run Baseveo on your own server](/docs/self-hosting/production/).
