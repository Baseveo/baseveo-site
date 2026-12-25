# SvelteKit

Build a private todo list with form actions: the server renders the rows of the signed-in user, and the browser never receives a token. Tested with SvelteKit 3.7, Svelte 5.63 and `@baseveo/ssr` 0.3.

## Create the app

You need Node.js 22.17 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx sv create my-app --template minimal --types ts --no-add-ons --install npm
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
npm install --save-dev @sveltejs/adapter-node
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/lib/database.ts
```

`baseveo status` prints the values for `.env`, which git ignores:

```bash title=".env"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
ORIGIN=http://localhost:5173
```

Declare them. They are private by default: SvelteKit refuses to build a page that imports one. `npm run build` needs them too, but does not write them in its output.

```ts title="src/env.ts"
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  BASEVEO_URL: {},
  BASEVEO_ANON_KEY: {},
  BASEVEO_APPLICATION_KEY: {},
  ORIGIN: {},
});
```

## Connect to Baseveo

The `handle` hook runs for each request. It creates the client of that request, and keeps every cache away from the answers.

```ts title="src/hooks.server.ts"
import { createBaseveoServer, privateHeaders } from '@baseveo/ssr';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { BASEVEO_ANON_KEY, BASEVEO_APPLICATION_KEY, BASEVEO_URL, ORIGIN } from '$app/env/private';

const server = building
  ? undefined
  : createBaseveoServer({
      url: BASEVEO_URL,
      apiKey: BASEVEO_ANON_KEY,
      applicationKey: BASEVEO_APPLICATION_KEY,
      trustedOrigins: [ORIGIN],
    });

export const handle: Handle = async ({ event, resolve }) => {
  if (server) event.locals.baseveo = server.client({ request: event.request, cookies: event.cookies });
  const response = await resolve(event);
  for (const [name, value] of Object.entries(privateHeaders)) response.headers.set(name, value);
  return response;
};
```

```ts title="src/app.d.ts"
import type { RequestClient } from '@baseveo/ssr';

declare global {
  namespace App {
    interface Locals {
      baseveo: RequestClient;
    }
  }
}

export {};
```

## Load and change rows

The policy of the table decides which rows come back: the page needs no filter on the user. What `load` returns is written in the HTML, so return only what the page shows.

```ts title="src/routes/+page.server.ts"
import { error, fail } from '@sveltejs/kit';
import { todosRow } from '#lib/database.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { baseveo } }) => {
  const user = await baseveo.auth.getUser();
  // Only a session that is over leads to the sign-in form. An outage is an error.
  if (user.error && user.error.code !== 'invalid_session') error(503, 'Try again in a moment');
  if (!user.data) return { email: undefined, todos: [] };

  const todos = await baseveo.from('todos', todosRow).select().order('id');
  if (todos.error) error(503, 'Try again in a moment');
  return {
    email: user.data.email,
    todos: todos.data.map(({ id, title }) => ({ id, title })),
  };
};

function credentials(form: FormData) {
  return { email: String(form.get('email')), password: String(form.get('password')) };
}

export const actions: Actions = {
  signIn: async ({ request, locals: { baseveo } }) => {
    const { error } = await baseveo.auth.signInWithPassword(credentials(await request.formData()));
    if (error) return fail(400, { message: error.message });
  },
  signUp: async ({ request, locals: { baseveo } }) => {
    const { data, error } = await baseveo.auth.signUp(credentials(await request.formData()));
    if (error) return fail(400, { message: error.message });
    if (!data) return { message: 'Open the link that we sent to your address.' };
  },
  signOut: async ({ locals: { baseveo } }) => {
    const { error } = await baseveo.auth.signOut();
    if (error) return fail(503, { message: error.message });
  },
  addTodo: async ({ request, locals: { baseveo } }) => {
    const title = String((await request.formData()).get('title'));
    const { error } = await baseveo.from('todos').insert({ title });
    if (error) return fail(400, { message: error.message });
  },
};
```

## Show the page

The forms also work before the JavaScript of the page has loaded. With it, `enhance` sends them without reloading, and SvelteKit runs `load` again.

```svelte title="src/routes/+page.svelte"
<script lang="ts">
  import { enhance } from '$app/forms';
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
</script>

<h1>Todos{data.email ? ` of ${data.email}` : ''}</h1>

{#if data.email}
  {#if data.todos.length === 0}<p>Nothing to do.</p>{/if}
  <ul>
    {#each data.todos as todo (todo.id)}<li>{todo.title}</li>{/each}
  </ul>
  <form method="POST" action="?/addTodo" {@attach enhance()}>
    <input name="title" aria-label="Title" required />
    <button>Add</button>
  </form>
  <form method="POST" action="?/signOut" {@attach enhance()}><button>Sign out</button></form>
{:else}
  <form method="POST" action="?/signIn" {@attach enhance()}>
    <input name="email" type="email" aria-label="Email" autocomplete="email" required />
    <input name="password" type="password" aria-label="Password" required />
    <button>Sign in</button>
    <button formaction="?/signUp">Sign up</button>
  </form>
{/if}
<p role="alert">{form?.message ?? ''}</p>
```

## Run it

```bash
npm run dev
```

Open `http://localhost:5173`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty.

To run on your own server, import `@sveltejs/adapter-node` in place of `@sveltejs/adapter-auto` in `vite.config.ts`, build, and set the four variables on the server. `ORIGIN` is the public `https` address, which SvelteKit also uses for its own check of forms:

```bash
npm run build
ORIGIN=http://localhost:3000 node --env-file=.env build
```

Any number of instances can run without sticky routing.

- Read private rows in `+page.server.ts` or `+layout.server.ts`, never in `+page.ts`, which also runs in the browser.
- Never set `prerender = true` on a page that shows a user's rows.
- A `load` cannot sign in or out: the package answers `action_required`.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
