---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/astro/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22.23.4 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npm create astro@latest my-app -- --template minimal --install --git --yes
cd my-app
npm install @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for `.env`, which git ignores:

```bash title=".env"
PUBLIC_BASEVEO_URL=http://localhost:54400
PUBLIC_BASEVEO_ANON_KEY=<anon key>
```

Astro writes every variable that starts with `PUBLIC_` in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never give this prefix to the `service_role` key.
