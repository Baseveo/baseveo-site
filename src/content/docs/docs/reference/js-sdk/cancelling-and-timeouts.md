---
title: "Cancel requests and set timeouts"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Stop a request that is no longer needed or takes too long."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const controller = new AbortController();\nsearchBox.addEventListener('input', () => controller.abort(), { once: true });\nconst { data, error } = await baseveo\n  .from('todos')\n  .select()\n  .abortSignal(controller.signal)\n  .timeout(5000);\nif (error?.code === 'aborted') return; // cancelled: nothing to show\n\nawait baseveo.auth.signInWithPassword({ email, password }, { timeout: 10_000 });\nawait baseveo.storage.from('photos').download('alice/cat.jpg', { signal: controller.signal });"},{"language":"ts","code":"const baseveo = createClient({\n  url,\n  apiKey,\n  timeout: 10_000,\n  transferTimeout: 5 * 60_000, // upload, uploadToSignedUrl and download, never bounded by `timeout`\n});\nawait baseveo.rpc('close_month', { month: 12 }).timeout(Infinity); // no limit for this one"},{"language":"ts","code":"const todo = { id: crypto.randomUUID(), title: 'milk' };\nconst save = () =>\n  baseveo.from('todos').upsert(todo, { onConflict: 'id', ignoreDuplicates: true }).timeout(5000);\n\nlet { error } = await save();\nif (error?.status === 0) {\n  ({ error } = await save()); // adds nothing if the first one was applied\n}"}]}
---

Every method that calls the server takes `signal` and `timeout` (milliseconds): in its options object, or as a last argument when it has none. Queries and function calls take `abortSignal(signal)` and `timeout(ms)`.

| `error.code`    | What happened                                                                 |
| --------------- | ----------------------------------------------------------------------------- |
| `aborted`       | the signal cancelled the call                                                 |
| `timeout`       | no complete answer in time, or a signal made by `AbortSignal.timeout` expired |
| `network_error` | the connection failed                                                         |

The timeout covers the whole call, from the renewal of the session to the end of the answer's body. There is none by default; `createClient` sets one for every call that has none of its own:

These three errors have `status` 0 and say nothing about what the server did: a write already sent may have been applied. The SDK never sends it again by itself. Read the state back, or make the write safe to repeat, with an id chosen by the application:

An answer that arrives after the call has ended is ignored: a sign-in that timed out opens no session here, though the server may have opened one. The renewal of the session is shared by all calls, so cancelling a call only stops its own wait: the renewal goes on, without a timeout. `signOut` drops the local session even when cancelled. A `fetch` given to `createClient` receives the signal in its `init` and should obey it, to free the connection.
