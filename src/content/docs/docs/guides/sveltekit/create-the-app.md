---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/sveltekit/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22.17 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx sv create my-app --template minimal --types ts --no-add-ons --install npm
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
npm install --save-dev @sveltejs/adapter-node
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/lib/database.ts
```

`baseveo status` prints the values for `.env`, which git ignores:

```bash title=".env"
BASEVEO_URL=http://localhost:54400
BASEVEO_ANON_KEY=<anon key>
BASEVEO_APPLICATION_KEY=<application key>
ORIGIN=http://localhost:5173
```

Declare them. They are private by default: SvelteKit refuses to build a page that imports one. `npm run build` needs them too, but does not write them in its output.

```ts title="src/env.ts"
import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  BASEVEO_URL: {},
  BASEVEO_ANON_KEY: {},
  BASEVEO_APPLICATION_KEY: {},
  ORIGIN: {},
});
```
