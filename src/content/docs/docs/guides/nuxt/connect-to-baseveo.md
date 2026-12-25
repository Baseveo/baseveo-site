---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nuxt/README.md"
prev: false
next: false
tableOfContents: false
---

Nitro imports what `server/utils` exports into every route. `useBaseveo` creates the client of one request.

```ts title="server/utils/baseveo.ts"
import { createBaseveoServer, type BaseveoServer } from '@baseveo/ssr';
import type { H3Event } from 'h3';

let server: BaseveoServer | undefined;

function baseveoServer() {
  const { url, anonKey, applicationKey, origin } = useRuntimeConfig().baseveo;
  server ??= createBaseveoServer({ url, apiKey: anonKey, applicationKey, trustedOrigins: [origin] });
  return server;
}

export function useBaseveo(event: H3Event) {
  return baseveoServer().client({
    request: { method: event.method, headers: event.headers },
    cookies: {
      get: (name) => getCookie(event, name),
      set: (name, value, attributes) => setCookie(event, name, value, attributes),
    },
  });
}

/** An outage is a 503, never the page of a visitor. */
export function httpError(error: { status: number; code: string; message: string }) {
  const refused = error.status >= 400 && error.status < 500;
  return createError({
    statusCode: refused ? error.status : 503,
    message: refused ? error.message : 'Try again in a moment',
  });
}
```

This middleware keeps every cache away from pages and routes:

```ts title="server/middleware/private.ts"
import { privateHeaders } from '@baseveo/ssr';

export default defineEventHandler((event) => {
  setResponseHeaders(event, privateHeaders);
});
```
