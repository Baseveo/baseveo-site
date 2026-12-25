# JavaScript

Build a private todo list with HTML and JavaScript modules, without a framework or TypeScript. Vite serves the files and bundles them. Tested with Vite 8.4 and `@baseveo/baseveo-js` 0.4.

## Create the app

You need Node.js 22.12 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npm create vite@latest my-app -- --template vanilla --no-interactive
cd my-app
npm install @baseveo/baseveo-js
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Skip `baseveo gen types`: this application has no types.

`baseveo status` prints the values for `.env.local`, which git ignores:

```bash title=".env.local"
VITE_BASEVEO_URL=http://localhost:54400
VITE_BASEVEO_ANON_KEY=<anon key>
```

Vite writes every variable that starts with `VITE_` in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never give this prefix to the `service_role` key.

## Connect to Baseveo

One client serves the whole page. It keeps the session in `localStorage`, renews it and sends it with each request.

```js title="src/baseveo.js"
import { createClient } from '@baseveo/baseveo-js';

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
  return baseveo.auth.verifyOtp({ type: link.get('type'), token });
}

export const opening = openSession();
```

A link works once, so it is opened here, when the file loads, and not in a component that may start twice.

## Show the page

Both parts of the page start hidden, until the script knows whether someone is signed in.

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

## Read and change rows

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
