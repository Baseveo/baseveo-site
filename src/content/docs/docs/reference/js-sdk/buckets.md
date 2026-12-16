---
title: "Manage buckets"
editUrl: "https://github.com/Baseveo/baseveo-js/edit/main/README.md"
prev: false
next: false
description: "Create buckets and set limits on file sizes and types."
tableOfContents: false
toolPage: {"examples":[{"language":"ts","code":"await baseveo.storage.createBucket('photos', {\n  public: false,\n  fileSizeLimit: 5_000_000, // bytes\n  allowedMimeTypes: ['image/*'],\n});\nawait baseveo.storage.updateBucket('photos', { fileSizeLimit: null }); // null removes the limit\nconst { data: bucket } = await baseveo.storage.getBucket('photos');\nawait baseveo.storage.emptyBucket('photos'); // { deleted }\nawait baseveo.storage.deleteBucket('photos'); // empty only"}]}
---

Buckets are managed with the `service_role` key, server side:

A file too large for its bucket gives `file_too_large`, a refused type `invalid_input` with `details.reason` `content_type_not_allowed`. Who reads and writes which files is decided by policies on `storage.objects` (see `baseveo-storage/README.md`).
