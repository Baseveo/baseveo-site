---
title: "Edge functions"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

[Edge functions](https://github.com/Baseveo/baseveo-functions/blob/main/functions.md) run your TypeScript on the project's server: a payment webhook, an email, a call that needs a secret.

```bash
baseveo functions new hello        # baseveo/functions/hello/index.ts and function.json
baseveo start                      # runs their service as soon as the project has a function
baseveo functions serve            # deploys them again at each change, and prints their output
```

`baseveo functions new stripe --access public` starts from a webhook that checks a signature.

| In `baseveo/functions/` | |
| --- | --- |
| `<name>/index.ts` | the function; `index.tsx` and `index.js` work too |
| `<name>/function.json` | its [settings](https://github.com/Baseveo/baseveo-functions/blob/main/functions.md#settings): `access`, `schedules`, limits |
| `<name>/assets/` | files it reads, at `./assets/` |
| `<name>/.env` | its secrets for the local stack, ignored by git and never sent to a server |
| `_shared/` | code that several functions import |
| `deno.json`, `deno.lock` | optional import map, and the versions of the packages. Commit both |

A function imports npm and JSR packages with `npm:zod@4` and `jsr:@std/encoding@1`. The CLI bundles it with the Deno of the service's image, so Docker is all you need. A function cannot import a file from outside `baseveo/functions`. Files whose name starts with a dot never leave your machine.

The local stack isolates functions exactly as a server does, and refuses to run them otherwise. `baseveo doctor` checks the machine: Docker 28.4 or later, cgroups v2 and, on Linux with AppArmor, a profile that it tells you how to load once. `baseveo start --without-functions` starts everything else.

`db reset` deploys every function of the project again, before the seed file.
