---
title: "Bucket limits"
editUrl: "https://github.com/Baseveo/baseveo-storage/edit/main/README.md"
prev: false
next: false
---

`file_size_limit` (bytes) and `allowed_mime_types` (`image/png`, or `image/*` for every `image` subtype) apply to direct or signed uploads, moves and copies. The size never exceeds `MAX_FILE_SIZE`. A file that is too large answers 413 `file_too_large` with the bucket's limit; a refused type answers 400 `invalid_input` (`content_type_not_allowed`), with the accepted types in `expected`. Parameters such as `charset` do not count.
