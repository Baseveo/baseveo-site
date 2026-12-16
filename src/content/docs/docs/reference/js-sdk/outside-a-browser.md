---
title: "Server connections"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Provide a WebSocket implementation for a server runtime."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"import WebSocket from 'ws';\nimport { createClient, type OpenSocket } from '@baseveo/baseveo-js';\n\nconst openSocket: OpenSocket = (url, handlers, headers) => {\n  const socket = new WebSocket(url, { headers });\n  socket.on('open', () => handlers.open());\n  socket.on('message', (data, isBinary) => {\n    if (!isBinary) handlers.message(data.toString());\n  });\n  socket.on('close', () => handlers.close());\n  return { send: (data) => socket.send(data), close: () => socket.close() };\n};\n\nconst baseveo = createClient({ url, apiKey: serviceRoleKey, openSocket });"}]}
---

On a server (Node.js, Deno, Bun), realtime needs an `openSocket` that sets the headers it is given: they carry the API key. A browser's `WebSocket` cannot set headers, so there the key goes in the URL, which is fine for the anon key, the only one a browser should hold. Outside a browser the key may be the `service_role` key, and URLs end up in the access logs of proxies and CDNs, so the SDK never puts it there: without `openSocket`, subscriptions fail with `websocket_headers_required` and channels close with it, before any connection is made. With the [`ws`](https://github.com/websockets/ws) package:

The gateway refuses the `service_role` key in the URL anyway, with `key_not_allowed_in_query`.
