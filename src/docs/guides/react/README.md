# React

Build a private todo list that runs in the browser, with Vite and TypeScript. To render private rows on a server, follow [Next.js](/docs/guides/nextjs/) or [TanStack Start](/docs/guides/tanstack-start/). Tested with React 19.3, Vite 8.4 and `@baseveo/baseveo-js` 0.4.

## Create the app

You need Node.js 22.12 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npm create vite@latest my-app -- --template react-ts --no-interactive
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

`App` follows the session. `key` gives each user a new `Todos`, so the rows of one never stay on the screen of the next. The policy of the table decides which rows come back: the query needs no filter on the user.

```tsx title="src/App.tsx"
import { useEffect, useState, type SubmitEvent } from 'react';
import type { User } from '@baseveo/baseveo-js';
import { baseveo, opening } from './baseveo';
import { todosRow, type TodosRow } from './database';

export default function App() {
  const [user, setUser] = useState<User | null>(); // undefined until the session is read
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    const stop = baseveo.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setMessage('');
    });
    void opening.then(({ data, error }) => {
      if (!active) return;
      setUser(data?.user ?? null);
      setMessage(error?.message ?? '');
    });
    return () => {
      active = false;
      stop();
    };
  }, []);

  return (
    <main>
      {user === null && <SignIn show={setMessage} />}
      {user && <Todos key={user.id} email={user.email} show={setMessage} />}
      <p role="alert">{message}</p>
    </main>
  );
}

function SignIn({ show }: { show: (message: string) => void }) {
  const [busy, setBusy] = useState(false);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) };
    setBusy(true);
    const { data, error } = form.get('intent') === 'sign-up'
      ? await baseveo.auth.signUp(credentials)
      : await baseveo.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) show(error.message);
    else if (!data) show('Open the link that we sent to your address.');
  }

  return (
    <form onSubmit={submit}>
      <h1>Todos</h1>
      <input name="email" type="email" aria-label="Email" autoComplete="email" required />
      <input name="password" type="password" aria-label="Password" required />
      <button name="intent" value="sign-in" disabled={busy}>Sign in</button>
      <button name="intent" value="sign-up" disabled={busy}>Sign up</button>
    </form>
  );
}

function Todos({ email, show }: { email: string | null; show: (message: string) => void }) {
  const [todos, setTodos] = useState<TodosRow[]>();
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data, error } = await baseveo.from('todos', todosRow).select().order('id');
    if (error) show(error.message);
    else setTodos(data);
  }

  useEffect(() => {
    void load();
  }, []);

  async function add(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    const { error } = await baseveo.from('todos').insert({ title: String(new FormData(form).get('title')) });
    show(error?.message ?? '');
    if (!error) {
      form.reset();
      await load();
    }
    setBusy(false);
  }

  async function signOut() {
    const { error } = await baseveo.auth.signOut();
    if (error) show(error.message);
  }

  return (
    <>
      <h1>Todos of {email}</h1>
      {todos?.length === 0 && <p>Nothing to do.</p>}
      <ul>{todos?.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
      {todos && (
        <form onSubmit={add}>
          <input name="title" aria-label="Title" required />
          <button disabled={busy}>Add</button>
        </form>
      )}
      <button onClick={signOut}>Sign out</button>
    </>
  );
}
```

`StrictMode` runs effects twice during development. Reading twice is harmless; a write belongs in an event handler, as here, or it would add the row twice.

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
