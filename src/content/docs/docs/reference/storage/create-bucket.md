---
title: "Create a bucket"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
tableOfContents: false
description: "Choose a bucket ID, visibility and optional upload restrictions."
apiOperation: {"method":"POST","path":"/storage/v1/bucket","response":"201","keyless":false}
---

## Responses

- `201` Creates a bucket, body `{"id": "avatars", "public": false, "file_size_limit": null, "allowed_mime_types": null}`
