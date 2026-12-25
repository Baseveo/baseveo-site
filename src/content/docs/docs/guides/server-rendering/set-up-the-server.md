---
title: "Set up the server"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

```ts
import { createBaseveoServer } from '@baseveo/ssr';

const server = createBaseveoServer({
  url: 'https://api.example.com',
  apiKey: process.env.BASEVEO_ANON_KEY!,
  applicationKey: process.env.BASEVEO_APPLICATION_KEY!,
  trustedOrigins: ['https://app.example.com'],
});
```

- **`applicationKey`** tells Baseveo which application calls. It belongs on your server only. Give each application its own: a session opened by one is refused to the others.
- **`trustedOrigins`** lists the addresses of your application. A change is accepted only from a page of this list, so another site cannot act for your visitors.
- **`apiKey`** is the `anon` key. Never use the `service_role` key here: it ignores the rights of the user.
- **`internalUrl`**, optional, is where your server reaches the gateway on a private network.

Create `server` once, and a client **for each request** with `server.client(…)`. A client kept in a shared variable would give one visitor the rows of another.

### On your machine

With origins in `http://localhost`, the cookie is called `baseveo-session` and works without TLS. With `https` origins, it is `__Host-baseveo-session`, which browsers send only over TLS to your exact domain. The package refuses a list that mixes both.
