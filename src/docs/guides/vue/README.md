# Vue

Build a private todo list that runs in the browser, with single-file components and TypeScript. To render private rows on a server, follow [Nuxt](/docs/guides/nuxt/). Tested with Vue 3.5, Vite 8.4 and `@baseveo/baseveo-js` 0.4.

## Create the app

You need Node.js 22.18 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npm create vue@latest my-app -- --ts --bare
cd my-app
npm install @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for `.env.local`, which git ignores:

```bash title=".env.local"
VITE_BASEVEO_URL=http://localhost:54400
VITE_BASEVEO_ANON_KEY=<anon key>
```

Vite writes every variable that starts with `VITE_` in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never give this prefix to the `service_role` key.

## Connect to Baseveo

One client serves the whole page. It keeps the session in `localStorage`, renews it and sends it with each request.

```ts title="src/baseveo.ts"
import { createClient, type EmailLinkType } from '@baseveo/baseveo-js';

export const baseveo = createClient({
  url: import.meta.env.VITE_BASEVEO_URL,
  apiKey: import.meta.env.VITE_BASEVEO_ANON_KEY,
  storage: localStorage,
});

/** The session of a confirmation link, or the one kept by an earlier visit. */
async function openSession() {
  const link = new URLSearchParams(location.search);
  const token = link.get('token');
  if (!token) return baseveo.auth.getSession();
  history.replaceState(null, '', location.pathname); // the token must not stay in the address
  return baseveo.auth.verifyOtp({ type: link.get('type') as EmailLinkType, token });
}

export const opening = openSession();
```

A link works once, so it is opened here, when the file loads, and not in a component that may start twice.

## Show the page

`App.vue` follows the session. `:key` gives each user a new `TodoList`, so the rows of one never stay on the screen of the next.

```vue title="src/App.vue"
<script setup lang="ts">
import { onUnmounted, ref } from 'vue';
import type { User } from '@baseveo/baseveo-js';
import { baseveo, opening } from './baseveo';
import TodoList from './components/TodoList.vue';

const user = ref<User | null>(); // undefined until the session is read
const email = ref('');
const password = ref('');
const message = ref('');
const busy = ref(false);

onUnmounted(baseveo.auth.onAuthStateChange((_event, session) => {
  user.value = session?.user ?? null;
  message.value = '';
}));
void opening.then(({ data, error }) => {
  user.value = data?.user ?? null;
  message.value = error?.message ?? '';
});

async function enter(event: Event) {
  const button = (event as SubmitEvent).submitter as HTMLButtonElement | null;
  const credentials = { email: email.value, password: password.value };
  busy.value = true;
  const { data, error } = button?.value === 'sign-up'
    ? await baseveo.auth.signUp(credentials)
    : await baseveo.auth.signInWithPassword(credentials);
  busy.value = false;
  password.value = '';
  if (error) message.value = error.message;
  else if (!data) message.value = 'Open the link that we sent to your address.';
}
</script>

<template>
  <main>
    <form v-if="user === null" @submit.prevent="enter">
      <h1>Todos</h1>
      <input v-model="email" name="email" type="email" aria-label="Email" autocomplete="email" required>
      <input v-model="password" name="password" type="password" aria-label="Password" required>
      <button value="sign-in" :disabled="busy">Sign in</button>
      <button value="sign-up" :disabled="busy">Sign up</button>
    </form>
    <TodoList v-else-if="user" :key="user.id" :email="user.email" @message="message = $event" />
    <p role="alert">{{ message }}</p>
  </main>
</template>
```

The policy of the table decides which rows come back: the query needs no filter on the user.

```vue title="src/components/TodoList.vue"
<script setup lang="ts">
import { ref } from 'vue';
import { baseveo } from '../baseveo';
import { todosRow, type TodosRow } from '../database';

defineProps<{ email: string | null }>();
const emit = defineEmits<{ message: [text: string] }>();

const todos = ref<TodosRow[]>();
const title = ref('');
const busy = ref(false);

async function load() {
  const { data, error } = await baseveo.from('todos', todosRow).select().order('id');
  if (error) emit('message', error.message);
  else todos.value = data;
}
void load();

async function add() {
  busy.value = true;
  const { error } = await baseveo.from('todos').insert({ title: title.value });
  emit('message', error?.message ?? '');
  if (!error) {
    title.value = '';
    await load();
  }
  busy.value = false;
}

async function signOut() {
  const { error } = await baseveo.auth.signOut();
  if (error) emit('message', error.message);
}
</script>

<template>
  <h1>Todos of {{ email }}</h1>
  <p v-if="todos?.length === 0">Nothing to do.</p>
  <ul>
    <li v-for="todo in todos" :key="todo.id">{{ todo.title }}</li>
  </ul>
  <form v-if="todos" @submit.prevent="add">
    <input v-model="title" name="title" aria-label="Title" required>
    <button :disabled="busy">Add</button>
  </form>
  <button @click="signOut">Sign out</button>
</template>
```

## Run it

```bash
npm run dev
```

Open `http://localhost:5173`, sign up as Alice and add a todo. Reload the page: Alice is still signed in. In a private window, sign up as Bob: the list is empty. Then try the production build:

```bash
npm run build
npm run preview
```

The preview answers on `http://localhost:4173`. `dist` holds static files: any web server can publish them. The two variables are read during the build, so build again when they change.

- On the server, add the address of the application to [`CORS_ALLOWED_ORIGINS`](/docs/self-hosting/production/browsers/). If it asks new users to confirm their address, set `SITE_URL` to the page that shows this application: the link of the email opens it.
- Any script of the page can read `localStorage`. Load only scripts that you trust, or keep the session in a protected cookie with [server rendering](/docs/guides/server-rendering/).
- Another open tab keeps its list after a sign-out. It notices at its first request once the access token, valid for 15 minutes, must be renewed.

Continue with the [JavaScript SDK](/docs/reference/js-sdk/): OAuth, password reset, files and realtime.
