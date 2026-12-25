---
title: "Read and change rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/javascript/README.md"
prev: false
next: false
tableOfContents: false
---

The policy of the table decides which rows come back: the query needs no filter on the user. `textContent` shows a title as text, even when it holds HTML.

```js title="src/main.js"
import { baseveo, opening } from './baseveo.js';

const element = (id) => document.getElementById(id);
const signIn = element('sign-in');
const addTodo = element('add');

let user; // undefined until the session is read
let lastLoad = 0;

function say(message = '') {
  element('message').textContent = message;
}

function show(session) {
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
  const { data, error } = await baseveo.from('todos').select().order('id');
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
  const button = event.submitter;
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
```
