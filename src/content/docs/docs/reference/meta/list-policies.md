---
title: "List row policies"
editUrl: "https://github.com/Baseveo/baseveo-meta/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "See which roles and commands each row security policy covers."
apiOperation: {"method":"GET","path":"/meta/v1/schemas/{schema}/policies","response":"","keyless":false}
---

## Response

The row level security policies of the schema's tables: table, name, command (`ALL`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`), permissive, roles (`["public"]` for every role), `using` and `with_check` expressions or `null`

`404` `not_found` if the schema does not exist
