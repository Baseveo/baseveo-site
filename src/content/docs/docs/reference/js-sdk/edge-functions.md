---
title: "Call edge functions"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Call the TypeScript functions of your project as the signed-in user."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const { data, error } = await baseveo.functions.invoke('send-invite', { body: { to: 'bob' } });\nconst { data: total } = await baseveo.functions.invoke('total', z.object({ total: z.number() })); // checked and typed"},{"language":"ts","code":"if (error instanceof FunctionError) {\n  console.log(error.status, error.body); // what the function answered\n} else if (error?.code === 'function_busy') {\n  // The function did not start: the call can be made again.\n}"},{"language":"ts","code":"const { data: response } = await baseveo.functions.stream('chat', { body: { question }, signal });\nfor await (const part of response?.body?.pipeThrough(new TextDecoderStream()) ?? []) {\n  show(part);\n}"},{"language":"ts","code":"const { data: call } = await baseveo.functions.enqueue('report', { body: { month: 3 } });\nconst { data: state } = await baseveo.functions.execution(call.id); // status: queued, running, succeeded or failed"},{"language":"ts","code":"const caller = createClient({\n  url: Deno.env.get('BASEVEO_URL')!,\n  apiKey: Deno.env.get('BASEVEO_ANON_KEY')!,\n  accessToken: request.headers.get('Authorization')?.replace('Bearer ', ''),\n});"}]}
---

An edge function is TypeScript that runs on the project's server, with its secrets: a payment, an email. `baseveo functions` of the CLI deploys them, and the [contract](https://github.com/Baseveo/baseveo-functions/blob/main/functions.md) says what they can do. Needs Baseveo v0.14 or later.

- The call carries the session of the signed-in user, renewed if needed. If it cannot be renewed, the call fails: it never goes out without its user. The SDK never sends a call twice.
- `method` is `POST` by default. `path`, `query` and `headers` complete the request. In a browser, the project must allow your own headers in `CORS_ALLOWED_HEADERS`.
- A string, a `Blob`, a form or bytes are sent as they are, any other `body` as JSON.
- The answer is read after its `Content-Type`: decoded JSON, a string for text, a `Blob` for anything else, `null` when it is empty.
- The project stops a call after 150 seconds at most. With a default `timeout`, give long functions their own.

When the function answers with an error status, `error` is a `FunctionError`, whose `body` is the answer. Any other error comes from the platform:

After `function_timeout`, `function_crashed`, `network_error` or `timeout`, the function may have done part of its work.

`stream` returns the `Response` as soon as it starts, for server-sent events or a long text. `timeout` covers the wait for that start; `signal` also stops the reading, and the function:

`enqueue` asks for a call that nobody waits for. It runs at most once, as the user who asked, and only that user sees what became of it:

With the service role key, on a server, `runAt` takes a date up to 30 days ahead.

Inside a function, `accessToken` makes a client that acts as the caller, whose rights and row-level security apply:

Create it for each call: a global variable stays for the next one, which may be another user's.
