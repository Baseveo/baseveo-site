---
title: "Keep users apart"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

**Never put the data of a user in a global variable.** A process answers many calls, one after the other, and the next one may come from another user. What is outside the handler stays:

```ts
const greetings = new Map(); // good: the same for everyone
let currentUser;             // wrong: the next call may be another user's
```

Create the client of the user, the user's data and anything that depends on them inside the handler. Two calls never run in the same process at the same moment.

To start every call from nothing, set `"context": "request"` in `function.json`. Each call then costs about 20 ms more.
