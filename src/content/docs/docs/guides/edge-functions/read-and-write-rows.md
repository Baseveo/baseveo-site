---
title: "Read and write rows"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

The function calls your project's API as the user who called it. [Row level security](/docs/guides/getting-started/create-a-table/) applies: Alice gets the rows of Alice.

```ts title="baseveo/functions/summary/index.ts"
import { createClient } from 'npm:@baseveo/baseveo-js@^0.4';

export default async (request: Request): Promise<Response> => {
  const baseveo = createClient({
    url: Deno.env.get('BASEVEO_URL')!,
    apiKey: Deno.env.get('BASEVEO_ANON_KEY')!,
    accessToken: request.headers.get('Authorization')?.replace('Bearer ', ''),
  });
  const { data, error } = await baseveo.from('todos').select('id,title');
  if (error) return Response.json({ error: error.code }, { status: 502 });
  return Response.json({ count: data.length, titles: data.map((todo) => todo.title) });
};
```

`BASEVEO_URL` and `BASEVEO_ANON_KEY` are always there. It works the same when the user comes from a [server-rendered application](/docs/guides/server-rendering/).

A function has no direct access to your project's database, because that would skip row level security. To act without a user, for example on a schedule, give the function the `service_role` key as a [secret](/docs/guides/edge-functions/keep-a-secret/). It passes every policy: check yourself what the caller may do.

Packages come from npm and JSR. The CLI writes their exact versions in `deno.lock`: commit it. Code shared by several functions goes in `baseveo/functions/_shared/`.
