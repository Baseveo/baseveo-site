---
title: "Sign in and write rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nextjs/README.md"
prev: false
next: false
tableOfContents: false
---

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
