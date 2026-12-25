---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/angular/README.md"
prev: false
next: false
tableOfContents: false
---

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
