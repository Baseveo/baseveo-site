# Getting started

The CLI runs a complete Baseveo stack for your project with Docker: Postgres, the gateway and every service. Nothing else to clone.

## Install the CLI

Install Docker with the Compose plugin before starting your first project.

On macOS and Linux, this script downloads the latest `baseveo`, checks it against the checksums of its release and puts it in `~/.local/bin`, without `sudo`. Run it again to upgrade.

```bash
curl -fsSL https://baseveo.com/install.sh | sh
```

Set `BASEVEO_VERSION` for another version than the latest, and `BASEVEO_INSTALL_DIR` for another folder. You can [read the script](https://baseveo.com/install.sh) first.

On Windows, or to give everyone on a JavaScript project the same version, install the CLI from npm in your project, with Node 22 or later. Then write `npx baseveo` where this guide writes `baseveo`.

```bash
npm install --save-dev @baseveo/cli
```

To install it by hand, download the binary for your system from the [`baseveo-cli` releases](https://github.com/Baseveo/baseveo-cli/releases), check it against `SHA256SUMS`, and put it on your `PATH` as `baseveo`.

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

From the root of your TypeScript application, install the SDK and the Zod dependency imported by the generated types.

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

- Build an app that runs in the browser with [React](/docs/guides/react/), [Vue](/docs/guides/vue/), [Angular](/docs/guides/angular/), [Astro](/docs/guides/astro/), [SolidJS](/docs/guides/solidjs/) or [plain JavaScript](/docs/guides/javascript/).
- Render pages on your own server with [Next.js](/docs/guides/nextjs/), [Nuxt](/docs/guides/nuxt/), [SvelteKit](/docs/guides/sveltekit/) or [TanStack Start](/docs/guides/tanstack-start/).
- [Handle errors in the SDK](/docs/reference/js-sdk/results-and-errors/).
- [Filter and sort rows](/docs/reference/rest/read-rows/).
- [Run code on your server](/docs/guides/edge-functions/) with edge functions.
- [Subscribe to changes](/docs/reference/js-sdk/realtime/).
- [Run Baseveo on your own server](/docs/self-hosting/production/).
