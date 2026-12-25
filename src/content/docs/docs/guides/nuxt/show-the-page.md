---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nuxt/README.md"
prev: false
next: false
tableOfContents: false
---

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
