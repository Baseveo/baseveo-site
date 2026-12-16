---
title: "Known limitations"
editUrl: "https://github.com/Baseveo/baseveo-gateway/edit/main/README.md"
prev: false
next: false
---

- Counters live in memory: with several gateway instances, each applies its own limit.
- The gateway's tests check `/realtime/v1`'s route and key parameter, not the WebSocket upgrade: that is only checked end to end, against the local stack (`baseveo-js` integration tests).
