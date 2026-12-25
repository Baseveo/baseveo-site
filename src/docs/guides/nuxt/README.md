# Nuxt

Build a private todo list with Nitro routes: the server renders the rows of the signed-in user, and the browser never receives a token. Tested with Nuxt 4.7, Vue 3.5 and `@baseveo/ssr` 0.3.

## Create the app

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx create-nuxt@latest my-app --template minimal --packageManager npm --no-modules --gitInit
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
mkdir -p server/utils
baseveo gen types -o server/utils/database.ts
```

`baseveo status` prints the values for `.env`, which git ignores:

```bash title=".env"
NUXT_BASEVEO_URL=http://localhost:54400
NUXT_BASEVEO_ANON_KEY=<anon key>
NUXT_BASEVEO_APPLICATION_KEY=<application key>
NUXT_BASEVEO_ORIGIN=http://localhost:3000
```

Declare them in the private part of the configuration, never under `public`:

```ts title="nuxt.config.ts"
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  runtimeConfig: {
    // Set by the NUXT_BASEVEO_* variables when the server starts.
    baseveo: { url: '', anonKey: '', applicationKey: '', origin: '' },
  },
});
```

## Connect to Baseveo

Nitro imports what `server/utils` exports into every route. `useBaseveo` creates the client of one request.

```ts title="server/utils/baseveo.ts"
import { createBaseveoServer, type BaseveoServer } from '@baseveo/ssr';
import type { H3Event } from 'h3';

let server: BaseveoServer | undefined;

function baseveoServer() {
  const { url, anonKey, applicationKey, origin } = useRuntimeConfig().baseveo;
  server ??= createBaseveoServer({ url, apiKey: anonKey, applicationKey, trustedOrigins: [origin] });
  return server;
}

export function useBaseveo(event: H3Event) {
  return baseveoServer().client({
    request: { method: event.method, headers: event.headers },
    cookies: {
      get: (name) => getCookie(event, name),
      set: (name, value, attributes) => setCookie(event, name, value, attributes),
    },
  });
}

/** An outage is a 503, never the page of a visitor. */
export function httpError(error: { status: number; code: string; message: string }) {
  const refused = error.status >= 400 && error.status < 500;
  return createError({
    statusCode: refused ? error.status : 503,
    message: refused ? error.message : 'Try again in a moment',
  });
}
```

This middleware keeps every cache away from pages and routes:

```ts title="server/middleware/private.ts"
import { privateHeaders } from '@baseveo/ssr';

export default defineEventHandler((event) => {
  setResponseHeaders(event, privateHeaders);
});
```

## Read and change rows

The policy of the table decides which rows come back: the route needs no filter on the user. Return only what the page shows.

```ts title="server/api/todos.get.ts"
export default defineEventHandler(async (event) => {
  const baseveo = useBaseveo(event);
  const user = await baseveo.auth.getUser();
  // Only a session that is over leads to the sign-in form. An outage is an error.
  if (user.error && user.error.code !== 'invalid_session') throw httpError(user.error);
  if (!user.data) return { email: null, todos: [] };

  const todos = await baseveo.from('todos', todosRow).select().order('id');
  if (todos.error) throw httpError(todos.error);
  return {
    email: user.data.email,
    todos: todos.data.map(({ id, title }) => ({ id, title })),
  };
});
```

```ts title="server/api/todos.post.ts"
import { z } from 'zod';

export default defineEventHandler(async (event) => {
  const { title } = await readValidatedBody(event, z.object({ title: z.string() }).parse);
  const { error } = await useBaseveo(event).from('todos').insert({ title });
  if (error) throw httpError(error);
  return { ok: true };
});
```

Three routes for the session:

```ts title="server/api/sign-in.post.ts"
import { z } from 'zod';

const credentials = z.object({ email: z.string(), password: z.string() });

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, credentials.parse);
  const { error } = await useBaseveo(event).auth.signInWithPassword(body);
  if (error) throw httpError(error);
  return { message: '' };
});
```

```ts title="server/api/sign-up.post.ts"
import { z } from 'zod';

const credentials = z.object({ email: z.string(), password: z.string() });

export default defineEventHandler(async (event) => {
  const body = await readValidatedBody(event, credentials.parse);
  const { data, error } = await useBaseveo(event).auth.signUp(body);
  if (error) throw httpError(error);
  return { message: data ? '' : 'Open the link that we sent to your address.' };
});
```

```ts title="server/api/sign-out.post.ts"
export default defineEventHandler(async (event) => {
  const { error } = await useBaseveo(event).auth.signOut();
  if (error) throw httpError(error);
  return { message: '' };
});
```

## Show the page

`useFetch` calls the route while the server renders the page, with the cookies of the visitor, and not a second time in the browser. After a change, `refresh` reads the list again.

```vue title="app/app.vue"
<script setup lang="ts">
const { data, error, refresh } = await useFetch('/api/todos');
if (error.value) {
  throw createError({ statusCode: 503, message: 'Try again in a moment', fatal: true });
}

const email = ref('');
const password = ref('');
const title = ref('');
const message = ref('');
const busy = ref(false);

async function send(path: string, body: Record<string, string> = {}) {
  busy.value = true;
  try {
    const answer = await $fetch<{ message?: string }>(path, { method: 'POST', body });
    message.value = answer.message ?? '';
    title.value = '';
    password.value = '';
    await refresh();
  } catch (failure) {
    message.value = (failure as { data?: { message?: string } }).data?.message ?? 'Try again in a moment';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main>
    <template v-if="data?.email">
      <h1>Todos of {{ data.email }}</h1>
      <p v-if="data.todos.length === 0">Nothing to do.</p>
      <ul>
        <li v-for="todo in data.todos" :key="todo.id">{{ todo.title }}</li>
      </ul>
      <form @submit.prevent="send('/api/todos', { title })">
        <input v-model="title" name="title" aria-label="Title" required>
        <button :disabled="busy">Add</button>
      </form>
      <button :disabled="busy" @click="send('/api/sign-out')">Sign out</button>
    </template>
    <form v-else method="post" @submit.prevent="send('/api/sign-in', { email, password })">
      <h1>Todos</h1>
      <input v-model="email" name="email" type="email" aria-label="Email" autocomplete="email" required>
      <input v-model="password" name="password" type="password" aria-label="Password" required>
      <button :disabled="busy">Sign in</button>
      <button type="button" :disabled="busy" @click="send('/api/sign-up', { email, password })">Sign up</button>
    </form>
    <p role="alert">{{ message }}</p>
  </main>
</template>
```

## Run it

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty. Then try the production build:

```bash
npm run build
node --env-file=.env .output/server/index.mjs
```

In production, set the four variables on the server: `NUXT_BASEVEO_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing.

- What `useFetch` returns is written in the HTML of the page. A route that returns a whole user or row publishes all of it to that visitor.
- Never use `defineCachedEventHandler`, or the `swr`, `isr` and `prerender` route rules, for private rows.
- Inside your own server code, call another route with `useRequestFetch()` or `event.$fetch`, which forward the cookies of the visitor. Plain `$fetch` does not.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
