---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/sveltekit/README.md"
prev: false
next: false
tableOfContents: false
---

The `handle` hook runs for each request. It creates the client of that request, and keeps every cache away from the answers.

```ts title="src/hooks.server.ts"
import { createBaseveoServer, privateHeaders } from '@baseveo/ssr';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { BASEVEO_ANON_KEY, BASEVEO_APPLICATION_KEY, BASEVEO_URL, ORIGIN } from '$app/env/private';

const server = building
  ? undefined
  : createBaseveoServer({
      url: BASEVEO_URL,
      apiKey: BASEVEO_ANON_KEY,
      applicationKey: BASEVEO_APPLICATION_KEY,
      trustedOrigins: [ORIGIN],
    });

export const handle: Handle = async ({ event, resolve }) => {
  if (server) event.locals.baseveo = server.client({ request: event.request, cookies: event.cookies });
  const response = await resolve(event);
  for (const [name, value] of Object.entries(privateHeaders)) response.headers.set(name, value);
  return response;
};
```

```ts title="src/app.d.ts"
import type { RequestClient } from '@baseveo/ssr';

declare global {
  namespace App {
    interface Locals {
      baseveo: RequestClient;
    }
  }
}

export {};
```
