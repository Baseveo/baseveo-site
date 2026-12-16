---
title: "List users"
editUrl: "https://github.com/Baseveo/baseveo-auth/edit/main/README.md"
prev: false
next: false
description: "Browse accounts from newest to oldest. Filter by email or anonymous status."
tableOfContents: false
authOperation: {"method":"GET","path":"/auth/v1/admin/users?page=1&per_page=50&email=&anonymous=","input":"`service_role` key","response":"200 and `{\"users\", \"total\"}`","fields":[]}
---

## Responses

- `200` `{"users", "total"}`
