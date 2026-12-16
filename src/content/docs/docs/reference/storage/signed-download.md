---
title: "Use a download URL"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Use the signed link before it expires. Replacing or deleting the file invalidates the link."
apiOperation: {"method":"GET","path":"/storage/v1/sign/{bucket}/{name}","response":"200","keyless":true}
---

## Responses

- `200` Downloads through a signed URL, without a key or identity
