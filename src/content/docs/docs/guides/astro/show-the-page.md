---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/astro/README.md"
prev: false
next: false
tableOfContents: false
---

The generated HTML holds no row. Both parts of the page start hidden, until the script knows whether someone is signed in. The policy of the table decides which rows come back: the query needs no filter on the user.

```astro title="src/pages/index.astro"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>Todos</title>
  </head>
  <body>
    <main>
      <form id="sign-in" hidden>
        <h1>Todos</h1>
        <input name="email" type="email" aria-label="Email" autocomplete="email" required />
        <input name="password" type="password" aria-label="Password" required />
        <button name="intent" value="sign-in">Sign in</button>
        <button name="intent" value="sign-up">Sign up</button>
      </form>
      <section id="todos" hidden>
        <h1>Todos of <span id="owner"></span></h1>
        <p id="empty" hidden>Nothing to do.</p>
        <ul id="rows"></ul>
        <form id="add">
          <input name="title" aria-label="Title" required />
          <button>Add</button>
        </form>
        <button id="sign-out">Sign out</button>
      </section>
      <p id="message" role="alert"></p>
    </main>
  </body>
</html>

<script>
  import type { Session, User } from '@baseveo/baseveo-js';
  import { baseveo, opening } from '../baseveo';
  import { todosRow } from '../database';

  const signIn = document.querySelector<HTMLFormElement>('#sign-in')!;
  const addTodo = document.querySelector<HTMLFormElement>('#add')!;
  const element = (id: string) => document.getElementById(id)!;

  let user: User | null | undefined; // undefined until the session is read
  let lastLoad = 0;

  function say(message = '') {
    element('message').textContent = message;
  }

  function show(session: Session | null) {
    const next = session?.user ?? null;
    if (user !== undefined && user?.id === next?.id) return; // only a renewed token
    user = next;
    element('rows').replaceChildren(); // nothing stays for the next user
    element('empty').hidden = true;
    element('owner').textContent = user?.email ?? '';
    signIn.hidden = user !== null;
    element('todos').hidden = user === null;
    say();
    void load();
  }

  async function load() {
    const thisLoad = ++lastLoad;
    if (!user) return;
    const { data, error } = await baseveo.from('todos', todosRow).select().order('id');
    if (thisLoad !== lastLoad) return; // a newer list, or another user
    if (error) return say(error.message);
    element('rows').replaceChildren(...data.map((todo) => {
      const row = document.createElement('li');
      row.textContent = todo.title; // text, never HTML
      return row;
    }));
    element('empty').hidden = data.length > 0;
  }

  signIn.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(signIn, event.submitter);
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) };
    const { data, error } = form.get('intent') === 'sign-up'
      ? await baseveo.auth.signUp(credentials)
      : await baseveo.auth.signInWithPassword(credentials);
    if (error) return say(error.message);
    signIn.reset();
    if (!data) say('Open the link that we sent to your address.');
  });

  addTodo.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.submitter as HTMLButtonElement;
    button.disabled = true; // a second click must not add the row twice
    const { error } = await baseveo.from('todos').insert({ title: String(new FormData(addTodo).get('title')) });
    button.disabled = false;
    say(error?.message);
    if (error) return;
    addTodo.reset();
    await load();
  });

  element('sign-out').addEventListener('click', async () => {
    const { error } = await baseveo.auth.signOut();
    if (error) say(error.message);
  });

  baseveo.auth.onAuthStateChange((_event, session) => show(session));
  const { data, error } = await opening;
  show(data);
  if (error) say(error.message);
</script>
```
