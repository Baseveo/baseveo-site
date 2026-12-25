---
title: "Server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Connect a page to Realtime with tokens from its own server."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const baseveo = createClient({ url, apiKey: anonKey, realtimeTokenUrl: '/realtime-token' });"}]}
---

With [`@baseveo/ssr`](https://github.com/Baseveo/baseveo-js/blob/main/packages/ssr/README.md), the page holds no session: its application's server gives it tokens that only realtime accepts. Name the route that does:

The client calls it with `POST` when it connects, and again before the token expires. When the server cannot answer, it asks again after 1 second, then up to 30. When the server refuses, as for an ended session, subscriptions fail with that error. When it answers `null`, for a visitor who is not signed in, they run with the `anon` role.
