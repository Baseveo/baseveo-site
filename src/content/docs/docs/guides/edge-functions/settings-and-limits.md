---
title: "Settings and limits"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

All the settings of `function.json` are optional:

| Setting | Default | |
| --- | --- | --- |
| `access` | `"user"` | `"user"`, `"key"` or `"public"` |
| `context` | `"process"` | `"request"` starts each call from nothing |
| `timeout_seconds` | 150 | up to 900. A client that waits gets its answer in 150 at most |
| `cpu_milliseconds` | 2000 | up to 30000 |
| `memory_mib` | 256 | 128 to 512 |
| `processes` | 4 | calls of this function at the same moment |
| `schedules` | none | up to 20 |
| `tcp` | none | other servers to reach, such as `"smtp.example.com:587"` |

- **Network**: public addresses over HTTP and HTTPS, and what `tcp` lists. Private addresses, your internal services and your database are refused.
- **Files**: put templates and fonts in `baseveo/functions/<name>/assets/` and read them at `./assets/`. Nothing else is on the disk, and nothing stays there.
- **Sizes**: 10 MiB for a request, 1 MiB for a call that nobody waits for, 20 MiB for a version.
- **Subprocesses** and native packages do not run.
