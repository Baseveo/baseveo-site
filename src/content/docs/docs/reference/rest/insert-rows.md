---
title: "Insert or upsert rows"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send one object or an array of rows. Use the Prefer header to decide how to handle conflicts."
apiOperation: {"method":"POST","path":"/rest/v1/{table}","response":"201","keyless":false}
---

## Responses

- `201` Inserts a JSON object or an array of objects

Every method on a table answers with a JSON array of the rows involved.
