---
title: "Run it"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/tanstack-start/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty.

To run on your own server, add [Nitro](https://nitro.build/) to `vite.config.ts`, after `tanstackStart()`:

```bash
npm install nitro
```

```ts title="vite.config.ts"
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), tanstackStart(), nitro(), viteReact()],
})
```

Then `npm run build` and `npm run start`. In production, set the four variables on the server: `APP_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing.

- What a loader returns is written in the HTML of the page. A server function that returns a whole user or row publishes all of it to that visitor.
- A loader also runs in the browser: call Baseveo in a server function, never in the loader itself.
- If you add TanStack Query, create its `QueryClient` inside `getRouter`, so that each request has its own.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
