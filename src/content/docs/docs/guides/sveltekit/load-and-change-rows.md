---
title: "Load and change rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/sveltekit/README.md"
prev: false
next: false
tableOfContents: false
---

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
