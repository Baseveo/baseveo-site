---
title: "Run it"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nextjs/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
npm run dev
```

Open `http://localhost:3000`, sign up as Alice and add a todo. In a private window, sign up as Bob: the list is empty. Then try the production build, with `npm run build` and `npm run start`.

In production, set the four variables on the server: `APP_ORIGIN` is the public `https` address. Any number of instances can run without sticky routing. When you run more than one, Next.js itself needs the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` on each. Behind a proxy that changes the `Host` header, also list your domain in its `serverActions.allowedOrigins`.

- A page that reads cookies is rendered for each request, and Next.js sends it with `Cache-Control: private, no-store`. Never put private rows in `use cache` or `unstable_cache`.
- Next.js chooses the status of the error page itself, 200 or 500: a monitor should look for its text. A Route Handler can answer 503.
- A Server Component cannot sign in or out: the package answers `read_only_cookies` or `action_required`.

Continue with [Server rendering](/docs/guides/server-rendering/): email links, OAuth, second factor, realtime and going live.
