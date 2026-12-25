---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/javascript/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22.12 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npm create vite@latest my-app -- --template vanilla --no-interactive
cd my-app
npm install @baseveo/baseveo-js
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Skip `baseveo gen types`: this application has no types.

`baseveo status` prints the values for `.env.local`, which git ignores:

```bash title=".env.local"
VITE_BASEVEO_URL=http://localhost:54400
VITE_BASEVEO_ANON_KEY=<anon key>
```

Vite writes every variable that starts with `VITE_` in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never give this prefix to the `service_role` key.
