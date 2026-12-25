---
title: "When something fails"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/edge-functions/README.md"
prev: false
next: false
tableOfContents: false
---

| Code | Cause | What to do |
| --- | --- | --- |
| 404 `service_disabled` | the project does not run functions | turn them on in your install |
| 404 `function_not_found` | no such function, or it is disabled | `baseveo functions list` |
| 401 | the key or the token is missing, wrong or over | sign in again, or review `access` |
| 429 `function_busy` | too many calls at the same moment | the function did not start: call again later, or raise `processes` |
| 500 `function_error` | the function threw an error | read its logs |
| 502 `function_crashed` | the process stopped, often for lack of memory | read its logs, raise `memory_mib` |
| 503 `functions_unavailable` | the service is full, stopping, or cannot decrypt | look at `readyz` and the service's log |
| 504 `function_timeout` | time or CPU time is over | `enqueue` the work, or raise the limit |
| 508 `function_loop` | functions call each other more than 4 times in a row | |

After a 429 or a 503, nothing ran. After a 502 or a 504, part of the work may be done: check before you call again. An error answer never shows the error itself to the caller.
