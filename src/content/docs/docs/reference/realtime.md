---
title: "Realtime API"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
description: "Postgres row changes pushed over WebSocket to the clients allowed to see those rows. Reads logical replication (`pgoutput`) and checks each change with each subscriber's role: privileges and RLS decide, as for the REST API. Also relays messages between clients of the same channel (broadcast) and the state of connected clients (presence), in public or private channels whose access is decided by RLS policies."
tableOfContents: false
---
