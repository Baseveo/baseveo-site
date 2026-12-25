---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/tanstack-start/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx @tanstack/cli@latest create my-app --framework React --package-manager npm --yes
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for `.env`. Add that file to `.gitignore` if it is not there:

```bash title=".env"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
APP_ORIGIN=http://localhost:3000
```

None of them starts with `VITE_`: the application key must stay on the server. Vite does not give these values to your server code by itself, so Node.js reads the file:

```json title="package.json scripts"
"dev": "node --env-file=.env node_modules/vite/bin/vite.js dev --port 3000",
"start": "node --env-file=.env .output/server/index.mjs"
```
