---
title: "Write a function"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
baseveo functions new hello
baseveo start
baseveo functions serve
```

`serve` deploys your functions to the local stack at each change, and prints what they write. The function is in `baseveo/functions/hello/index.ts`:

```ts title="baseveo/functions/hello/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  const { name = 'world' } = await request.json();
  return Response.json({ message: `Hello ${name}`, user: context.user?.id ?? null });
};
```

Call it from your application, with a [signed-in user](/docs/reference/js-sdk/authentication/):

```ts
const { data, error } = await baseveo.functions.invoke('hello', { body: { name: 'Alice' } });
```

`context` says who calls and why. Its type is in `baseveo/functions/_shared/baseveo.ts`, which `baseveo functions new` writes.

By default, only signed-in users can call a function. `access` in `function.json` decides:

| `access` | Who can call | For |
| --- | --- | --- |
| `user` | signed-in users | what a user asks for |
| `key` | anyone with the `anon` key | a public form |
| `public` | anyone | webhooks of other services |

If `baseveo start` says that your machine cannot isolate functions, `baseveo doctor` tells what to change. `baseveo start --without-functions` starts the rest.
