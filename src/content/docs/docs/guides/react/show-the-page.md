---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/react/README.md"
prev: false
next: false
tableOfContents: false
---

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
