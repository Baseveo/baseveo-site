---
title: "Create the app"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/angular/README.md"
prev: false
next: false
tableOfContents: false
---

You need Node.js 22.22.3 or later, Docker, and the [Baseveo CLI](/docs/guides/getting-started/install-the-cli/).

```bash
npx @angular/cli@latest new my-app --defaults --ssr=false --skip-tests
cd my-app
npm install @baseveo/baseveo-js zod
npx ng generate environments
baseveo init --project-id my-app
baseveo start
```

Create the `todos` table and its policy as in [Create a table](/docs/guides/getting-started/create-a-table/). Write its types here:

```bash
baseveo gen types -o src/database.ts
```

`baseveo status` prints the values for the file that `npm start` uses:

```ts title="src/environments/environment.development.ts"
export const environment = {
  baseveoUrl: 'http://localhost:54400',
  baseveoAnonKey: '<anon key>',
};
```

`npm run build` takes `src/environments/environment.ts` instead. Give it the same two names, with the local values for now and those of your server later.

Angular writes these values in the files that browsers download. The `anon` key is made for that: the policies of your tables decide what it opens. Never put the `service_role` key there.
