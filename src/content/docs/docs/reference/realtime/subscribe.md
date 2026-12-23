---
title: "Subscribe to rows"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Listen for row changes on a published table. The server checks visibility for each subscriber."
apiOperation: {"method":"WS","path":"/realtime/v1/websocket","response":"`subscribed`","message":"{\"type\": \"subscribe\", \"id\": \"1\", \"table\": \"notes\", \"event\": \"*\", \"filter\": \"owner=eq.42\"}","event":"{\"type\": \"change\", \"id\": \"1\", \"table\": \"notes\", \"event\": \"UPDATE\",\n \"record\": {\"id\": \"1\", \"title\": \"...\"}, \"old_record\": null, \"commit_timestamp\": \"2026-12-04T10:00:00.123Z\"}","keyless":false}
---

Subscription: `event` is `*` (default), `INSERT`, `UPDATE` or `DELETE`. `filter` only accepts `column=eq.value`, compared according to the column's type.

## Server reply

`subscribed`
