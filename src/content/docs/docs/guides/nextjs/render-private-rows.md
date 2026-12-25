---
title: "Render private rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nextjs/README.md"
prev: false
next: false
tableOfContents: false
---

The policy of the table decides which rows come back: the page needs no filter on the user.

```tsx title="app/page.tsx"
import { pageClient } from '../lib/baseveo';
import { todosRow } from '../lib/database';
import { AddTodoForm, SignInForm, SignOutForm } from './forms';

// Wait for the session before sending anything: no part of this page is the same for everyone.
export const instant = false;

export default async function Home() {
  const baseveo = await pageClient();
  const { data: user, error } = await baseveo.auth.getUser();
  // Only a session that is over leads to the sign-in form. An outage is an error.
  if (error && error.code !== 'invalid_session') throw new Error(error.code);
  if (!user) return <main><h1>Todos</h1><SignInForm /></main>;

  const todos = await baseveo.from('todos', todosRow).select().order('id');
  if (todos.error) throw new Error(todos.error.code);
  return (
    <main>
      <h1>Todos of {user.email}</h1>
      {todos.data.length === 0 && <p>Nothing to do.</p>}
      <ul>{todos.data.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
      <AddTodoForm />
      <SignOutForm />
    </main>
  );
}
```

The error page keeps the cookie, so the visitor is still signed in when the service is back:

```tsx title="app/error.tsx"
'use client';

export default function ErrorPage() {
  return <main><h1>Try again in a moment</h1><button onClick={() => location.reload()}>Reload</button></main>;
}
```

Pass only what a Client Component displays: its properties are written in the HTML.
