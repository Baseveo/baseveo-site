# Angular

Build a private todo list that runs in the browser, with standalone components and signals. Tested with Angular 22.3 and `@baseveo/baseveo-js` 0.4.

## Create the app

You need Node.js 22.22.3 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx @angular/cli@latest new my-app --defaults --ssr=false --skip-tests
cd my-app
npm install @baseveo/baseveo-js zod
npx ng generate environments
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for the file that `npm start` uses:

```ts title="src/environments/environment.development.ts"
export const environment = {
  baseveoUrl: 'http://localhost:54400',
  baseveoAnonKey: '<anon key>',
};
```

`npm run build` takes `src/environments/environment.ts` instead. Give it the same two names, with the local values for now and those of your server later.

Angular writes these values in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never put the `service_role` key there.

## Connect to Baseveo

One service holds the client for the whole application. The client keeps the session in `localStorage`, renews it and sends it with each request.

```ts title="src/app/baseveo.ts"
import { Injectable, signal } from '@angular/core';
import { createClient, type EmailLinkType, type User } from '@baseveo/baseveo-js';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class Baseveo {
  readonly client = createClient({
    url: environment.baseveoUrl,
    apiKey: environment.baseveoAnonKey,
    storage: localStorage,
  });

  /** `null` when nobody is signed in, `undefined` until the session is read. */
  readonly user = signal<User | null | undefined>(undefined);

  constructor() {
    this.client.auth.onAuthStateChange((_event, session) => this.user.set(session?.user ?? null));
  }

  /** Opens the session of a confirmation link, or the one kept by an earlier visit. */
  async open() {
    const { data, error } = await this.read();
    this.user.set(data?.user ?? null);
    return error;
  }

  private read() {
    const link = new URLSearchParams(location.search);
    const token = link.get('token');
    if (!token) return this.client.auth.getSession();
    history.replaceState(null, '', location.pathname); // the token must not stay in the address
    return this.client.auth.verifyOtp({ type: link.get('type') as EmailLinkType, token });
  }
}
```

## Show the page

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

## Run it

```bash
npm start
```

Open `http://localhost:4200`, sign up as Alice and add a todo. Reload the page: Alice is still signed in. In a private window, sign up as Bob: the list is empty. Then try the production build:

```bash
npm run build
npx serve --single dist/my-app/browser
```

`dist/my-app/browser` holds static files: any web server can publish them. Set the address and the `anon` key of your server in `src/environments/environment.ts` before you build for it.

- On the server, add the address of the application to [`CORS_ALLOWED_ORIGINS`](/docs/self-hosting/production/browsers/). If it asks new users to confirm their address, set `SITE_URL` to the page that shows this application: the link of the email opens it.
- Any script of the page can read `localStorage`. Load only scripts that you trust, or keep the session in a protected cookie with [server rendering](/docs/guides/server-rendering/).
- Another open tab keeps its list after a sign-out. It notices at its first request once the access token, valid for 15 minutes, must be renewed.

Continue with the [JavaScript SDK](/docs/reference/js-sdk/): OAuth, password reset, files and realtime.
