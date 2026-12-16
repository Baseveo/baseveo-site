---
title: "Use an upload URL"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Send the file directly to the signed URL. Even a refused upload consumes the token."
apiOperation: {"method":"PUT","path":"/storage/v1/upload/sign/{bucket}/{name}","response":"201, 200 if replaced","keyless":true}
---

## Responses

- `201` Uploads through a signed URL, without a key or identity
- `200` if replaced
