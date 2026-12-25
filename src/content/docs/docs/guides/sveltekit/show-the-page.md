---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/sveltekit/README.md"
prev: false
next: false
tableOfContents: false
---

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
