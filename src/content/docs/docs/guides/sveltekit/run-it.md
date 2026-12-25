---
title: "Run it"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/sveltekit/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
npm run dev
```

Open `http://localhost:5173`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty.

To run on your own server, import `@sveltejs/adapter-node` in place of `@sveltejs/adapter-auto` in `vite.config.ts`, build, and set the four variables on the server. `ORIGIN` is the public `https` address, which SvelteKit also uses for its own check of forms:

```bash
npm run build
ORIGIN=http://localhost:3000 node --env-file=.env build
```

Any number of instances can run without sticky routing.

- Read private rows in `+page.server.ts` or `+layout.server.ts`, never in `+page.ts`, which also runs in the browser.
- Never set `prerender = true` on a page that shows a user's rows.
- A `load` cannot sign in or out: the package answers `action_required`.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
