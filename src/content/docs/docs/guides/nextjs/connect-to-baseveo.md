---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nextjs/README.md"
prev: false
next: false
tableOfContents: false
---

Next.js lets a page read cookies and a Server Action write them, so there is one client for each. Both belong to one request: never keep them in a variable of the module.

```ts title="lib/baseveo.ts"
import 'server-only';
import { createBaseveoServer, type BaseveoServer } from '@baseveo/ssr';
import { cookies, headers } from 'next/headers';

let server: BaseveoServer | undefined;

// Created at the first request, so that `next build` needs no key.
function baseveoServer() {
  server ??= createBaseveoServer({
    url: process.env.BASEVEO_URL ?? '',
    apiKey: process.env.BASEVEO_ANON_KEY ?? '',
    applicationKey: process.env.BASEVEO_APPLICATION_KEY ?? '',
    trustedOrigins: [process.env.APP_ORIGIN ?? ''],
  });
  return server;
}

/** For a Server Component, which cannot write cookies. */
export async function pageClient() {
  const store = await cookies();
  return baseveoServer().client({
    request: { method: 'GET', headers: await headers() },
    cookies: { get: (name) => store.get(name)?.value },
  });
}

/** For a Server Action, which is always a POST. */
export async function actionClient() {
  const store = await cookies();
  return baseveoServer().client({
    request: { method: 'POST', headers: await headers() },
    cookies: {
      get: (name) => store.get(name)?.value,
      set: (name, value, attributes) => store.set(name, value, attributes),
    },
  });
}
```
