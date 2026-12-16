---
title: "Delete multiple files"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Remove up to 1,000 files in one bucket and see which ones were deleted."
apiOperation: {"method":"DELETE","path":"/storage/v1/object/{bucket}","response":"200","keyless":false}
---

## Responses

- `200` Deletes up to 1000 files, body `{"names": [...]}`; returns those deleted
