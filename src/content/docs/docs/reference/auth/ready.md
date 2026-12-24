---
title: "Check readiness"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Check that Auth can serve requests now, database included."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/readyz","input":"","response":"Whether the service can serve requests now: 200, or 503 when the database does not answer, see [Readiness](#readiness)","fields":[]}
---

## Responses

- `200` when the service can serve requests now
- `503` when the database does not answer, see [Readiness](../readiness/)
