---
title: "Deploy edge functions to a server"
editUrl: "https://github.com/Baseveo/baseveo-cli/edit/main/README.md"
prev: false
next: false
tableOfContents: false
---

```bash
export BASEVEO_URL=https://api.example.com
read -rs BASEVEO_SERVICE_ROLE_KEY && export BASEVEO_SERVICE_ROLE_KEY
baseveo functions secrets set hello API_TOKEN --remote   # asks for the value
baseveo functions deploy --remote                        # every function, or name them
baseveo functions logs hello --remote --follow
baseveo functions rollback hello --remote
```

- `deploy --remote` shows each function, its access and the version it replaces, then asks for `yes`; `--yes` skips the question, for CI. It refuses packages that `deno.lock` does not pin: what runs is what you committed.
- All functions are read and bundled before the first one changes. Each one then changes alone. If one fails, the command says how many were deployed; run it again.
- If someone deployed in the meantime, nothing changes and the command says so. If the answer is lost, run it again: the same files give the same version.
- A function that does not start is refused with its error, and the active version stays.
- A secret is never an argument. `--env-file` sets several at once. Going back to an earlier version keeps the secrets of today.
- The `service_role` key opens the whole project: a CI does not need it, see below. `BASEVEO_URL` must start with `https://`, except on this machine.
- When you deploy every function, the command names those of the server that the project does not have. It deletes none.
