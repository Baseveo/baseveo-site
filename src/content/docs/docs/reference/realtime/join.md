---
title: "Join a channel"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Join a topic for broadcast and presence. Choose a private channel for policy checks."
apiOperation: {"method":"WS","path":"/realtime/v1/websocket","response":"`joined {id, presence_key}`","message":"{\"type\": \"join\", \"id\": \"2\", \"topic\": \"room:42\", \"private\": false, \"self\": false, \"presence_key\": \"alice\"}","event":"{\"type\": \"presence_state\", \"id\": \"2\", \"state\": {\"alice\": [{\"presence_ref\": \"…\", \"payload\": {\"status\": \"online\"}}]}}","keyless":false}
---

Channel: `topic` from 1 to 255 bytes; a public channel and a private channel with the same `topic` are distinct. `self` sends the sender's own broadcasts back to them. `presence_key` (optional, random otherwise) groups the presences of the same client across several connections. `payload` is a JSON object, `{}` by default; a presence is 4 KiB at most. A `broadcast`, `track` or `untrack` that carries a `ref` receives `ack {id, ref}`; an error on a channel message also carries its `ref`.

## Server reply

`joined {id, presence_key}`
