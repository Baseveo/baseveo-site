---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/angular/README.md"
prev: false
next: false
tableOfContents: false
---

The resource reads the rows of the signed-in user. When the user changes, it drops them and ignores a late answer. The policy of the table decides which rows come back: the query needs no filter on the user.

```ts title="src/app/app.ts"
import { Component, inject, resource, signal } from '@angular/core';
import { todosRow } from '../database';
import { Baseveo } from './baseveo';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  private readonly baseveo = inject(Baseveo);
  private readonly client = this.baseveo.client;

  protected readonly user = this.baseveo.user;
  protected readonly message = signal('');
  protected readonly busy = signal(false);
  protected readonly todos = resource({
    params: () => this.user()?.id,
    loader: async ({ abortSignal }) => {
      const { data, error } = await this.client
        .from('todos', todosRow)
        .select()
        .order('id')
        .abortSignal(abortSignal);
      if (error) throw error;
      return data;
    },
  });

  constructor() {
    void this.baseveo.open().then((error) => this.message.set(error?.message ?? ''));
  }

  protected async enter(event: SubmitEvent) {
    event.preventDefault();
    const form = new FormData(event.target as HTMLFormElement, event.submitter);
    const credentials = { email: String(form.get('email')), password: String(form.get('password')) };
    this.busy.set(true);
    const { data, error } =
      form.get('intent') === 'sign-up'
        ? await this.client.auth.signUp(credentials)
        : await this.client.auth.signInWithPassword(credentials);
    this.busy.set(false);
    if (error) this.message.set(error.message);
    else this.message.set(data ? '' : 'Open the link that we sent to your address.');
  }

  protected async add(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    this.busy.set(true);
    const title = String(new FormData(form).get('title'));
    const { error } = await this.client.from('todos').insert({ title });
    this.busy.set(false);
    this.message.set(error?.message ?? '');
    if (error) return;
    form.reset();
    this.todos.reload();
  }

  protected async signOut() {
    const { error } = await this.client.auth.signOut();
    this.message.set(error?.message ?? '');
  }
}
```

```html title="src/app/app.html"
<main>
  @if (user(); as user) {
    <h1>Todos of {{ user.email }}</h1>
    @if (todos.hasValue()) {
      @if (todos.value().length === 0) {
        <p>Nothing to do.</p>
      }
      <ul>
        @for (todo of todos.value(); track todo.id) {
          <li>{{ todo.title }}</li>
        }
      </ul>
      <form (submit)="add($event)">
        <input name="title" aria-label="Title" required />
        <button [disabled]="busy()">Add</button>
      </form>
    }
    <button (click)="signOut()">Sign out</button>
  } @else if (user() === null) {
    <form (submit)="enter($event)">
      <h1>Todos</h1>
      <input name="email" type="email" aria-label="Email" autocomplete="email" required />
      <input name="password" type="password" aria-label="Password" required />
      <button name="intent" value="sign-in" [disabled]="busy()">Sign in</button>
      <button name="intent" value="sign-up" [disabled]="busy()">Sign up</button>
    </form>
  }
  <p role="alert">{{ message() || todos.error()?.message }}</p>
</main>
```
