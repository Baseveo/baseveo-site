---
title: "Signed URLs"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

A signed URL is returned relative to the API root: prefix it with `<project URL>/storage/v1`. The gateway lets `GET` under `/storage/v1/sign` and `PUT` under `/storage/v1/upload/sign` through without a key.

- **Download**: creating the URL requires being able to see the file, with one's role and policies. The URL targets the exact content: it answers 404 as soon as the file is replaced or deleted. It is signed with a key derived from `GATEWAY_SECRET`: changing this secret invalidates every URL, and it is the only way to revoke one before it expires.
- **Upload**: the URL is valid for 2 hours and can be used once, even if the upload is refused. The upload runs with the identity of whoever created it (role, ID, token metadata): policies decide when the file arrives, seeing its size and type. The service keeps this identity in `storage.upload_tokens`, hashed and out of reach of the API roles. Signing an upload deletes the tokens that have expired, so unused ones do not pile up.

A token that is wrong, expired, already used or made for another file answers 400 `invalid_signature`.
