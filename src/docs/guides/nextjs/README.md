# Next.js

Build a private todo list with the App Router: the server renders the rows of the signed-in user, and the browser never receives a token. Tested with Next.js 16.5, React 19.3 and `@baseveo/ssr` 0.3.

## Create the app

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx create-next-app@latest my-app --yes
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
mkdir -p lib
baseveo gen types -o lib/database.ts
```

`baseveo status` prints the values for `.env.local`, which git ignores:

```bash title=".env.local"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
APP_ORIGIN=http://localhost:3000
```

None of them starts with `NEXT_PUBLIC_`: the application key must stay on the server.

## Connect to Baseveo

Next.js lets a page read cookies and a Server Action write them, so there is one client for each. Both belong to one request: never keep them in a variable of the module.

```ts title="lib/baseveo.ts"
import 'server-only';
import { createBaseveoServer, type BaseveoServer } from '@baseveo/ssr';
import { cookies, headers } from 'next/headers';

let server: BaseveoServer | undefined;

// Created at the first request, so that `next build` needs no key.
function baseveoServer() {
  server ??= createBaseveoServer({
    url: process.env.BASEVEO_URL ?? '',
    apiKey: process.env.BASEVEO_ANON_KEY ?? '',
    applicationKey: process.env.BASEVEO_APPLICATION_KEY ?? '',
    trustedOrigins: [process.env.APP_ORIGIN ?? ''],
  });
  return server;
}

/** For a Server Component, which cannot write cookies. */
export async function pageClient() {
  const store = await cookies();
  return baseveoServer().client({
    request: { method: 'GET', headers: await headers() },
    cookies: { get: (name) => store.get(name)?.value },
  });
}

/** For a Server Action, which is always a POST. */
export async function actionClient() {
  const store = await cookies();
  return baseveoServer().client({
    request: { method: 'POST', headers: await headers() },
    cookies: {
      get: (name) => store.get(name)?.value,
      set: (name, value, attributes) => store.set(name, value, attributes),
    },
  });
}
```

## Sign in and write rows

Each action returns the message to show, or nothing when it worked. `refresh` renders the page again with the new cookie or the new row.

```ts title="app/actions.ts"
'use server';

import { refresh } from 'next/cache';
import { actionClient } from '../lib/baseveo';

export type Message = string | undefined;

function credentials(form: FormData) {
  return { email: String(form.get('email')), password: String(form.get('password')) };
}

export async function signIn(_: Message, form: FormData): Promise<Message> {
  const baseveo = await actionClient();
  const { error } = await baseveo.auth.signInWithPassword(credentials(form));
  if (error) return error.message;
  refresh();
}

export async function signUp(_: Message, form: FormData): Promise<Message> {
  const baseveo = await actionClient();
  const { data, error } = await baseveo.auth.signUp(credentials(form));
  if (error) return error.message;
  if (!data) return 'Open the link that we sent to your address.';
  refresh();
}

export async function signOut(): Promise<Message> {
  const baseveo = await actionClient();
  const { error } = await baseveo.auth.signOut();
  if (error) return error.message;
  refresh();
}

export async function addTodo(_: Message, form: FormData): Promise<Message> {
  const baseveo = await actionClient();
  const { error } = await baseveo.from('todos').insert({ title: String(form.get('title')) });
  if (error) return error.message;
  refresh();
}
```

The forms are the only code that runs in the browser. They also work before the JavaScript of the page has loaded.

```tsx title="app/forms.tsx"
'use client';

import { useActionState } from 'react';
import { addTodo, signIn, signOut, signUp } from './actions';

export function SignInForm() {
  const [signInMessage, signInAction, signingIn] = useActionState(signIn, undefined);
  const [signUpMessage, signUpAction, signingUp] = useActionState(signUp, undefined);
  const busy = signingIn || signingUp;
  return (
    <form action={signInAction}>
      <input name="email" type="email" aria-label="Email" autoComplete="email" required />
      <input name="password" type="password" aria-label="Password" required />
      <button disabled={busy}>Sign in</button>
      <button formAction={signUpAction} disabled={busy}>Sign up</button>
      <p role="alert">{signInMessage ?? signUpMessage}</p>
    </form>
  );
}

export function AddTodoForm() {
  const [message, action, busy] = useActionState(addTodo, undefined);
  return (
    <form action={action}>
      <input name="title" aria-label="Title" required />
      <button disabled={busy}>Add</button>
      <p role="alert">{message}</p>
    </form>
  );
}

export function SignOutForm() {
  const [message, action, busy] = useActionState(signOut, undefined);
  return (
    <form action={action}>
      <button disabled={busy}>Sign out</button>
      <p role="alert">{message}</p>
    </form>
  );
}
```

## Render private rows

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

## Run it

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty. Then try the production build, with `npm run build` and `npm run start`.

In production, set the four variables on the server: `APP_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing. When you run more than one, Next.js itself needs the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` on each. Behind a proxy that changes the `Host` header, also list your domain in its `serverActions.allowedOrigins`.

- A page that reads cookies is rendered for each request, and Next.js sends it with `Cache-Control: private, no-store`. Never put private rows in `use cache` or `unstable_cache`.
- Next.js chooses the status of the error page itself, 200 or 500: a monitor should look for its text. A Route Handler can answer 503.
- A Server Component cannot sign in or out: the package answers `read_only_cookies` or `action_required`.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
