---
title: "Run SQL"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send either a SQL script, a parameterized statement or a batch of statements."
apiOperation: {"method":"POST","path":"/meta/v1/query","response":"","keyless":false}
---

Send `query` with optional `params` or a `statements` array. Pass values separately as strings or `null`.

## Response

runs a script, a parameterized statement or a batch of them, and returns one result per statement: see [Request bodies](../request-bodies/)
