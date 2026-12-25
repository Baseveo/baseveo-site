---
title: "Work after the answer"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

For a short task, answer first and finish afterwards with `waitUntil`. If the server stops suddenly, the task is lost.

```ts title="baseveo/functions/visit/index.ts"
import type { FunctionContext } from '../_shared/baseveo.ts';

export default async (request: Request, context: FunctionContext): Promise<Response> => {
  context.waitUntil(record(request.headers.get('User-Agent')));
  return new Response(null, { status: 204 });
};

async function record(agent: string | null) {
  await new Promise((done) => setTimeout(done, 200));
  console.log('visit from', agent);
}
```

For a longer one, up to 15 minutes, ask for a call that nobody waits for. It is written in Postgres before you get the answer. Set `timeout_seconds` in `function.json`, up to 900.

```ts
const { data: call } = await baseveo.functions.enqueue('report', { body: { month: 3 } });
const { data: state } = await baseveo.functions.execution(call.id); // queued, running, succeeded or failed
```

The answer of the function is not kept: write the result in a table. Each call runs **at most once**. After a failure, you decide whether to call again.
