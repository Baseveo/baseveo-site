---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/tanstack-start/README.md"
prev: false
next: false
tableOfContents: false
---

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
