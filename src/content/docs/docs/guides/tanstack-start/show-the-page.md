---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/tanstack-start/README.md"
prev: false
next: false
tableOfContents: false
---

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
