---
title: "Pages of server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-realtime/edit/main/README.md"
prev: false
next: false
---

The page of a server-rendered application has no access token. Its application asks auth for a realtime token (`POST /auth/v1/realtime-token`), valid for 5 minutes, and the page sends it in the same `auth` message. The guide is [Server rendering](https://baseveo.com/docs/guides/server-rendering/). Unlike an access token, it stops with the session it was made for:

- The service checks that the session's credential is still open when the token arrives, then checks those of all pages together every 2 seconds, with a 2-second limit.
- After a sign-out, a ban, a deletion, a password change or a second factor, the connection is closed with code **4001**. The page asks its application for a new token, then connects again.
- When the last successful check began 4 seconds ago or more, the connection is closed with code **1013**: connect again later. The messages still queued for it are dropped.
- **Nothing protected is sent more than 5 seconds after the session ended**, even to a client that reads slowly.
- Send a new token before the old one expires. The same page loses nothing by it. Without one, the connection goes back to its API key's role, as with an access token.
- A page that sends the token of another session, or signs out, may get `changes_missed`: messages still queued under the previous session were dropped.
- The token goes in the `auth` message only. The gateway refuses it on the handshake and on every other service.

Connections with an access token keep their rights until the token expires, as before.
