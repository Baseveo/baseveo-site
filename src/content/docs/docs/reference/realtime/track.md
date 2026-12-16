---
title: "Track presence"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Publish or replace your presence on a joined channel."
apiOperation: {"method":"WS","path":"/realtime/v1/websocket","response":"`ack {id, ref}` when the message includes a `ref`.","message":"{\"type\": \"track\", \"id\": \"2\", \"payload\": {\"status\": \"online\"}, \"ref\": \"9\"}","event":"{\"type\": \"presence_diff\", \"id\": \"2\", \"joins\": {\"bob\": [{\"presence_ref\": \"…\", \"payload\": {}}]}, \"leaves\": {}}","keyless":false}
---

Channel: `topic` from 1 to 255 bytes; a public channel and a private channel with the same `topic` are distinct. `self` sends the sender's own broadcasts back to them. `presence_key` (optional, random otherwise) groups the presences of the same client across several connections. `payload` is a JSON object, `{}` by default; a presence is 4 KiB at most. A `broadcast`, `track` or `untrack` that carries a `ref` receives `ack {id, ref}`; an error on a channel message also carries its `ref`.

## Server reply

`ack {id, ref}` when the message includes a `ref`.
