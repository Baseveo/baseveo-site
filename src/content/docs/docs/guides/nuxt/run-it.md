---
title: "Run it"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nuxt/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty. Then try the production build:

```bash
npm run build
node --env-file=.env .output/server/index.mjs
```

In production, set the four variables on the server: `NUXT_BASEVEO_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing.

- What `useFetch` returns is written in the HTML of the page. A route that returns a whole user or row publishes all of it to that visitor.
- Never use `defineCachedEventHandler`, or the `swr`, `isr` and `prerender` route rules, for private rows.
- Inside your own server code, call another route with `useRequestFetch()` or `event.$fetch`, which forward the cookies of the visitor. Plain `$fetch` does not.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
