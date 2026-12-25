---
title: "How sessions work"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

The browser holds one `HttpOnly` cookie, which no script can read. It is a random value, without data. Neither the page nor your server gets an access token or a refresh token.

1. Your server sends the cookie's value to Baseveo with each call, together with the key of your application.
2. The gateway asks Auth whether the session is valid, every time and without a cache.
3. Postgres runs the query with the rights of that user: [row level security](/docs/guides/getting-started/create-a-table/) decides which rows come back.

Your servers keep nothing between requests. Any number of instances can answer the same visitor, without sticky routing and without Redis, and deploying a new version signs nobody out.

| | Server rendering, `@baseveo/ssr` | In the browser, `@baseveo/baseveo-js` |
| --- | --- | --- |
| Kept by the browser | an `HttpOnly` cookie | an access token and a refresh token |
| After a sign-out or a new password | refused at the next request | the access token works until it expires, 15 minutes by default |
| Ends | after 7 days without a request, 30 days in any case | when the refresh token expires |
