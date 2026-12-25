---
title: "Keep a secret"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

On your machine, put it in `baseveo/functions/<name>/.env`, which git ignores and which never leaves your machine. On your server:

```bash
baseveo functions secrets set contact MAIL_TOKEN --remote   # asks for the value
```

The function reads it with `Deno.env.get('MAIL_TOKEN')`. A secret belongs to one function. It is encrypted in the database, and nobody can read it back, not even in Studio. A new value is used within 5 seconds.

To replace a token without interruption, create the new one at your provider, set it, make a call, then revoke the old one.

What a function writes with `console` is kept in its logs: never write a secret there.
