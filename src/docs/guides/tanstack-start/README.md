# TanStack Start

Build a private todo list with server functions: the server renders the rows of the signed-in user, and the browser never receives a token. Tested with TanStack Start 1.170, React 19.3 and `@baseveo/ssr` 0.3.

## Create the app

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx @tanstack/cli@latest create my-app --framework React --package-manager npm --yes
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for `.env`. Add that file to `.gitignore` if it is not there:

```bash title=".env"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
APP_ORIGIN=http://localhost:3000
```

None of them starts with `VITE_`: the application key must stay on the server. Vite does not give these values to your server code by itself, so Node.js reads the file:

```json title="package.json scripts"
"dev": "node --env-file=.env node_modules/vite/bin/vite.js dev --port 3000",
"start": "node --env-file=.env .output/server/index.mjs"
```

## Connect to Baseveo

The name `.server.ts` keeps this file out of the browser: the build fails if a page imports it. `baseveoClient` creates the client of one request.

```ts title="src/baseveo.server.ts"
import { createBaseveoServer, privateHeaders, type BaseveoServer } from '@baseveo/ssr'
import {
  getCookie,
  getRequest,
  setCookie,
  setResponseHeaders,
} from '@tanstack/react-start/server'

let server: BaseveoServer | undefined

function baseveoServer() {
  server ??= createBaseveoServer({
    url: process.env.BASEVEO_URL ?? '',
    apiKey: process.env.BASEVEO_ANON_KEY ?? '',
    applicationKey: process.env.BASEVEO_APPLICATION_KEY ?? '',
    trustedOrigins: [process.env.APP_ORIGIN ?? ''],
  })
  return server
}

export function baseveoClient() {
  // No cache may keep an answer made for one user.
  setResponseHeaders(new Headers(privateHeaders))
  return baseveoServer().client({
    request: getRequest(),
    cookies: {
      get: (name) => getCookie(name),
      set: (name, value, attributes) => setCookie(name, value, attributes),
    },
  })
}
```

## Read and change rows

A server function runs on the server only, also when the browser calls it. The policy of the table decides which rows come back: no filter on the user is needed. Return only what the page shows.

```ts title="src/todos.functions.ts"
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { z } from 'zod'
import { baseveoClient } from './baseveo.server'
import { todosRow } from './database'

const credentials = z.object({ email: z.string(), password: z.string() })

function unavailable(): never {
  setResponseStatus(503)
  throw new Error('Try again in a moment')
}

export const getTodos = createServerFn({ method: 'GET' }).handler(async () => {
  const baseveo = baseveoClient()
  const user = await baseveo.auth.getUser()
  // Only a session that is over leads to the sign-in form. An outage is an error.
  if (user.error && user.error.code !== 'invalid_session') unavailable()
  if (!user.data) return { email: null, todos: [] }

  const todos = await baseveo.from('todos', todosRow).select().order('id')
  if (todos.error) unavailable()
  return {
    email: user.data.email,
    todos: todos.data.map(({ id, title }) => ({ id, title })),
  }
})

// Each change returns the message to show, empty when it worked.
export const signIn = createServerFn({ method: 'POST' })
  .validator(credentials)
  .handler(async ({ data }) => {
    const { error } = await baseveoClient().auth.signInWithPassword(data)
    return error?.message ?? ''
  })

export const signUp = createServerFn({ method: 'POST' })
  .validator(credentials)
  .handler(async ({ data }) => {
    const { data: user, error } = await baseveoClient().auth.signUp(data)
    if (error) return error.message
    return user ? '' : 'Open the link that we sent to your address.'
  })

export const signOut = createServerFn({ method: 'POST' }).handler(async () => {
  const { error } = await baseveoClient().auth.signOut()
  return error?.message ?? ''
})

export const addTodo = createServerFn({ method: 'POST' })
  .validator(z.object({ title: z.string() }))
  .handler(async ({ data }) => {
    const { error } = await baseveoClient().from('todos').insert({ title: data.title })
    return error?.message ?? ''
  })
```

## Show the page

The loader runs on the server for the first page. After a change, `router.invalidate` runs it again.

```tsx title="src/routes/index.tsx"
import { useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { addTodo, getTodos, signIn, signOut, signUp } from '../todos.functions'

export const Route = createFileRoute('/')({
  loader: () => getTodos(),
  component: Home,
  errorComponent: () => <main><h1>Try again in a moment</h1><a href="/">Reload</a></main>,
})

function Home() {
  const { email, todos } = Route.useLoaderData()
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(change: () => Promise<string>) {
    setBusy(true)
    setMessage(await change().catch(() => 'Try again in a moment'))
    await router.invalidate()
    setBusy(false)
  }

  function submit(event: React.FormEvent<HTMLFormElement>, change: (form: FormData) => Promise<string>) {
    event.preventDefault()
    const form = event.currentTarget
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    void run(() => change(new FormData(form, submitter))).then(() => form.reset())
  }

  if (!email) {
    return (
      <main>
        <h1>Todos</h1>
        <form
          method="post"
          onSubmit={(event) =>
            submit(event, (form) => {
              const data = { email: String(form.get('email')), password: String(form.get('password')) }
              return form.get('action') === 'sign-up' ? signUp({ data }) : signIn({ data })
            })
          }
        >
          <input name="email" type="email" aria-label="Email" autoComplete="email" required />
          <input name="password" type="password" aria-label="Password" required />
          <button name="action" value="sign-in" disabled={busy}>Sign in</button>
          <button name="action" value="sign-up" disabled={busy}>Sign up</button>
        </form>
        <p role="alert">{message}</p>
      </main>
    )
  }
  return (
    <main>
      <h1>Todos of {email}</h1>
      {todos.length === 0 && <p>Nothing to do.</p>}
      <ul>{todos.map((todo) => <li key={todo.id}>{todo.title}</li>)}</ul>
      <form
        method="post"
        onSubmit={(event) => submit(event, (form) => addTodo({ data: { title: String(form.get('title')) } }))}
      >
        <input name="title" aria-label="Title" required />
        <button disabled={busy}>Add</button>
      </form>
      <button disabled={busy} onClick={() => void run(() => signOut())}>Sign out</button>
      <p role="alert">{message}</p>
    </main>
  )
}
```

## Run it

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty.

To run on your own server, add [Nitro](https://nitro.build/) to `vite.config.ts`, after `tanstackStart()`:

```bash
npm install nitro
```

```ts title="vite.config.ts"
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), tanstackStart(), nitro(), viteReact()],
})
```

Then `npm run build` and `npm run start`. In production, set the four variables on the server: `APP_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing.

- What a loader returns is written in the HTML of the page. A server function that returns a whole user or row publishes all of it to that visitor.
- A loader also runs in the browser: call Baseveo in a server function, never in the loader itself.
- If you add TanStack Query, create its `QueryClient` inside `getRouter`, so that each request has its own.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
