---
title: "Realtime"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

The page connects to Realtime by itself, with a token that only Realtime accepts and that lasts 5 minutes at most. Add a `POST` route on your server that returns it:

```ts
return baseveo.realtimeTokenResponse();
```

Then name that route in the page:

```ts
import { createClient } from '@baseveo/baseveo-js';

const page = createClient({ url, apiKey: anonKey, realtimeTokenUrl: '/realtime-token' });
page.realtime.subscribe({ table: 'todos' }, { onChange: (change) => console.log(change) });
```

The SDK renews the token. Realtime closes the connection within 5 seconds after the session ends. Allow your application's address in `CORS_ALLOWED_ORIGINS`.
