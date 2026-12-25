---
title: "Stream an answer"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

Return a `ReadableStream`: each part is sent as soon as it is ready.

```ts title="baseveo/functions/count/index.ts"
export default (): Response => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      for (let number = 1; number <= 3; number++) {
        controller.enqueue(encoder.encode(`${number}\n`));
        await new Promise((next) => setTimeout(next, 300));
      }
      controller.close();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
};
```

```ts
const { data: response } = await baseveo.functions.stream('count');
for await (const part of response.body.pipeThrough(new TextDecoderStream())) console.log(part);
```

A client gets its whole answer within 150 seconds. For a connection that lasts, use [Realtime](/docs/reference/js-sdk/realtime/).
