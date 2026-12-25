---
title: "Server-rendered applications"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

An application that renders pages on its own server, with `@baseveo/ssr`, needs its own key besides the `anon` key: `start` and `status` print it as `application key`. Keep it on that server. The gateway knows it under the name `local`.

Optional lines of `baseveo/.env`, which the local stack passes on:

- `SSR_APPLICATION_KEYS`: other applications, as `name:key` separated by commas, each key at least 32 bytes long;
- `SITE_URL` and `ADDITIONAL_REDIRECT_URLS`: the application's address and the others allowed, for the links of `generateLink`;
- `SSR_SESSION_INACTIVITY` and `SSR_SESSION_LIFETIME`: how long a session lasts, 7 days without a request and 30 days in any case by default.
