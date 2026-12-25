---
title: "Read and change rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/tanstack-start/README.md"
prev: false
next: false
tableOfContents: false
---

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
