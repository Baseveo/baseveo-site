---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/solidjs/README.md"
prev: false
next: false
tableOfContents: false
---

`App` follows the session in a signal. `keyed` gives each user a new `Todos`, so the rows of one never stay on the screen of the next. The rows are an asynchronous memo: `Loading` waits for the first ones, and `refresh` reads them again after a change. The policy of the table decides which rows come back: the query needs no filter on the user.

```tsx title="src/App.tsx"
import { createMemo, createSignal, For, Loading, onSettled, refresh, Show } from 'solid-js';
import type { User } from '@baseveo/baseveo-js';
import { baseveo, opening } from './baseveo';
import { todosRow } from './database';

type SubmitEvent = globalThis.SubmitEvent & { currentTarget: HTMLFormElement };

export default function App() {
  const [user, setUser] = createSignal<User | null>(); // undefined until the session is read
  const [message, setMessage] = createSignal('');

  onSettled(() => {
    const stop = baseveo.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setMessage('');
    });
    void opening.then(({ data, error }) => {
      setUser(data?.user ?? null);
      setMessage(error?.message ?? '');
    });
    return stop;
  });

  return (
    <main>
      <Show when={user() === null}>
        <SignIn show={setMessage} />
      </Show>
      <Show when={user()?.id} keyed>
        <Todos email={user()?.email} show={setMessage} />
      </Show>
      <p role="alert">{message()}</p>
    </main>
  );
}

function SignIn(props: { show: (message: string) => void }) {
  const [busy, setBusy] = createSignal(false);

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.currentTarget, event.submitter);
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) };
    setBusy(true);
    const { data, error } = form.get('intent') === 'sign-up'
      ? await baseveo.auth.signUp(credentials)
      : await baseveo.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) props.show(error.message);
    else if (!data) props.show('Open the link that we sent to your address.');
  }

  return (
    <form onSubmit={submit}>
      <h1>Todos</h1>
      <input name="email" type="email" aria-label="Email" autocomplete="email" required />
      <input name="password" type="password" aria-label="Password" required />
      <button name="intent" value="sign-in" disabled={busy()}>Sign in</button>
      <button name="intent" value="sign-up" disabled={busy()}>Sign up</button>
    </form>
  );
}

function Todos(props: { email: string | null | undefined; show: (message: string) => void }) {
  const [busy, setBusy] = createSignal(false);
  const list = createMemo(async () => baseveo.from('todos', todosRow).select().order('id'));

  async function add(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    const { error } = await baseveo.from('todos').insert({ title: String(new FormData(form).get('title')) });
    setBusy(false);
    props.show(error?.message ?? '');
    if (error) return;
    form.reset();
    refresh(list);
  }

  async function signOut() {
    const { error } = await baseveo.auth.signOut();
    if (error) props.show(error.message);
  }

  return (
    <>
      <h1>Todos of {props.email}</h1>
      <Loading fallback={<p>Loading…</p>}>
        <Show when={list().data} fallback={<p role="alert">{list().error?.message}</p>}>
          {(todos) => (
            <>
              <Show when={todos().length === 0}><p>Nothing to do.</p></Show>
              <ul>
                <For each={todos()} keyed={(todo) => todo.id}>
                  {(todo) => <li>{todo().title}</li>}
                </For>
              </ul>
              <form onSubmit={add}>
                <input name="title" aria-label="Title" required />
                <button disabled={busy()}>Add</button>
              </form>
            </>
          )}
        </Show>
      </Loading>
      <button onClick={signOut}>Sign out</button>
    </>
  );
}
```
