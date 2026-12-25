---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/vue/README.md"
prev: false
next: false
tableOfContents: false
---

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
