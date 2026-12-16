---
title: "Empty a bucket"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Delete files allowed by the caller’s policies while keeping the bucket."
apiOperation: {"method":"POST","path":"/storage/v1/bucket/{bucket}/empty","response":"200 and `{\"deleted\"}`","keyless":false}
---

## Responses

- `200` Deletes the files the caller can delete, in batches of 1000

  Returns `{"deleted"}`
