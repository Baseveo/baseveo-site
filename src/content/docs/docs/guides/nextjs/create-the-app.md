---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nextjs/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx create-next-app@latest my-app --yes
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
mkdir -p lib
baseveo gen types -o lib/database.ts
```

`baseveo status` prints the values for `.env.local`, which git ignores:

```bash title=".env.local"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
APP_ORIGIN=http://localhost:3000
```

None of them starts with `NEXT_PUBLIC_`: the application key must stay on the server.
