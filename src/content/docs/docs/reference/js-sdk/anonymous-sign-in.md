---
title: "Anonymous sign-in"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Start a session before asking for an email address."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"const { data } = await baseveo.auth.signInAnonymously({ data: { cart: 3 } }); // user.is_anonymous, email null\nawait baseveo.auth.updateUser({ email }); // the link sent to this address converts the account, same id"}]}
---

Requires `ANONYMOUS_SIGN_IN_ENABLED=true` on the server side (`anonymous_sign_in_disabled` otherwise).

An anonymous user has the `authenticated` role: policies tell them apart through `baseveo.is_anonymous()`. They can neither choose a password before having an address, nor add a second factor (`anonymous_user`).
