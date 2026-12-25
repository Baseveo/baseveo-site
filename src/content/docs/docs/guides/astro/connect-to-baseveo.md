---
title: "Connect to Baseveo"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/astro/README.md"
prev: false
next: false
tableOfContents: false
---

One client serves the whole page. It keeps the session in `localStorage`, renews it and sends it with each request.

```ts title="src/baseveo.ts"
import { createClient, type EmailLinkType } from '@baseveo/baseveo-js';

export const baseveo = createClient({
  url: import.meta.env.PUBLIC_BASEVEO_URL,
  apiKey: import.meta.env.PUBLIC_BASEVEO_ANON_KEY,
  storage: localStorage,
});

/** The session of a confirmation link, or the one kept by an earlier visit. */
async function openSession() {
  const link = new URLSearchParams(location.search);
  const token = link.get('token');
  if (!token) return baseveo.auth.getSession();
  history.replaceState(null, '', location.pathname); // the token must not stay in the address
  return baseveo.auth.verifyOtp({ type: link.get('type') as EmailLinkType, token });
}

export const opening = openSession();
```

A link works once, so it is opened here, when the file loads, and not in a component that may start twice.

Import this file from a `<script>` only. The code between the `---` lines of a page runs during the build, where there is no user and no `localStorage`.
