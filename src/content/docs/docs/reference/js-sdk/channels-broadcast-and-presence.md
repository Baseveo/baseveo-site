---
title: "Broadcast and presence"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Join a channel, send events and track who is online."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const room = baseveo.realtime\n  .channel('room:42', { private: true, presenceKey: user.id }) // everything is optional\n  .on('broadcast', { event: 'typing' }, ({ payload }) => showTyping(payload))\n  .on('presence', { event: 'sync' }, () => render(room.presenceState()))\n  .on('presence', { event: 'join' }, ({ key, entries }) => console.log(key, 'joined', entries))\n  .subscribe((status) => {\n    if (status.status === 'joined') void room.track({ status: 'online' });\n    if (status.status === 'closed') console.error(status.error.details.reason); // refused or revoked\n  });\n\nawait room.send({ event: 'typing', payload: { user: user.id } });\nroom.unsubscribe();"}]}
---

`event: '*'` receives every broadcast. Options: `private` (the RLS policies of `realtime.messages` decide, see `baseveo-realtime/README.md`), `self` (receive one's own broadcasts), `ack` (`send` waits until the server has distributed the message, and returns its refusal), `presenceKey` (groups the connections of the same user). `track` and `untrack` always wait for the server's confirmation; a `track` made before joining is shared on join, and again after each reconnection. `presenceState()` gives, per key, the `{ presence_ref, payload }` entries. A channel refused or closed by the server (rights removed after an identity change) receives `closed` and is not rejoined; other errors arrive as `error` and leave the channel open. Subscriptions and channels share the same connection.
