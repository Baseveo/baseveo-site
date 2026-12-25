---
title: "Read and change rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nuxt/README.md"
prev: false
next: false
tableOfContents: false
---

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
