---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/nuxt/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx create-nuxt@latest my-app --template minimal --packageManager npm --no-modules --gitInit
cd my-app
npm install @baseveo/ssr @baseveo/baseveo-js zod
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
mkdir -p server/utils
baseveo gen types -o server/utils/database.ts
```

`baseveo status` prints the values for `.env`, which git ignores:

```bash title=".env"
NUXT_BASEVEO_URL=http://localhost:54400
NUXT_BASEVEO_ANON_KEY=<anon key>
NUXT_BASEVEO_APPLICATION_KEY=<application key>
NUXT_BASEVEO_ORIGIN=http://localhost:3000
```

Declare them in the private part of the configuration, never under `public`:

```ts title="nuxt.config.ts"
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  runtimeConfig: {
    // Set by the NUXT_BASEVEO_* variables when the server starts.
    baseveo: { url: '', anonKey: '', applicationKey: '', origin: '' },
  },
});
```
