---
title: "Update rows"
editUrl: "https://github.com/Baseveo/baseveo-rest/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send only the columns to change. Include at least one filter to select the rows."
apiOperation: {"method":"PATCH","path":"/rest/v1/{table}","response":"200","keyless":false}
---

## Responses

- `200` Updates the filtered rows with a JSON object

Every method on a table answers with a JSON array of the rows involved.
