---
title: "Authenticate a socket"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send a user token on an open connection. Send an empty token to sign out."
apiOperation: {"method":"WS","path":"/realtime/v1/websocket","response":"`authenticated {role, expires_at}`","message":"{\"type\": \"auth\", \"access_token\": \"<user JWT, or \\\"\\\" to sign out>\"}","keyless":false}
---

## Server reply

`authenticated {role, expires_at}`
