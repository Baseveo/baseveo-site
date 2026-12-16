---
title: "Subscribe to rows"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Listen for database changes and handle interruptions."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const subscription = baseveo.realtime.subscribe(\n  { table: 'notes', event: 'INSERT', filter: 'owner=eq.42' }, // event: '*' by default\n  {\n    onChange: (change) => console.log(change.event, change.record, change.old_record),\n    onStatus: (status) => {\n      if (status.status === 'missed') reload(); // changes lost during a disconnection\n      if (status.status === 'error') console.error(status.error.code);\n    },\n  },\n);\nsubscription.unsubscribe();"}]}
---

A single WebSocket connection, opened on the first subscription and closed after the last one. It sends the signed-in user's token and follows sign-in, refresh and sign-out; if the token cannot be refreshed, subscriptions fail instead of continuing anonymously. After a disconnection, the client reconnects, resubscribes and reports `missed`. A zod schema as the third argument checks and types `record`.

The table must be in the `baseveo_realtime` publication (see `baseveo-realtime/README.md`).
