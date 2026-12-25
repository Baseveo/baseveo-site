---
title: "Rules to follow"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/server-rendering/README.md"
prev: false
next: false
tableOfContents: false
---

**Change nothing in a GET.** A link on another site can trigger it. Sign-in, sign-out and writes need a `POST`, which the package checks against `trustedOrigins`.

**Send the cookie before the page.** Once the response has started, it cannot take cookies. Sign in and out in an action or a route, then redirect. Rendering a page never needs to write the cookie.

**Keep caches away.** A page made for a user must have `Cache-Control: private, no-store`, in your framework, your proxy and your CDN. `privateHeaders` holds it.

**Send the page only what it shows.** What the server gives to a component is often written in the HTML.

**Check where you redirect.** Anyone can write a `next` parameter. `applicationPath(next)` returns it only when it is a path of your application, else `/`.

**Tell an outage from a sign-out.** When the session cannot be checked, answer 503 and keep the cookie. Never show the page of a visitor: only `invalid_session` means that the session is over.
